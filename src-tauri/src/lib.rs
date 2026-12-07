use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::process::Command;
use std::thread::sleep;
use std::time::Duration;

use tauri::{AppHandle, Emitter};
use log::info;

const SCAN_INTERVAL: Duration = Duration::from_secs(2);

/// Files that mark the root folder of a project.
const PROJECT_MARKERS: [&str; 5] = ["package.json", "Cargo.toml", "pyproject.toml", "go.mod", "Gemfile"];

#[derive(serde::Serialize, PartialEq)]
struct ListeningPort {
    pid: u32,
    command: String,
    port: u16,
    details: ProcessDetails,
}

/// What we know about a process beyond its name. It never changes while the
/// process runs, so it is looked up once per PID and cached.
#[derive(serde::Serialize, PartialEq, Clone)]
#[serde(rename_all = "camelCase")]
struct ProcessDetails {
    /// Full command with arguments, e.g. "node /…/node_modules/.bin/next dev".
    command_line: String,
    /// Folder the process was started from, e.g. "/Users/you/projects/dashboard".
    working_directory: Option<String>,
    /// "name" from the project's package.json, otherwise the project folder's name.
    project_name: Option<String>,
}

/// Every process listening on a TCP port. Deciding which ones are dev servers
/// happens in the frontend (src/features/servers/classify-port.ts).
#[tauri::command]
async fn list_listening_ports() -> Result<Vec<ListeningPort>, String> {
    // Rare (on open, rescan, after a kill), so a fresh empty cache is fine here.
    scan_listening_ports(&mut HashMap::new())
}

/// Runs lsof once and parses the result. Plain function (not a command) so the
/// background watcher can call it too. `details_cache` remembers ProcessDetails
/// per PID between scans, so new processes are the only ones looked up.
fn scan_listening_ports(
    details_cache: &mut HashMap<u32, ProcessDetails>,
) -> Result<Vec<ListeningPort>, String> {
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
                        let details = details_cache
                            .entry(pid)
                            .or_insert_with(|| look_up_process_details(pid))
                            .clone();

                        listening_ports.push(ListeningPort {
                            pid,
                            command: command.clone(),
                            port,
                            details,
                        });
                    }
                }
            }
            _ => {}
        }
    }

    // Forget processes that are gone: macOS reuses PIDs, and a new process with
    // an old PID must not inherit the old one's details.
    details_cache.retain(|cached_pid, _| {
        listening_ports
            .iter()
            .any(|listening_port| listening_port.pid == *cached_pid)
    });

    // Same set of ports → same order, so two scans can be compared with `==`.
    listening_ports.sort_by_key(|listening_port| (listening_port.port, listening_port.pid));

    Ok(listening_ports)
}

/// Asks macOS for a process's full command line and working directory,
/// then works out which project that directory belongs to.
fn look_up_process_details(pid: u32) -> ProcessDetails {
    let pid_text = pid.to_string();

    let command_line =
        read_output(Command::new("ps").args(["-o", "command=", "-p", &pid_text]))
            .unwrap_or_default();

    // -d cwd: only the "current working directory" entry. Output looks like
    // "p123", "fcwd", "n/Users/you/projects/dashboard"; we want the "n" line.
    let working_directory =
        read_output(Command::new("lsof").args(["-a", "-p", &pid_text, "-d", "cwd", "-Fn"]))
            .and_then(|text| {
                text.lines()
                    .find_map(|line| line.strip_prefix('n'))
                    .map(String::from)
            })
            // "/" (system services) or a folder inside an .app bundle says nothing about a project.
            .filter(|directory| directory != "/" && !directory.contains(".app/"));

    let project_name = match &working_directory {
        Some(directory) => find_project_name(Path::new(directory)),
        None => None,
    };

    ProcessDetails {
        command_line,
        working_directory,
        project_name,
    }
}

/// Runs a command and returns what it printed, trimmed. None if it failed or printed nothing.
fn read_output(command: &mut Command) -> Option<String> {
    let output = command.output().ok()?;
    let text = String::from_utf8_lossy(&output.stdout).trim().to_string();

    if text.is_empty() {
        None
    } else {
        Some(text)
    }
}

/// Walks up from `working_directory` to the nearest project root (a folder with
/// a package.json, Cargo.toml, …). A server started in `dashboard/src` still
/// belongs to `dashboard`.
fn find_project_name(working_directory: &Path) -> Option<String> {
    let project_root = working_directory
        .ancestors()
        .find(|folder| {
            PROJECT_MARKERS
                .iter()
                .any(|marker| folder.join(marker).exists())
        })
        .unwrap_or(working_directory);

    read_package_name(project_root).or_else(|| {
        project_root
            .file_name()
            .map(|name| name.to_string_lossy().into_owned())
    })
}

/// The "name" field from `folder/package.json`, if there is one.
fn read_package_name(folder: &Path) -> Option<String> {
    let text = std::fs::read_to_string(folder.join("package.json")).ok()?;
    let package: serde_json::Value = serde_json::from_str(&text).ok()?;

    package["name"].as_str().map(String::from)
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
    // Lives as long as this loop, so each process is looked up only once.
    let mut details_cache = HashMap::new();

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
