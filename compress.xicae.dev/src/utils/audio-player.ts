import { getAudioContext } from './audio-context-manager';

/**
 * Controller for auditioning selected audio regions with play/pause and progress callbacks.
 */
export class AudioRegionPlayer {
  private activeSource: AudioBufferSourceNode | null = null;
  private startTime: number = 0;
  private duration: number = 0;
  private startedAt: number = 0;

  public play(
    buffer: AudioBuffer,
    startSec: number,
    endSec: number,
    onEnded?: () => void
  ): void {
    this.stop();

    const ctx = getAudioContext();
    this.activeSource = ctx.createBufferSource();
    this.activeSource.buffer = buffer;
    this.activeSource.connect(ctx.destination);

    this.startTime = startSec;
    this.duration = Math.max(0.1, endSec - startSec);
    this.startedAt = ctx.currentTime;

    this.activeSource.onended = () => {
      this.activeSource = null;
      if (onEnded) onEnded();
    };

    this.activeSource.start(0, startSec, this.duration);
  }

  public stop(): void {
    if (this.activeSource) {
      try {
        this.activeSource.stop();
      } catch {
        // Source might have finished
      }
      this.activeSource = null;
    }
  }

  public isPlaying(): boolean {
    return this.activeSource !== null;
  }
}
