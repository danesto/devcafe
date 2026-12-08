// Each `mod` line pulls in a file (or folder) as a module. See servers/mod.rs.
mod servers;
mod shell;

use servers::commands;
use servers::watcher::watch_listening_ports;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_handle = app.handle().clone();
            std::thread::spawn(move || watch_listening_ports(app_handle));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::list_listening_ports,
            commands::kill_process
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
