/**
 * hub-qibla-controller.ts
 * Interactive 3D Kaaba Horizon Controller for Regional Hub Pages
 * 60fps Gyroscope / Drag Compass with Haptic Feedback & Fullscreen Routing
 */

export function initHubQiblaStages() {
  const stages = document.querySelectorAll<HTMLElement>('.hub-qibla-stage');
  stages.forEach((stage) => {
    if (stage.dataset.initialized === 'true') return;
    stage.dataset.initialized = 'true';

    const qiblaDeg = parseFloat(stage.dataset.qibla || '0');
    const tape = stage.querySelector<HTMLElement>('.hub-horizon-tape');
    const kaaba = stage.querySelector<HTMLElement>('.hub-kaaba-anchor');
    const leftWing = stage.querySelector<HTMLElement>('.hub-left-wing');
    const leftDeg = stage.querySelector<HTMLElement>('.hub-left-deg');
    const rightWing = stage.querySelector<HTMLElement>('.hub-right-wing');
    const rightDeg = stage.querySelector<HTMLElement>('.hub-right-deg');
    const reticle = stage.querySelector<HTMLElement>('.hub-center-reticle');
    const reticlePip = stage.querySelector<HTMLElement>('.hub-reticle-pip');
    const statusText = stage.querySelector<HTMLElement>('.hub-qibla-status-text');

    if (tape && tape.children.length === 0) {
      const CARDINALS: Record<number, string> = {
        0: 'N', 45: 'NE', 90: 'E', 135: 'SE',
        180: 'S', 225: 'SW', 270: 'W', 315: 'NW'
      };
      for (let deg = 0; deg < 360; deg += 5) {
        const isCard = CARDINALS[deg] !== undefined;
        const isMajor = deg % 15 === 0;
        const tick = document.createElement('div');
        tick.className = `absolute top-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none transition-none will-change-transform ${
          isCard ? 'text-[#FFFFFF] font-bold z-10' : isMajor ? 'text-slate-400' : 'text-slate-600'
        }`;
        tick.dataset.deg = String(deg);
        const barHeight = isCard ? 'h-5 w-[1.5px] bg-[#FFFFFF]' : isMajor ? 'h-3.5 w-[1px] bg-slate-400' : 'h-2 w-[1px] bg-white/20';
        tick.innerHTML = `
          <div class="${barHeight}"></div>
          ${isCard ? `<span class="text-[10px] font-mono-tech mt-1 text-[#10B981]">${CARDINALS[deg]}</span>` : isMajor ? `<span class="text-[8px] font-mono-tech mt-1 text-slate-500">${deg}°</span>` : ''}
        `;
        tape.appendChild(tick);
      }
    }

    let deviceHeading = 0;
    let smoothedHeading = 0;
    let isDragging = false;
    let dragStartX = 0;
    let headingAtDragStart = 0;
    let tapStartTime = 0;
    let didDrag = false;
    let hasVibrated = false;

    function render() {
      const delta = ((((qiblaDeg - smoothedHeading) % 360) + 540) % 360) - 180;
      const absDelta = Math.abs(delta);
      const stageWidth = stage.clientWidth || 340;
      const pxPerDeg = stageWidth / 60;
      const kaabaX = delta * pxPerDeg;

      if (kaaba) {
        kaaba.style.transform = `translate3d(${kaabaX}px, -50%, 0)`;
        kaaba.style.opacity = String(Math.max(0.15, 1 - absDelta / 120));
      }

      if (tape) {
        const ticks = tape.children;
        for (let i = 0; i < ticks.length; i++) {
          const t = ticks[i] as HTMLElement;
          const tDeg = parseInt(t.dataset.deg || '0', 10);
          const tDelta = ((((tDeg - smoothedHeading) % 360) + 540) % 360) - 180;
          const tX = (stageWidth / 2) + (tDelta * pxPerDeg);
          t.style.left = `${tX}px`;
          t.style.display = Math.abs(tDelta) <= 35 ? 'flex' : 'none';
        }
      }

      if (absDelta <= 3.5) {
        if (!hasVibrated && navigator.vibrate) {
          try { navigator.vibrate([50, 30, 50]); hasVibrated = true; } catch (_) {}
        }
        if (leftWing) leftWing.classList.add('opacity-0', '-translate-x-4');
        if (rightWing) rightWing.classList.add('opacity-0', 'translate-x-4');
        if (reticle) reticle.className = 'hub-center-reticle relative w-16 h-16 rounded-full border-2 border-[#10B981] bg-[#10B981]/20 shadow-[0_0_20px_rgba(16,185,129,0.7)] flex items-center justify-center transition-all duration-300 scale-105';
        if (reticlePip) reticlePip.className = 'hub-reticle-pip w-3 h-3 rounded-full bg-[#10B981] shadow-[0_0_12px_#10B981]';
        if (statusText) {
          statusText.textContent = '✨ FACING KAABA! 🕋';
          statusText.className = 'hub-qibla-status-text text-[10px] font-mono-tech font-bold text-[#10B981] bg-[#0A0A0E]/90 px-2.5 py-0.5 rounded-full border border-[#10B981]/50';
        }
      } else {
        hasVibrated = false;
        if (reticle) reticle.className = 'hub-center-reticle relative w-14 h-14 rounded-full border-2 border-dashed border-white/25 flex items-center justify-center transition-all duration-300';
        if (reticlePip) reticlePip.className = 'hub-reticle-pip w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]';
        const deg = Math.round(absDelta);
        if (delta < 0) {
          if (leftDeg) leftDeg.textContent = `${deg}°`;
          if (leftWing) leftWing.classList.remove('opacity-0', '-translate-x-4');
          if (rightWing) rightWing.classList.add('opacity-0', 'translate-x-4');
          if (statusText) {
            statusText.textContent = `Turn Left ${deg}°`;
            statusText.className = 'hub-qibla-status-text text-[10px] font-mono-tech text-slate-300 bg-black/70 px-2 py-0.5 rounded-full border border-white/10';
          }
        } else {
          if (rightDeg) rightDeg.textContent = `${deg}°`;
          if (rightWing) rightWing.classList.remove('opacity-0', 'translate-x-4');
          if (leftWing) leftWing.classList.add('opacity-0', '-translate-x-4');
          if (statusText) {
            statusText.textContent = `Turn Right ${deg}°`;
            statusText.className = 'hub-qibla-status-text text-[10px] font-mono-tech text-slate-300 bg-black/70 px-2 py-0.5 rounded-full border border-white/10';
          }
        }
      }
    }

    function animate() {
      const diff = ((((deviceHeading - smoothedHeading) % 360) + 540) % 360) - 180;
      if (Math.abs(diff) > 0.05) {
        smoothedHeading = (smoothedHeading + diff * 0.18 + 360) % 360;
        render();
      }
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);

    stage.addEventListener('mousedown', (e) => {
      if ((e.target as HTMLElement)?.closest('a')) return;
      isDragging = true;
      dragStartX = e.clientX;
      headingAtDragStart = deviceHeading;
      tapStartTime = Date.now();
      didDrag = false;
      stage.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) didDrag = true;
      deviceHeading = (((headingAtDragStart - dx * 0.35) % 360) + 360) % 360;
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        stage.style.cursor = 'grab';
        if (!didDrag && Date.now() - tapStartTime < 350) {
          if (!(e.target as HTMLElement)?.closest('a')) {
            window.location.href = '/qibla';
          }
        }
      }
    });

    stage.addEventListener('touchstart', (e) => {
      if ((e.target as HTMLElement)?.closest('a')) return;
      if (e.touches.length === 1) {
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        headingAtDragStart = deviceHeading;
        tapStartTime = Date.now();
        didDrag = false;
      }
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - dragStartX;
      if (Math.abs(dx) > 6) didDrag = true;
      deviceHeading = (((headingAtDragStart - dx * 0.35) % 360) + 360) % 360;
    }, { passive: true });

    stage.addEventListener('touchend', () => {
      if (isDragging) {
        isDragging = false;
        if (!didDrag && Date.now() - tapStartTime < 350) {
          if (!(e.target as HTMLElement)?.closest('a')) {
            window.location.href = '/qibla';
          }
        }
      }
    });

    function handleOrientation(e: DeviceOrientationEvent) {
      let heading: number | null = null;
      if ((e as any).webkitCompassHeading !== undefined) {
        heading = (e as any).webkitCompassHeading;
      } else if (e.alpha !== null) {
        const degToRad = Math.PI / 180;
        const a = (e.alpha || 0) * degToRad;
        const b = (e.beta || 0) * degToRad;
        const g = (e.gamma || 0) * degToRad;
        const vX = -Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.sin(g) * Math.sin(b);
        const vY = Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.sin(g) * Math.sin(b);
        heading = (Math.atan2(vX, vY) * (180 / Math.PI) + 360) % 360;
      }
      if (heading !== null && !isNaN(heading)) {
        deviceHeading = (heading + 360) % 360;
      }
    }

    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute' as any, handleOrientation, true);
    } else if ('ondeviceorientation' in window) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    window.addEventListener('resize', render);
    render();
  });
}
