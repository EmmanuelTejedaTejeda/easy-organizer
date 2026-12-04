use crate::core_utilities;
use crate::file_organizer;
use serde::Serialize;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::thread;
use std::time::Duration;
use tauri::Emitter;

static MONITOR_STOP: AtomicBool = AtomicBool::new(false);
static MONITOR_ACTIVE: AtomicBool = AtomicBool::new(false);
static APP_HANDLE: Mutex<Option<tauri::AppHandle>> = Mutex::new(None);

#[derive(Debug, Serialize, Clone)]
pub struct MonitorActivityPayload {
    pub count: usize,
    pub filename: Option<String>,
    pub destination: Option<String>,
}

pub fn set_app_handle(handle: tauri::AppHandle) {
    if let Ok(mut lock) = APP_HANDLE.lock() {
        *lock = Some(handle);
    }
}

pub fn is_monitor_running() -> bool {
    MONITOR_ACTIVE.load(Ordering::SeqCst)
}

pub fn start_monitor() -> bool {
    if MONITOR_ACTIVE.load(Ordering::SeqCst) {
        return true;
    }
    MONITOR_STOP.store(false, Ordering::SeqCst);
    MONITOR_ACTIVE.store(true, Ordering::SeqCst);

    let mut cfg = core_utilities::load_config();
    cfg.realtime_monitor_enabled = true;
    core_utilities::save_config(&cfg);

    thread::spawn(move || {
        let mut is_first_run = true;

        while !MONITOR_STOP.load(Ordering::SeqCst) {
            let cfg = core_utilities::load_config();
            if cfg.realtime_monitor_enabled {
                let paths = if is_first_run {
                    is_first_run = false;
                    // Primera pasada: revisión general inicial a las carpetas principales
                    core_utilities::get_all_system_paths_vec()
                } else {
                    // Pasadas continuas: exclusivamente carpeta de Descargas (puerta de entrada)
                    vec![core_utilities::get_user_downloads()]
                };

                if !paths.is_empty() {
                    if let Ok(res) = file_organizer::execute_organize(paths) {
                        if res.count > 0 {
                            if let Ok(lock) = APP_HANDLE.lock() {
                                if let Some(app) = lock.as_ref() {
                                    let _ = app.emit(
                                        "monitor-activity",
                                        MonitorActivityPayload {
                                            count: res.count,
                                            filename: res.single_filename,
                                            destination: res.single_destination,
                                        },
                                    );
                                }
                            }
                        }
                    }
                }
            }

            // Monitoreo continuo: ciclo de comprobación cada 15 segundos (30 * 500ms)
            for _ in 0..30 {
                if MONITOR_STOP.load(Ordering::SeqCst) {
                    break;
                }
                thread::sleep(Duration::from_millis(500));
            }
        }
        MONITOR_ACTIVE.store(false, Ordering::SeqCst);
    });

    true
}

pub fn stop_monitor() -> bool {
    MONITOR_STOP.store(true, Ordering::SeqCst);
    MONITOR_ACTIVE.store(false, Ordering::SeqCst);

    let mut cfg = core_utilities::load_config();
    cfg.realtime_monitor_enabled = false;
    core_utilities::save_config(&cfg);

    true
}

