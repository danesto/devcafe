//! Lists the processes listening on TCP ports, using `lsof`.

use std::collections::{HashMap, HashSet};
use std::process::Command;

use crate::servers::details::{look_up_process_details, ProcessDetails};

/// Remembers ProcessDetails per PID between scans.
pub type DetailsCache = HashMap<u32, ProcessDetails>;

#[derive(serde::Serialize, PartialEq)]
pub struct ListeningPort {
    pid: u32,
    command: String,
    port: u16,
    details: ProcessDetails,
}

/// Runs lsof once and parses the result. `details_cache` remembers ProcessDetails
/// per PID between scans, so new processes are the only ones looked up.
pub fn scan_listening_ports(details_cache: &mut DetailsCache) -> Result<Vec<ListeningPort>, String> {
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
