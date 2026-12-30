pub mod commands;
pub mod native_pty;

use commands::agent::AgentSessionManager;
use commands::pty::PtyManager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(PtyManager::new())
        .manage(AgentSessionManager::new())
        .invoke_handler(tauri::generate_handler![
            commands::pty::pty_spawn,
            commands::pty::pty_write,
            commands::pty::pty_resize,
            commands::pty::pty_list_sessions,
            commands::pty::pty_close,
            commands::agent::agent_send_message,
            commands::agent::agent_approve_tool,
            commands::rea::rea_analyze_apk,
            commands::rea::rea_list_skills,
            commands::fs::fs_list_dir,
            commands::fs::fs_read_file,
            commands::fs::fs_write_file,
            commands::fs::fs_create_file,
            commands::fs::fs_delete_path,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Xicae IDE tauri application");
}
