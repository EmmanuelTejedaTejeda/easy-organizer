use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::env;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SmartRule {
    pub pattern: String,
    pub category: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AppConfig {
    pub downloads: String,
    pub documents: String,
    pub watch_downloads: bool,
    pub watch_documents: bool,
    pub categories: HashMap<String, Vec<String>>,
    pub smart_rules: Vec<SmartRule>,
    pub autostart: bool,
    pub tray: bool,
    pub organize_by_date: bool,
    pub destination_mode: String,
    pub scheduler_enabled: bool,
    pub scheduler_interval_hours: u32,
    #[serde(default)]
    pub realtime_monitor_enabled: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SystemPaths {
    pub downloads: String,
    pub documents: String,
    pub desktop: String,
    pub pictures: String,
    pub videos: String,
    pub music: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MovementRecord {
    pub source: String,
    pub destination: String,
    pub filename: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct TransactionBatch {
    pub id: String,
    pub timestamp: String,
    pub movements: Vec<MovementRecord>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct HistoryItem {
    pub timestamp: String,
    pub source: String,
    pub destination: String,
    pub filename: String,
}

pub fn get_app_dir() -> PathBuf {
    let base = env::var("APPDATA")
        .or_else(|_| env::var("HOME"))
        .unwrap_or_else(|_| ".".to_string());
    let mut p = PathBuf::from(base);
    p.push("OrganizerPro");
    let _ = fs::create_dir_all(&p);
    p
}

pub fn get_config_file_path() -> PathBuf {
    let mut p = get_app_dir();
    p.push("config.json");
    p
}

pub fn get_transactions_file_path() -> PathBuf {
    let mut p = get_app_dir();
    p.push("transactions.json");
    p
}

pub fn get_history_file_path() -> PathBuf {
    let mut p = get_app_dir();
    p.push("history_movements.json");
    p
}

pub fn get_default_categories() -> HashMap<String, Vec<String>> {
    let mut cats = HashMap::new();
    cats.insert(
        "Videos".to_string(),
        vec![".mp4", ".mov", ".avi", ".mkv", ".webm"].into_iter().map(String::from).collect(),
    );
    cats.insert(
        "Imagenes".to_string(),
        vec![".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".tiff"].into_iter().map(String::from).collect(),
    );
    cats.insert(
        "Audio".to_string(),
        vec![".mp3", ".wav", ".ogg", ".flac", ".aac", ".m4a"].into_iter().map(String::from).collect(),
    );
    cats.insert(
        "Documentos".to_string(),
        vec![".pdf", ".txt", ".docx", ".doc", ".xlsx", ".pptx", ".odt"].into_iter().map(String::from).collect(),
    );
    cats.insert(
        "Proyectos".to_string(),
        vec![".psd", ".prproj", ".aep", ".blend", ".veg", ".aup3"].into_iter().map(String::from).collect(),
    );
    cats.insert(
        "Comprimidos".to_string(),
        vec![".zip", ".rar", ".7z", ".tar", ".gz"].into_iter().map(String::from).collect(),
    );
    cats.insert("Otros".to_string(), vec![]);
    cats
}

pub fn get_default_smart_rules() -> Vec<SmartRule> {
    vec![
        SmartRule { pattern: "factura".to_string(), category: "Documentos/Facturas".to_string() },
        SmartRule { pattern: "invoice".to_string(), category: "Documentos/Facturas".to_string() },
        SmartRule { pattern: "recibo".to_string(), category: "Documentos/Recibos".to_string() },
        SmartRule { pattern: "receipt".to_string(), category: "Documentos/Recibos".to_string() },
        SmartRule { pattern: "reporte".to_string(), category: "Documentos/Reportes".to_string() },
        SmartRule { pattern: "screenshot".to_string(), category: "Imagenes/Capturas".to_string() },
        SmartRule { pattern: "captura".to_string(), category: "Imagenes/Capturas".to_string() },
        SmartRule { pattern: "tutorial".to_string(), category: "Videos/Tutoriales".to_string() },
        SmartRule { pattern: "curriculum".to_string(), category: "Documentos/CVs".to_string() },
        SmartRule { pattern: "resume".to_string(), category: "Documentos/CVs".to_string() },
    ]
}

pub fn load_config() -> AppConfig {
    let path = get_config_file_path();
    if path.exists() {
        if let Ok(content) = fs::read_to_string(&path) {
            if let Ok(cfg) = serde_json::from_str::<AppConfig>(&content) {
                return cfg;
            }
        }
    }
    let cfg = AppConfig {
        downloads: get_user_downloads(),
        documents: get_user_documents(),
        watch_downloads: true,
        watch_documents: false,
        categories: get_default_categories(),
        smart_rules: get_default_smart_rules(),
        autostart: false,
        tray: true,
        organize_by_date: false,
        destination_mode: "system_folders".to_string(),
        scheduler_enabled: false,
        scheduler_interval_hours: 24,
        realtime_monitor_enabled: false,
    };
    save_config(&cfg);
    cfg
}

pub fn save_config(cfg: &AppConfig) {
    let path = get_config_file_path();
    if let Ok(json) = serde_json::to_string_pretty(cfg) {
        let _ = fs::write(path, json);
    }
}

pub fn load_transactions() -> Vec<TransactionBatch> {
    let path = get_transactions_file_path();
    if path.exists() {
        if let Ok(content) = fs::read_to_string(&path) {
            if let Ok(list) = serde_json::from_str::<Vec<TransactionBatch>>(&content) {
                return list;
            }
        }
    }
    vec![]
}

pub fn save_transactions(transactions: &[TransactionBatch]) {
    let path = get_transactions_file_path();
    let truncated = if transactions.len() > 200 { &transactions[..200] } else { transactions };
    if let Ok(json) = serde_json::to_string_pretty(truncated) {
        let _ = fs::write(path, json);
    }
}

pub fn load_history() -> Vec<HistoryItem> {
    let path = get_history_file_path();
    if path.exists() {
        if let Ok(content) = fs::read_to_string(&path) {
            if let Ok(list) = serde_json::from_str::<Vec<HistoryItem>>(&content) {
                return list;
            }
        }
    }
    vec![]
}

pub fn save_history(history: &[HistoryItem]) {
    let path = get_history_file_path();
    let truncated = if history.len() > 1000 { &history[..1000] } else { history };
    if let Ok(json) = serde_json::to_string_pretty(truncated) {
        let _ = fs::write(path, json);
    }
}

fn clean_file_stem(stem: &str) -> String {
    let mut s = stem.to_string();
    loop {
        let prev_len = s.len();
        // Quitar sufijos tipo ' (1)', ' (2)', etc.
        if let Some(pos) = s.rfind(" (") {
            if s.ends_with(')') {
                let inner = &s[pos + 2..s.len() - 1];
                if inner.chars().all(|c| c.is_ascii_digit()) {
                    s = s[..pos].trim_end().to_string();
                }
            }
        }
        // Quitar sufijos tipo '_1', '_2', '_1_1', etc.
        if let Some(pos) = s.rfind('_') {
            let suffix = &s[pos + 1..];
            if !suffix.is_empty() && suffix.chars().all(|c| c.is_ascii_digit()) {
                s = s[..pos].to_string();
            }
        }
        if s.len() == prev_len || s.is_empty() {
            break;
        }
    }
    if s.is_empty() {
        stem.to_string()
    } else {
        s
    }
}

pub fn ensure_unique_path_with_source(dest_path: &Path, src_path: Option<&Path>) -> PathBuf {
    if !dest_path.exists() {
        return dest_path.to_path_buf();
    }

    // Si dest_path y src_path apuntan al mismo archivo en disco, no hay colisión
    if let Some(src) = src_path {
        if dest_path == src {
            return dest_path.to_path_buf();
        }
        if let (Ok(d_canon), Ok(s_canon)) = (dest_path.canonicalize(), src.canonicalize()) {
            if d_canon == s_canon {
                return dest_path.to_path_buf();
            }
        }
    }

    let parent = dest_path.parent().unwrap_or_else(|| Path::new("."));
    let raw_stem = dest_path.file_stem().and_then(|s| s.to_str()).unwrap_or("file");
    let ext = dest_path.extension().and_then(|e| e.to_str()).map(|e| format!(".{}", e)).unwrap_or_default();
    let base_stem = clean_file_stem(raw_stem);

    let mut counter = 1;
    loop {
        let new_name = format!("{} ({}){}", base_stem, counter, ext);
        let candidate = parent.join(&new_name);

        if !candidate.exists() {
            return candidate;
        }

        // Si el candidato coincide con el archivo original, reutilizarlo
        if let Some(src) = src_path {
            if candidate == src {
                return candidate;
            }
            if let (Ok(c_canon), Ok(s_canon)) = (candidate.canonicalize(), src.canonicalize()) {
                if c_canon == s_canon {
                    return candidate;
                }
            }
        }

        counter += 1;
        if counter > 9999 {
            let timestamp = chrono::Local::now().format("%Y%m%d%H%M%S").to_string();
            return parent.join(format!("{} ({}){}", base_stem, timestamp, ext));
        }
    }
}

pub fn ensure_unique_path(dest_path: &Path) -> PathBuf {
    ensure_unique_path_with_source(dest_path, None)
}

pub fn get_home_dir() -> String {
    env::var("USERPROFILE")
        .or_else(|_| env::var("HOME"))
        .unwrap_or_else(|_| "C:\\Users\\Default".to_string())
}

pub fn get_user_downloads() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(key) = hkcu.open_subkey(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") {
            if let Ok(val) = key.get_value::<String, _>("{374DE290-123F-4565-9164-39C4925E467B}") {
                return val;
            }
        }
    }
    let mut p = PathBuf::from(get_home_dir());
    p.push("Downloads");
    p.to_string_lossy().to_string()
}

pub fn get_user_documents() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(key) = hkcu.open_subkey(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") {
            if let Ok(val) = key.get_value::<String, _>("{F42EE2D3-909F-4907-8871-4C22FC0BF756}") {
                return val;
            }
        }
    }
    let mut p = PathBuf::from(get_home_dir());
    p.push("Documents");
    p.to_string_lossy().to_string()
}

pub fn get_user_pictures() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(key) = hkcu.open_subkey(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") {
            if let Ok(val) = key.get_value::<String, _>("My Pictures") {
                return val;
            }
        }
    }
    let mut p = PathBuf::from(get_home_dir());
    p.push("Pictures");
    p.to_string_lossy().to_string()
}

pub fn get_user_videos() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(key) = hkcu.open_subkey(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") {
            if let Ok(val) = key.get_value::<String, _>("My Video") {
                return val;
            }
        }
    }
    let mut p = PathBuf::from(get_home_dir());
    p.push("Videos");
    p.to_string_lossy().to_string()
}

pub fn get_user_music() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(key) = hkcu.open_subkey(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") {
            if let Ok(val) = key.get_value::<String, _>("My Music") {
                return val;
            }
        }
    }
    let mut p = PathBuf::from(get_home_dir());
    p.push("Music");
    p.to_string_lossy().to_string()
}

pub fn get_user_desktop() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        if let Ok(key) = hkcu.open_subkey(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") {
            if let Ok(val) = key.get_value::<String, _>("Desktop") {
                return val;
            }
        }
    }
    let mut p = PathBuf::from(get_home_dir());
    p.push("Desktop");
    p.to_string_lossy().to_string()
}

pub fn get_watched_paths(cfg: &AppConfig) -> Vec<String> {
    let mut paths = Vec::new();
    if cfg.watch_downloads && !cfg.downloads.trim().is_empty() {
        paths.push(cfg.downloads.clone());
    }
    if cfg.watch_documents && !cfg.documents.trim().is_empty() {
        paths.push(cfg.documents.clone());
    }
    paths
}

pub fn get_all_system_paths_vec() -> Vec<String> {
    vec![
        get_user_downloads(),
        get_user_documents(),
        get_user_desktop(),
        get_user_pictures(),
        get_user_videos(),
        get_user_music(),
    ]
}

