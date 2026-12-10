// Each `mod` line pulls in a file (or folder) as a module. See servers/mod.rs.
mod servers;
mod shell;

use servers::commands;
use servers::watcher::watch_listening_ports;
use tauri::AppHandle;
use tauri_plugin_autostart::MacosLauncher;

/// Quits DevCafe. A menu bar app has no app menu, so the tray menu and ⌘Q call this.
#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        // "Launch at login": a Launch Agent in ~/Library/LaunchAgents, toggled from Settings.
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .setup(|app| {
            // A menu bar app: no Dock icon and no entry in the ⌘-Tab switcher.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let app_handle = app.handle().clone();
            std::thread::spawn(move || watch_listening_ports(app_handle));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::list_listening_ports,
            commands::kill_process,
            quit_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
