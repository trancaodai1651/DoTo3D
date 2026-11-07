use reqwest::{redirect::Policy, Client, Response};
use serde_json::{json, Value};
use std::{io::Write, time::Duration};
use tauri_plugin_dialog::DialogExt;

const PUBLIC: &str = "https://mwc.3dhubvn.net/api/v1/makerworld/public/china";
const CHINA: &str = "https://api.bambulab.cn/v1/design-service";
const MAX_FILE: usize = 512 * 1024 * 1024;

fn positive_id(value: &Value, field: &str) -> Result<u64, String> {
    value[field]
        .as_u64()
        .filter(|id| *id > 0 && *id <= 9_007_199_254_740_991)
        .ok_or_else(|| format!("Invalid {field}"))
}
fn client() -> Result<Client, String> {
    Client::builder()
        .user_agent("FormaForgeDT/0.1.19")
        .timeout(Duration::from_secs(180))
        .redirect(Policy::none())
        .build()
        .map_err(|e| e.to_string())
}
async fn json_response(response: Response) -> Result<Value, String> {
    let status = response.status();
    // Do not return signed URLs, tokens or raw network diagnostics to the frontend.
    let value: Value = response
        .json()
        .await
        .map_err(|_| "MakerWorld returned invalid JSON")?;
    if !status.is_success() {
        return Err(format!(
            "MakerWorld HTTP {}: {}",
            status.as_u16(),
            value["detail"]
                .as_str()
                .or(value["error"].as_str())
                .unwrap_or("Không thể truy cập mẫu; kiểm tra tài khoản và quyền tải.")
        ));
    }
    Ok(value)
}
async fn china_json(client: &Client, path: &str, token: &str) -> Result<Value, String> {
    let response = client
        .get(format!("{CHINA}/{path}"))
        .bearer_auth(token)
        .send()
        .await
        .map_err(|_| "Không kết nối được Bambu China.")?;
    json_response(response).await
}
fn allowed_cdn(url: &reqwest::Url) -> bool {
    url.scheme() == "https"
        && url.username().is_empty()
        && url.password().is_none()
        && url.port_or_known_default() == Some(443)
        && url
            .host_str()
            .map(|host| {
                [
                    "makerworld.bblmw.cn",
                    "public-cdn.bblmw.cn",
                    "makerworld.bblmw.com",
                    "public-cdn.bblmw.com",
                ]
                .contains(&host)
            })
            .unwrap_or(false)
}
async fn cdn_response(client: &Client, source: &str) -> Result<Response, String> {
    let mut url = reqwest::Url::parse(source).map_err(|_| "Invalid download URL")?;
    for _ in 0..5 {
        if !allowed_cdn(&url) {
            return Err("MakerWorld returned an unsupported download host".into());
        }
        // Bearer token is deliberately absent on CDN requests and redirects.
        let response = client
            .get(url.clone())
            .send()
            .await
            .map_err(|_| "Không tải được file 3MF.")?;
        if response.status().is_redirection() {
            let location = response
                .headers()
                .get(reqwest::header::LOCATION)
                .and_then(|v| v.to_str().ok())
                .ok_or("Invalid CDN redirect")?;
            url = url.join(location).map_err(|_| "Invalid CDN redirect")?;
        } else {
            return Ok(response);
        }
    }
    Err("Too many download redirects".into())
}

#[tauri::command]
pub async fn makerworld_request(
    app: tauri::AppHandle,
    action: String,
    payload: Value,
    token: Option<String>,
) -> Result<Value, String> {
    if !["stats", "resolve", "download"].contains(&action.as_str()) {
        return Err("Unsupported MakerWorld action".into());
    }
    let http = client()?;
    let token = token.as_deref().map(str::trim).filter(|v| !v.is_empty());
    if token.map(str::len).unwrap_or(0) > 16_384 {
        return Err("Invalid access token".into());
    }
    if action == "stats" {
        return json_response(
            http.get(format!("{PUBLIC}/stats"))
                .send()
                .await
                .map_err(|_| "Không kết nối được máy chủ dùng chung.")?,
        )
        .await;
    }
    let model_id = positive_id(&payload, "model_id")?;
    if action == "resolve" {
        if let Some(token) = token {
            let design = china_json(&http, &format!("design/{model_id}"), token).await?;
            let instances = design["instances"].as_array().cloned().unwrap_or_default();
            return Ok(
                json!({"model_id":model_id,"profile_id":payload["profile_id"],"design":design,"instances":instances}),
            );
        }
        // Reconstruct a canonical link; the native command never fetches caller-supplied URLs.
        let fragment = payload["profile_id"]
            .as_u64()
            .filter(|id| *id > 0)
            .map(|id| format!("#profileId-{id}"))
            .unwrap_or_default();
        return json_response(
            http.post(format!("{PUBLIC}/resolve"))
                .json(
                    &json!({"url":format!("https://makerworld.cn/zh/models/{model_id}{fragment}")}),
                )
                .send()
                .await
                .map_err(|_| "Không xem được mẫu MakerWorld.")?,
        )
        .await;
    }
    let profile_id = positive_id(&payload, "profile_id")?;
    let response = if let Some(token) = token {
        let design = china_json(&http, &format!("design/{model_id}"), token).await?;
        let instance_id = design["instances"]
            .as_array()
            .and_then(|items| {
                items
                    .iter()
                    .find(|item| item["profileId"].as_u64() == Some(profile_id))
            })
            .and_then(|item| item["id"].as_u64())
            .ok_or("Cấu hình không thuộc mẫu này hoặc không còn khả dụng.")?;
        let manifest = china_json(
            &http,
            &format!("instance/{instance_id}/f3mf?type=download"),
            token,
        )
        .await?;
        let source = manifest["url"]
            .as_str()
            .filter(|v| !v.is_empty())
            .ok_or("Tài khoản chưa được cấp quyền tải file này.")?;
        cdn_response(&http, source).await?
    } else {
        http.post(format!("{PUBLIC}/download"))
            .json(&json!({"model_id":model_id,"profile_id":profile_id}))
            .send()
            .await
            .map_err(|_| "Không tải được file từ máy chủ dùng chung.")?
    };
    if !response.status().is_success() {
        return json_response(response).await;
    }
    if response.content_length().unwrap_or(0) > MAX_FILE as u64 {
        return Err("File vượt quá 512 MB.".into());
    }
    let name = format!("makerworld-{model_id}-{profile_id}.3mf");
    let selected = app
        .dialog()
        .file()
        .set_file_name(&name)
        .add_filter("3MF", &["3mf"])
        .blocking_save_file();
    let Some(selected) = selected else {
        return Ok(Value::Null);
    };
    let path = selected.into_path().map_err(|_| "Invalid save path")?;
    // Download to a temporary file beside the selected destination; never replace it on failure.
    let mut temp = tempfile::NamedTempFile::new_in(path.parent().ok_or("Invalid save path")?)
        .map_err(|_| "Không tạo được file tạm.")?;
    let mut response = response;
    let mut count = 0usize;
    let mut header = Vec::new();
    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|_| "Tải file bị gián đoạn; file cũ được giữ nguyên.")?
    {
        count += chunk.len();
        if count > MAX_FILE {
            return Err("File vượt quá 512 MB.".into());
        }
        if header.len() < 4 {
            header.extend(chunk.iter().take(4 - header.len()));
        }
        temp.write_all(&chunk)
            .map_err(|_| "Không ghi được file 3MF.")?;
    }
    if header.get(..2) != Some(&[80, 75]) {
        return Err("Máy chủ không trả về file 3MF hợp lệ.".into());
    }
    temp.flush().map_err(|_| "Không ghi được file 3MF.")?;
    temp.persist(&path)
        .map_err(|_| "Không lưu được file 3MF.")?;
    Ok(json!(path.display().to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn download_host_boundary() {
        for value in [
            "http://makerworld.bblmw.cn/a",
            "https://makerworld.bblmw.cn.evil.test/a",
            "https://127.0.0.1/a",
            "https://user@makerworld.bblmw.cn/a",
            "https://makerworld.bblmw.cn:8080/a",
        ] {
            assert!(!allowed_cdn(&reqwest::Url::parse(value).unwrap()));
        }
        assert!(allowed_cdn(
            &reqwest::Url::parse("https://makerworld.bblmw.cn/a?signature=abc").unwrap()
        ));
    }
    #[test]
    fn identifiers_are_bounded() {
        assert!(positive_id(&json!({"id":0}), "id").is_err());
        assert!(positive_id(&json!({"id":"1/../../"}), "id").is_err());
        assert_eq!(positive_id(&json!({"id":123}), "id").unwrap(), 123);
    }
}
