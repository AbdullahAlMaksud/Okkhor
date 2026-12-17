fn main() {
    println!("cargo:rerun-if-changed=icons/icon.ico");
    println!("cargo:rerun-if-changed=icons/icon.png");
    println!("cargo:rerun-if-changed=icons/english-tray.png");
    println!("cargo:rerun-if-changed=icons/okkhor-tray.png");
    tauri_build::build()
}
