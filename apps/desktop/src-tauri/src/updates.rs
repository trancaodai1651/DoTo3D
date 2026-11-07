use serde::Serialize;
use std::sync::{
    atomic::{AtomicBool, Ordering},
    Mutex,
};
use tauri::{AppHandle, State};
use tauri_plugin_updater::{Update, UpdaterExt};

#[derive(Default)]
pub struct PendingUpdate {
    update: Mutex<Option<Update>>,
    installing: AtomicBool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateMetadata {
    version: String,
    current_version: String,
    notes: Option<String>,
}

#[tauri::command]
pub async fn check_desktop_update(
    app: AppHandle,
    state: State<'_, PendingUpdate>,
) -> Result<Option<UpdateMetadata>, String> {
    if state.installing.load(Ordering::SeqCst) {
        return Err("Update installation is already running".into());
    }
    let update = app
        .updater()
        .map_err(|e| e.to_string())?
        .check()
        .await
        .map_err(|e| e.to_string())?;
    let metadata = update.as_ref().map(|value| UpdateMetadata {
        version: value.version.clone(),
        current_version: value.current_version.clone(),
        notes: value.body.clone(),
    });
    *state
        .update
        .lock()
        .map_err(|_| "Update state unavailable")? = update;
    Ok(metadata)
}

/// Called only by the explicit Update now button; no startup path installs updates.
#[tauri::command]
pub async fn install_desktop_update(
    app: AppHandle,
    state: State<'_, PendingUpdate>,
) -> Result<(), String> {
    if state.installing.swap(true, Ordering::SeqCst) {
        return Err("Update installation is already running".into());
    }
    let update = state
        .update
        .lock()
        .map_err(|_| "Update state unavailable")?
        .take();
    let Some(update) = update else {
        state.installing.store(false, Ordering::SeqCst);
        return Err("Check for an update first".into());
    };
    let result = update.download_and_install(|_, _| {}, || {}).await;
    if let Err(error) = result {
        *state
            .update
            .lock()
            .map_err(|_| "Update state unavailable")? = Some(update);
        state.installing.store(false, Ordering::SeqCst);
        return Err(error.to_string());
    }
    app.restart();
}
