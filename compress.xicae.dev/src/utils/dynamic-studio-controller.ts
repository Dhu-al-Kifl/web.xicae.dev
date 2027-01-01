// dynamic-studio-controller.ts - Orchestrates contextual studio controls visibility
export function initDynamicStudio(): void {
  const workspace = document.getElementById('dynamic-studio-workspace');
  const videoControls = document.getElementById('video-controls-section');
  const imageControls = document.getElementById('image-controls-section');
  const pdfControls = document.getElementById('pdf-controls-section');
  const gifControls = document.getElementById('gif-controls-section');
  const audioControls = document.getElementById('audio-controls-section');
  const beforeAfterSection = document.getElementById('before-after-section');
  const resultSection = document.getElementById('result-section');

  window.addEventListener('compress:file-loaded', ((e: CustomEvent) => {
    const detail = e.detail;
    if (!detail) return;
    const cat = detail.category;
    const ext = (detail.ext || '').toLowerCase();

    // Reveal dynamic workspace
    workspace?.classList.remove('hidden');

    // Hide all sub-sections initially
    videoControls?.classList.add('hidden');
    imageControls?.classList.add('hidden');
    pdfControls?.classList.add('hidden');
    gifControls?.classList.add('hidden');
    audioControls?.classList.add('hidden');

    // Reveal ONLY the controls relevant to that specific media type
    if (ext === 'gif') {
      gifControls?.classList.remove('hidden');
      videoControls?.classList.remove('hidden');
    } else if (cat === 'video') {
      videoControls?.classList.remove('hidden');
    } else if (cat === 'image') {
      imageControls?.classList.remove('hidden');
      // For images, BeforeAfterViewer can be ready
      beforeAfterSection?.classList.remove('hidden');
      const imgBefore = document.getElementById('img-before') as HTMLImageElement | null;
      if (imgBefore && detail.url) {
        imgBefore.src = detail.url;
        document.getElementById('image-comparison-box')?.classList.remove('hidden');
        document.getElementById('video-comparison-box')?.classList.add('hidden');
      }
    } else if (cat === 'pdf') {
      pdfControls?.classList.remove('hidden');
    } else if (cat === 'audio') {
      audioControls?.classList.remove('hidden');
      videoControls?.classList.remove('hidden');
    } else {
      videoControls?.classList.remove('hidden');
    }
  }) as EventListener);

  window.addEventListener('compress:file-removed', () => {
    // Hide everything when file is removed
    workspace?.classList.add('hidden');
    videoControls?.classList.add('hidden');
    imageControls?.classList.add('hidden');
    pdfControls?.classList.add('hidden');
    gifControls?.classList.add('hidden');
    audioControls?.classList.add('hidden');
    beforeAfterSection?.classList.add('hidden');
    resultSection?.classList.add('hidden');
  });
}
