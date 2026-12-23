use std::path::PathBuf;

// The webview receives an opaque directory index and file name. Resolve only
// entries enumerated here, never a path supplied by the frontend.
fn files() -> impl Iterator<Item = (String, PathBuf)> {
    [
        ("WINDIR", "Fonts"),
        ("LOCALAPPDATA", r"Microsoft\Windows\Fonts"),
    ]
    .into_iter()
    .enumerate()
    .filter_map(|(i, (var, sub))| {
        let dir = PathBuf::from(std::env::var_os(var)?).join(sub);
        Some(std::fs::read_dir(dir).ok()?.flatten().map(move |e| (i, e)))
    })
    .flatten()
    .filter_map(|(i, e)| {
        let path = e.path();
        let ext = path.extension()?.to_str()?.to_ascii_lowercase();
        if !matches!(ext.as_str(), "ttf" | "otf") || !e.file_type().ok()?.is_file() {
            return None;
        }
        Some((format!("{i}/{}", e.file_name().to_str()?), path))
    })
}

#[tauri::command]
pub async fn installed_fonts() -> Vec<String> {
    let mut names: Vec<_> = files().map(|(id, _)| id).collect();
    names.sort_by_key(|id| id[2..].to_ascii_lowercase());
    names
}

#[tauri::command]
pub async fn read_installed_font(id: String) -> Result<tauri::ipc::Response, String> {
    let (_, path) = files()
        .find(|(key, _)| *key == id)
        .ok_or("Font not found")?;
    if path.metadata().map_err(|_| "Missing font")?.len() > 16 * 1024 * 1024 {
        return Err("Font too large".into());
    }
    let bytes = std::fs::read(path).map_err(|_| "Cannot read font")?;
    Ok(tauri::ipc::Response::new(bytes))
}

#[cfg(test)]
mod tests {
    #[test]
    fn rejects_paths() {
        assert!(!super::files().any(|(key, _)| key == "0/../bad.ttf"));
        #[cfg(target_os = "windows")]
        assert!(super::files().any(|(_, path)| path.is_file()));
    }
}
