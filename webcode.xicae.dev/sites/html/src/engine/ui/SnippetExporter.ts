/**
 * SnippetExporter.ts
 * Generates Carbon/Ray.so-style high-resolution image cards of code snippets
 * for sharing on Twitter/X, LinkedIn, Discord, and GitHub.
 */

export class SnippetExporter {
  static exportToPng(filename: string, code: string, language: string) {
    const lines = code.split('\n').slice(0, 45); // Limit to top 45 lines for clean card
    const lineHeight = 22;
    const padding = 48;
    const windowPadding = 24;
    const topBarHeight = 40;

    const maxLineLength = Math.max(...lines.map(l => l.length), 20);
    const charWidth = 8.5;
    const contentWidth = Math.max(maxLineLength * charWidth, 420);
    const contentHeight = lines.length * lineHeight;

    const cardWidth = Math.min(Math.max(contentWidth + padding * 2 + windowPadding * 2, 600), 1200);
    const cardHeight = contentHeight + padding * 2 + topBarHeight + windowPadding * 2 + 30;

    const winX = padding;
    const winY = padding;
    const winW = cardWidth - padding * 2;
    const winH = cardHeight - padding * 2;

    const escapedLines = lines.map(line => {
      return line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    });

    const codeSvgRows = escapedLines.map((line, idx) => {
      const y = topBarHeight + windowPadding + (idx + 1) * lineHeight;
      const lineNum = String(idx + 1).padStart(2, ' ');
      return `<text x="${windowPadding}" y="${y}" fill="#6e7681" font-family="'JetBrains Mono', monospace" font-size="12">${lineNum}</text>
              <text x="${windowPadding + 32}" y="${y}" fill="#e6edf3" font-family="'JetBrains Mono', monospace" font-size="13">${line}</text>`;
    }).join('\n');

    const svg = `
      <svg width="${cardWidth}" height="${cardHeight}" viewBox="0 0 ${cardWidth} ${cardHeight}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1e1b4b" />
            <stop offset="50%" stop-color="#0f172a" />
            <stop offset="100%" stop-color="#020617" />
          </linearGradient>
          <filter id="winShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.6"/>
          </filter>
        </defs>

        <!-- Aurora Gradient Background -->
        <rect width="${cardWidth}" height="${cardHeight}" fill="url(#bgGrad)" rx="24"/>
        <circle cx="${cardWidth * 0.8}" cy="${cardHeight * 0.2}" r="140" fill="#6366f1" opacity="0.25" filter="blur(60px)"/>
        <circle cx="${cardWidth * 0.2}" cy="${cardHeight * 0.8}" r="160" fill="#3b82f6" opacity="0.2" filter="blur(70px)"/>

        <!-- Window Container with Glass Shadow -->
        <g filter="url(#winShadow)">
          <rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" rx="14" fill="#0d1117" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
          
          <!-- Window Header -->
          <circle cx="${winX + 18}" cy="${winY + 20}" r="5.5" fill="#ff5f56"/>
          <circle cx="${winX + 36}" cy="${winY + 20}" r="5.5" fill="#ffbd2e"/>
          <circle cx="${winX + 54}" cy="${winY + 20}" r="5.5" fill="#27c93f"/>

          <text x="${winX + winW / 2}" y="${winY + 24}" fill="#8b949e" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="12" font-weight="600" text-anchor="middle">${filename}</text>

          <!-- Watermark -->
          <text x="${winX + winW - 16}" y="${winY + winH - 12}" fill="#484f58" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="10" font-weight="500" text-anchor="end">webcode.xicae.dev</text>

          <!-- Code Lines -->
          <g transform="translate(${winX}, ${winY})">
            ${codeSvgRows}
          </g>
        </g>
      </svg>
    `;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = cardWidth * 2; // Retina 2x scale
      canvas.height = cardHeight * 2;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pngUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${filename.replace(/\.[^/.]+$/, '')}-snippet.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(pngUrl);
      }, 'image/png');
    };

    img.src = url;
  }
}
