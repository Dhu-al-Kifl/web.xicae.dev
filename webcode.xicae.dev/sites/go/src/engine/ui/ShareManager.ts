/**
 * ShareManager.ts
 * Manages URL hash-based instant playground sharing.
 * Compresses code into a URL-safe Base64 representation.
 */

export interface SharedSnippet {
  name: string;
  languageId: string;
  code: string;
}

export class ShareManager {
  /**
   * Encodes a snippet into a URL hash string
   */
  static encodeSnippet(snippet: SharedSnippet): string {
    try {
      const payload = JSON.stringify(snippet);
      // UTF-8 safe Base64 encoding
      const encoded = btoa(encodeURIComponent(payload).replace(/%([0-9A-F]{2})/g, (_, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      }));
      return `#share=${encodeURIComponent(encoded)}`;
    } catch (e) {
      console.error('Failed to encode snippet for sharing', e);
      return '';
    }
  }

  /**
   * Decodes a snippet from the current window URL hash
   */
  static decodeFromHash(): SharedSnippet | null {
    if (typeof window === 'undefined') return null;
    const hash = window.location.hash;
    if (!hash || !hash.includes('#share=')) return null;

    try {
      const rawEncoded = decodeURIComponent(hash.replace('#share=', ''));
      // UTF-8 safe Base64 decoding
      const jsonStr = decodeURIComponent(Array.prototype.map.call(atob(rawEncoded), (c: string) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));

      const data = JSON.parse(jsonStr);
      if (data && typeof data.code === 'string') {
        return {
          name: data.name || 'shared_script.py',
          languageId: data.languageId || 'python',
          code: data.code
        };
      }
    } catch (e) {
      console.warn('Failed to parse share payload from URL hash', e);
    }
    return null;
  }

  /**
   * Generates full share URL and copies it to clipboard
   */
  static async copyShareUrl(snippet: SharedSnippet): Promise<string> {
    const hash = this.encodeSnippet(snippet);
    const origin = window.location.origin;
    const fullUrl = `${origin}/editor${hash}`;

    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = fullUrl;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    return fullUrl;
  }
}
