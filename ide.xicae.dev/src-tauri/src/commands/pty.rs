use std::collections::HashMap;
use std::ffi::CString;
use std::sync::{Arc, Mutex};
use std::thread;
use tauri::{AppHandle, Emitter, State};

use crate::native_pty;

pub struct PtySession {
    master_fd: i32,
    child_pid: i32,
    active: Arc<Mutex<bool>>,
}

pub struct PtyManager {
    sessions: Arc<Mutex<HashMap<String, PtySession>>>,
}

impl PtyManager {
    pub fn new() -> Self {
        Self {
            sessions: Arc::new(Mutex::new(HashMap::new())),
        }
    }
}

#[tauri::command]
pub async fn pty_spawn(
    app: AppHandle,
    state: State<'_, PtyManager>,
    session_id: String,
    shell_path: Option<String>,
    working_dir: Option<String>,
    rows: u16,
    cols: u16,
) -> Result<bool, String> {
    let mut master_fd: i32 = -1;
    let mut name_buf = [0 as libc::c_char; 64];

    let res = unsafe {
        native_pty::pty_create_master(
            &mut master_fd,
            name_buf.as_mut_ptr(),
            name_buf.len(),
        )
    };

    if res != 0 || master_fd < 0 {
        return Err(format!("Failed to create PTY master: code {}", res));
    }

    unsafe {
        native_pty::pty_set_window_size(master_fd, rows as i32, cols as i32);
    }

    let c_shell = shell_path.and_then(|s| CString::new(s).ok());
    let c_dir = working_dir.and_then(|d| CString::new(d).ok());

    let shell_ptr = c_shell.as_ref().map_or(std::ptr::null(), |s| s.as_ptr());
    let dir_ptr = c_dir.as_ref().map_or(std::ptr::null(), |d| d.as_ptr());

    let mut child_pid: libc::pid_t = -1;
    let spawn_res = unsafe {
        native_pty::pty_spawn_shell(master_fd, shell_ptr, dir_ptr, &mut child_pid)
    };

    if spawn_res != 0 || child_pid <= 0 {
        unsafe { native_pty::pty_close_master(master_fd) };
        return Err(format!("Failed to spawn shell: code {}", spawn_res));
    }

    let active = Arc::new(Mutex::new(true));
    {
        let mut map = state.sessions.lock().unwrap();
        map.insert(
            session_id.clone(),
            PtySession {
                master_fd,
                child_pid,
                active: active.clone(),
            },
        );
    }

    let sess_id = session_id.clone();
    let is_active = active.clone();
    thread::spawn(move || {
        let mut buf = [0u8; 4096];
        let event_name = format!("pty-output-{}", sess_id);

        while *is_active.lock().unwrap() {
            let n = unsafe {
                native_pty::pty_read_data(
                    master_fd,
                    buf.as_mut_ptr() as *mut libc::c_char,
                    buf.len(),
                )
            };

            if n <= 0 {
                break;
            }

            let text = String::from_utf8_lossy(&buf[..n as usize]).to_string();
            let _ = app.emit(&event_name, text);
        }

        let _ = app.emit(&format!("pty-exit-{}", sess_id), ());
    });

    Ok(true)
}

#[tauri::command]
pub fn pty_write(
    state: State<'_, PtyManager>,
    session_id: String,
    data: String,
) -> Result<usize, String> {
    let map = state.sessions.lock().unwrap();
    if let Some(session) = map.get(&session_id) {
        let bytes = data.as_bytes();
        let written = unsafe {
            native_pty::pty_write_data(
                session.master_fd,
                bytes.as_ptr() as *const libc::c_char,
                bytes.len(),
            )
        };
        if written < 0 {
            Err("Failed to write to PTY".to_string())
        } else {
            Ok(written as usize)
        }
    } else {
        Err("Session not found".to_string())
    }
}

#[tauri::command]
pub fn pty_resize(
    state: State<'_, PtyManager>,
    session_id: String,
    rows: u16,
    cols: u16,
) -> Result<(), String> {
    let map = state.sessions.lock().unwrap();
    if let Some(session) = map.get(&session_id) {
        let res = unsafe {
            native_pty::pty_set_window_size(session.master_fd, rows as i32, cols as i32)
        };
        if res == 0 {
            Ok(())
        } else {
            Err("Resize failed".to_string())
        }
    } else {
        Err("Session not found".to_string())
    }
}

#[tauri::command]
pub fn pty_list_sessions(state: State<'_, PtyManager>) -> Vec<String> {
    let map = state.sessions.lock().unwrap();
    map.keys().cloned().collect()
}

#[tauri::command]
pub fn pty_close(state: State<'_, PtyManager>, session_id: String) -> Result<(), String> {
    let mut map = state.sessions.lock().unwrap();
    if let Some(session) = map.remove(&session_id) {
        *session.active.lock().unwrap() = false;
        unsafe {
            native_pty::pty_kill_child(session.child_pid);
            native_pty::pty_close_master(session.master_fd);
        }
    }
    Ok(())
}
