use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use pbkdf2::pbkdf2_hmac;
use sha2::Sha256;

pub fn get_hwid() -> String {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::*;
        use winreg::RegKey;
        let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
        if let Ok(key) = hklm.open_subkey(r"SOFTWARE\Microsoft\Cryptography") {
            if let Ok(guid) = key.get_value::<String, _>("MachineGuid") {
                return guid;
            }
        }
    }
    "UNKNOWN-HWID-0000".to_string()
}

fn derive_key(hwid: &str, salt: &[u8]) -> [u8; 32] {
    let mut key = [0u8; 32];
    pbkdf2_hmac::<Sha256>(hwid.as_bytes(), salt, 100_000, &mut key);
    key
}

fn bytes_to_hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{:02x}", b)).collect()
}

fn hex_to_bytes(s: &str) -> Result<Vec<u8>, String> {
    if s.len() % 2 != 0 {
        return Err("Hex string inválido".to_string());
    }
    (0..s.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&s[i..i + 2], 16).map_err(|e| e.to_string()))
        .collect()
}

pub fn encrypt_data(plain_text: &str) -> Result<String, String> {
    let hwid = get_hwid();
    let salt = b"easy_organizer_salt_2026";
    let key = derive_key(&hwid, salt);

    let cipher = Aes256Gcm::new_from_slice(&key).map_err(|e| e.to_string())?;
    let nonce_bytes = [12u8; 12];
    let nonce = Nonce::from_slice(&nonce_bytes);

    let ciphertext = cipher
        .encrypt(nonce, plain_text.as_bytes())
        .map_err(|e| e.to_string())?;

    Ok(bytes_to_hex(&ciphertext))
}

pub fn decrypt_data(hex_cipher: &str) -> Result<String, String> {
    let hwid = get_hwid();
    let salt = b"easy_organizer_salt_2026";
    let key = derive_key(&hwid, salt);

    let cipher = Aes256Gcm::new_from_slice(&key).map_err(|e| e.to_string())?;
    let nonce_bytes = [12u8; 12];
    let nonce = Nonce::from_slice(&nonce_bytes);

    let encrypted_bytes = hex_to_bytes(hex_cipher)?;
    let decrypted_bytes = cipher
        .decrypt(nonce, encrypted_bytes.as_ref())
        .map_err(|e| e.to_string())?;

    String::from_utf8(decrypted_bytes).map_err(|e| e.to_string())
}
