/**
 * Zen Mode Toggle Manager
 */
import { SoundManager } from './SoundManager';

let isZenMode = false;

export function toggleZenMode() {
  isZenMode = !isZenMode;
  const sidebar = document.getElementById('desktop-sidebar');
  const activityBar = document.getElementById('activity-bar');
  const header = document.querySelector('.glass-header') as HTMLElement;
  const terminalDrawer = document.getElementById('desktop-terminal-panel');
  const zenBtn = document.getElementById('desktop-zen-btn');

  if (isZenMode) {
    sidebar?.classList.add('hidden');
    activityBar?.classList.add('hidden');
    header?.classList.add('hidden');
    terminalDrawer?.classList.add('hidden');
    if (zenBtn) zenBtn.classList.add('text-purple-400');
  } else {
    activityBar?.classList.remove('hidden');
    sidebar?.classList.remove('hidden');
    header?.classList.remove('hidden');
    terminalDrawer?.classList.remove('hidden');
    if (zenBtn) zenBtn.classList.remove('text-purple-400');
  }
  SoundManager.playPop();
}

export function exitZenModeIfActive() {
  if (isZenMode) toggleZenMode();
}
