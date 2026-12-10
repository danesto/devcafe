import { useEffect, useRef } from "react";

/** ⌘-shortcuts for the popover, keyed by the letter: `{ r: rescan, ",": openSettings }`. */
export function useKeyboardShortcuts(shortcuts: Record<string, () => void>) {
  // Always call the latest functions without re-adding the listener on every render.
  const latestShortcuts = useRef(shortcuts);

  useEffect(() => {
    latestShortcuts.current = shortcuts;
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!event.metaKey) {
        return;
      }

      const action = latestShortcuts.current[event.key.toLowerCase()];

      if (action) {
        // ⌘R would otherwise reload the web view.
        event.preventDefault();
        action();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
}
