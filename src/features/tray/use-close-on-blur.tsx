import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";
import { hidePopover } from "./popover-window";

/** Hides the popover when it loses focus (click outside) or when Esc is pressed. */
export function useCloseOnBlur() {
  useEffect(() => {
    const stopListening = getCurrentWindow().onFocusChanged(({ payload: focused }) => {
      if (!focused) {
        hidePopover();
      }
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        hidePopover();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      stopListening.then((stop) => stop());
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
}
