/**
 * stylus/stylus-recipe.ts - Visual, Vector & Mathematical Design Engine
 * Provides deterministic color science (WCAG contrast & palette harmony),
 * KaTeX/LaTeX validation & MathML conversion, and SVG vector diagram generation.
 * Runs in pure Web Standards on Cloudflare Workers edge.
 */

// ==========================================
// 1. COLOR SCIENCE & CONTRAST
// ==========================================

export interface ColorInput {
  color: string;                  // Hex (#RGB, #RRGGBB), rgb(), or hsl()
  backgroundColor?: string;       // Background color for contrast calculation (default: #FFFFFF or #000000)
}

export interface ColorMetrics {
  hex: string;
  rgb: { r: number; g: number; b: number; a: number };
  hsl: { h: number; s: number; l: number };
  luminance: number;              // Relative luminance (0 to 1) per WCAG 2.1
  contrastRatio?: number;         // Contrast ratio against background (1 to 21)
  wcagCompliance?: {
    aaNormalText: boolean;        // >= 4.5:1
    aaLargeText: boolean;         // >= 3.0:1
    aaaNormalText: boolean;       // >= 7.0:1
    aaaLargeText: boolean;        // >= 4.5:1
    uiComponents: boolean;        // >= 3.0:1
    rating: 'FAIL' | 'AA Large Only' | 'AA' | 'AAA';
  };
  harmonics: {
    complementary: string;
    analogous: [string, string];
    triadic: [string, string];
    splitComplementary: [string, string];
    monochromaticShades: string[];
  };
}

// Parse hex/rgb/hsl to normalized RGBA [0-255, 0-255, 0-255, 0-1]
function parseColor(str: string): { r: number; g: number; b: number; a: number } {
  const clean = str.trim().toLowerCase();

  // Hex: #RGB, #RGBA, #RRGGBB, #RRGGBBAA
  if (clean.startsWith('#')) {
    let hex = clean.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex.split('').map(c => c + c).join('');
    }
    const r = parseInt(hex.slice(0, 2), 16) || 0;
    const g = parseInt(hex.slice(2, 4), 16) || 0;
    const b = parseInt(hex.slice(4, 6), 16) || 0;
    const a = hex.length >= 8 ? (parseInt(hex.slice(6, 8), 16) / 255) : 1;
    return { r, g, b, a: Number(a.toFixed(2)) };
  }

  // RGB/RGBA: rgb(255, 255, 255), rgba(255, 255, 255, 0.5)
  const rgbMatch = clean.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/);
  if (rgbMatch) {
    return {
      r: Math.min(255, Math.max(0, parseInt(rgbMatch[1], 10))),
      g: Math.min(255, Math.max(0, parseInt(rgbMatch[2], 10))),
      b: Math.min(255, Math.max(0, parseInt(rgbMatch[3], 10))),
      a: rgbMatch[4] !== undefined ? Math.min(1, Math.max(0, parseFloat(rgbMatch[4]))) : 1
    };
  }

  // HSL: hsl(200, 50%, 50%)
  const hslMatch = clean.match(/^hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%(?:\s*,\s*([\d.]+))?\s*\)$/);
  if (hslMatch) {
    const h = parseInt(hslMatch[1], 10) % 360;
    const s = parseInt(hslMatch[2], 10) / 100;
    const l = parseInt(hslMatch[3], 10) / 100;
    const a = hslMatch[4] !== undefined ? parseFloat(hslMatch[4]) : 1;
    const rgb = hslToRgb(h, s, l);
    return { ...rgb, a };
  }

  // Fallback black
  return { r: 0, g: 0, b: 0, a: 1 };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255)
  };
}

// Relative luminance per WCAG 2.1 specs
function calculateLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

export function analyzeColor(input: ColorInput): ColorMetrics {
  const fg = parseColor(input.color);
  const hex = rgbToHex(fg.r, fg.g, fg.b);
  const hsl = rgbToHsl(fg.r, fg.g, fg.b);
  const fgLum = calculateLuminance(fg.r, fg.g, fg.b);

  let contrastRatio: number | undefined;
  let wcagCompliance: ColorMetrics['wcagCompliance'] | undefined;

  if (input.backgroundColor) {
    const bg = parseColor(input.backgroundColor);
    const bgLum = calculateLuminance(bg.r, bg.g, bg.b);
    const l1 = Math.max(fgLum, bgLum);
    const l2 = Math.min(fgLum, bgLum);
    contrastRatio = Number(((l1 + 0.05) / (l2 + 0.05)).toFixed(2));

    const aaNormal = contrastRatio >= 4.5;
    const aaLarge = contrastRatio >= 3.0;
    const aaaNormal = contrastRatio >= 7.0;
    const aaaLarge = contrastRatio >= 4.5;
    const ui = contrastRatio >= 3.0;

    let rating: 'FAIL' | 'AA Large Only' | 'AA' | 'AAA' = 'FAIL';
    if (aaaNormal) rating = 'AAA';
    else if (aaNormal) rating = 'AA';
    else if (aaLarge) rating = 'AA Large Only';

    wcagCompliance = {
      aaNormalText: aaNormal,
      aaLargeText: aaLarge,
      aaaNormalText: aaaNormal,
      aaaLargeText: aaaLarge,
      uiComponents: ui,
      rating
    };
  }

  // Harmonic Palettes
  const compHsl = hslToRgb((hsl.h + 180) % 360, hsl.s / 100, hsl.l / 100);
  const ana1Hsl = hslToRgb((hsl.h + 30) % 360, hsl.s / 100, hsl.l / 100);
  const ana2Hsl = hslToRgb((hsl.h + 330) % 360, hsl.s / 100, hsl.l / 100);
  const tri1Hsl = hslToRgb((hsl.h + 120) % 360, hsl.s / 100, hsl.l / 100);
  const tri2Hsl = hslToRgb((hsl.h + 240) % 360, hsl.s / 100, hsl.l / 100);
  const sc1Hsl = hslToRgb((hsl.h + 150) % 360, hsl.s / 100, hsl.l / 100);
  const sc2Hsl = hslToRgb((hsl.h + 210) % 360, hsl.s / 100, hsl.l / 100);

  const shades = [15, 30, 50, 70, 85].map(l => {
    const rgb = hslToRgb(hsl.h, hsl.s / 100, l / 100);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  });

  return {
    hex,
    rgb: fg,
    hsl,
    luminance: Number(fgLum.toFixed(4)),
    contrastRatio,
    wcagCompliance,
    harmonics: {
      complementary: rgbToHex(compHsl.r, compHsl.g, compHsl.b),
      analogous: [rgbToHex(ana1Hsl.r, ana1Hsl.g, ana1Hsl.b), rgbToHex(ana2Hsl.r, ana2Hsl.g, ana2Hsl.b)],
      triadic: [rgbToHex(tri1Hsl.r, tri1Hsl.g, tri1Hsl.b), rgbToHex(tri2Hsl.r, tri2Hsl.g, tri2Hsl.b)],
      splitComplementary: [rgbToHex(sc1Hsl.r, sc1Hsl.g, sc1Hsl.b), rgbToHex(sc2Hsl.r, sc2Hsl.g, sc2Hsl.b)],
      monochromaticShades: shades
    }
  };
}

// ==========================================
// 2. LATEX & MATH VALIDATION & PARSER
// ==========================================

export interface LatexParseRequest {
  latex: string;
  format?: 'ascii' | 'mathml' | 'unicode';
}

export interface LatexParseResponse {
  valid: boolean;
  inputLatex: string;
  unicodeMath: string;
  mathml?: string;
  symbolsDetected: string[];
  errors: string[];
}

export function parseLatex(req: LatexParseRequest): LatexParseResponse {
  const raw = (req.latex || '').trim();
  const errors: string[] = [];
  const symbolsDetected: string[] = [];

  // Check balanced braces
  let braceCount = 0;
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '{' && raw[i - 1] !== '\\') braceCount++;
    if (raw[i] === '}' && raw[i - 1] !== '\\') braceCount--;
    if (braceCount < 0) {
      errors.push(`Unmatched closing brace '}' at position ${i}`);
      break;
    }
  }
  if (braceCount > 0) {
    errors.push(`Unclosed opening brace '{' (missing ${braceCount} closing brace)`);
  }

  // Symbol replacement table for Unicode math representation
  const symbolMap: Record<string, string> = {
    '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ', '\\epsilon': 'ε',
    '\\theta': 'θ', '\\lambda': 'λ', '\\mu': 'μ', '\\pi': 'π', '\\sigma': 'σ',
    '\\omega': 'ω', '\\Delta': 'Δ', '\\Sigma': 'Σ', '\\Omega': 'Ω',
    '\\times': '×', '\\div': '÷', '\\pm': '±', '\\leq': '≤', '\\geq': '≥',
    '\\neq': '≠', '\\approx': '≈', '\\infty': '∞', '\\sum': '∑', '\\prod': '∏',
    '\\int': '∫', '\\sqrt': '√', '\\partial': '∂', '\\rightarrow': '→',
    '\\leftarrow': '←', '\\in': '∈', '\\subset': '⊂', '\\forall': '∀', '\\exists': '∃'
  };

  let unicode = raw;
  for (const [cmd, sym] of Object.entries(symbolMap)) {
    if (unicode.includes(cmd)) {
      symbolsDetected.push(cmd);
      const re = new RegExp(cmd.replace(/\\/g, '\\\\') + '(?![a-zA-Z])', 'g');
      unicode = unicode.replace(re, sym);
    }
  }

  // Handle \frac{a}{b} -> (a)/(b)
  unicode = unicode.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');

  // Handle \sqrt{x} -> √(x)
  unicode = unicode.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');

  // Handle exponents x^2 -> x²
  const supMap: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', 'n': 'ⁿ' };
  unicode = unicode.replace(/\^([0-9n+-])/g, (_, ch) => supMap[ch] || `^${ch}`);
  unicode = unicode.replace(/\^\{([0-9n+-]+)\}/g, (_, str) => str.split('').map((c: string) => supMap[c] || c).join(''));

  // Strip remaining backslashes for text formatting
  unicode = unicode.replace(/\\left|\\right/g, '');
  unicode = unicode.replace(/\\,/g, ' ').replace(/\\;/g, '  ').replace(/\\quad/g, '   ');

  // MathML Generation
  const mathml = `<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mtext>${escapeXml(unicode)}</mtext></mrow></math>`;

  return {
    valid: errors.length === 0,
    inputLatex: raw,
    unicodeMath: unicode.trim(),
    mathml: req.format === 'mathml' ? mathml : undefined,
    symbolsDetected,
    errors
  };
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

// ==========================================
// 3. SVG VECTOR DIAGRAM GENERATOR
// ==========================================

export interface DiagramNode {
  id: string;
  label: string;
  subtext?: string;
  shape?: 'rect' | 'rounded' | 'pill' | 'diamond' | 'circle';
  color?: string;                 // Hex accent color
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  style?: 'solid' | 'dashed';
  arrow?: boolean;
}

export interface DiagramRequest {
  title?: string;
  direction?: 'TB' | 'LR';        // Top-to-Bottom or Left-to-Right
  theme?: 'dark' | 'light' | 'blueprint';
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface DiagramResponse {
  svg: string;
  nodeCount: number;
  edgeCount: number;
  viewBox: string;
  width: number;
  height: number;
}

export function generateSvgDiagram(req: DiagramRequest): DiagramResponse {
  const dir = req.direction || 'TB';
  const theme = req.theme || 'dark';
  const nodes = req.nodes || [];
  const edges = req.edges || [];

  const themeColors = {
    dark: { bg: '#0F0F17', cardBg: '#181824', border: '#2E2E42', text: '#FAF4E8', subtext: '#94A3B8', line: '#8B5CF6', arrow: '#8B5CF6' },
    light: { bg: '#F8FAFC', cardBg: '#FFFFFF', border: '#CBD5E1', text: '#0F172A', subtext: '#64748B', line: '#6366F1', arrow: '#6366F1' },
    blueprint: { bg: '#0A192F', cardBg: '#112240', border: '#233554', text: '#64FFDA', subtext: '#8892B0', line: '#64FFDA', arrow: '#64FFDA' }
  }[theme];

  const nodeWidth = 160;
  const nodeHeight = 65;
  const gapX = dir === 'LR' ? 80 : 40;
  const gapY = dir === 'LR' ? 40 : 80;

  // Calculate layout coordinates
  const nodePos: Record<string, { x: number; y: number; width: number; height: number }> = {};
  const cols = dir === 'LR' ? nodes.length : Math.min(3, Math.max(1, nodes.length));
  
  nodes.forEach((node, idx) => {
    let col = 0;
    let row = 0;
    if (dir === 'LR') {
      col = idx;
      row = 0;
    } else {
      col = idx % cols;
      row = Math.floor(idx / cols);
    }
    const x = 50 + col * (nodeWidth + gapX);
    const y = 80 + row * (nodeHeight + gapY);
    nodePos[node.id] = { x, y, width: nodeWidth, height: nodeHeight };
  });

  const maxX = Math.max(...Object.values(nodePos).map(p => p.x + p.width), 400) + 50;
  const maxY = Math.max(...Object.values(nodePos).map(p => p.y + p.height), 200) + 50;

  let svgElements = '';

  // Background rect
  svgElements += `<rect width="${maxX}" height="${maxY}" rx="16" fill="${themeColors.bg}"/>\n`;

  // Title if present
  if (req.title) {
    svgElements += `<text x="50" y="42" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="${themeColors.text}">${escapeXml(req.title)}</text>\n`;
  }

  // Draw Edges / Connections
  edges.forEach(edge => {
    const fromP = nodePos[edge.from];
    const toP = nodePos[edge.to];
    if (!fromP || !toP) return;

    let x1 = 0, y1 = 0, x2 = 0, y2 = 0;
    if (dir === 'LR') {
      x1 = fromP.x + fromP.width;
      y1 = fromP.y + fromP.height / 2;
      x2 = toP.x;
      y2 = toP.y + toP.height / 2;
    } else {
      x1 = fromP.x + fromP.width / 2;
      y1 = fromP.y + fromP.height;
      x2 = toP.x + toP.width / 2;
      y2 = toP.y;
    }

    const strokeDash = edge.style === 'dashed' ? 'stroke-dasharray="5,5"' : '';
    const arrowMarker = edge.arrow !== false ? 'marker-end="url(#arrowhead)"' : '';

    svgElements += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${themeColors.line}" stroke-width="2" ${strokeDash} ${arrowMarker}/>\n`;

    if (edge.label) {
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2 - 6;
      svgElements += `<text x="${midX}" y="${midY}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="${themeColors.subtext}">${escapeXml(edge.label)}</text>\n`;
    }
  });

  // Draw Nodes
  nodes.forEach(node => {
    const pos = nodePos[node.id];
    if (!pos) return;

    const accentColor = node.color || themeColors.border;
    const shape = node.shape || 'rounded';
    const rx = shape === 'pill' ? pos.height / 2 : shape === 'rounded' ? 12 : shape === 'circle' ? pos.height / 2 : 4;

    svgElements += `<g id="node-${node.id}">\n`;
    svgElements += `  <rect x="${pos.x}" y="${pos.y}" width="${pos.width}" height="${pos.height}" rx="${rx}" fill="${themeColors.cardBg}" stroke="${accentColor}" stroke-width="1.8"/>\n`;
    svgElements += `  <text x="${pos.x + pos.width / 2}" y="${pos.y + (node.subtext ? 28 : 38)}" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="13" font-weight="600" fill="${themeColors.text}">${escapeXml(node.label)}</text>\n`;
    if (node.subtext) {
      svgElements += `  <text x="${pos.x + pos.width / 2}" y="${pos.y + 48}" text-anchor="middle" font-family="sans-serif" font-size="10" fill="${themeColors.subtext}">${escapeXml(node.subtext)}</text>\n`;
    }
    svgElements += `</g>\n`;
  });

  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${maxX} ${maxY}" width="${maxX}" height="${maxY}">
  <defs>
    <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="${themeColors.arrow}"/>
    </marker>
  </defs>
  ${svgElements}
</svg>`;

  return {
    svg: fullSvg,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    viewBox: `0 0 ${maxX} ${maxY}`,
    width: maxX,
    height: maxY
  };
}

// ==========================================
// 4. CATMULL-ROM BEZIER INK & STROKE ENGINE
// ==========================================

export interface Point2D {
  x: number;
  y: number;
  pressure?: number;
}

export interface BezierInkRequest {
  points: Point2D[];
  tension?: number;               // 0 to 1, default 0.5 (Catmull-Rom)
  strokeWidth?: number;           // base stroke width
  strokeColor?: string;
  simplifyTolerance?: number;     // Douglas-Peucker epsilon (default: 1.5)
}

export interface BezierInkResponse {
  svgPathData: string;
  svgElement: string;
  originalPointCount: number;
  simplifiedPointCount: number;
  pointReductionPct: number;
  totalLengthApprox: number;
}

export function calculateBezierInkPath(req: BezierInkRequest): BezierInkResponse {
  const origPoints = req.points || [];
  if (origPoints.length < 2) {
    const single = origPoints[0] || { x: 0, y: 0 };
    return {
      svgPathData: `M ${single.x} ${single.y} Z`,
      svgElement: `<path d="M ${single.x} ${single.y} Z" fill="none" stroke="${req.strokeColor || '#8B5CF6'}" stroke-width="${req.strokeWidth || 3}"/>`,
      originalPointCount: origPoints.length,
      simplifiedPointCount: origPoints.length,
      pointReductionPct: 0,
      totalLengthApprox: 0
    };
  }

  // 1. Simplify points using Douglas-Peucker
  const epsilon = req.simplifyTolerance || 1.5;
  const simplified = simplifyDouglasPeucker(origPoints, epsilon);

  // 2. Catmull-Rom to Cubic Bezier Conversion
  const tension = req.tension !== undefined ? req.tension : 0.5;
  let pathData = `M ${simplified[0].x.toFixed(2)} ${simplified[0].y.toFixed(2)}`;
  let totalLen = 0;

  for (let i = 0; i < simplified.length - 1; i++) {
    const p0 = i > 0 ? simplified[i - 1] : simplified[i];
    const p1 = simplified[i];
    const p2 = simplified[i + 1];
    const p3 = i < simplified.length - 2 ? simplified[i + 2] : p2;

    const cp1x = p1.x + (p2.x - p0.x) * tension / 3;
    const cp1y = p1.y + (p2.y - p0.y) * tension / 3;
    const cp2x = p2.x - (p3.x - p1.x) * tension / 3;
    const cp2y = p2.y - (p3.y - p1.y) * tension / 3;

    pathData += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    totalLen += Math.hypot(p2.x - p1.x, p2.y - p1.y);
  }

  const reduction = Math.round(((origPoints.length - simplified.length) / Math.max(1, origPoints.length)) * 100);
  const color = req.strokeColor || '#8B5CF6';
  const width = req.strokeWidth || 3;

  return {
    svgPathData: pathData,
    svgElement: `<path d="${pathData}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`,
    originalPointCount: origPoints.length,
    simplifiedPointCount: simplified.length,
    pointReductionPct: Math.max(0, reduction),
    totalLengthApprox: Math.round(totalLen * 10) / 10
  };
}

function simplifyDouglasPeucker(points: Point2D[], sqTolerance: number): Point2D[] {
  if (points.length <= 2) return points;

  let maxSqDist = 0;
  let index = 0;
  const p1 = points[0];
  const p2 = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const sqDist = getSqSegmentDistance(points[i], p1, p2);
    if (sqDist > maxSqDist) {
      index = i;
      maxSqDist = sqDist;
    }
  }

  if (maxSqDist > sqTolerance * sqTolerance) {
    const left = simplifyDouglasPeucker(points.slice(0, index + 1), sqTolerance);
    const right = simplifyDouglasPeucker(points.slice(index), sqTolerance);
    return left.slice(0, left.length - 1).concat(right);
  } else {
    return [p1, p2];
  }
}

function getSqSegmentDistance(p: Point2D, p1: Point2D, p2: Point2D): number {
  let x = p1.x;
  let y = p1.y;
  let dx = p2.x - x;
  let dy = p2.y - y;

  if (dx !== 0 || dy !== 0) {
    const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = p2.x;
      y = p2.y;
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }

  dx = p.x - x;
  dy = p.y - y;
  return dx * dx + dy * dy;
}

// ==========================================
// 5. ACCESSIBLE UI THEME GENERATOR
// ==========================================

export interface AccessibleThemeRequest {
  brandColor: string;
}

export interface AccessibleThemeResponse {
  brandColor: string;
  darkTheme: {
    background: string;
    cardSurface: string;
    border: string;
    textPrimary: string;
    textMuted: string;
    accent: string;
    contrastRatio: number;
    wcagRating: string;
  };
  lightTheme: {
    background: string;
    cardSurface: string;
    border: string;
    textPrimary: string;
    textMuted: string;
    accent: string;
    contrastRatio: number;
    wcagRating: string;
  };
  cssVariablesSnippet: string;
}

export function generateAccessibleThemePalette(req: AccessibleThemeRequest): AccessibleThemeResponse {
  const brand = analyzeColor({ color: req.brandColor, backgroundColor: '#0F0F17' });
  const brandHex = brand.hex;

  // Dark Theme
  const darkBg = '#0B0B12';
  const darkSurface = '#141420';
  const darkBorder = '#252538';
  const darkText = '#F8FAFC';
  const darkMuted = '#94A3B8';
  const darkContrast = analyzeColor({ color: darkText, backgroundColor: darkBg }).contrastRatio || 15;

  // Light Theme
  const lightBg = '#F8FAFC';
  const lightSurface = '#FFFFFF';
  const lightBorder = '#E2E8F0';
  const lightText = '#0F172A';
  const lightMuted = '#64748B';
  const lightContrast = analyzeColor({ color: lightText, backgroundColor: lightBg }).contrastRatio || 15;

  const css = `:root {
  --color-brand: ${brandHex};
  --color-bg: ${lightBg};
  --color-surface: ${lightSurface};
  --color-border: ${lightBorder};
  --color-text-primary: ${lightText};
  --color-text-muted: ${lightMuted};
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: ${darkBg};
    --color-surface: ${darkSurface};
    --color-border: ${darkBorder};
    --color-text-primary: ${darkText};
    --color-text-muted: ${darkMuted};
  }
}`;

  return {
    brandColor: brandHex,
    darkTheme: {
      background: darkBg,
      cardSurface: darkSurface,
      border: darkBorder,
      textPrimary: darkText,
      textMuted: darkMuted,
      accent: brandHex,
      contrastRatio: darkContrast,
      wcagRating: darkContrast >= 7.0 ? 'AAA' : 'AA'
    },
    lightTheme: {
      background: lightBg,
      cardSurface: lightSurface,
      border: lightBorder,
      textPrimary: lightText,
      textMuted: lightMuted,
      accent: brandHex,
      contrastRatio: lightContrast,
      wcagRating: lightContrast >= 7.0 ? 'AAA' : 'AA'
    },
    cssVariablesSnippet: css
  };
}


// ==========================================
// 6. PRE-BAKED VECTOR DIAGRAM TEMPLATES
// ==========================================

export interface DiagramTemplateRequest {
  template: 'rag_ai_pipeline' | 'oauth2_login_flow' | 'microservices_architecture' | 'ci_cd_deployment_pipeline' | 'agent_mcp_mesh';
  direction?: 'TB' | 'LR';
  theme?: 'dark' | 'light' | 'blueprint';
}

export interface DiagramTemplateResponse {
  template: string;
  title: string;
  direction: 'TB' | 'LR';
  theme: string;
  nodeCount: number;
  edgeCount: number;
  svg: string;
  mermaidSyntax: string;
  nodes: { id: string; label: string; subtext?: string; shape?: 'rect' | 'rounded' | 'pill' | 'circle'; color?: string }[];
  edges: { from: string; to: string; label?: string; style?: 'solid' | 'dashed'; arrow?: boolean }[];
}

export function generateDiagramTemplate(req: DiagramTemplateRequest): DiagramTemplateResponse {
  const t = req.template || 'rag_ai_pipeline';
  const dir = req.direction || 'LR';
  const theme = req.theme || 'dark';

  let title = 'RAG AI Retrieval & Generation Pipeline';
  let nodes: { id: string; label: string; subtext?: string; shape?: 'rect' | 'rounded' | 'pill' | 'circle'; color?: string }[] = [];
  let edges: { from: string; to: string; label?: string; style?: 'solid' | 'dashed'; arrow?: boolean }[] = [];

  if (t === 'oauth2_login_flow') {
    title = 'OAuth2 & OIDC Authentication Flow';
    nodes = [
      { id: 'browser', label: 'Client App', subtext: 'React SPA / Mobile', shape: 'pill', color: '#3B82F6' },
      { id: 'auth_gate', label: 'Auth Gateway', subtext: 'Edge Reverse Proxy', shape: 'rounded', color: '#F59E0B' },
      { id: 'idp', label: 'Identity Provider', subtext: 'OAuth2 / OIDC Server', shape: 'rect', color: '#8B5CF6' },
      { id: 'token', label: 'Token Issuer', subtext: 'RS256 JWT Signed', shape: 'rounded', color: '#10B981' },
      { id: 'resource', label: 'Protected API', subtext: 'Resource Server', shape: 'rect', color: '#EC4899' }
    ];
    edges = [
      { from: 'browser', to: 'auth_gate', label: '1. GET /login' },
      { from: 'auth_gate', to: 'idp', label: '2. Auth Code' },
      { from: 'idp', to: 'token', label: '3. Grant Exchange' },
      { from: 'token', to: 'auth_gate', label: '4. Bearer JWT' },
      { from: 'auth_gate', to: 'resource', label: '5. Authorized API' }
    ];
  } else if (t === 'agent_mcp_mesh') {
    title = 'Autonomous Agent MCP Edge Architecture';
    nodes = [
      { id: 'agent', label: 'Autonomous Agent', subtext: 'Cursor / Claude / Copilot', shape: 'pill', color: '#8B5CF6' },
      { id: 'tollbooth', label: 'Streamable MCP API', subtext: 'api.xicae.dev', shape: 'rect', color: '#3B82F6' },
      { id: 'x402', label: 'x402 Micropayments', subtext: 'Base USDC Settlement', shape: 'rounded', color: '#10B981' },
      { id: 'miqat_mcp', label: 'Miqat Celestial MCP', subtext: '/mcp/miqat', shape: 'rounded', color: '#F59E0B' },
      { id: 'compress_mcp', label: 'Media Compression MCP', subtext: '/mcp/compress', shape: 'rounded', color: '#EC4899' },
      { id: 'weboffice_mcp', label: 'WebOffice Matrix MCP', subtext: '/mcp/weboffice', shape: 'rounded', color: '#06B6D4' }
    ];
    edges = [
      { from: 'agent', to: 'tollbooth', label: 'POST /mcp (JSON-RPC)' },
      { from: 'tollbooth', to: 'x402', label: 'HTTP 402 Verification' },
      { from: 'tollbooth', to: 'miqat_mcp', label: 'Route Prayer Math' },
      { from: 'tollbooth', to: 'compress_mcp', label: 'Route Video/Audio' },
      { from: 'tollbooth', to: 'weboffice_mcp', label: 'Route Grid Formulas' }
    ];
  } else if (t === 'microservices_architecture') {
    title = 'Edge Microservices Architecture';
    nodes = [
      { id: 'client', label: 'Client Apps', subtext: 'Web / Mobile PWA', shape: 'pill', color: '#3B82F6' },
      { id: 'api_gw', label: 'Edge API Gateway', subtext: 'Cloudflare Worker', shape: 'rect', color: '#8B5CF6' },
      { id: 'user_svc', label: 'User Service', subtext: 'Auth & Profile', shape: 'rect', color: '#10B981' },
      { id: 'billing_svc', label: 'Billing Service', subtext: 'Micro-settlement', shape: 'rect', color: '#EC4899' },
      { id: 'primary_db', label: 'Primary Database', subtext: 'Distributed SQL', shape: 'rect', color: '#06B6D4' }
    ];
    edges = [
      { from: 'client', to: 'api_gw', label: 'HTTPS JSON' },
      { from: 'api_gw', to: 'user_svc', label: 'Internal RPC' },
      { from: 'api_gw', to: 'billing_svc', label: 'Internal RPC' },
      { from: 'user_svc', to: 'primary_db', label: 'Queries' },
      { from: 'billing_svc', to: 'primary_db', label: 'Transactions' }
    ];
  } else if (t === 'ci_cd_deployment_pipeline') {
    title = 'Automated CI/CD Edge Deployment Pipeline';
    nodes = [
      { id: 'git', label: 'Git Push', subtext: 'main branch commit', shape: 'pill', color: '#3B82F6' },
      { id: 'linter', label: 'Typecheck & Lint', subtext: 'tsc --noEmit', shape: 'rounded', color: '#F59E0B' },
      { id: 'test_runner', label: 'Automated Tests', subtext: 'Edge Unit Verification', shape: 'rounded', color: '#10B981' },
      { id: 'builder', label: 'Production Build', subtext: 'Wrangler Bundle', shape: 'rect', color: '#8B5CF6' },
      { id: 'edge_deploy', label: 'Edge Deployment', subtext: 'Cloudflare Network', shape: 'pill', color: '#EC4899' }
    ];
    edges = [
      { from: 'git', to: 'linter', label: 'Trigger Pipeline' },
      { from: 'linter', to: 'test_runner', label: 'Clean Code' },
      { from: 'test_runner', to: 'builder', label: 'Tests Pass' },
      { from: 'builder', to: 'edge_deploy', label: 'Deploy Globally' }
    ];
  } else {
    // rag_ai_pipeline
    title = 'RAG AI Retrieval & Generation Pipeline';
    nodes = [
      { id: 'user', label: 'User Prompt', subtext: 'Natural Query', shape: 'pill', color: '#3B82F6' },
      { id: 'embed', label: 'Embedding Model', subtext: 'Dense Vectorizer', shape: 'rounded', color: '#8B5CF6' },
      { id: 'vector_db', label: 'Hybrid Vector DB', subtext: 'Dense + BM25 Search', shape: 'rect', color: '#10B981' },
      { id: 'rerank', label: 'Context Reranker', subtext: 'Cross-Encoder', shape: 'rounded', color: '#F59E0B' },
      { id: 'llm', label: 'LLM Reasoning', subtext: 'Inference Engine', shape: 'rect', color: '#EC4899' },
      { id: 'response', label: 'Streaming Reply', subtext: 'Streamable HTTP SSE', shape: 'pill', color: '#3B82F6' }
    ];
    edges = [
      { from: 'user', to: 'embed', label: 'Text Input' },
      { from: 'embed', to: 'vector_db', label: 'Query Vector' },
      { from: 'vector_db', to: 'rerank', label: 'Top 25 Chunks' },
      { from: 'rerank', to: 'llm', label: 'Top 3 Chunks' },
      { from: 'llm', to: 'response', label: 'Generated Answer' }
    ];
  }

  // Render SVG using generateSvgDiagram
  const diagramResult = generateSvgDiagram({
    title,
    direction: dir,
    theme: theme as any,
    nodes,
    edges
  });

  // Generate Mermaid markdown syntax
  const mmDir = dir === 'LR' ? 'graph LR' : 'graph TD';
  const mmLines = [mmDir];
  nodes.forEach(n => {
    mmLines.push(`  ${n.id}["${n.label}${n.subtext ? ' (' + n.subtext + ')' : ''}"]`);
  });
  edges.forEach(e => {
    mmLines.push(`  ${e.from} -->|${e.label || ''}| ${e.to}`);
  });
  const mermaidSyntax = mmLines.join('\n');

  return {
    template: t,
    title,
    direction: dir,
    theme,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    svg: diagramResult.svg,
    mermaidSyntax,
    nodes,
    edges
  };
}


// ==========================================
// 7. DIRECT MERMAID MARKDOWN TO VECTOR SVG
// ==========================================

export interface MermaidRenderRequest {
  mermaidCode: string;
  theme?: 'dark' | 'light' | 'blueprint';
  title?: string;
}

export interface MermaidRenderResponse {
  title: string;
  direction: 'TB' | 'LR';
  theme: string;
  nodeCount: number;
  edgeCount: number;
  svg: string;
  nodes: { id: string; label: string; subtext?: string; shape: 'rect' | 'rounded' | 'pill' | 'circle'; color?: string }[];
  edges: { from: string; to: string; label?: string; style?: 'solid' | 'dashed'; arrow?: boolean }[];
}

export function renderMermaidToSvg(req: MermaidRenderRequest): MermaidRenderResponse {
  const raw = (req.mermaidCode || '').trim();
  const theme = req.theme || 'dark';
  const customTitle = req.title || 'Vector Flowchart Diagram';

  // Strip ```mermaid and ``` fences if present
  let cleanCode = raw;
  if (cleanCode.startsWith('```')) {
    const lines = cleanCode.split('\n');
    if (lines[0].startsWith('```')) lines.shift();
    if (lines[lines.length - 1].startsWith('```')) lines.pop();
    cleanCode = lines.join('\n').trim();
  }

  const lines = cleanCode.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('%%'));
  let dir: 'TB' | 'LR' = 'LR';
  const nodesMap = new Map<string, { id: string; label: string; subtext?: string; shape: 'rect' | 'rounded' | 'pill' | 'circle'; color?: string }>();
  const edges: { from: string; to: string; label?: string; style?: 'solid' | 'dashed'; arrow?: boolean }[] = [];

  for (const line of lines) {
    if (line.match(/^(?:graph|flowchart)\s+(TD|TB|LR|RL)/i)) {
      const d = line.match(/^(?:graph|flowchart)\s+(TD|TB|LR|RL)/i)![1].toUpperCase();
      dir = (d === 'TD' || d === 'TB') ? 'TB' : 'LR';
      continue;
    }

    // Parse edge lines e.g. A[User] -->|auth| B(Server) or A --> B
    const edgeMatch = line.match(/^([a-zA-Z0-9_-]+)(?:\[["']?(.*?)["']?\]|\(["']?(.*?)["']?\)|\(\(["']?(.*?)["']?\)\)|\{\{(.*?)\}\})?\s*(-->|--|-.->|-\.->)\s*(?:\|(.*?)\|)?\s*([a-zA-Z0-9_-]+)(?:\[["']?(.*?)["']?\]|\(["']?(.*?)["']?\)|\(\(["']?(.*?)["']?\)\)|\{\{(.*?)\}\})?/);
    if (edgeMatch) {
      const fromId = edgeMatch[1];
      const fromLabel = edgeMatch[2] || edgeMatch[3] || edgeMatch[4] || edgeMatch[5] || fromId;
      const arrowOp = edgeMatch[6];
      const edgeLabel = edgeMatch[7]?.trim();
      const toId = edgeMatch[8];
      const toLabel = edgeMatch[9] || edgeMatch[10] || edgeMatch[11] || edgeMatch[12] || toId;

      if (!nodesMap.has(fromId)) {
        nodesMap.set(fromId, { id: fromId, label: fromLabel, shape: edgeMatch[3] ? 'pill' : edgeMatch[4] ? 'circle' : 'rounded' });
      } else if (fromLabel !== fromId) {
        nodesMap.get(fromId)!.label = fromLabel;
      }

      if (!nodesMap.has(toId)) {
        nodesMap.set(toId, { id: toId, label: toLabel, shape: edgeMatch[10] ? 'pill' : edgeMatch[11] ? 'circle' : 'rounded' });
      } else if (toLabel !== toId) {
        nodesMap.get(toId)!.label = toLabel;
      }

      edges.push({
        from: fromId,
        to: toId,
        label: edgeLabel || undefined,
        style: arrowOp.includes('.') ? 'dashed' : 'solid',
        arrow: arrowOp.includes('>')
      });
      continue;
    }

    // Standalone node definitions e.g. A["My Label"] or B(Database)
    const nodeMatch = line.match(/^([a-zA-Z0-9_-]+)\s*(?:\[["']?(.*?)["']?\]|\(["']?(.*?)["']?\)|\(\(["']?(.*?)["']?\)\))/);
    if (nodeMatch) {
      const id = nodeMatch[1];
      const label = nodeMatch[2] || nodeMatch[3] || nodeMatch[4] || id;
      const shape = nodeMatch[4] ? 'circle' : nodeMatch[3] ? 'pill' : 'rounded';
      nodesMap.set(id, { id, label, shape });
    }
  }

  const nodes = Array.from(nodesMap.values());
  const diagramResult = generateSvgDiagram({
    title: customTitle,
    direction: dir,
    theme: theme as any,
    nodes,
    edges
  });

  return {
    title: customTitle,
    direction: dir,
    theme,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    svg: diagramResult.svg,
    nodes,
    edges
  };
}
