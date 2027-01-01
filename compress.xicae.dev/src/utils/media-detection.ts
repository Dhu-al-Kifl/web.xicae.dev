export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function detectCategory(file: File): 'video' | 'audio' | 'image' | 'pdf' | 'unknown' {
  const type = file.type.toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (type === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (type.startsWith('video/') || ['mp4', 'mkv', 'webm', 'mov', 'avi', 'flv', 'm4v', 'wmv', 'ts', 'gif'].includes(ext)) return 'video';
  if (type.startsWith('audio/') || ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'opus', 'aiff', 'aif'].includes(ext)) return 'audio';
  if (type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'heif', 'gif', 'bmp', 'svg', 'ico'].includes(ext)) return 'image';
  return 'unknown';
}

export function startWaveformAnimation(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let animFrameId: number;
  let offset = 0;

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bars = 64;
    const barWidth = canvas.width / bars;
    offset += 0.04;

    for (let i = 0; i < bars; i++) {
      const height = Math.abs(Math.sin(i * 0.2 + offset) * Math.cos(i * 0.1 - offset)) * (canvas.height * 0.75) + 6;
      const x = i * barWidth;
      const y = (canvas.height - height) / 2;

      const grad = ctx.createLinearGradient(0, y, 0, y + height);
      grad.addColorStop(0, '#f43f5e'); // radiant rose pink
      grad.addColorStop(0.5, '#10B981'); // warm terracotta
      grad.addColorStop(1, '#9f1239'); // deep velvet crimson

      ctx.fillStyle = grad;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(x + 1, y, Math.max(1, barWidth - 2), height, 2);
        ctx.fill();
      } else {
        ctx.fillRect(x + 1, y, Math.max(1, barWidth - 2), height);
      }
    }
    animFrameId = requestAnimationFrame(render);
  }

  render();

  return () => {
    cancelAnimationFrame(animFrameId);
  };
}
