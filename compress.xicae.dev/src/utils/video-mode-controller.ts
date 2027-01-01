// video-mode-controller.ts - Controller for 3-Tier Video Mode Switcher
import { SoundSynthesizer } from './audio-synthesizer';
import { getCrfDescription, bindChoiceGroup } from './controls-helper';

export function initVideoModeSwitcher(): void {
  const modeTabs = document.querySelectorAll<HTMLButtonElement>('.video-mode-tab');
  const panelAuto = document.getElementById('mode-panel-auto');
  const panelBasic = document.getElementById('mode-panel-basic');
  const panelAdv = document.getElementById('mode-panel-advanced');

  let activeMode: 'auto' | 'basic' | 'advanced' = 'auto';

  // Basic Mode state
  const basicCrfSlider = document.getElementById('basic-crf-slider') as HTMLInputElement | null;
  const basicCrfLabel = document.getElementById('basic-crf-label');
  const basicPresetBtns = document.querySelectorAll<HTMLButtonElement>('.basic-preset-btn');
  const basicClearBtn = document.getElementById('basic-clear-target-btn');
  const basicTargetBadge = document.getElementById('basic-active-target-badge');
  const basicTargetText = document.getElementById('basic-target-text');
  let basicTargetMb: number | null = null;

  const advResBtns = document.querySelectorAll<HTMLButtonElement>('.adv-res-btn');
  const advCodecBtns = document.querySelectorAll<HTMLButtonElement>('.adv-codec-btn');
  const advAudioBtns = document.querySelectorAll<HTMLButtonElement>('.adv-audio-btn');
  const advFormatBtns = document.querySelectorAll<HTMLButtonElement>('.adv-video-format-btn');
  const advFormatLabel = document.getElementById('adv-video-format-label');
  let advResolution = 'original';
  let advCodec: 'h264' | 'vp9' | 'hevc' | 'vp8' | 'prores' | 'copy' = 'h264';
  let advFormat = 'mp4';
  let advAudio: 'keep' | 'normalize' | 'strip' = 'keep';

  // Mode Tab Switcher
  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-mode') as 'auto' | 'basic' | 'advanced';
      if (!mode) return;
      activeMode = mode;
      SoundSynthesizer.playPop();
      SoundSynthesizer.triggerHaptic('light');

      modeTabs.forEach((t) => {
        t.className = 'video-mode-tab px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer bg-transparent border border-transparent text-[#a1a1aa] hover:text-white';
      });
      tab.className = 'video-mode-tab px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer bg-[#10B981]/20 border border-[#10B981] text-[#ffffff] shadow-[0_0_12px_rgba(16,185,129,0.25)]';

      panelAuto?.classList.toggle('hidden', mode !== 'auto');
      panelBasic?.classList.toggle('hidden', mode !== 'basic');
      panelAdv?.classList.toggle('hidden', mode !== 'advanced');
    });
  });

  // Basic Mode Handlers
  basicCrfSlider?.addEventListener('input', () => {
    const val = parseInt(basicCrfSlider.value, 10);
    if (basicCrfLabel) basicCrfLabel.textContent = `CRF ${val} (${getCrfDescription(val)})`;
  });

  basicPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mb = parseInt(btn.getAttribute('data-basic-target') || '25', 10);
      basicTargetMb = mb;
      SoundSynthesizer.playPop();
      basicPresetBtns.forEach((b) => b.classList.remove('border-[#10B981]', 'bg-[#10B981]/10'));
      btn.classList.add('border-[#10B981]', 'bg-[#10B981]/10');
      if (basicTargetBadge && basicTargetText) {
        basicTargetText.textContent = `Target capped at ${mb}MB with 96.5% container safety margin`;
        basicTargetBadge.classList.remove('hidden');
      }
    });
  });

  basicClearBtn?.addEventListener('click', () => {
    basicTargetMb = null;
    SoundSynthesizer.playPop();
    basicPresetBtns.forEach((b) => b.classList.remove('border-[#10B981]', 'bg-[#10B981]/10'));
    basicTargetBadge?.classList.add('hidden');
  });

  // Advanced Mode Handlers
  bindChoiceGroup(advResBtns, 'data-adv-res', (res) => {
    advResolution = res;
    SoundSynthesizer.playPop();
  });

  bindChoiceGroup(advCodecBtns, 'data-adv-codec', (codec) => {
    advCodec = codec as 'h264' | 'vp9' | 'hevc' | 'vp8' | 'prores' | 'copy';
    SoundSynthesizer.playPop();
  });

  bindChoiceGroup(advAudioBtns, 'data-adv-audio', (audio) => {
    advAudio = audio as 'keep' | 'normalize' | 'strip';
    SoundSynthesizer.playPop();
  });

  bindChoiceGroup(advFormatBtns, 'data-video-format', (fmt) => {
    advFormat = fmt;
    if (advFormatLabel) advFormatLabel.textContent = fmt.toUpperCase();
    if (fmt === 'webm') advCodec = 'vp9';
    else if (['mp4', 'mkv', 'mov', 'avi', 'flv', 'ts', 'wmv'].includes(fmt)) advCodec = 'h264';
    SoundSynthesizer.playPop();
  });

  // Start Triggers
  document.getElementById('auto-start-btn')?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    window.dispatchEvent(new CustomEvent('video-studio:start-compression', {
      detail: {
        mode: 'auto',
        crf: 23,
        resolution: '1080p',
        codec: 'h264',
        format: 'mp4',
        muteAudio: false,
        normalizeAudio: false
      },
      bubbles: true
    }));
  });

  document.getElementById('basic-start-btn')?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    window.dispatchEvent(new CustomEvent('video-studio:start-compression', {
      detail: {
        mode: 'basic',
        crf: parseInt(basicCrfSlider?.value || '23', 10),
        targetMb: basicTargetMb,
        resolution: 'original',
        codec: 'h264',
        format: 'mp4',
        muteAudio: false,
        normalizeAudio: false
      },
      bubbles: true
    }));
  });

  document.getElementById('adv-start-btn')?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    window.dispatchEvent(new CustomEvent('video-studio:start-compression', {
      detail: {
        mode: 'advanced',
        crf: 23,
        resolution: advResolution,
        codec: advCodec,
        format: advFormat || (advCodec === 'vp9' || advCodec === 'vp8' ? 'webm' : (advCodec === 'prores' ? 'mov' : 'mp4')),
        muteAudio: advAudio === 'strip',
        normalizeAudio: advAudio === 'normalize'
      },
      bubbles: true
    }));
  });
}
