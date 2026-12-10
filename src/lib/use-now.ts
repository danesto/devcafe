import { useEffect, useState } from "react";

const secondsNow = () => Math.floor(Date.now() / 1000);

/** The current Unix time in seconds, refreshed every `intervalMs` so relative times stay current. */
export function useNow(intervalMs: number) {
  const [now, setNow] = useState(secondsNow);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(secondsNow()), intervalMs);

    return () => window.clearInterval(interval);
  }, [intervalMs]);

  return now;
}
