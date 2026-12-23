use serde::Serialize;
use tauri_plugin_dialog::DialogExt;
mod fonts;
mod makerworld;
mod updates;

#[derive(Serialize)]
struct DesktopStatus {
    offline: bool,
    platform: String,
    version: &'static str,
}

#[tauri::command]
fn desktop_status() -> DesktopStatus {
    DesktopStatus {
        offline: true,
        platform: std::env::consts::OS.to_string(),
        version: env!("CARGO_PKG_VERSION"),
    }
}

#[tauri::command]
async fn save_export_file(
    app: tauri::AppHandle,
    file_name: String,
    bytes: Vec<u8>,
) -> Result<Option<String>, String> {
    // Only write to the path selected by the user in the native save dialog.
    tauri::async_runtime::spawn_blocking(move || {
        let name = std::path::Path::new(&file_name)
            .file_name()
            .and_then(|name| name.to_str())
            .ok_or_else(|| "Invalid export filename".to_string())?;
        let extension = std::path::Path::new(name)
            .extension()
            .and_then(|extension| extension.to_str())
            .unwrap_or("bin");
        let dialog = app
            .dialog()
            .file()
            .set_file_name(name)
            .add_filter("Export file", &[extension]);
        let Some(selected) = dialog.blocking_save_file() else {
            return Ok(None);
        };
        let path = selected.into_path().map_err(|error| error.to_string())?;
        std::fs::write(&path, bytes)
            .map_err(|error| format!("Could not save export: {error}"))?;
        Ok(Some(path.display().to_string()))
    })
    .await
    .map_err(|error| error.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(updates::PendingUpdate::default())
        .invoke_handler(tauri::generate_handler![
            desktop_status,
            fonts::installed_fonts,
            fonts::read_installed_font,
            makerworld::makerworld_request,
            updates::check_desktop_update,
            updates::install_desktop_update,
            save_export_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running DoTo3D Desktop");
}
