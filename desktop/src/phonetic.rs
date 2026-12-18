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
            settings.set("sources", sources).map_err(|e| e.to_string())?;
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
    let mut sources = vec![("xkb".into(), "gb".into()), ("ibus".into(), "ibus-avro".into())];
    let existing = sources.clone();
    assert!(add_source(&mut sources));
    assert!(!add_source(&mut sources));
    assert_eq!(sources[..2], existing);
    assert_eq!(sources.len(), 3);
    sources.clear();
    assert!(add_source(&mut sources));
    assert_eq!(sources[0].1, "us");
}
