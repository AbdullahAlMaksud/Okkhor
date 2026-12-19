//! The keyboard runs independently of the editor. Only restart our own
//! bundled child while the tray application is running.
#[cfg(windows)]
use std::{
    os::windows::process::CommandExt,
    process::Command,
    sync::atomic::{AtomicBool, Ordering},
    time::{Duration, Instant},
};

#[cfg(windows)]
static AVAILABLE: AtomicBool = AtomicBool::new(false);
#[cfg(windows)]
static STARTED: AtomicBool = AtomicBool::new(false);
#[cfg(windows)]
static STOP: AtomicBool = AtomicBool::new(false);

#[tauri::command]
pub fn input_available() -> Option<bool> {
    #[cfg(windows)]
    if !cfg!(feature = "smoke") {
        return Some(AVAILABLE.load(Ordering::Acquire));
    }
    None
}

#[cfg(any(windows, test))]
fn retry_seconds(failures: u32) -> u64 {
    (1_u64 << failures.min(5)).min(30)
}

#[cfg(windows)]
pub fn shutdown() {
    STOP.store(true, Ordering::Release);
}

pub fn start() {
    #[cfg(windows)]
    if !cfg!(feature = "smoke") && !STARTED.swap(true, Ordering::AcqRel) {
        let Ok(exe) = std::env::current_exe() else {
            return;
        };
        let helper = exe.with_file_name("OkkhorPhonetic.exe");
        let _ = std::thread::Builder::new()
            .name("keyboard-supervisor".into())
            .spawn(move || {
                let mut failures = 0u32;
                while !STOP.load(Ordering::Acquire) {
                    let started = Instant::now();
                    match Command::new(&helper)
                        .arg(std::process::id().to_string())
                        .creation_flags(0x08000000)
                        .spawn()
                    {
                        Ok(mut child) => {
                            AVAILABLE.store(true, Ordering::Release);
                            super::toolbar::health(true);
                            // Waiting on the child handle consumes no polling CPU. It
                            // observes the parent process handle and exits with us.
                            let _ = child.wait();
                            AVAILABLE.store(false, Ordering::Release);
                            super::toolbar::health(false);
                        }
                        Err(e) => eprintln!("Keyboard unavailable: {e}"),
                    }
                    if started.elapsed() >= Duration::from_secs(30) {
                        failures = 0;
                    }
                    std::thread::sleep(Duration::from_secs(retry_seconds(failures)));
                    failures = failures.saturating_add(1);
                }
            });
    }
}

#[test]
fn crash_loop_is_rate_limited() {
    assert_eq!(
        [0, 1, 2, 3, 4, 5, 6, 100].map(retry_seconds),
        [1, 2, 4, 8, 16, 30, 30, 30]
    );
}

// Only offer host settings from the installed Ubuntu desktop. Flatpak and
// portable builds remain independent of GNOME and its active input framework.
pub fn gnome_setup_available() -> bool {
    cfg!(target_os = "linux")
        && !cfg!(any(feature = "flatpak", feature = "smoke"))
        && std::env::var("XDG_CURRENT_DESKTOP")
            .unwrap_or_default()
            .split(':')
            .any(|name| name.eq_ignore_ascii_case("GNOME"))
        && std::path::Path::new("/usr/share/ibus/component/okkhor.xml").is_file()
}

#[cfg(target_os = "linux")]
fn add_source(sources: &mut Vec<(String, String)>) -> bool {
    let source = ("ibus".to_owned(), "okkhor".to_owned());
    if sources.contains(&source) {
        return false;
    }
    if sources.is_empty() {
        sources.push(("xkb".to_owned(), "us".to_owned()));
    }
    sources.push(source);
    true
}

#[tauri::command]
pub async fn setup_keyboard(theme: bool) -> Result<String, String> {
    #[cfg(not(target_os = "linux"))]
    let _ = theme;
    if !gnome_setup_available() {
        return Err("Ubuntu-র পূর্ণ প্যাকেজটি ইনস্টল করুন।".into());
    }
    #[cfg(target_os = "linux")]
    {
        use gtk::gio::{self, prelude::*};
        if theme {
            let result = std::process::Command::new("/usr/bin/gnome-extensions")
                .args(["enable", "suggestions@okkhor.org"])
                .output()
                .map_err(|e| e.to_string())?;
            return if result.status.success() {
                Ok("Okkhor Suggestions চালুর অনুরোধ পাঠানো হয়েছে।".into())
            } else {
                Err("আবার লগইন করে Extensions থেকে Okkhor Suggestions চালু করুন।".into())
            };
        }
        let schema = gio::SettingsSchemaSource::default()
            .and_then(|s| s.lookup("org.gnome.desktop.input-sources", true))
            .ok_or("Keyboard Settings পাওয়া যায়নি।")?;
        let settings = gio::Settings::new_full(&schema, None::<&gio::SettingsBackend>, None);
        let mut sources = settings.get::<Vec<(String, String)>>("sources");
        if add_source(&mut sources) {
            settings
                .set("sources", sources)
                .map_err(|e| e.to_string())?;
            gio::Settings::sync();
        }
        Ok("Okkhor Phonetic যোগ করা আছে। Super + Space চাপুন।".into())
    }
    #[cfg(not(target_os = "linux"))]
    Err("শুধু GNOME-এ ব্যবহারযোগ্য।".into())
}

#[cfg(all(test, target_os = "linux"))]
#[test]
fn preserve_keyboard_order() {
    let mut sources = vec![
        ("xkb".into(), "gb".into()),
        ("ibus".into(), "ibus-avro".into()),
    ];
    let existing = sources.clone();
    assert!(add_source(&mut sources));
    assert!(!add_source(&mut sources));
    assert_eq!(sources[..2], existing);
    assert_eq!(sources.len(), 3);
    sources.clear();
    assert!(add_source(&mut sources));
    assert_eq!(sources[0].1, "us");
}
