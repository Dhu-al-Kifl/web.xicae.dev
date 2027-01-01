/**
 * audio-studio-view-controller.ts - Client controller for Dedicated Audio Studio
 */
import { formatBytes } from './media-detection';
import { SoundSynthesizer } from './audio-synthesizer';
import { getActiveSessionFile } from './session-store';
import {
  decodeAudioFile,
  extractWaveformPeaks,
  renderWaveformToCanvas,
  processAudioData,
  AudioRegionPlayer
} from './audio-processor';
import { transcodeAudioBuffer, type AudioOutputFormat } from './audio-transcoder';
import { calculateSelectionTimes, calculateAudioEstimates } from './audio-studio-controller';

export type AudioTierMode = 'auto' | 'basic' | 'advanced';

export function initAudioStudio(): void {
  const container = document.getElementById('audio-studio-deck');
  if (!container) return;

  const canvas = document.getElementById('audio-waveform-canvas') as HTMLCanvasElement | null;
  const statusBadge = document.getElementById('audio-status-badge');
  const durationLabel = document.getElementById('audio-duration-label');
  const rangeLabel = document.getElementById('audio-range-label');
  const estSizeLabel = document.getElementById('audio-est-size');
  const estSavingsLabel = document.getElementById('audio-est-savings');

  const tabBtns = document.querySelectorAll<HTMLButtonElement>('.audio-tab-btn');
  const panels = {
    auto: document.getElementById('audio-panel-auto'),
    basic: document.getElementById('audio-panel-basic'),
    advanced: document.getElementById('audio-panel-advanced')
  };

  const bitratePills = document.querySelectorAll<HTMLButtonElement>('.bitrate-pill');
  const volumeSlider = document.getElementById('audio-volume-slider') as HTMLInputElement | null;
  const volumeVal = document.getElementById('audio-volume-val');
  const monoToggle = document.getElementById('audio-mono-toggle') as HTMLInputElement | null;
  const fadeInToggle = document.getElementById('audio-fadein-toggle') as HTMLInputElement | null;
  const fadeOutToggle = document.getElementById('audio-fadeout-toggle') as HTMLInputElement | null;
  const normalizeToggle = document.getElementById('audio-norm-toggle') as HTMLInputElement | null;

  const startSlider = document.getElementById('audio-start-slider') as HTMLInputElement | null;
  const endSlider = document.getElementById('audio-end-slider') as HTMLInputElement | null;
  const playBtn = document.getElementById('audio-play-btn') as HTMLButtonElement | null;
  const playBtnText = document.getElementById('audio-play-btn-text');

  const startExportBtn = document.getElementById('audio-export-btn') as HTMLButtonElement | null;
  const quickAutoBtn = document.getElementById('audio-quick-auto-btn') as HTMLButtonElement | null;
  const exportSpinner = document.getElementById('audio-export-spinner');
  const exportText = document.getElementById('audio-export-text');

  const resultCard = document.getElementById('audio-result-card');
  const resultAudio = document.getElementById('audio-result-player') as HTMLAudioElement | null;
  const resultOriginalSize = document.getElementById('audio-result-orig');
  const resultCompSize = document.getElementById('audio-result-comp');
  const resultSavingsBadge = document.getElementById('audio-result-savings');
  const resultDownloadBtn = document.getElementById('audio-result-download') as HTMLAnchorElement | null;

  let currentFile: File | null = null;
  let audioBuffer: AudioBuffer | null = null;
  let waveformPeaks: Float32Array | null = null;
  let currentMode: AudioTierMode = 'auto';
  let bitrateBps = 128000;
  let selectedFormat: AudioOutputFormat = 'mp3';
  let volume = 1.0;
  let startRatio = 0.0;
  let endRatio = 1.0;
  const player = new AudioRegionPlayer();
  let animationId: number | null = null;

  function renderWaveform(playRatio?: number) {
    if (canvas && waveformPeaks) renderWaveformToCanvas(canvas, waveformPeaks, startRatio, endRatio, playRatio);
  }

  function updateEstimates() {
    if (!audioBuffer || !currentFile) return;
    const { durationSec, rangeText } = calculateSelectionTimes(startRatio, endRatio, audioBuffer.duration);
    if (rangeLabel) rangeLabel.textContent = rangeText;
    if (durationLabel) durationLabel.textContent = `${durationSec.toFixed(1)}s`;

    const isMono = Boolean(monoToggle?.checked);
    const { formattedSize, savedPercent } = calculateAudioEstimates(durationSec, bitrateBps, isMono, currentFile.size, selectedFormat);
    if (estSizeLabel) estSizeLabel.textContent = formattedSize;
    if (estSavingsLabel) estSavingsLabel.textContent = `(~${savedPercent}% smaller)`;
  }

  function setMode(mode: AudioTierMode) {
    currentMode = mode;
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-mode') === mode;
      btn.className = match
        ? 'audio-tab-btn min-h-[38px] flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-mono font-medium transition cursor-pointer bg-gradient-to-r from-[#10B981] to-[#f43f5e] text-white shadow-[0_2px_12px_rgba(244,63,94,0.35)]'
        : 'audio-tab-btn min-h-[38px] flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-mono font-medium text-rose-200/60 hover:text-white transition cursor-pointer';
    });
    panels.auto?.classList.toggle('hidden', mode !== 'auto');
    panels.basic?.classList.toggle('hidden', mode !== 'basic');
    panels.advanced?.classList.toggle('hidden', mode !== 'advanced');
    if (mode === 'auto') { bitrateBps = 128000; volume = 1.0; }
    updateEstimates();
  }

  tabBtns.forEach((btn) => btn.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    setMode((btn.getAttribute('data-mode') as AudioTierMode) || 'auto');
  }));

  bitratePills.forEach((pill) => pill.addEventListener('click', () => {
    bitratePills.forEach((p) => {
      p.classList.remove('bg-rose-500/20', 'border-rose-500', 'text-rose-100', 'shadow-[0_0_12px_rgba(244,63,94,0.3)]');
      p.classList.add('bg-white/[0.03]', 'border-rose-500/15', 'text-white');
    });
    pill.classList.add('bg-rose-500/20', 'border-rose-500', 'text-rose-100', 'shadow-[0_0_12px_rgba(244,63,94,0.3)]');
    pill.classList.remove('bg-white/[0.03]', 'border-rose-500/15', 'text-white');
    bitrateBps = parseInt(pill.getAttribute('data-bps') || '128000', 10);
    SoundSynthesizer.playPop();
    updateEstimates();
  }));

  volumeSlider?.addEventListener('input', (e) => {
    const val = parseInt((e.target as HTMLInputElement).value, 10);
    volume = val / 100;
    if (volumeVal) volumeVal.textContent = `${val}%`;
  });

  const formatPills = document.querySelectorAll<HTMLButtonElement>('.audio-format-pill');
  const formatLabel = document.getElementById('audio-format-label');
  formatPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      formatPills.forEach((p) => {
        p.classList.remove('bg-rose-500/20', 'border-rose-500', 'text-rose-100', 'shadow-[0_0_12px_rgba(244,63,94,0.3)]');
        p.classList.add('bg-white/[0.03]', 'border-rose-500/15', 'text-rose-200');
      });
      btn.classList.add('bg-rose-500/20', 'border-rose-500', 'text-rose-100', 'shadow-[0_0_12px_rgba(244,63,94,0.3)]');
      btn.classList.remove('bg-white/[0.03]', 'border-rose-500/15', 'text-rose-200');
      selectedFormat = (btn.getAttribute('data-audio-format') || 'mp3') as AudioOutputFormat;
      if (formatLabel) formatLabel.textContent = `${selectedFormat.toUpperCase()} Selected`;
      updateEstimates();
    });
  });

  const onScrub = () => {
    startRatio = Math.min(parseFloat(startSlider?.value || '0') / 100, endRatio - 0.02);
    endRatio = Math.max(parseFloat(endSlider?.value || '100') / 100, startRatio + 0.02);
    renderWaveform();
    updateEstimates();
  };
  startSlider?.addEventListener('input', onScrub);
  endSlider?.addEventListener('input', onScrub);
  monoToggle?.addEventListener('change', updateEstimates);

  function stopAudition() {
    player.stop();
    if (animationId) cancelAnimationFrame(animationId);
    if (playBtnText) playBtnText.textContent = '▶ Audition';
    renderWaveform();
  }

  playBtn?.addEventListener('click', () => {
    if (!audioBuffer) return;
    if (player.isPlaying()) { stopAudition(); return; }
    SoundSynthesizer.playPop();
    const { startSec, endSec } = calculateSelectionTimes(startRatio, endRatio, audioBuffer.duration);
    if (playBtnText) playBtnText.textContent = '⏸ Pause';
    const startTime = performance.now();
    const duration = endSec - startSec;

    const tick = () => {
      if (!player.isPlaying()) { stopAudition(); return; }
      const elapsed = (performance.now() - startTime) / 1000;
      const curRatio = startRatio + (elapsed / Math.max(0.1, duration)) * (endRatio - startRatio);
      renderWaveform(curRatio);
      if (curRatio <= endRatio) animationId = requestAnimationFrame(tick);
      else stopAudition();
    };
    player.play(audioBuffer, startSec, endSec, stopAudition);
    animationId = requestAnimationFrame(tick);
  });

  async function executeExport() {
    if (!audioBuffer || !currentFile) {
      const fileInput = document.getElementById('media-file-input') as HTMLInputElement | null;
      if (fileInput) fileInput.click();
      return;
    }
    if (startExportBtn?.disabled) return;
    stopAudition();
    SoundSynthesizer.playPop();
    if (startExportBtn) startExportBtn.disabled = true;
    if (quickAutoBtn) quickAutoBtn.disabled = true;
    exportSpinner?.classList.remove('hidden');
    if (exportText) exportText.textContent = 'Processing...';

    try {
      const isAuto = currentMode === 'auto';
      const { startSec, endSec } = calculateSelectionTimes(startRatio, endRatio, audioBuffer.duration);
      const processed = processAudioData(audioBuffer, {
        startTime: startSec,
        endTime: endSec,
        normalize: isAuto ? true : Boolean(normalizeToggle?.checked),
        fadeIn: isAuto ? false : Boolean(fadeInToggle?.checked),
        fadeOut: isAuto ? false : Boolean(fadeOutToggle?.checked),
        monoDownmix: isAuto ? false : Boolean(monoToggle?.checked),
        volume: isAuto ? 1.0 : volume
      });

      const { blob: outBlob, ext: outExt } = await transcodeAudioBuffer(
        processed,
        selectedFormat,
        bitrateBps,
        (percent, stage) => {
          if (exportText) exportText.textContent = `${percent}% ${stage}`;
        }
      );
      const baseName = currentFile.name.replace(/\.[^/.]+$/, '');
      const outBlobUrl = URL.createObjectURL(outBlob);

      resultCard?.classList.remove('hidden');
      if (resultAudio) { resultAudio.src = outBlobUrl; resultAudio.load(); }
      if (resultOriginalSize) resultOriginalSize.textContent = formatBytes(currentFile.size);
      if (resultCompSize) resultCompSize.textContent = formatBytes(outBlob.size);

      const savedPct = Math.max(0, Math.round((1 - outBlob.size / Math.max(1, currentFile.size)) * 100));
      if (resultSavingsBadge) resultSavingsBadge.textContent = savedPct > 0 ? `SAVED ${savedPct}%` : 'OPTIMIZED';
      if (resultDownloadBtn) {
        resultDownloadBtn.href = outBlobUrl;
        resultDownloadBtn.download = `${baseName}_studio.${outExt}`;
      }
      resultCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      SoundSynthesizer.playSuccess();
    } catch (err: any) {
      window.dispatchEvent(new CustomEvent('compress:toast', {
        detail: { message: `Audio processing failed: ${err?.message || 'DSP error'}`, type: 'error' },
        bubbles: true
      }));
    } finally {
      if (startExportBtn) startExportBtn.disabled = false;
      if (quickAutoBtn) quickAutoBtn.disabled = false;
      exportSpinner?.classList.add('hidden');
      if (exportText) exportText.textContent = 'Process & Export';
    }
  }

  startExportBtn?.addEventListener('click', executeExport);
  quickAutoBtn?.addEventListener('click', () => { bitrateBps = 128000; volume = 1.0; executeExport(); });

  async function loadAudio(file: File) {
    currentFile = file;
    container?.classList.remove('hidden');
    if (statusBadge) statusBadge.textContent = 'DECODING...';
    try {
      audioBuffer = await decodeAudioFile(file);
      waveformPeaks = extractWaveformPeaks(audioBuffer, 120);
      if (statusBadge) statusBadge.textContent = `${audioBuffer.numberOfChannels === 1 ? 'MONO' : 'STEREO'} • ${audioBuffer.sampleRate / 1000}kHz`;
      startRatio = 0.0;
      endRatio = 1.0;
      renderWaveform();
      updateEstimates();
    } catch {
      if (statusBadge) statusBadge.textContent = 'FORMAT ERROR';
    }
  }

  window.addEventListener('compress:file-loaded', ((e: CustomEvent) => {
    const { file, category } = e.detail || {};
    if (category === 'audio' && file) loadAudio(file);
  }) as EventListener);

  window.addEventListener('compress:file-removed', () => {
    stopAudition();
    currentFile = null;
    audioBuffer = null;
    waveformPeaks = null;
    if (statusBadge) statusBadge.textContent = 'READY';
    resultCard?.classList.add('hidden');
  });

  getActiveSessionFile().then((file) => {
    if (file && (file.type.startsWith('audio/') || /\.(mp3|wav|m4a|flac|ogg|aac)$/i.test(file.name))) {
      loadAudio(file);
      window.dispatchEvent(new CustomEvent('compress:file-loaded', {
        detail: { file, category: 'audio', ext: (file.name.split('.').pop() || 'mp3').toLowerCase(), size: file.size, name: file.name },
        bubbles: true
      }));
    }
  });
}
