import type { DeviceOS, DeviceType, PeerDevice } from '../types';

export function detectDeviceOS(): DeviceOS {
  if (typeof window === 'undefined') return 'unknown';
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/macintosh|mac os x/.test(ua)) return 'macos';
  if (/windows nt/.test(ua)) return 'windows';
  if (/linux/.test(ua)) return 'linux';
  return 'unknown';
}

export function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  if (/tablet|ipad|playbook|silk/.test(ua) || (navigator.maxTouchPoints > 2 && /macintosh/.test(ua))) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android.*mobile/.test(ua)) {
    return 'phone';
  }
  if (/macintosh|windows|linux/.test(ua)) {
    return 'laptop';
  }
  return 'desktop';
}

export function generateDeviceId(): string {
  if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'peer-' + Math.random().toString(36).substring(2, 10);
}

function getDefaultDeviceName(os: DeviceOS, type: DeviceType): string {
  if (os === 'macos') return 'MacBook';
  if (os === 'ios') return type === 'tablet' ? 'iPad' : 'iPhone';
  if (os === 'android') return type === 'tablet' ? 'Android Tablet' : 'Android';
  if (os === 'windows') return 'Windows PC';
  if (os === 'linux') return 'Linux Workstation';
  return 'Web Device';
}

export function getOrCreateDeviceProfile(): PeerDevice {
  const os = detectDeviceOS();
  const type = detectDeviceType();
  const defaultName = getDefaultDeviceName(os, type);

  if (typeof window === 'undefined') {
    return {
      id: generateDeviceId(),
      name: defaultName,
      os,
      type,
      status: 'online',
      lastSeen: Date.now()
    };
  }

  // Friendly name persists across tabs and visits
  const storedName = localStorage.getItem('webdrop_device_name') || defaultName;
  localStorage.setItem('webdrop_device_name', storedName);

  // Unique session ID per tab/window allows instant multi-tab testing
  let sessionId = sessionStorage.getItem('webdrop_session_id');
  if (!sessionId) {
    sessionId = generateDeviceId();
    sessionStorage.setItem('webdrop_session_id', sessionId);
  }

  return {
    id: sessionId,
    name: storedName,
    os,
    type,
    status: 'online',
    lastSeen: Date.now()
  };
}
