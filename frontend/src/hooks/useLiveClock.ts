import { useEffect, useState } from 'react';

/**
 * Shared live clock ticker updating every 1000ms.
 * Uses Date.now() to prevent timer drift across tab throttling.
 */
export function useLiveClock(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, intervalMs);

    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
