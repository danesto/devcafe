//! Background scanning: tells the frontend whenever the list of servers changes.

use std::thread::sleep;
use std::time::Duration;

use tauri::{AppHandle, Emitter};

use crate::servers::scan::{scan_listening_ports, DetailsCache, ListeningPort};

const SCAN_INTERVAL: Duration = Duration::from_secs(2);

/// Scans forever on its own thread and emits `listening-ports-changed`
/// to the frontend only when the result differs from the previous scan.
pub fn watch_listening_ports(app: AppHandle) {
    let mut previous_ports: Vec<ListeningPort> = Vec::new();
    // Lives as long as this loop, so each process is looked up only once.
    let mut details_cache = DetailsCache::new();

    loop {
        if let Ok(ports) = scan_listening_ports(&mut details_cache) {
            if ports != previous_ports {
                let _ = app.emit("listening-ports-changed", &ports);
                previous_ports = ports;
            }
        }

        sleep(SCAN_INTERVAL);
    }
}
