fn main() {
    println!("cargo:rerun-if-changed=native/pty/pty_posix.c");
    println!("cargo:rerun-if-changed=native/pty/pty_posix.h");

    let target = std::env::var("TARGET").unwrap_or_default();
    let mut build = cc::Build::new();

    build
        .file("native/pty/pty_posix.c")
        .include("native/pty")
        .flag_if_supported("-Wall")
        .flag_if_supported("-Wextra")
        .flag_if_supported("-O2");

    if target.contains("android") {
        let ndk_home = std::env::var("NDK_HOME")
            .or_else(|_| std::env::var("ANDROID_NDK_HOME"))
            .unwrap_or_else(|_| "/home/sir/Android/Sdk/ndk/28.2.13676358".to_string());

        let llvm_bin = format!("{}/toolchains/llvm/prebuilt/linux-x86_64/bin", ndk_home);

        let ar = format!("{}/llvm-ar", llvm_bin);
        if std::path::Path::new(&ar).exists() {
            build.archiver(&ar);
        }

        if target.contains("aarch64") {
            let clang = format!("{}/aarch64-linux-android24-clang", llvm_bin);
            if std::path::Path::new(&clang).exists() {
                build.compiler(&clang);
            }
        } else if target.contains("armv7") {
            let clang = format!("{}/armv7a-linux-androideabi24-clang", llvm_bin);
            if std::path::Path::new(&clang).exists() {
                build.compiler(&clang);
            }
        } else if target.contains("x86_64") {
            let clang = format!("{}/x86_64-linux-android24-clang", llvm_bin);
            if std::path::Path::new(&clang).exists() {
                build.compiler(&clang);
            }
        }
    }

    build.compile("native_pty");
    tauri_build::build();
}
