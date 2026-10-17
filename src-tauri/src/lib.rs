use std::collections::HashSet;
use std::process::Command;
use std::thread::sleep;
use std::time::Duration;

use tauri::{AppHandle, Emitter};

const SCAN_INTERVAL: Duration = Duration::from_secs(2);

#[derive(serde::Serialize, PartialEq)]
struct ListeningPort {
    pid: u32,
    command: String,
    port: u16,
}

/// Every process listening on a TCP port. Deciding which ones are dev servers
/// happens in the frontend (src/features/servers/classify-port.ts).
#[tauri::command]
async fn list_listening_ports() -> Result<Vec<ListeningPort>, String> {
    scan_listening_ports()
}

/// Runs lsof once and parses the result. Plain function (not a command) so the
/// background watcher can call it too.
fn scan_listening_ports() -> Result<Vec<ListeningPort>, String> {
    // -Fpcn: machine-readable output, one field per line (p = pid, c = command, n = address)
    // +c 0:  don't truncate command names to 9 characters
    let output = Command::new("lsof")
        .args(["-iTCP", "-sTCP:LISTEN", "-P", "-n", "+c", "0", "-Fpcn"])
        .output()
        .map_err(|error| error.to_string())?;

    let text = String::from_utf8_lossy(&output.stdout);

    let mut listening_ports = Vec::new();
    // A process listening on both IPv4 and IPv6 reports the same port twice.
    let mut seen = HashSet::new();

    let (mut pid, mut command) = (0, String::new());

    for line in text.lines() {
        let (kind, value) = line.split_at(1);

        match kind {
            "p" => pid = value.parse().unwrap_or(0),
            // lsof escapes spaces in names, e.g. "Code\x20Helper"
            "c" => command = value.replace("\\x20", " "),
            "n" => {
                if let Some(port) = value.rsplit(':').next().and_then(|port| port.parse().ok()) {
                    if seen.insert((pid, port)) {
                        listening_ports.push(ListeningPort {
                            pid,
                            command: command.clone(),
                            port,
                        });
                    }
                }
            }
            _ => {}
        }
    }

    // Same set of ports → same order, so two scans can be compared with `==`.
    listening_ports.sort_by_key(|listening_port| (listening_port.port, listening_port.pid));

    Ok(listening_ports)
}

fn is_running(pid: u32) -> bool {
    // `kill -0` sends no signal; it only checks whether the process exists.
    Command::new("kill")
        .args(["-0", &pid.to_string()])
        .status()
        .map(|status| status.success())
        .unwrap_or(false)
}

/// Asks the process to quit (SIGTERM), waits up to 3 seconds for it to exit,
/// and force-kills it (SIGKILL) if it is still running after that.
#[tauri::command]
async fn kill_process(pid: u32) -> Result<(), String> {
    // Waiting blocks the thread, so run it off Tauri's async runtime.
    tauri::async_runtime::spawn_blocking(move || {
        let output = Command::new("kill")
            .arg(pid.to_string())
            .output()
            .map_err(|error| error.to_string())?;

        if !output.status.success() {
            return Err(String::from_utf8_lossy(&output.stderr).trim().to_string());
        }

        for _ in 0..30 {
            if !is_running(pid) {
                return Ok(());
            }
            sleep(Duration::from_millis(100));
        }

        Command::new("kill")
            .args(["-9", &pid.to_string()])
            .status()
            .map_err(|error| error.to_string())?;

        Ok(())
    })
    .await
    .map_err(|error| error.to_string())?
}

/// Scans forever on its own thread and emits `listening-ports-changed`
/// to the frontend only when the result differs from the previous scan.
fn watch_listening_ports(app: AppHandle) {
    let mut previous_ports: Vec<ListeningPort> = Vec::new();

    loop {
        if let Ok(ports) = scan_listening_ports() {
            if ports != previous_ports {
                let _ = app.emit("listening-ports-changed", &ports);
                previous_ports = ports;
            }
        }

        sleep(SCAN_INTERVAL);
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_handle = app.handle().clone();
            std::thread::spawn(move || watch_listening_ports(app_handle));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![list_listening_ports, kill_process])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
