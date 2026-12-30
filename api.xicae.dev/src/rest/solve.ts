import { calculatePrayerTimes, calculateQibla, convertHijri } from '../engines/miqat/celestial';
import { resolveLocation } from '../engines/miqat/city-resolver';
import { calculateVatTax } from '../engines/weboffice';
import { evaluateMathExpression, processCrypto } from '../engines/utility/compute-recipe';
import { decodeJwtToken, inspectCronExpression, inspectTimestamp } from '../engines/utility/dev-tools';
import { markdownToStylusBlocks } from '../engines/stylus/markdown-blocks';
import { createWebDropRoomPlan } from '../engines/webdrop/webdrop-recipe';
import { getIdeEnvironment } from '../engines/webcode/ide-catalog';

const COUNTRY_ALIASES: Record<string, string> = {
  us: 'us', usa: 'us', america: 'us',
  uk: 'gb', gb: 'gb', britain: 'gb', england: 'gb',
  de: 'de', germany: 'de',
  fr: 'fr', france: 'fr',
  ae: 'ae', uae: 'ae', dubai: 'ae',
  ca: 'ca', canada: 'ca',
  jp: 'jp', japan: 'jp',
  sg: 'sg', singapore: 'sg',
  au: 'au', australia: 'au',
  sa: 'sa', saudi: 'sa',
};

export async function executeSolveTask(rawTask: string) {
  const task = (rawTask || '').trim();
  const lower = task.toLowerCase();
  if (!task) {
    return { solved: false, error: 'Empty task. Send plain input or check /tools.min.json.' };
  }

  // 1. JWT decode
  const jwtMatch = task.match(/eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]*)?/);
  if (jwtMatch || /\bjwt\b/i.test(lower)) {
    return { solved: true, intent: 'decode_jwt', route: '/v1/utility/jwt', result: decodeJwtToken(jwtMatch ? jwtMatch[0] : task) };
  }

  // 2. Cron 5-field expression
  const cronMatch = task.match(/(?:^|\s)([*0-9,-/]+\s+[*0-9,-/]+\s+[*0-9,-/]+\s+[*0-9,-/]+\s+[*0-9,-/]+)(?:\s|$)/);
  if (cronMatch) {
    return { solved: true, intent: 'parse_cron', route: '/v1/utility/cron', result: inspectCronExpression(cronMatch[1].trim(), 5) };
  }

  // 3. Prayer / Qibla / Hijri
  if (/\b(prayer|fajr|dhuhr|asr|maghrib|isha|suhoor|iftar|qibla)\b/i.test(lower)) {
    const cityMatch = task.match(/\b(?:in|for|at)\s+([a-zA-Z\s-]{2,32})$/i);
    const loc = await resolveLocation(cityMatch ? cityMatch[1].trim() : 'london');
    if (/\bqibla\b/i.test(lower)) {
      return { solved: true, intent: 'qibla_bearing', route: '/v1/qibla', result: { location: loc.name, ...calculateQibla(loc.latitude, loc.longitude) } };
    }
    const today = new Date().toISOString().split('T')[0];
    return {
      solved: true,
      intent: 'prayer_times',
      route: '/v1/prayer-times',
      result: { location: { city: loc.name, country: loc.country }, ...calculatePrayerTimes(today, loc.latitude, loc.longitude, loc.recommendedCalculationMethod, loc.recommendedAsrSchool, loc.timezoneOffsetHours) },
    };
  }
  if (/\bhijri\b/i.test(lower)) {
    return { solved: true, intent: 'hijri_date', route: '/v1/hijri-date', result: convertHijri(new Date(), 0) };
  }

  // 4. VAT / Tax
  if (/\b(vat|tax|gst|sales tax|mwst|tva)\b/i.test(lower)) {
    const amtMatch = task.match(/(\d+(?:\.\d+)?)/);
    const amount = amtMatch ? Number(amtMatch[1]) : 100;
    let code = 'us';
    for (const [k, v] of Object.entries(COUNTRY_ALIASES)) {
      if (new RegExp(`\\b${k}\\b`, 'i').test(lower)) { code = v; break; }
    }
    return { solved: true, intent: 'calculate_tax', route: '/v1/vat-tax', result: calculateVatTax({ countryCode: code, amount }) };
  }

  // 5. Crypto hash / UUID
  if (/\b(sha256|sha512|sha1|uuid|base64)\b/i.test(lower)) {
    const action = /\bsha512\b/i.test(lower) ? 'sha512' : /\buuid\b/i.test(lower) ? 'uuid' : /\bbase64\b/i.test(lower) ? 'base64_encode' : 'sha256';
    const text = task.replace(/^(?:sha256|sha512|sha1|uuid|base64)\s*(?:of|:)?\s*/i, '').trim() || 'xicae';
    return { solved: true, intent: 'crypto_utility', route: '/v1/crypto', result: await processCrypto({ action: action as any, text }) };
  }

  // 6. WebDrop Room
  if (/\b(webdrop|drop room|transfer room)\b/i.test(lower)) {
    return { solved: true, intent: 'webdrop_room', route: '/v1/webdrop/room', result: createWebDropRoomPlan() };
  }

  // 7. 14 IDEs
  if (/\b(ide|ides|editor|python|rust|golang|sqlite|cpp|typescript)\b/i.test(lower)) {
    const langMatch = lower.match(/\b(python|rust|go|sqlite|cpp|c|javascript|typescript|bash|html|lua|ruby|php|markdown)\b/);
    return { solved: true, intent: 'webcode_ides', route: '/v1/webcode/ides', result: getIdeEnvironment(langMatch?.[1]) };
  }

  // 8. Markdown -> Stylus blocks
  if (/^#\s|\n-\s\[[ x]\]/m.test(task)) {
    return { solved: true, intent: 'stylus_markdown_to_blocks', route: '/v1/stylus/markdown-to-blocks', result: markdownToStylusBlocks(task) };
  }

  // 9. Unix / ISO Timestamp
  if (/^\d{10,13}$/.test(task) || /^\d{4}-\d{2}-\d{2}/.test(task)) {
    return { solved: true, intent: 'inspect_timestamp', route: '/v1/utility/time', result: inspectTimestamp(task) };
  }

  // 10. Arithmetic math expression
  if (/^[\d\s+\-*/^().a-z,]+$/i.test(task) && /\d/.test(task) && /[+\-*/^()]/.test(task)) {
    return { solved: true, intent: 'evaluate_math', route: '/v1/evaluate', result: evaluateMathExpression({ expression: task }) };
  }

  return {
    solved: false,
    error: 'Unmatched task. Use exact route from /tools.min.json.',
    index: '/tools.min.json',
  };
}
