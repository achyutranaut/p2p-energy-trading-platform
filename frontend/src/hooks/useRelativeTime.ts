import { useMemo } from 'react';
import { useLiveClock } from './useLiveClock';

/**
 * Converts a past timestamp to a live auto-updating relative string ('vjust now', '5s ago', '2m ago')
 */
export function useRelativeTime(timestamp: number | Date | string | null | undefined): string {
  const now = useLiveClock(1000);

  return useMemo(() => {
    if (!timestamp) return 'just now';

    const time = typeof timestamp === 'number'
      ? (timestamp < 10000000000 ? timestamp * 1000 : timestamp)
      : new Date(timestamp).getTime();

    const elapsedSeconds = Math.max(0, Math.floor((now - time) / 1000));

    if (elapsedSeconds < 5) return 'just now';
    if (elapsedSeconds < 60) return elapsedSeconds + 's ago';

    const minutes = Math.floor(elapsedSeconds / 60);
    if (minutes < 60) return minutes + 'm ago';

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + 'h ago';

    const days = Math.floor(hours / 24);
    return days + 'd ago';
  }, [timestamp, now]);
}
