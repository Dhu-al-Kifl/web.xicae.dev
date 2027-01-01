/**
 * video-trimmer.ts - Controller for VideoTrimmer scrubber, dual handles, and preview
 */

import { SoundSynthesizer } from './audio-synthesizer';
import { secondsToTimecode, timecodeToSeconds } from './timecode';

export interface TrimmerDOMElements {
  modal: HTMLElement | null;
  video: HTMLVideoElement | null;
  track: HTMLElement | null;
  range: HTMLElement | null;
  playhead: HTMLElement | null;
  handleStart: HTMLElement | null;
  handleEnd: HTMLElement | null;
  startInput: HTMLInputElement | null;
  endInput: HTMLInputElement | null;
  activeRangeLabel: HTMLElement | null;
  durationReadout: HTMLElement | null;
  savingsReadout: HTMLElement | null;
  currentTimeLabel: HTMLElement | null;
  playIcon: HTMLElement | null;
  playText: HTMLElement | null;
}

export class VideoTrimmerController {
  private dom: TrimmerDOMElements;
  private totalDuration = 0;
  private startTime = 0;
  private endTime = 0;
  private activeDragHandle: 'start' | 'end' | null = null;

  constructor(dom: TrimmerDOMElements) {
    this.dom = dom;
    this.bindEvents();
  }

  public openModal(): void {
    if (!this.dom.modal) return;
    this.dom.modal.classList.remove('opacity-0', 'pointer-events-none');
    SoundSynthesizer.playPop();
  }

  public closeModal(): void {
    if (!this.dom.modal) return;
    this.dom.modal.classList.add('opacity-0', 'pointer-events-none');
    if (this.dom.video) this.dom.video.pause();
  }

  public setVideoSrc(url: string): void {
    if (this.dom.video) {
      this.dom.video.src = url;
    }
  }

  public applyTrim(): void {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');

    window.dispatchEvent(new CustomEvent('compress:trim-applied', {
      detail: {
        startTime: this.startTime,
        endTime: this.endTime,
        duration: Math.max(0.1, this.endTime - this.startTime)
      },
      bubbles: true
    }));

    this.closeModal();
  }

  public resetTrim(): void {
    this.startTime = 0;
    this.endTime = this.totalDuration;
    if (this.dom.video) this.dom.video.currentTime = 0;
    this.updateUI();
  }

  public togglePlay(): void {
    const video = this.dom.video;
    if (!video) return;
    if (video.paused) {
      video.currentTime = this.startTime;
      video.play();
      if (this.dom.playIcon) this.dom.playIcon.textContent = '❚❚';
      if (this.dom.playText) this.dom.playText.textContent = 'PAUSE';
    } else {
      video.pause();
      if (this.dom.playIcon) this.dom.playIcon.textContent = '▶';
      if (this.dom.playText) this.dom.playText.textContent = 'PREVIEW CLIP';
    }
  }

  private updateUI(): void {
    if (this.totalDuration <= 0) return;
    const startPct = Math.max(0, Math.min(100, (this.startTime / this.totalDuration) * 100));
    const endPct = Math.max(0, Math.min(100, (this.endTime / this.totalDuration) * 100));

    if (this.dom.handleStart) this.dom.handleStart.style.left = `${startPct}%`;
    if (this.dom.handleEnd) this.dom.handleEnd.style.left = `${endPct}%`;
    if (this.dom.range) {
      this.dom.range.style.left = `${startPct}%`;
      this.dom.range.style.width = `${Math.max(0, endPct - startPct)}%`;
    }

    if (this.dom.startInput) this.dom.startInput.value = secondsToTimecode(this.startTime);
    if (this.dom.endInput) this.dom.endInput.value = secondsToTimecode(this.endTime);
    if (this.dom.activeRangeLabel) {
      this.dom.activeRangeLabel.textContent = `${secondsToTimecode(this.startTime)} ➔ ${secondsToTimecode(this.endTime)}`;
    }

    const trimmedDuration = Math.max(0, this.endTime - this.startTime);
    if (this.dom.durationReadout) {
      this.dom.durationReadout.textContent = `Trim Duration: ${trimmedDuration.toFixed(1)}s (Orig: ${this.totalDuration.toFixed(1)}s)`;
    }

    if (this.dom.savingsReadout) {
      const savedRatio = this.totalDuration > 0 ? (1 - trimmedDuration / this.totalDuration) : 0;
      const pct = Math.max(0, Math.round(savedRatio * 100));
      this.dom.savingsReadout.textContent = `Estimated Savings: ~${pct}%`;
    }
  }

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.activeDragHandle || !this.dom.track || this.totalDuration <= 0) return;
    const rect = this.dom.track.getBoundingClientRect();
    const clampedX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const targetSec = (clampedX / rect.width) * this.totalDuration;

    if (this.activeDragHandle === 'start') {
      this.startTime = Math.max(0, Math.min(targetSec, this.endTime - 0.1));
      if (this.dom.video) this.dom.video.currentTime = this.startTime;
    } else {
      this.endTime = Math.min(this.totalDuration, Math.max(targetSec, this.startTime + 0.1));
      if (this.dom.video) this.dom.video.currentTime = this.endTime;
    }
    this.updateUI();
  };

  private stopDrag = (): void => {
    this.activeDragHandle = null;
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.stopDrag);
  };

  private bindEvents(): void {
    this.dom.handleStart?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.activeDragHandle = 'start';
      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('pointerup', this.stopDrag);
    });

    this.dom.handleEnd?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.activeDragHandle = 'end';
      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('pointerup', this.stopDrag);
    });

    this.dom.track?.addEventListener('click', (e) => {
      if (this.activeDragHandle || !this.dom.track || this.totalDuration <= 0) return;
      const rect = this.dom.track.getBoundingClientRect();
      const clickSec = ((e.clientX - rect.left) / rect.width) * this.totalDuration;
      if (this.dom.video) this.dom.video.currentTime = clickSec;
    });

    this.dom.video?.addEventListener('timeupdate', () => {
      const vid = this.dom.video;
      if (!vid || this.totalDuration <= 0) return;
      if (this.dom.playhead) {
        this.dom.playhead.style.left = `${(vid.currentTime / this.totalDuration) * 100}%`;
      }
      if (this.dom.currentTimeLabel) {
        this.dom.currentTimeLabel.textContent = `${secondsToTimecode(vid.currentTime)} / ${secondsToTimecode(this.totalDuration)}`;
      }
      if (!vid.paused && vid.currentTime >= this.endTime) {
        vid.currentTime = this.startTime;
      }
    });

    this.dom.video?.addEventListener('loadedmetadata', () => {
      if (this.dom.video) {
        this.totalDuration = this.dom.video.duration || 10;
        this.startTime = 0;
        this.endTime = this.totalDuration;
        this.updateUI();
      }
    });

    this.dom.startInput?.addEventListener('change', () => {
      if (!this.dom.startInput) return;
      this.startTime = Math.max(0, Math.min(timecodeToSeconds(this.dom.startInput.value), this.endTime - 0.1));
      if (this.dom.video) this.dom.video.currentTime = this.startTime;
      this.updateUI();
    });

    this.dom.endInput?.addEventListener('change', () => {
      if (!this.dom.endInput) return;
      this.endTime = Math.min(this.totalDuration, Math.max(timecodeToSeconds(this.dom.endInput.value), this.startTime + 0.1));
      if (this.dom.video) this.dom.video.currentTime = this.endTime;
      this.updateUI();
    });
  }
}
