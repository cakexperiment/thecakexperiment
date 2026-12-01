/**
 * Formats a duration in seconds as MM:SS (e.g. "04:35", "14:20", "72:05").
 */
export function formatDurationMMSS(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '00:00';
  }
  const rounded = Math.max(1, Math.round(totalSeconds));
  const minutes = Math.floor(rounded / 60);
  const seconds = rounded % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Reads video metadata locally in the browser to extract duration (in seconds and MM:SS).
 * Resolves to null if metadata cannot be read within the timeout.
 */
export function extractVideoDuration(
  file: File
): Promise<{ formatted: string; seconds: number } | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') {
      resolve(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';

    let settled = false;
    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve(null);
      }
    }, 6000);

    video.onloadedmetadata = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      const rawDuration = video.duration;
      cleanup();
      if (Number.isFinite(rawDuration) && rawDuration > 0) {
        const seconds = Math.max(1, Math.round(rawDuration));
        resolve({
          formatted: formatDurationMMSS(seconds),
          seconds
        });
      } else {
        resolve(null);
      }
    };

    video.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(null);
    };

    video.src = objectUrl;
  });
}
