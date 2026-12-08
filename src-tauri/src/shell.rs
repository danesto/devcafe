//! Small helpers for running command-line programs.

use std::process::Command;

/// Runs a command and returns what it printed, trimmed. None if it failed or printed nothing.
pub fn read_output(command: &mut Command) -> Option<String> {
    let output = command.output().ok()?;
    let text = String::from_utf8_lossy(&output.stdout).trim().to_string();

    if text.is_empty() {
        None
    } else {
        Some(text)
    }
}
