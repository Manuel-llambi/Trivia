import { useEffect, useRef, useState } from 'react';

const TICK_MS = 1000;

/**
 * Milliseconds left until `closesAt` (server ISO time), updated once per second.
 * Calls `onExpire` once when it reaches 0. It does not decide that the window is
 * closed: the caller asks the server again.
 */
export function useCountdown(closesAt: string, onExpire?: () => void): number {
  const target = Date.parse(closesAt);
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, target - Date.now()));
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    let expired = false;
    const tick = () => {
      const left = Math.max(0, target - Date.now());
      setRemainingMs(left);
      if (left === 0 && !expired) {
        expired = true;
        onExpireRef.current?.();
      }
    };
    tick();
    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, [target]);

  return remainingMs;
}
