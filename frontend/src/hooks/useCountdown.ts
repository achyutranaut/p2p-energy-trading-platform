import { useMemo } from 'react';
import { useLiveClock } from './useLiveClock';

export type CountdownState = 'normal' | 'warning' | 'urgent' | 'expired';

export interface CountdownResult {
  remainingMs: number;
  formatted: string;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  state: CountdownState;
}


/**
 * Robust countdown calculator comparing absolute expiresAt timestamp against currentTime.
 * Expiry States:
 * - > 5m: 'normal'
 * - 1m - 5m: 'warning'
 * - < 1m: 'urgent'
 * - <= 0s: 'expired'
 */
export function useCountdown(expiresAt: number | Date | string | null | undefined): CountdownResult {
  const now = useLiveClock(1000);

  return useMemo(() => {
    if (!expiresAt) {
      return {
        remainingMs: 0,
        formatted: '00:00:00',
        hours: 0,
        minutes: 0,
        seconds: 0,
        isExpired: true,
        state: 'expired',
      };
    }

    const target = typeof expiresAt === 'number'
      ? (expiresAt < 10000000000 ? expiresAt * 1000 : expiresAt)
      : new Date(expiresAt).getTime();

    const remainingMs = Math.max(0, target - now);
    const isExpired = remainingMs <= 0;

    const totalSeconds = Math.floor(remainingMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const formatted = [
      hours.toString().padStart(2, '0'),
      minutes.toString().padStart(2, '0'),
      seconds.toString().padStart(2, '0'),
    ].join(':');

    let state: CountdownState = 'normal';
    if (isExpired) {
      state = 'expired';
    } else if (remainingMs < 60 * 1000) {
      state = 'urgent'; // < 1 minute
    } else if (remainingMs < 5 * 60 * 1000) {
      state = 'warning'; // 1-5 minutes
    }

    return {
      remainingMs,
      formatted,
      hours,
      minutes,
      seconds,
      isExpired,
      state,
    };
  }, [expiresAt, now]);
}
