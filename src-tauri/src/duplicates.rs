use md5::{Digest, Md5};
use rayon::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs::File;
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use walkdir::WalkDir;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DuplicateGroup {
    pub hash: String,
    pub size: u64,
    pub paths: Vec<String>,
}

fn compute_partial_hash(path: &Path) -> Option<String> {
    let mut file = File::open(path).ok()?;
    let metadata = file.metadata().ok()?;
    let size = metadata.len();
    if size == 0 {
        return None;
    }

    let mut hasher = Md5::new();
    let mut buffer = [0u8; 4096];

    // Read header 4KB
    if let Ok(n) = file.read(&mut buffer) {
        hasher.update(&buffer[..n]);
    }

    // Read tail 4KB
    if size > 4096 {
        if file.seek(SeekFrom::End(-4096)).is_ok() {
            if let Ok(n) = file.read(&mut buffer) {
                hasher.update(&buffer[..n]);
            }
        }
    }

    hasher.update(size.to_le_bytes());
    Some(format!("{:x}", hasher.finalize()))
}

fn compute_full_hash(path: &Path) -> Option<String> {
    let mut file = File::open(path).ok()?;
    let mut hasher = Md5::new();
    let mut buffer = [0u8; 65536];

    loop {
        match file.read(&mut buffer) {
            Ok(0) => break,
            Ok(n) => hasher.update(&buffer[..n]),
            Err(_) => return None,
        }
    }

    Some(format!("{:x}", hasher.finalize()))
}

pub fn scan_duplicates(dir_path: &str) -> Result<Vec<DuplicateGroup>, String> {
    let root = Path::new(dir_path);
    if !root.exists() {
        return Err("Ruta no existe".to_string());
    }

    // FASE 1: Agrupación por tamaño de archivo
    let mut size_map: HashMap<u64, Vec<PathBuf>> = HashMap::new();
    for entry in WalkDir::new(root).into_iter().filter_map(|e| e.ok()) {
        let path = entry.path();
        if path.is_file() {
            if let Ok(meta) = path.metadata() {
                let size = meta.len();
                if size > 0 {
                    size_map.entry(size).or_default().push(path.to_path_buf());
                }
            }
        }
    }

    // Filtrar solo tamaños con más de 1 archivo
    let candidate_sizes: Vec<(u64, Vec<PathBuf>)> = size_map
        .into_iter()
        .filter(|(_, files)| files.len() > 1)
        .collect();

    // FASE 2: Hash Parcial (Header + Tail 4KB)
    let mut partial_map: HashMap<(u64, String), Vec<PathBuf>> = HashMap::new();
    for (size, files) in candidate_sizes {
        for file_path in files {
            if let Some(phash) = compute_partial_hash(&file_path) {
                partial_map.entry((size, phash)).or_default().push(file_path);
            }
        }
    }

    // Filtrar candidatos para Hash Completo
    let candidate_files: Vec<(u64, Vec<PathBuf>)> = partial_map
        .into_iter()
        .filter(|(_, files)| files.len() > 1)
        .map(|((size, _), files)| (size, files))
        .collect();

    // FASE 3: Full MD5 en paralelo con rayon
    let mut full_hash_inputs: Vec<(u64, PathBuf)> = Vec::new();
    for (size, files) in candidate_files {
        for f in files {
            full_hash_inputs.push((size, f));
        }
    }

    let hashed_results: Vec<(u64, PathBuf, Option<String>)> = full_hash_inputs
        .into_par_iter()
        .map(|(size, path)| {
            let hash = compute_full_hash(&path);
            (size, path, hash)
        })
        .collect();

    let mut final_map: HashMap<String, (u64, Vec<String>)> = HashMap::new();
    for (size, path, hash_opt) in hashed_results {
        if let Some(hash) = hash_opt {
            let entry = final_map.entry(hash).or_insert((size, Vec::new()));
            entry.1.push(path.to_string_lossy().to_string());
        }
    }

    let mut duplicates = Vec::new();
    for (hash, (size, paths)) in final_map {
        if paths.len() > 1 {
            duplicates.push(DuplicateGroup { hash, size, paths });
        }
    }

    Ok(duplicates)
}

pub fn delete_duplicates(paths: Vec<String>) -> Result<usize, String> {
    let mut deleted_count = 0;

    for path_str in paths {
        let p = Path::new(&path_str);
        if p.exists() {
            if trash::delete(p).is_ok() {
                deleted_count += 1;
            }
        }
    }

    Ok(deleted_count)
}
