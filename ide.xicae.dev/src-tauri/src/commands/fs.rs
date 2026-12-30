use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Debug, Serialize, Deserialize)]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
}

#[tauri::command]
pub fn fs_list_dir(dir_path: Option<String>) -> Result<Vec<FileEntry>, String> {
    let target = dir_path.unwrap_or_else(|| ".".to_string());
    let path = Path::new(&target);

    let read_dir = fs::read_dir(path).map_err(|e| format!("Failed to read directory: {}", e))?;
    let mut entries = Vec::new();

    for item in read_dir.flatten() {
        let file_type = item.file_type().map_err(|e| e.to_string())?;
        let metadata = item.metadata().map_err(|e| e.to_string())?;
        let name = item.file_name().to_string_lossy().to_string();

        if name.starts_with('.') && name != ".agents" {
            continue;
        }

        entries.push(FileEntry {
            name,
            path: item.path().to_string_lossy().to_string(),
            is_dir: file_type.is_dir(),
            size: metadata.len(),
        });
    }

    entries.sort_by(|a, b| {
        if a.is_dir == b.is_dir {
            a.name.cmp(&b.name)
        } else if a.is_dir {
            std::cmp::Ordering::Less
        } else {
            std::cmp::Ordering::Greater
        }
    });

    Ok(entries)
}

#[tauri::command]
pub fn fs_read_file(file_path: String) -> Result<String, String> {
    fs::read_to_string(&file_path).map_err(|e| format!("Failed to read file: {}", e))
}

#[tauri::command]
pub fn fs_write_file(file_path: String, content: String) -> Result<bool, String> {
    fs::write(&file_path, content)
        .map(|_| true)
        .map_err(|e| format!("Failed to write file: {}", e))
}

#[tauri::command]
pub fn fs_create_file(file_path: String) -> Result<bool, String> {
    if Path::new(&file_path).exists() {
        return Err("File already exists".to_string());
    }
    fs::write(&file_path, "")
        .map(|_| true)
        .map_err(|e| format!("Failed to create file: {}", e))
}

#[tauri::command]
pub fn fs_delete_path(target_path: String) -> Result<bool, String> {
    let path = Path::new(&target_path);
    if path.is_dir() {
        fs::remove_dir_all(path).map(|_| true).map_err(|e| e.to_string())
    } else {
        fs::remove_file(path).map(|_| true).map_err(|e| e.to_string())
    }
}
