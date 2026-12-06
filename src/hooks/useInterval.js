import { useEffect, useRef } from "react";

// Polling hook from the lectures (Custom Hooks + The useRef Hook):
// calls `callback` every `milliseconds` while the component is on screen,
// and stops the timer when the component goes away.
// The ref keeps the newest callback, so the timer is not restarted on every render.
export function useInterval(callback, milliseconds) {
  const latestCallback = useRef(callback);

  // after every render, remember the newest callback; the timer is not touched
  useEffect(() => {
    latestCallback.current = callback;
  });

  // the timer starts once, and always calls whatever callback is newest
  useEffect(() => {
    const id = setInterval(() => latestCallback.current(), milliseconds);
    return () => clearInterval(id);
  }, [milliseconds]);
}

// How often pages ask Back4App for changes made by the rest of the group.
export const REFRESH_MS = 5000;
