use crate::core_utilities::{
    self, ensure_unique_path_with_source, load_config, load_history, load_transactions,
    save_history, save_transactions, HistoryItem, MovementRecord, TransactionBatch,
};
use chrono::Local;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;
use walkdir::WalkDir;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MoveOperation {
    pub source: String,
    pub destination: String,
    pub category: String,
    pub filename: String,
    #[serde(default)]
    pub is_duplicate: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OrganizeResult {
    pub count: usize,
    pub single_filename: Option<String>,
    pub single_destination: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct PreviewResult {
    pub total_files: usize,
    pub operations: Vec<MoveOperation>,
}

pub fn get_category_by_ext(ext: &str, cfg: &core_utilities::AppConfig) -> String {
    let ext_lower = ext.to_lowercase();
    for (cat, exts) in &cfg.categories {
        if exts.iter().any(|e| e.to_lowercase() == ext_lower) {
            return cat.clone();
        }
    }
    "Otros".to_string()
}

pub fn get_smart_category(filename: &str, ext: &str, cfg: &core_utilities::AppConfig) -> String {
    let fname_lower = filename.to_lowercase();
    let ext_lower = ext.to_lowercase();

    for rule in &cfg.smart_rules {
        let patterns: Vec<&str> = rule
            .pattern
            .split(',')
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
            .collect();
        let matches_any = patterns.iter().any(|pat| fname_lower.contains(&pat.to_lowercase()));
        if matches_any {
            if !matches!(ext_lower.as_str(), ".exe" | ".msi" | ".bat" | ".sh") {
                return rule.category.clone();
            }
        }
    }
    get_category_by_ext(ext, cfg)
}

pub fn is_file_safe_to_move(path: &Path) -> bool {
    let filename_lower = match path.file_name().and_then(|n| n.to_str()) {
        Some(name) => name.to_lowercase(),
        None => return false,
    };

    // 1. Archivos temporales de bloqueo de oficina, editores o del sistema
    if filename_lower.starts_with("~$")
        || filename_lower.starts_with(".~lock.")
        || filename_lower.starts_with(".")
        || filename_lower == "thumbs.db"
        || filename_lower == "desktop.ini"
        || filename_lower.ends_with(".bak")
        || filename_lower.ends_with("~")
    {
        return false;
    }

    // 2. Extensiones de descargas en curso o archivos incompletos
    if filename_lower.ends_with(".crdownload")
        || filename_lower.ends_with(".part")
        || filename_lower.ends_with(".partial")
        || filename_lower.ends_with(".download")
        || filename_lower.ends_with(".opdownload")
        || filename_lower.ends_with(".aria2")
        || filename_lower.ends_with(".tmp")
        || filename_lower.ends_with(".temp")
        || filename_lower.ends_with(".lock")
        || filename_lower.ends_with(".lck")
    {
        return false;
    }

    let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase();
    match ext.as_str() {
        "crdownload" | "part" | "partial" | "download" | "opdownload" | "aria2" | "tmp" | "temp" | "lock" | "lck" => {
            return false;
        }
        _ => {}
    }

    // 3. Comprobación de metadatos (tamaño 0 y tiempo de modificación reciente)
    if let Ok(meta) = path.metadata() {
        if meta.is_dir() {
            return false;
        }
        // Archivos vacíos que recién se están creando por un navegador/programa
        if meta.len() == 0 {
            return false;
        }
        // Si fue modificado hace menos de 15 segundos, aún puede estar siendo escrito o descargado
        if let Ok(modified) = meta.modified() {
            if let Ok(elapsed) = modified.elapsed() {
                if elapsed.as_secs() < 15 {
                    return false;
                }
            }
        }
    } else {
        return false;
    }

    // 4. Comprobación de conflicto con programas abiertos (Sharing violation / file lock en Windows)
    #[cfg(target_os = "windows")]
    {
        use std::fs::OpenOptions;
        if let Ok(meta) = path.metadata() {
            if !meta.permissions().readonly() {
                match OpenOptions::new().write(true).open(path) {
                    Ok(_file) => {}
                    Err(err) => {
                        if let Some(code) = err.raw_os_error() {
                            // 32: ERROR_SHARING_VIOLATION
                            // 33: ERROR_LOCK_VIOLATION
                            // 5: ERROR_ACCESS_DENIED
                            if code == 32 || code == 33 || code == 5 {
                                return false;
                            }
                        }
                        return false;
                    }
                }
            } else {
                match OpenOptions::new().read(true).open(path) {
                    Ok(_file) => {}
                    Err(err) => {
                        if let Some(code) = err.raw_os_error() {
                            if code == 32 || code == 33 {
                                return false;
                            }
                        }
                    }
                }
            }
        }
    }

    true
}

pub fn compute_destination_path(
    src_path: &Path,
    root_base: &Path,
    cfg: &core_utilities::AppConfig,
) -> (String, String, bool) {
    let filename = src_path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("file");
    let ext = src_path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| format!(".{}", e))
        .unwrap_or_default();

    let cat = get_smart_category(filename, &ext, cfg);
    let dest_mode = &cfg.destination_mode;

    let mut dest_dir = {
        let cat_path = std::path::PathBuf::from(&cat);
        if cat_path.is_absolute() {
            cat_path
        } else if dest_mode == "system_folders" {
            let parts: Vec<&str> = cat.split('/').collect();
            let main_cat = parts[0];
            let sub_cat = if parts.len() > 1 { parts[1..].join("/") } else { String::new() };

            let system_target = match main_cat {
                "Documentos" => Some(core_utilities::get_user_documents()),
                "Imagenes" | "Imágenes" => Some(core_utilities::get_user_pictures()),
                "Videos" | "Vídeos" => Some(core_utilities::get_user_videos()),
                "Audio" | "Musica" | "Música" => Some(core_utilities::get_user_music()),
                _ => None,
            };

            if let Some(sys_path) = system_target {
                let mut p = std::path::PathBuf::from(sys_path);
                if !sub_cat.is_empty() {
                    p.push(sub_cat);
                }
                p
            } else {
                root_base.join(&cat)
            }
        } else {
            root_base.join(&cat)
        }
    };

    if cfg.organize_by_date {
        let now = Local::now();
        let year = now.format("%Y").to_string();
        let month = now.format("%m").to_string();
        dest_dir.push(year);
        dest_dir.push(month);
    }

    // Si el archivo ya se encuentra dentro de la carpeta destino correspondiente, no se debe mover ni renombrar
    if let Some(src_parent) = src_path.parent() {
        let is_already_in_dest = if let (Ok(p1), Ok(p2)) = (src_parent.canonicalize(), dest_dir.canonicalize()) {
            p1 == p2
        } else {
            src_parent.to_string_lossy().to_lowercase().trim_end_matches(['\\', '/'])
                == dest_dir.to_string_lossy().to_lowercase().trim_end_matches(['\\', '/'])
        };
        if is_already_in_dest {
            return (src_path.to_string_lossy().to_string(), cat, false);
        }
    }

    let target_file = dest_dir.join(filename);
    let mut is_duplicate = false;

    // Detección de duplicado inteligente: Nombre + Extensión + Peso total en bytes
    if target_file.exists() && target_file != src_path {
        if let (Ok(s_meta), Ok(t_meta)) = (src_path.metadata(), target_file.metadata()) {
            if s_meta.len() == t_meta.len() {
                // Mismo nombre, misma extensión y mismo peso exacto en bytes
                is_duplicate = true;
            }
        }
    }

    let unique_file = if is_duplicate {
        target_file
    } else {
        ensure_unique_path_with_source(&target_file, Some(src_path))
    };

    (unique_file.to_string_lossy().to_string(), cat, is_duplicate)
}

pub fn scan_preview(paths: Vec<String>) -> Result<PreviewResult, String> {
    let cfg = load_config();
    let mut operations = Vec::new();

    for path_str in paths {
        let root = Path::new(&path_str);
        if !root.exists() {
            continue;
        }

        if root.is_file() {
            if is_file_safe_to_move(root) {
                let (dest, cat, is_duplicate) = compute_destination_path(root, root.parent().unwrap_or(root), &cfg);
                let is_same = if let (Ok(p_canon), Ok(dest_canon)) = (root.canonicalize(), Path::new(&dest).canonicalize()) {
                    p_canon == dest_canon
                } else {
                    root.to_string_lossy().to_lowercase() == dest.to_lowercase()
                };
                if !is_same || is_duplicate {
                    operations.push(MoveOperation {
                        source: root.to_string_lossy().to_string(),
                        destination: dest,
                        category: cat,
                        filename: root.file_name().unwrap_or_default().to_string_lossy().to_string(),
                        is_duplicate,
                    });
                }
            }
        } else {
            // Escanear exclusivamente los archivos sueltos en el primer nivel (raíz) de la carpeta.
            // Las subcarpetas creadas por el usuario (ej: "xxx") NO se tocan ni se entra en ellas.
            for entry in WalkDir::new(root).min_depth(1).max_depth(1).into_iter().filter_map(|e| e.ok()) {
                let p = entry.path();
                if p.is_file() && is_file_safe_to_move(p) {
                    let (dest, cat, is_duplicate) = compute_destination_path(p, root, &cfg);
                    let is_same = if let (Ok(p_canon), Ok(dest_canon)) = (p.canonicalize(), Path::new(&dest).canonicalize()) {
                        p_canon == dest_canon
                    } else {
                        p.to_string_lossy().to_lowercase() == dest.to_lowercase()
                    };
                    if !is_same || is_duplicate {
                        operations.push(MoveOperation {
                            source: p.to_string_lossy().to_string(),
                            destination: dest,
                            category: cat,
                            filename: p.file_name().unwrap_or_default().to_string_lossy().to_string(),
                            is_duplicate,
                        });
                    }
                }
            }
        }
    }

    let total = operations.len();
    Ok(PreviewResult {
        total_files: total,
        operations,
    })
}

pub fn execute_organize(paths: Vec<String>) -> Result<OrganizeResult, String> {
    let preview = scan_preview(paths)?;
    if preview.operations.is_empty() {
        return Ok(OrganizeResult {
            count: 0,
            single_filename: None,
            single_destination: None,
        });
    }

    let mut history = load_history();
    let mut transactions = load_transactions();
    let batch_id = uuid_simple();
    let timestamp = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();

    let mut batch_movements = Vec::new();
    let mut count = 0;
    let mut last_filename = None;
    let mut last_destination = None;

    for op in preview.operations {
        let src = Path::new(&op.source);
        let dest = Path::new(&op.destination);

        if src.exists() && is_file_safe_to_move(src) {
            let moved_ok = if op.is_duplicate {
                // Duplicado idéntico en destino (mismo nombre, extensión y peso):
                // se descarta la copia redundante de Descargas a la Papelera de Reciclaje
                trash::delete(src).is_ok()
            } else {
                if let Some(parent) = dest.parent() {
                    let _ = fs::create_dir_all(parent);
                }
                fs::rename(src, dest).is_ok()
                    || (fs::copy(src, dest).is_ok() && fs::remove_file(src).is_ok())
            };

            if moved_ok {
                count += 1;
                let filename = op.filename.clone();
                last_filename = Some(filename.clone());
                last_destination = Some(op.category.clone());

                let dest_label = if op.is_duplicate {
                    format!("{} (Duplicado idéntico enviado a papelera)", op.destination)
                } else {
                    op.destination.clone()
                };

                batch_movements.push(MovementRecord {
                    source: op.source.clone(),
                    destination: dest_label.clone(),
                    filename: filename.clone(),
                });

                history.insert(
                    0,
                    HistoryItem {
                        timestamp: timestamp.clone(),
                        source: op.source,
                        destination: dest_label,
                        filename,
                    },
                );
            }
        }
    }

    if !batch_movements.is_empty() {
        transactions.insert(
            0,
            TransactionBatch {
                id: batch_id,
                timestamp,
                movements: batch_movements,
            },
        );
        save_transactions(&transactions);
        save_history(&history);
    }

    Ok(OrganizeResult {
        count,
        single_filename: if count == 1 { last_filename } else { None },
        single_destination: if count == 1 { last_destination } else { None },
    })
}

pub fn undo_transaction(transaction_id: String) -> Result<bool, String> {
    let mut transactions = load_transactions();
    let mut target_index = None;

    for (idx, batch) in transactions.iter().enumerate() {
        if batch.id == transaction_id {
            target_index = Some(idx);
            break;
        }
    }

    if let Some(idx) = target_index {
        let batch = transactions.remove(idx);
        for mov in batch.movements.iter().rev() {
            let dest = Path::new(&mov.destination);
            let src = Path::new(&mov.source);

            if dest.exists() {
                if let Some(parent) = src.parent() {
                    let _ = fs::create_dir_all(parent);
                }
                let _ = fs::rename(dest, src).or_else(|_| fs::copy(dest, src).and_then(|_| fs::remove_file(dest)));
            }
        }
        save_transactions(&transactions);
        return Ok(true);
    }

    Err("Transacción no encontrada".to_string())
}

fn uuid_simple() -> String {
    let now = Local::now().format("%Y%m%d%H%M%S%3f").to_string();
    format!("tx-{}", now)
}
