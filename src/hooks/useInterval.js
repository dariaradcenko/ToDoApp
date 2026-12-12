import { useEffect, useRef } from "react";

// Run callbacks and keep the latest callback so the timer never restarts
export function useInterval(callback, milliseconds) {
  const latestCallback = useRef(callback);

  // Keep the ref pointing at the newest callback after every render
  useEffect(() => {
    latestCallback.current = callback;
  });

  // Start the timer once and clear it
  useEffect(() => {
    const id = setInterval(() => latestCallback.current(), milliseconds);
    return () => clearInterval(id);
  }, [milliseconds]);
}

export const REFRESH_MS = 5000;
