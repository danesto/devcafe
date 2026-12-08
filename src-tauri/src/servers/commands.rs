//! The functions the frontend can call with `invoke(...)`.

use crate::servers::kill::kill_and_wait;
use crate::servers::scan::{scan_listening_ports, DetailsCache, ListeningPort};

/// Every process listening on a TCP port. Deciding which ones are dev servers
/// happens in the frontend (src/features/servers/classify-port.ts).
#[tauri::command]
pub async fn list_listening_ports() -> Result<Vec<ListeningPort>, String> {
    // Rare (on open, rescan, after a kill), so a fresh empty cache is fine here.
    scan_listening_ports(&mut DetailsCache::new())
}

/// Stops a process and resolves once it has exited (see kill_and_wait).
#[tauri::command]
pub async fn kill_process(pid: u32) -> Result<(), String> {
    // Waiting blocks the thread, so run it off Tauri's async runtime.
    tauri::async_runtime::spawn_blocking(move || kill_and_wait(pid))
        .await
        .map_err(|error| error.to_string())?
}
