use serde::{Deserialize, Serialize};
use std::fs::File;
use std::io::Read;
use std::path::Path;
use zip::ZipArchive;

#[derive(Debug, Serialize, Deserialize)]
pub struct ApkAnalysisResult {
    pub package_name: String,
    pub frameworks: Vec<String>,
    pub permissions: Vec<String>,
    pub native_libraries: Vec<String>,
    pub architectures: Vec<String>,
    pub has_hermes_bytecode: bool,
    pub hermes_version: Option<u32>,
    pub total_dex_files: usize,
    pub entry_points: Vec<String>,
    pub is_debuggable: bool,
    pub allows_backup: bool,
    pub security_warnings: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ReaSkillInfo {
    pub name: String,
    pub description: String,
    pub path: String,
}

#[tauri::command]
pub fn rea_analyze_apk(apk_path: String) -> Result<ApkAnalysisResult, String> {
    let file = File::open(&apk_path).map_err(|e| format!("Cannot open APK: {}", e))?;
    let mut archive = ZipArchive::new(file).map_err(|e| format!("Invalid APK zip archive: {}", e))?;

    let mut frameworks = Vec::new();
    let mut native_libraries = Vec::new();
    let mut architectures = Vec::new();
    let mut dex_count = 0;
    let mut has_hermes = false;
    let mut hermes_ver = None;
    let mut permissions = Vec::new();
    let mut entry_points = Vec::new();
    let mut is_debuggable = false;
    let mut allows_backup = true;
    let mut security_warnings = Vec::new();

    for i in 0..archive.len() {
        let Ok(mut entry) = archive.by_index(i) else { continue };
        let name = entry.name().to_string();

        if name.ends_with(".dex") {
            dex_count += 1;
        }

        if name.starts_with("lib/") && name.ends_with(".so") {
            let parts: Vec<&str> = name.split('/').collect();
            if parts.len() >= 3 {
                let arch = parts[1].to_string();
                let lib_name = parts[2].to_string();
                if !architectures.contains(&arch) {
                    architectures.push(arch);
                }
                if !native_libraries.contains(&lib_name) {
                    native_libraries.push(lib_name.clone());
                }

                if lib_name == "libflutter.so" && !frameworks.contains(&"Flutter".to_string()) {
                    frameworks.push("Flutter".to_string());
                }
                if lib_name == "libunity.so" && !frameworks.contains(&"Unity".to_string()) {
                    frameworks.push("Unity".to_string());
                }
                if (lib_name == "libhermes.so" || lib_name == "libreactnativejni.so")
                    && !frameworks.contains(&"React Native".to_string())
                {
                    frameworks.push("React Native".to_string());
                }
            }
        }

        if name == "assets/index.android.bundle" {
            if !frameworks.contains(&"React Native".to_string()) {
                frameworks.push("React Native".to_string());
            }
            let mut header = [0u8; 8];
            if entry.read_exact(&mut header).is_ok() {
                if header[0] == 0xc6 && header[1] == 0x1f && header[2] == 0xbc && header[3] == 0x03 {
                    has_hermes = true;
                    hermes_ver = Some(u32::from_le_bytes([header[4], header[5], header[6], header[7]]));
                }
            }
        }

        if name == "AndroidManifest.xml" {
            let mut manifest_bytes = Vec::new();
            if entry.read_to_end(&mut manifest_bytes).is_ok() {
                extract_manifest_strings(
                    &manifest_bytes,
                    &mut permissions,
                    &mut entry_points,
                    &mut is_debuggable,
                    &mut allows_backup,
                );
            }
        }
    }

    if frameworks.is_empty() {
        frameworks.push("Native Android (Kotlin/Java)".to_string());
    }

    if is_debuggable {
        security_warnings.push("Application is packaged with debuggable=true (high risk)".to_string());
    }
    if allows_backup {
        security_warnings.push("Application backup is enabled (adb backup can extract internal data)".to_string());
    }

    let pkg = Path::new(&apk_path)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("app")
        .to_string();

    Ok(ApkAnalysisResult {
        package_name: pkg,
        frameworks,
        permissions,
        native_libraries,
        architectures,
        has_hermes_bytecode: has_hermes,
        hermes_version: hermes_ver,
        total_dex_files: dex_count,
        entry_points,
        is_debuggable,
        allows_backup,
        security_warnings,
    })
}

fn extract_manifest_strings(
    bytes: &[u8],
    permissions: &mut Vec<String>,
    entry_points: &mut Vec<String>,
    is_debuggable: &mut bool,
    allows_backup: &mut bool,
) {
    let mut current = Vec::new();
    for &b in bytes {
        if b.is_ascii_graphic() {
            current.push(b);
        } else {
            if current.len() >= 6 {
                if let Ok(s) = String::from_utf8(current.clone()) {
                    if s.contains("android.permission.") && !permissions.contains(&s) {
                        permissions.push(s.clone());
                    }
                    if (s.contains("Activity") || s.contains("Service") || s.contains("Receiver"))
                        && !entry_points.contains(&s)
                    {
                        entry_points.push(s.clone());
                    }
                    if s.contains("debuggable") {
                        *is_debuggable = true;
                    }
                    if s.contains("allowBackup") && s.contains("false") {
                        *allows_backup = false;
                    }
                }
            }
            current.clear();
        }
    }
}

#[tauri::command]
pub fn rea_list_skills() -> Result<Vec<ReaSkillInfo>, String> {
    Ok(vec![
        ReaSkillInfo {
            name: "reverse-engineer-anything".to_string(),
            description: "Reverse engineer native, managed, Electron/JS, APK, firmware targets with REA".to_string(),
            path: ".agents/skills/reverse-engineer-anything/SKILL.md".to_string(),
        },
        ReaSkillInfo {
            name: "rea-tool-design".to_string(),
            description: "Design clean MCP tools and schema contracts for reverse engineering".to_string(),
            path: ".agents/skills/rea-tool-design/SKILL.md".to_string(),
        },
        ReaSkillInfo {
            name: "rea-analysis-optimization".to_string(),
            description: "Optimize reverse engineering pipelines and evidence workflows".to_string(),
            path: ".agents/skills/rea-analysis-optimization/SKILL.md".to_string(),
        },
    ])
}
