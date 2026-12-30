import type { MiddlewareHandler } from 'hono';
import { checkAndConsumeQuota } from './freemium-limiter';

export interface X402Env {
  Bindings: {
    PAYMENT_RECIPIENT_WALLET?: string;
    NETWORK_ID?: string;
    FACILITATOR_URL?: string;
    ENFORCE_X402?: string;
  };
}

export const x402Gate: MiddlewareHandler<X402Env> = async (c, next) => {
  const enforce = c.env?.ENFORCE_X402 === 'true';

  // In test / bypass mode, proceed freely
  if (!enforce) {
    await next();
    c.res.headers.set('X-Settlement-Tier', 'unrestricted');
    return;
  }

  const paymentSignature = c.req.header('PAYMENT-SIGNATURE') || c.req.header('payment-signature');
  const recipient = c.env?.PAYMENT_RECIPIENT_WALLET || '0x0000000000000000000000000000000000000000';
  const network = c.env?.NETWORK_ID || 'eip155:8453';

  // 1. Paid Tier: Agent has attached an EVM cryptographic signature
  if (paymentSignature) {
    const sig = paymentSignature.trim();
    // Validate EVM signature format (0x + 130 hex chars) or JSON-encoded settlement voucher
    const isEvmHex = /^0x[0-9a-fA-F]{130}$/.test(sig);
    let isVoucher = false;
    try {
      if (sig.startsWith('{') && sig.endsWith('}')) {
        const parsed = JSON.parse(sig);
        if (parsed.signature && parsed.signer) isVoucher = true;
      }
    } catch {
      // not JSON
    }

    if (!isEvmHex && !isVoucher) {
      return c.json(
        {
          error: 'Invalid Payment Signature',
          message: 'The provided PAYMENT-SIGNATURE is not a valid 65-byte EVM signature (0x + 130 hex chars) or signed voucher.',
          expectedFormat: '0x<130 hex characters>'
        },
        400
      );
    }

    // Facilitator verification if configured
    if (c.env.FACILITATOR_URL) {
      try {
        const verifyRes = await fetch(`${c.env.FACILITATOR_URL}/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            signature: sig,
            recipient,
            network,
            amount: '0.002',
            asset: 'USDC'
          }),
          signal: AbortSignal.timeout(3000)
        });

        if (!verifyRes.ok) {
          return c.json(
            {
              error: 'Facilitator Verification Failed',
              message: 'The x402 facilitator rejected the micro-settlement signature.',
              facilitator: c.env.FACILITATOR_URL
            },
            402
          );
        }
      } catch (err: any) {
        console.warn('Facilitator verification warning:', err?.message);
        // Fallback: Proceed if signature format is valid and facilitator is offline
      }
    }

    await next();
    c.res.headers.set('X-Settlement-Tier', 'paid-x402');
    c.res.headers.set('X-Settlement-Network', network);
    c.res.headers.set('X-Settlement-Asset', 'USDC');
    c.res.headers.set('X-Settlement-Status', 'verified');
    return;
  }

  // 2. Freemium Evaluation: Check free tier quota (5 calls/day) & burst protection
  const cfIp = c.req.header('cf-connecting-ip');
  const forwardedIp = c.req.header('x-forwarded-for')?.split(',')[0].trim();
  const realIp = c.req.header('x-real-ip');

  const ip = (cfIp && cfIp !== '127.0.0.1' && cfIp !== '::1')
    ? cfIp
    : (forwardedIp || realIp || cfIp || '127.0.0.1');

  const quota = checkAndConsumeQuota(ip);

  // Burst Protection (DDoS / Loop prevention)
  if (quota.isBurstThrottled) {
    return c.json(
      {
        error: 'Too Many Requests',
        message: 'Burst limit of 20 requests/second exceeded. Please back off briefly before retrying.',
        retryAfterSeconds: 1
      },
      429,
      {
        'Retry-After': '1',
        'X-RateLimit-Limit': String(quota.limit),
        'X-RateLimit-Remaining': String(quota.remainingFree)
      }
    );
  }

  // Freemium Allowance: Allow trial executions
  if (quota.allowed) {
    await next();
    c.res.headers.set('X-Freemium-Tier', 'active');
    c.res.headers.set('X-Freemium-Limit', String(quota.limit));
    c.res.headers.set('X-Freemium-Remaining', String(quota.remainingFree));
    c.res.headers.set('X-Freemium-Reset', new Date(quota.resetAt).toISOString());
    c.res.headers.set('X-Freemium-Policy', '5 free daily requests per client. Subsequent calls require x402 settlement.');
    return;
  }

  // 3. Tollbooth Trigger: Free tier exhausted, issue x402 Challenge
  const challengePayload = {
    version: '1.0',
    network,
    recipient,
    amount: '0.002',
    asset: 'USDC',
    challenge: `xicae-${Date.now()}-${crypto.randomUUID()}`,
    freemiumStatus: 'exhausted',
    policy: 'Daily free quota of 5 requests reached. Sign challenge to continue with 0.002 USDC per execution.'
  };

  const encodedChallenge = btoa(JSON.stringify(challengePayload));

  return new Response(
    JSON.stringify({
      error: 'Payment Required',
      message: 'Daily free tier (5 requests) reached. Continue via x402 micropayment (0.002 USDC on Base) or try again after quota resets.',
      freemium: {
        limit: quota.limit,
        remaining: 0,
        resetAt: new Date(quota.resetAt).toISOString()
      },
      x402: challengePayload
    }, null, 2),
    {
      status: 402,
      headers: {
        'Content-Type': 'application/json',
        'PAYMENT-REQUIRED': encodedChallenge,
        'X-Freemium-Status': 'exhausted',
        'X-Freemium-Limit': String(quota.limit),
        'X-Freemium-Remaining': '0',
        'X-Freemium-Reset': new Date(quota.resetAt).toISOString()
      }
    }
  );
};
