use crate::data_security;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct LicensePayload {
    pub hwid: String,
    pub license_key: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AuthResponse {
    pub success: bool,
    pub message: String,
}

pub async fn validate_license(license_key: &str, api_url: &str) -> Result<AuthResponse, String> {
    let hwid = data_security::get_hwid();
    let payload = LicensePayload {
        hwid,
        license_key: license_key.to_string(),
    };

    let client = reqwest::Client::new();
    let res = client
        .post(api_url)
        .json(&payload)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if res.status().is_success() {
        let auth_res = res.json::<AuthResponse>().await.map_err(|e| e.to_string())?;
        Ok(auth_res)
    } else {
        Ok(AuthResponse {
            success: false,
            message: format!("Error en servidor: {}", res.status()),
        })
    }
}
