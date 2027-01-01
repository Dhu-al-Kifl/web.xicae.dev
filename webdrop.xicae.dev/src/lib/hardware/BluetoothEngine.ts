/**
 * Web Bluetooth Engine for Proximity Discovery
 * Uses navigator.bluetooth where supported in Chromium browsers.
 */

export class BluetoothEngine {
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  async scanForPeers(onDeviceSelected?: (device: any) => void): Promise<boolean> {
    if (!BluetoothEngine.isSupported()) {
      return false;
    }

    try {
      // In Web Bluetooth, requestDevice opens a user-facing chooser prompt
      const device = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['generic_access']
      });

      if (device) {
        onDeviceSelected?.({
          id: device.id,
          name: device.name || 'Bluetooth Device',
          gatt: device.gatt
        });
        return true;
      }
      return false;
    } catch (err: any) {
      if (err.name !== 'NotFoundError') {
        console.warn('[Bluetooth] Scan or pairing error:', err);
      }
      return false;
    }
  }
}
