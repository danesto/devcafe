import { invoke } from "@tauri-apps/api/core";

/** Quits DevCafe (see quit_app in lib.rs). */
export function quitApp() {
  return invoke("quit_app");
}
