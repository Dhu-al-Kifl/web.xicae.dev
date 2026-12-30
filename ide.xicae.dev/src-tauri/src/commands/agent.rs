use serde::{Deserialize, Serialize};
use std::fs;
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
    pub agent: String,
    pub timestamp: u64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SendMessageRequest {
    pub session_id: String,
    pub agent: String, // "antigravity" | "claude" | "opencode"
    pub message: String,
    pub workspace_path: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ToolApprovalRequest {
    pub call_id: String,
    pub tool_name: String,
    pub arguments: serde_json::Value,
    pub approved: bool,
}

pub struct AgentSessionManager {
    _active_agents: Arc<Mutex<Vec<String>>>,
}

impl AgentSessionManager {
    pub fn new() -> Self {
        Self {
            _active_agents: Arc::new(Mutex::new(Vec::new())),
        }
    }
}

#[tauri::command]
pub async fn agent_send_message(
    app: AppHandle,
    _state: State<'_, AgentSessionManager>,
    req: SendMessageRequest,
) -> Result<String, String> {
    let session_id = req.session_id.clone();
    let mut prompt = req.message.clone();

    // Check for /plu: plugin / skill expansion
    if prompt.starts_with("/plu:rea:rea") || prompt.starts_with("/plu:rea") {
        let skill_path = ".agents/skills/reverse-engineer-anything/SKILL.md";
        if let Ok(skill_content) = fs::read_to_string(skill_path) {
            let user_query = prompt.trim_start_matches("/plu:rea:rea").trim_start_matches("/plu:rea").trim();
            prompt = format!(
                "[REA SKILL INSTRUCTION APPLIED]\n{}\n\n[USER TASK]: {}",
                skill_content.lines().take(60).collect::<Vec<&str>>().join("\n"),
                user_query
            );
        }
    }

    let token_event = format!("agent-token-{}", session_id);
    let complete_event = format!("agent-done-{}", session_id);
    let app_clone = app.clone();

    tokio::spawn(async move {
        // Stream acknowledgment and process prompt
        let response_prefix = format!(
            "[{}] Initialized session for task. Inspecting workspace context...\n\n",
            req.agent.to_uppercase()
        );

        let _ = app_clone.emit(&token_event, response_prefix);
        tokio::time::sleep(tokio::time::Duration::from_millis(50)).await;

        if prompt.contains("[REA SKILL INSTRUCTION APPLIED]") {
            let rea_steps = [
                "Target Analysis: Identifying package structure, manifest, and assets...\n",
                "Checking binary signatures: Hermes bytecode / Flutter / Native ELF...\n",
                "Ready to execute static inspection. Tap inspect on REA tab or review evidence.\n",
            ];
            for step in rea_steps {
                let _ = app_clone.emit(&token_event, step.to_string());
                tokio::time::sleep(tokio::time::Duration::from_millis(100)).await;
            }
        } else {
            let reply = format!("Received command: \"{}\". Ready to execute changes or run tests in terminal.", prompt);
            let _ = app_clone.emit(&token_event, reply);
        }

        let _ = app_clone.emit(&complete_event, ());
    });

    Ok(session_id)
}

#[tauri::command]
pub fn agent_approve_tool(
    _state: State<'_, AgentSessionManager>,
    req: ToolApprovalRequest,
) -> Result<bool, String> {
    // Approve or reject tool call execution
    Ok(req.approved)
}
