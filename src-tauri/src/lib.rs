pub mod core_utilities;
pub mod file_organizer;
pub mod duplicates;
pub mod data_security;
pub mod auth_api;
pub mod startup_handler;
pub mod monitor;
pub mod commands;

use tauri::Manager;

pub fn run() {
    let cfg = core_utilities::load_config();
    let autostart_enabled = startup_handler::is_autostart_enabled();

    if autostart_enabled {
        println!("Automatic startup (autostart) detected. Starting monitor...");
    }

    if autostart_enabled || cfg.realtime_monitor_enabled || cfg.scheduler_enabled {
        let _ = monitor::start_monitor();
    }

    tauri::Builder::default()
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.maximize();
            }
            monitor::set_app_handle(app.handle().clone());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_system_paths,
            commands::load_config_cmd,
            commands::save_config_cmd,
            commands::load_transactions_cmd,
            commands::load_history_cmd,
            commands::scan_preview_cmd,
            commands::execute_organize_cmd,
            commands::undo_transaction_cmd,
            commands::scan_duplicates_cmd,
            commands::delete_duplicates_cmd,
            commands::get_hardware_id_cmd,
            commands::validate_license_cmd,
            commands::set_autostart_cmd,
            commands::start_monitor_cmd,
            commands::stop_monitor_cmd,
            commands::is_monitor_running_cmd,
            commands::pick_folder_cmd,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
