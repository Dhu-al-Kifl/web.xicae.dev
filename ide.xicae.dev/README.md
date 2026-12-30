# Xicae IDE

An AI coding workspace and reverse engineering suite for Android and Desktop, built with Tauri v2, Rust, React, Tailwind CSS, Astro, and native C/Go subsystems.

## Architecture

```
├── .agents/skills/                   # REA (Reverse Engineer Anything) skill suite
│   ├── reverse-engineer-anything/    # Core reverse engineering instructions & workflows
│   ├── rea-tool-design/              # MCP contracts and tool designs
│   └── rea-analysis-optimization/    # Latency, context, and evidence optimizations
├── src/                              # Frontend React + Tailwind SPA (Tauri UI)
│   ├── components/
│   │   ├── chat/                     # Multi-agent chat, streaming, tool approvals, /plu: picker
│   │   ├── terminal/                 # Xterm.js terminal with mobile keybar
│   │   ├── editor/                   # Code editor with tabs, line numbers, and file buffers
│   │   ├── browser/                  # In-app web preview with responsive viewports
│   │   ├── rea/                      # REA static APK, Hermes, and ELF inspector
│   │   ├── files/                    # Workspace file explorer with file management
│   │   └── settings/                 # Configuration for agents, shells, and API keys
├── src-tauri/                        # Backend Tauri v2 application (Rust + C + Go)
│   ├── native/pty/                   # Low-level POSIX and Android Bionic C PTY driver
│   ├── bridge/                       # Go supervisor bridge for Claude, Antigravity & OpenCode
│   ├── src/commands/                 # Rust IPC commands for PTY, agents, REA, and files
│   └── gen/android/                  # Generated Android Studio and Gradle project
└── astro-site/                       # High-speed static documentation portal (ide.xicae.dev)
```

## System Subsystems

1. **Native C PTY Engine (`src-tauri/native/pty/`)**:
   - Master/slave pseudo-terminal allocation via `posix_openpt()`, `grantpt()`, `unlockpt()`, and `ptsname_r()`.
   - Direct Android Bionic libc syscall integration for interactive shell execution without external terminal packages.
   - Compiled with the `cc` build dependency directly into the Rust static library.

2. **Rust Core (`src-tauri/src/`)**:
   - Tokio async runtime managing event multiplexing, PTY read loops, and Tauri IPC commands.
   - Native static APK analyzer: extracts manifest strings, permissions, exported entry points, native `.so` CPU architectures (`arm64-v8a`, `armeabi-v7a`, `x86_64`), and React Native Hermes bytecode headers (`0xc61fbc03`).

3. **Go Agent Bridge (`src-tauri/bridge/`)**:
   - Process supervisor for Anthropic Claude CLI (`--output-format stream-json`), Antigravity language server gRPC bridge, and OpenCode WebSocket protocols.

4. **REA (Reverse Engineer Anything) Integration**:
   - Bundled skills in `.agents/skills/` adapted from `morluto/rea`.
   - `/plu:rea:rea` shortcut in chat automatically expands the prompt with evidence-driven static analysis workflows.

5. **Astro Web Portal (`astro-site/`)**:
   - Static documentation and landing site configured for deployment on Cloudflare Edge at `ide.xicae.dev`.

## Development

### Prerequisites
- Node.js 22+ and `pnpm`
- Rust 1.80+ and `cargo`
- GCC or Clang (for native C PTY compilation)
- Android SDK and NDK (optional, for Android builds)

### Running the Frontend
```bash
pnpm install
pnpm dev
```

### Running the Desktop Application
```bash
pnpm tauri dev
```

### Building Desktop Production Binaries
```bash
pnpm build
pnpm tauri build
```

### Building Android Target
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export NDK_HOME=$ANDROID_HOME/ndk/<version>
pnpm tauri android build --debug --target aarch64 --apk
```

### Building Astro Documentation Site
```bash
cd astro-site
pnpm install
pnpm build
```
