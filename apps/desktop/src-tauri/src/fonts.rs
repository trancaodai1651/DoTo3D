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

// Registry data is display-only. Never use registry paths for file reads.
fn display_names() -> std::collections::HashMap<String, String> {
    #[cfg(not(windows))]
    return Default::default();
    #[cfg(windows)]
    {
        use winreg::{enums::*, RegKey};
        let mut names = std::collections::HashMap::new();
        for (i, hive) in [HKEY_LOCAL_MACHINE, HKEY_CURRENT_USER]
            .into_iter()
            .enumerate()
        {
            let Ok(key) = RegKey::predef(hive)
                .open_subkey(r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts")
            else {
                continue;
            };
            for (title, value) in key.enum_values().flatten() {
                if !matches!(value.vtype, REG_SZ | REG_EXPAND_SZ) {
                    continue;
                }
                let path = PathBuf::from(value.to_string());
                if let Some(file) = path.file_name().and_then(|name| name.to_str()) {
                    let name = title
                        .trim_end_matches(" (TrueType)")
                        .trim_end_matches(" (OpenType)");
                    names.insert(format!("{i}/{file}").to_lowercase(), name.to_owned());
                }
            }
        }
        names
    }
}

#[tauri::command]
pub async fn installed_fonts() -> Vec<(String, String)> {
    let names = display_names();
    let mut rows: Vec<_> = files()
        .map(|(id, path)| {
            let name = names.get(&id.to_lowercase()).cloned().unwrap_or_else(|| {
                path.file_stem()
                    .unwrap_or_default()
                    .to_string_lossy()
                    .into_owned()
            });
            (id, name)
        })
        .collect();
    rows.sort_by_key(|(_, name)| name.to_lowercase());
    rows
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
    #[cfg(windows)]
    #[test]
    fn windows_typeface_names() {
        let names = super::display_names();
        assert!(!names.is_empty());
        if let Some(title) = names.get("0/timesbd.ttf") {
            assert!(title.contains("Times New Roman"));
            assert!(!title.contains("TrueType"));
        }
    }

    #[test]
    fn rejects_paths() {
        assert!(!super::files().any(|(key, _)| key == "0/../bad.ttf"));
        #[cfg(target_os = "windows")]
        assert!(super::files().any(|(_, path)| path.is_file()));
    }
}
