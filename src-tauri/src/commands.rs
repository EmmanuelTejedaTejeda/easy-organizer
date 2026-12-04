use crate::auth_api::{self, AuthResponse};
use crate::core_utilities::{self, AppConfig, HistoryItem, SystemPaths, TransactionBatch};
use crate::data_security;
use crate::duplicates::{self, DuplicateGroup};
use crate::file_organizer::{self, PreviewResult};
use crate::monitor;
use crate::startup_handler;

#[tauri::command]
pub fn get_system_paths() -> Result<SystemPaths, String> {
    Ok(SystemPaths {
        downloads: core_utilities::get_user_downloads(),
        documents: core_utilities::get_user_documents(),
        desktop: core_utilities::get_user_desktop(),
        pictures: core_utilities::get_user_pictures(),
        videos: core_utilities::get_user_videos(),
        music: core_utilities::get_user_music(),
    })
}

#[tauri::command]
pub fn load_config_cmd() -> Result<AppConfig, String> {
    Ok(core_utilities::load_config())
}

#[tauri::command]
pub fn save_config_cmd(config: AppConfig) -> Result<(), String> {
    core_utilities::save_config(&config);
    Ok(())
}

#[tauri::command]
pub fn load_transactions_cmd() -> Result<Vec<TransactionBatch>, String> {
    Ok(core_utilities::load_transactions())
}

#[tauri::command]
pub fn load_history_cmd() -> Result<Vec<HistoryItem>, String> {
    Ok(core_utilities::load_history())
}

#[tauri::command]
pub fn scan_preview_cmd(paths: Vec<String>) -> Result<PreviewResult, String> {
    file_organizer::scan_preview(paths)
}

#[tauri::command]
pub fn execute_organize_cmd(paths: Vec<String>) -> Result<file_organizer::OrganizeResult, String> {
    file_organizer::execute_organize(paths)
}

#[tauri::command]
pub fn undo_transaction_cmd(transaction_id: String) -> Result<bool, String> {
    file_organizer::undo_transaction(transaction_id)
}

#[tauri::command]
pub fn scan_duplicates_cmd(path: String) -> Result<Vec<DuplicateGroup>, String> {
    duplicates::scan_duplicates(&path)
}

#[tauri::command]
pub fn delete_duplicates_cmd(paths: Vec<String>) -> Result<usize, String> {
    duplicates::delete_duplicates(paths)
}

#[tauri::command]
pub fn get_hardware_id_cmd() -> Result<String, String> {
    Ok(data_security::get_hwid())
}

#[tauri::command]
pub async fn validate_license_cmd(license_key: String, api_url: String) -> Result<AuthResponse, String> {
    auth_api::validate_license(&license_key, &api_url).await
}

#[tauri::command]
pub fn set_autostart_cmd(enable: bool) -> Result<(), String> {
    startup_handler::set_autostart(enable)
}

#[tauri::command]
pub fn start_monitor_cmd() -> Result<bool, String> {
    Ok(monitor::start_monitor())
}

#[tauri::command]
pub fn stop_monitor_cmd() -> Result<bool, String> {
    Ok(monitor::stop_monitor())
}

#[tauri::command]
pub fn is_monitor_running_cmd() -> Result<bool, String> {
    Ok(monitor::is_monitor_running())
}

#[tauri::command]
pub fn pick_folder_cmd() -> Result<Option<String>, String> {
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        let script = r#"Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.FolderBrowserDialog; $f.Description = 'Selecciona una carpeta'; $f.ShowNewFolderButton = $false; if ($f.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::WriteLine($f.SelectedPath) }"#;
        let output = Command::new("powershell")
            .args(["-NoProfile", "-Command", script])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
            .map_err(|e| e.to_string())?;

        let res = String::from_utf8_lossy(&output.stdout).trim().to_string();
        if !res.is_empty() {
            return Ok(Some(res));
        }
        return Ok(None);
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(None)
    }
}
