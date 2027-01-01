/**
 * Atmospheric Moon Events Controller — WebCode IDE (< 250 lines)
 * Manages 5 real astronomical lunar events: Full, Half, Blood, Dark, and Solar Eclipse.
 * Real telescope photographic lunar topography with Web Audio synthesis (zero MP3s).
 */

import { CalmingAudioSynthesizer } from './weatherAudio';

export { CalmingAudioSynthesizer } from './weatherAudio';
export type MoonEvent = 'full' | 'half' | 'blood' | 'dark' | 'eclipse';

export class WeatherAtmosphereController {
  private static instance: WeatherAtmosphereController;
  private audio = new CalmingAudioSynthesizer();
  private currentState: MoonEvent = 'full';
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Array<{ x: number; y: number; speed: number; size: number; opacity: number; sway: number }> = [];
  private animId: number | null = null;
  private autoCycleTimer: number | null = null;

  static init() {
    if (!this.instance) {
      this.instance = new WeatherAtmosphereController();
    }
    this.instance.setup();
    (window as any).cycleWeather = () => this.instance.cycleNextWeather(true);
    return this.instance;
  }

  private setup() {
    const sunBtn = document.getElementById('landscape-sun-btn');
    this.canvas = document.getElementById('weather-fx-canvas') as HTMLCanvasElement;
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
      this.resizeCanvas();
      window.addEventListener('resize', () => this.resizeCanvas());
    }

    const valid: MoonEvent[] = ['full', 'half', 'blood', 'dark', 'eclipse'];
    const raw = localStorage.getItem('webcode_season') as MoonEvent;
    const initial = valid.includes(raw) ? raw : 'full';
    this.setWeather(initial, false);

    const triggerCycle = (e?: Event) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      this.cycleNextWeather(true);
    };

    if (sunBtn) {
      sunBtn.onclick = triggerCycle;
    }
    const sunContainer = document.getElementById('landscape-sun-container');
    if (sunContainer) {
      sunContainer.onclick = (e: Event) => {
        if (e.target === sunContainer) triggerCycle(e);
      };
    }

    // Organic slow atmospheric transition every 32 seconds
    if (this.autoCycleTimer) clearInterval(this.autoCycleTimer);
    this.autoCycleTimer = window.setInterval(() => {
      this.cycleNextWeather(false);
    }, 32000);
  }

  private resizeCanvas() {
    if (this.canvas) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
  }

  cycleNextWeather(playSound = false) {
    const sequence: MoonEvent[] = ['full', 'half', 'blood', 'dark', 'eclipse'];
    const nextIdx = (sequence.indexOf(this.currentState) + 1) % sequence.length;
    this.setWeather(sequence[nextIdx], playSound);
  }

  setWeather(state: MoonEvent, playSound = false) {
    this.currentState = state;
    try {
      localStorage.setItem('webcode_season', state);
    } catch {}

    document.documentElement.dataset.season = state;

    const moonImg = document.getElementById('moon-photoreal-img') as SVGImageElement | null;
    const moonCorona = document.getElementById('moon-corona-glow');
    const moonShadow = document.getElementById('moon-phase-shadow');
    const coronalRing = document.getElementById('moon-coronal-ring');

    if (state === 'blood') {
      if (playSound) this.audio.playSunsetWarmth();
      if (moonImg) moonImg.style.filter = 'url(#bloodMoonFilter)';
      if (moonCorona) moonCorona.style.background = 'rgba(220, 38, 38, 0.8)';
      moonShadow?.setAttribute('d', 'M50,2 A48,48 0 0,1 50,98 A15,48 0 0,0 50,2 Z');
      moonShadow?.setAttribute('fill-opacity', '0.65');
      if (coronalRing) coronalRing.style.opacity = '0';
      this.startParticles('blood');
    } else if (state === 'half') {
      if (playSound) this.audio.playSnowChime();
      if (moonImg) moonImg.style.filter = 'none';
      if (moonCorona) moonCorona.style.background = 'rgba(148, 163, 184, 0.35)';
      moonShadow?.setAttribute('d', 'M50,2 A48,48 0 0,1 50,98 A1,48 0 0,0 50,2 Z');
      moonShadow?.setAttribute('fill-opacity', '0.88');
      if (coronalRing) coronalRing.style.opacity = '0';
      this.startParticles('half');
    } else if (state === 'dark') {
      if (playSound) this.audio.playNightTone();
      if (moonImg) moonImg.style.filter = 'brightness(0.08) contrast(1.5)';
      if (moonCorona) moonCorona.style.background = 'rgba(71, 85, 105, 0.2)';
      moonShadow?.setAttribute('d', 'M50,2 A48,48 0 1,1 49.9,2 Z');
      moonShadow?.setAttribute('fill-opacity', '0.85');
      if (coronalRing) coronalRing.style.opacity = '0';
      this.startParticles('dark');
    } else if (state === 'eclipse') {
      if (playSound) this.audio.playCozyThunder();
      if (moonImg) moonImg.style.filter = 'brightness(0)';
      if (moonCorona) moonCorona.style.background = 'rgba(245, 158, 11, 0.85)';
      moonShadow?.setAttribute('d', 'M50,2 A48,48 0 1,1 49.9,2 Z');
      moonShadow?.setAttribute('fill-opacity', '1');
      if (coronalRing) coronalRing.style.opacity = '1';
      this.startParticles('eclipse');
    } else {
      // Full Starlight Moon
      if (playSound) this.audio.playNightTone();
      if (moonImg) moonImg.style.filter = 'none';
      if (moonCorona) moonCorona.style.background = 'rgba(165, 180, 252, 0.45)';
      moonShadow?.setAttribute('d', 'M50,2 A48,48 0 0,1 50,98 A0,48 0 0,0 50,2 Z');
      moonShadow?.setAttribute('fill-opacity', '0');
      if (coronalRing) coronalRing.style.opacity = '0';
      this.startParticles('full');
    }
  }

  private startParticles(type: 'full' | 'half' | 'blood' | 'dark' | 'eclipse') {
    this.stopParticles();
    if (!this.canvas || !this.ctx) return;

    this.particles = [];
    const count = type === 'blood' ? 45 : type === 'eclipse' ? 40 : 30;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        speed: type === 'blood' ? 0.35 + Math.random() * 0.45 : type === 'eclipse' ? 0.8 + Math.random() * 1.2 : 0.25,
        size: type === 'blood' ? 2 + Math.random() * 2.2 : type === 'eclipse' ? 1.5 + Math.random() * 2 : 1.2 + Math.random() * 1.8,
        opacity: Math.random() * 0.7 + 0.3,
        sway: Math.random() * Math.PI * 2
      });
    }

    const render = () => {
      if (!this.ctx || !this.canvas) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (const p of this.particles) {
        if (type === 'blood') {
          this.ctx.fillStyle = `rgba(239, 68, 68, ${p.opacity * 0.6})`;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.ctx.fill();
          p.y -= p.speed;
          p.sway += 0.02;
          p.x += Math.sin(p.sway) * 0.8;
          if (p.y < 0) { p.y = this.canvas.height; p.x = Math.random() * this.canvas.width; }
        } else if (type === 'eclipse') {
          this.ctx.fillStyle = `rgba(245, 158, 11, ${p.opacity * 0.7})`;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.ctx.fill();
          p.y += p.speed * 0.5;
          p.x += (Math.random() - 0.5) * 1.5;
          if (p.y > this.canvas.height) { p.y = 0; p.x = Math.random() * this.canvas.width; }
        } else {
          const color = type === 'dark' ? '148, 163, 184' : '224, 231, 255';
          this.ctx.fillStyle = `rgba(${color}, ${p.opacity * 0.75})`;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.ctx.fill();
          p.opacity = 0.2 + Math.sin(Date.now() * 0.002 + p.x) * 0.6;
        }
      }

      this.animId = requestAnimationFrame(render);
    };

    render();
  }

  private stopParticles() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => WeatherAtmosphereController.init());
  } else {
    WeatherAtmosphereController.init();
  }
  document.addEventListener('astro:page-load', () => WeatherAtmosphereController.init());
}
