//! Stopping processes.

use std::process::Command;
use std::thread::sleep;
use std::time::Duration;

/// Asks the process to quit (SIGTERM), waits up to 3 seconds for it to exit,
/// and force-kills it (SIGKILL) if it is still running after that.
/// Blocks while waiting, so call it from a background thread.
pub fn kill_and_wait(pid: u32) -> Result<(), String> {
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
}

fn is_running(pid: u32) -> bool {
    // `kill -0` sends no signal; it only checks whether the process exists.
    Command::new("kill")
        .args(["-0", &pid.to_string()])
        .status()
        .map(|status| status.success())
        .unwrap_or(false)
}
