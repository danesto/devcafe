//! Everything we learn about a process beyond its name: full command line,
//! working directory, project and the processes that launched it.

use std::collections::HashMap;
use std::path::Path;
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::servers::project::find_project_name;
use crate::shell::read_output;

/// How far up the process tree to look for whatever launched a server.
const MAX_PARENT_DEPTH: usize = 20;

/// It never changes while the process runs, so it is looked up once per PID and cached.
#[derive(serde::Serialize, PartialEq, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ProcessDetails {
    /// Full command with arguments, e.g. "node /…/node_modules/.bin/next dev".
    command_line: String,
    /// Folder the process was started from, e.g. "/Users/you/projects/dashboard".
    working_directory: Option<String>,
    /// "name" from the project's package.json, otherwise the project folder's name.
    project_name: Option<String>,
    /// When the process started, in seconds since 1970 (Unix time). The frontend
    /// turns it into "2h 4m"; storing the start, not the age, keeps the cache valid.
    started_at: Option<u64>,
    /// Names of the processes that started this one, nearest first,
    /// e.g. ["zsh", "claude", "zsh", "ghostty"].
    parent_names: Vec<String>,
}

/// Asks macOS for a process's full command line and working directory,
/// then works out which project that directory belongs to.
pub fn look_up_process_details(pid: u32) -> ProcessDetails {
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

    // etime = elapsed time since the process started, e.g. "02:04:31".
    let started_at = read_output(Command::new("ps").args(["-o", "etime=", "-p", &pid_text]))
        .and_then(|text| parse_elapsed_time(&text))
        .and_then(|elapsed_seconds| seconds_since_epoch().checked_sub(elapsed_seconds));

    ProcessDetails {
        command_line,
        working_directory,
        project_name,
        started_at,
        parent_names: look_up_parent_names(pid),
    }
}

/// Turns `ps` elapsed time into seconds. It comes in three shapes:
/// "12:34" (mm:ss), "01:12:34" (hh:mm:ss) and "3-01:12:34" (days-hh:mm:ss).
fn parse_elapsed_time(text: &str) -> Option<u64> {
    let (days, clock) = match text.split_once('-') {
        Some((days_text, clock)) => (days_text.parse::<u64>().ok()?, clock),
        None => (0, text),
    };

    // Read the clock left to right: each step shifts what we have so far one unit up.
    // "01:12:34" → 1 → 1 * 60 + 12 = 72 minutes → 72 * 60 + 34 = 4354 seconds.
    let mut seconds: u64 = 0;

    for part in clock.split(':') {
        seconds = seconds * 60 + part.parse::<u64>().ok()?;
    }

    Some(days * 86_400 + seconds)
}

/// The current time in seconds since 1970 (Unix time), like `Date.now() / 1000` in JS.
fn seconds_since_epoch() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_secs())
        .unwrap_or(0)
}

/// Walks up the process tree: the parent of `pid`, its parent, and so on.
/// The frontend reads the names to tell who launched a server (see detect-launcher.ts).
fn look_up_parent_names(pid: u32) -> Vec<String> {
    // One snapshot of every process: "  123   1 /path/to/program" per line.
    let Some(text) = read_output(Command::new("ps").args(["-A", "-o", "pid=,ppid=,comm="])) else {
        return Vec::new();
    };

    // pid → (parent pid, program name)
    let processes: HashMap<u32, (u32, String)> =
        text.lines().filter_map(parse_process_line).collect();

    let mut parent_names = Vec::new();
    let mut current_pid = pid;

    for _ in 0..MAX_PARENT_DEPTH {
        let Some((parent_pid, _)) = processes.get(&current_pid) else {
            break;
        };

        // pid 1 is launchd, the root every macOS process descends from. Nothing to learn there.
        if *parent_pid <= 1 {
            break;
        }

        let Some((_, parent_name)) = processes.get(parent_pid) else {
            break;
        };

        parent_names.push(parent_name.clone());
        current_pid = *parent_pid;
    }

    parent_names
}

/// Parses one `ps` line, "  123   1 /Applications/Ghostty.app/Contents/MacOS/ghostty",
/// into (123, (1, "ghostty")). None if the line doesn't look like that.
fn parse_process_line(line: &str) -> Option<(u32, (u32, String))> {
    let (pid_text, rest) = line.trim_start().split_once(' ')?;
    // The program path can contain spaces, so split only once more and keep the rest whole.
    let (parent_pid_text, program_path) = rest.trim_start().split_once(' ')?;
    let program_name = Path::new(program_path).file_name()?.to_string_lossy().into_owned();

    Some((
        pid_text.parse().ok()?,
        (parent_pid_text.parse().ok()?, program_name),
    ))
}
