import { getCurrentWindow } from "@tauri-apps/api/window";

// Clicking the tray icon while the popover is open first blurs the window
// (which hides it) and only then delivers the click. Remembering when we last
// hid lets the click handler tell "close it" apart from "open it".
const REOPEN_GUARD_MS = 300;
let lastHiddenAt = 0;

export async function hidePopover() {
  lastHiddenAt = Date.now();
  await getCurrentWindow().hide();
}

export function wasJustHidden() {
  return Date.now() - lastHiddenAt < REOPEN_GUARD_MS;
}
