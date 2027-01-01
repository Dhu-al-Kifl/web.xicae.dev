import { describe, it, expect } from 'vitest';
import { optimizeSvg } from '../svg-optimizer';

describe('SVG Optimizer', () => {
  const sampleSvg = `
<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with Inkscape (http://www.inkscape.org/) -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" version="1.1" width="100.0000" height="100.0000">
  <metadata>
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
      <cc:Work rdf:about="" />
    </rdf:RDF>
  </metadata>
  <g inkscape:groupmode="layer" data-name="Layer 1">
    <circle cx="50.5000" cy="50.0000" r="40.0000" fill="#f43f5e" />
  </g>
</svg>
`;

  it('strips XML declaration, comments, editor namespaces, and metadata', () => {
    const result = optimizeSvg(sampleSvg);

    expect(result).toBeDefined();
    expect(result.minifiedSize).toBeLessThan(result.originalSize);
    expect(result.savedPercent).toBeGreaterThan(0);

    // Verify bloat was stripped
    expect(result.minifiedSvg).not.toContain('<?xml');
    expect(result.minifiedSvg).not.toContain('<!-- Created with Inkscape');
    expect(result.minifiedSvg).not.toContain('<metadata>');
    expect(result.minifiedSvg).not.toContain('xmlns:inkscape');
    expect(result.minifiedSvg).not.toContain('data-name="Layer 1"');

    // Verify core elements preserved
    expect(result.minifiedSvg).toContain('<svg');
    expect(result.minifiedSvg).toContain('circle');
    expect(result.minifiedSvg).toContain('fill="#f43f5e"');
    expect(result.blob).toBeInstanceOf(Blob);
    expect(result.blob.type).toBe('image/svg+xml');
  });

  it('strips malicious scripts, event handlers, and javascript URIs for XSS security', () => {
    const maliciousSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" onload="alert('pwned')">
  <script>evilCode()</script>
  <a href="javascript:stealData()">
    <rect width="10" height="10" onclick="alert(1)" />
  </a>
</svg>`;
    const sanitized = optimizeSvg(maliciousSvg);
    expect(sanitized.minifiedSvg).not.toContain('<script');
    expect(sanitized.minifiedSvg).not.toContain('onload');
    expect(sanitized.minifiedSvg).not.toContain('onclick');
    expect(sanitized.minifiedSvg).not.toContain('javascript:');
    expect(sanitized.minifiedSvg).toContain('<rect');
  });
});
