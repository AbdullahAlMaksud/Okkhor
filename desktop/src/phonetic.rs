//! The x64 helper has no independent startup entry. It lives only while this
//! desktop instance runs. Smoke builds must never route real keyboard events.
#[cfg(windows)]
use std::{
    os::windows::process::CommandExt,
    process::{Child, Command},
    sync::Mutex,
};

#[cfg(windows)]
static INPUT: Mutex<Option<Child>> = Mutex::new(None);

#[tauri::command]
pub fn input_available() -> Option<bool> {
    #[cfg(windows)]
    if !cfg!(feature = "smoke") {
        let mut guard = INPUT.lock().ok()?;
        return Some(
            guard
                .as_mut()
                .is_some_and(|p| matches!(p.try_wait(), Ok(None))),
        );
    }
    None
}

pub fn start() {
    #[cfg(windows)]
    if !cfg!(feature = "smoke") {
        let Ok(exe) = std::env::current_exe() else {
            return;
        };
        let helper = exe.with_file_name("OkkhorPhonetic.exe");
        let Ok(mut guard) = INPUT.lock() else { return };
        if guard
            .as_mut()
            .is_some_and(|p| matches!(p.try_wait(), Ok(None)))
        {
            return;
        }
        *guard = Command::new(helper)
            .arg(std::process::id().to_string())
            .creation_flags(0x08000000)
            .spawn()
            .ok();
    }
}
