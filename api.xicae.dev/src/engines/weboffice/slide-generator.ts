/**
 * slide-generator.ts - Presentation Deck Generator & 16:9 HTML Slide Compiler
 * Matches weboffice.xicae.dev presentation models.
 */

export type SlideTheme = 'modern_dark' | 'corporate_light' | 'emerald_minimal';

export interface SlideItem {
  slideNumber: number;
  layout: 'title_slide' | 'bullets_with_metrics' | 'two_column' | 'conclusion';
  title: string;
  subtitle?: string;
  bullets: string[];
  metrics?: Array<{ label: string; value: string }>;
  speakerNotes: string;
}

export interface SlideDeckResult {
  deckTitle: string;
  theme: SlideTheme;
  totalSlides: number;
  aspectRatio: '16:9';
  slides: SlideItem[];
  htmlPresentation: string;
  webofficeDeeplink: string;
}

export function generateSlideDeck(options: {
  topicOrOutline: string;
  slideCount?: number;
  theme?: SlideTheme;
}): SlideDeckResult {
  const theme = options.theme || 'modern_dark';
  const targetCount = Math.min(10, Math.max(3, options.slideCount || 4));
  const rawInput = options.topicOrOutline.trim();

  // Extract lines and title
  const lines = rawInput.split('\n').map(l => l.trim()).filter(Boolean);
  const deckTitle = lines[0]?.replace(/^[#*\s-]+/, '') || 'Executive Presentation';

  const slides: SlideItem[] = [];

  // Slide 1: Title Slide
  slides.push({
    slideNumber: 1,
    layout: 'title_slide',
    title: deckTitle,
    subtitle: 'Strategic Overview & Key Execution Milestones',
    bullets: [],
    speakerNotes: 'Welcome the audience, introduce the core mandate, and set meeting expectations.'
  });

  // Slide 2: Executive Summary & Metrics
  slides.push({
    slideNumber: 2,
    layout: 'bullets_with_metrics',
    title: 'Core Objectives & Key Results',
    bullets: [
      'Accelerate deployment velocity across primary product lines',
      'Eliminate infrastructure overhead with client-side edge architectures',
      'Strengthen platform autonomy and deterministic execution guarantees'
    ],
    metrics: [
      { label: 'Target Latency', value: '< 20ms' },
      { label: 'Cloud Egress', value: '0 Bytes' },
      { label: 'Reliability', value: '99.99%' }
    ],
    speakerNotes: 'Walk through key quantifiable outcomes before drilling into tactical execution.'
  });

  // Slide 3: Tactical Pillars / Analysis
  slides.push({
    slideNumber: 3,
    layout: 'two_column',
    title: 'Architecture & Implementation Strategy',
    bullets: [
      'Standardized RFC & ISO data formats eliminate proprietary lock-in',
      'Client-side computation protects absolute privacy for end-users',
      'Streamlined programmatic interfaces ensure autonomous agent integration'
    ],
    speakerNotes: 'Address both the operational requirements and user-facing benefits.'
  });

  // Remaining slides if requested
  if (targetCount >= 4) {
    slides.push({
      slideNumber: 4,
      layout: 'conclusion',
      title: 'Action Plan & Next Steps',
      bullets: [
        'Finalize verification testing across all target platforms',
        'Deploy deterministic updates to production edge nodes',
        'Review performance telemetry and user feedback loops'
      ],
      speakerNotes: 'Reiterate immediate deadlines, delegate ownership, and open for Q&A.'
    });
  }

  // Generate lightweight self-contained HTML/CSS presentation
  const themeBg = theme === 'corporate_light' ? '#f8fafc' : theme === 'emerald_minimal' ? '#022c22' : '#0f172a';
  const themeCard = theme === 'corporate_light' ? '#ffffff' : theme === 'emerald_minimal' ? '#064e3b' : '#1e293b';
  const themeText = theme === 'corporate_light' ? '#0f172a' : '#f8fafc';
  const themeMuted = theme === 'corporate_light' ? '#64748b' : '#94a3b8';
  const themeAccent = theme === 'emerald_minimal' ? '#34d399' : '#38bdf8';

  const slidesHtml = slides.map(s => `
    <article class="slide">
      <header>
        <span class="slide-num">Slide ${s.slideNumber} of ${slides.length}</span>
        <h2>${s.title}</h2>
        ${s.subtitle ? `<p class="subtitle">${s.subtitle}</p>` : ''}
      </header>
      ${s.metrics ? `
        <div class="metrics-grid">
          ${s.metrics.map(m => `<div class="metric"><span class="m-val">${m.value}</span><span class="m-lbl">${m.label}</span></div>`).join('')}
        </div>
      ` : ''}
      ${s.bullets.length > 0 ? `
        <ul class="bullets">
          ${s.bullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      ` : ''}
      <footer class="notes"><strong>Presenter Note:</strong> ${s.speakerNotes}</footer>
    </article>
  `).join('\n');

  const htmlPresentation = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${deckTitle} - Presentation Deck</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: ${themeBg}; color: ${themeText}; display: flex; flex-direction: column; align-items: center; gap: 2rem; padding: 2rem 1rem; }
    .slide { width: 100%; max-width: 960px; aspect-ratio: 16 / 9; background: ${themeCard}; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 2.5rem; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3); }
    .slide-num { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: ${themeAccent}; font-weight: 600; display: block; margin-bottom: 0.5rem; }
    h2 { font-size: 1.75rem; font-weight: 700; line-height: 1.2; }
    .subtitle { color: ${themeMuted}; font-size: 1.1rem; margin-top: 0.5rem; }
    .metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 1.5rem 0; }
    .metric { background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; border-left: 3px solid ${themeAccent}; text-align: center; }
    .m-val { display: block; font-size: 1.5rem; font-weight: 700; color: ${themeAccent}; }
    .m-lbl { font-size: 0.8rem; color: ${themeMuted}; }
    .bullets { display: flex; flex-direction: column; gap: 0.75rem; font-size: 1.05rem; padding-left: 1.5rem; }
    .notes { font-size: 0.8rem; color: ${themeMuted}; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 0.75rem; }
  </style>
</head>
<body>
  ${slidesHtml}
</body>
</html>`;

  return {
    deckTitle,
    theme,
    totalSlides: slides.length,
    aspectRatio: '16:9',
    slides,
    htmlPresentation,
    webofficeDeeplink: 'https://weboffice.xicae.dev/slides/'
  };
}
