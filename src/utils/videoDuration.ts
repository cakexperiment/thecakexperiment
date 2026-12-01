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
 * Parses a "MM:SS" or "HH:MM:SS" duration string into seconds.
 */
export function parseDurationToSeconds(durationStr?: string): number {
  if (!durationStr || typeof durationStr !== 'string') return 0;
  const parts = durationStr.trim().split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

/**
 * Sums all lesson durations across modules and formats as "1h 25m", "14m", or "45s".
 */
export function computeTotalCourseDuration(
  modules: Array<{ lessons?: Array<{ duration?: string; durationSeconds?: number }> }>
): string {
  let totalSec = 0;
  for (const mod of modules || []) {
    for (const les of mod.lessons || []) {
      const sec =
        les.durationSeconds && les.durationSeconds > 0
          ? les.durationSeconds
          : parseDurationToSeconds(les.duration);
      totalSec += sec;
    }
  }
  if (totalSec <= 0) return '0m';
  if (totalSec < 60) return `${Math.round(totalSec)}s`;
  const totalMins = Math.round(totalSec / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${totalMins}m`;
}

function readDurationFromSource(
  src: string,
  onCleanup?: () => void
): Promise<{ formatted: string; seconds: number } | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !src) {
      onCleanup?.();
      resolve(null);
      return;
    }

    const video = document.createElement('video');
    video.preload = 'metadata';

    let settled = false;
    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
      onCleanup?.();
    };

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve(null);
      }
    }, 8000);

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

    video.src = src;
  });
}

/**
 * Reads video metadata locally in the browser to extract duration (in seconds and MM:SS).
 */
export function extractVideoDuration(
  file: File
): Promise<{ formatted: string; seconds: number } | null> {
  if (typeof URL === 'undefined') return Promise.resolve(null);
  const objectUrl = URL.createObjectURL(file);
  return readDurationFromSource(objectUrl, () => URL.revokeObjectURL(objectUrl));
}

/**
 * Reads video metadata from a stream/media URL (e.g. /api/videos/stream/...).
 */
export function extractVideoDurationFromUrl(
  url: string
): Promise<{ formatted: string; seconds: number } | null> {
  if (!url || !url.trim()) return Promise.resolve(null);
  return readDurationFromSource(url.trim());
}
