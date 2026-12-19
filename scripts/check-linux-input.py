"""Type into the installed Flatpak or test a packaged IBus or Fcitx engine in GNOME Text Editor.

Usage: python3 scripts/check-linux-input.py [--ibus path/to/okkhor-ibus_amd64.deb | --fcitx path/to/fcitx5-okkhor_amd64.deb]
All keyboard, clipboard and preference changes are confined to a temporary session.
"""

import argparse
import ctypes
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import time


def run(*args, timeout=10):
    return subprocess.check_output(args, timeout=timeout, text=True).strip()


def isolated_session():
    with tempfile.TemporaryDirectory() as profile:
        root = Path(profile)
        env = dict(os.environ, GDK_BACKEND="x11", GSK_RENDERER="cairo", GSETTINGS_BACKEND="memory")
        env.setdefault("FLATPAK_USER_DIR", str(Path(env.get("XDG_DATA_HOME", Path.home() / ".local/share")) / "flatpak"))
        for name in ("DISPLAY", "WAYLAND_DISPLAY", "DBUS_SESSION_BUS_ADDRESS", "XDG_CURRENT_DESKTOP",
                     "GTK_IM_MODULE", "QT_IM_MODULE", "XMODIFIERS"):
            env.pop(name, None)
        for key in ("RUNTIME_DIR", "DATA_HOME", "CONFIG_HOME", "CACHE_HOME", "STATE_HOME"):
            directory = root / key
            directory.mkdir(mode=0o700)
            env["XDG_" + key] = str(directory)
        if args.ibus or args.fcitx:
            subprocess.run(["dpkg-deb", "-x", args.ibus or args.fcitx, root / "package"], check=True)
            usr = root / "package/usr"
        if args.ibus:
            # Keep the packaged component metadata, redirecting its executable to the extracted DEB.
            component = usr / "share/ibus/component/okkhor.xml"
            binary = usr / "libexec/ibus-engine-okkhor"
            xml = component.read_text()
            if not binary.is_file() or "<exec>/usr/libexec/ibus-engine-okkhor</exec>" not in xml:
                raise RuntimeError("Broken IBus component")
            component.write_text(xml.replace("/usr/libexec/ibus-engine-okkhor", str(binary)))
            # Do not let a previously installed Okkhor shadow the package under test.
            for other in Path("/usr/share/ibus/component").glob("*.xml"):
                if other.name != component.name:
                    (component.parent / other.name).symlink_to(other)
            env.update(GTK_IM_MODULE="ibus", XMODIFIERS="@im=ibus",
                       IBUS_COMPONENT_PATH=str(component.parent))
            env.pop("IBUS_ADDRESS", None)
            env.pop("IBUS_ADDRESS_FILE", None)
        if args.fcitx:
            lib = "lib/x86_64-linux-gnu/fcitx5"
            env.update(GTK_IM_MODULE="fcitx5", XMODIFIERS="@im=fcitx",
                       FCITX_ADDON_DIRS=f"{usr}/{lib}:/usr/{lib}",
                       XDG_DATA_DIRS=f"{usr}/share:/usr/local/share:/usr/share")
            cfg = root / "CONFIG_HOME/fcitx5"
            cfg.mkdir()
            (cfg / "conf").mkdir()
            (cfg / "conf/classicui.conf").write_text(
                "Theme=okkhor-ink\nDarkTheme=okkhor-ink\nFont=Sans 12\nUseAccentColor=False\n"
            )
            (cfg / "profile").write_text(
                "[Groups/0]\nName=Test\nDefault Layout=us\nDefaultIM=okkhor\n\n"
                "[Groups/0/Items/0]\nName=keyboard-us\nLayout=\n\n"
                "[Groups/0/Items/1]\nName=okkhor\nLayout=\n\n[GroupOrder]\n0=Test\n"
            )
        subprocess.run(["xvfb-run", "-a", "dbus-run-session", "--", sys.executable,
                        __file__, "--session", *sys.argv[1:]], check=True, env=env, timeout=150)


def keys(*names, delay=55):
    run("xdotool", "key", "--delay", str(delay), *names)
    time.sleep(0.35)


def press_f12():
    # Some Xvfb keymaps make xdotool synthesize Alt+F12. Send only the F12 keycode.
    x11 = ctypes.CDLL("libX11.so.6")
    xtst = ctypes.CDLL("libXtst.so.6")
    x11.XOpenDisplay.restype = ctypes.c_void_p
    display = ctypes.c_void_p(x11.XOpenDisplay(None))
    if not display:
        raise RuntimeError("Missing Xvfb display")
    try:
        keycode = x11.XKeysymToKeycode(display, 0xFFC9)
        for pressed in (1, 0):
            xtst.XTestFakeKeyEvent(display, keycode, pressed, 0)
            x11.XSync(display, 0)
            time.sleep(0.07)
    finally:
        x11.XCloseDisplay(display)
    time.sleep(0.9)


def expect(expected):
    keys("ctrl+a", "ctrl+c")
    actual = subprocess.check_output(["xclip", "-selection", "clipboard", "-o"], timeout=5, text=True)
    if actual != expected:
        raise RuntimeError(f"Expected {expected!r}, got {actual!r}")
    print(f"Passed {expected!r}", flush=True)
    keys("ctrl+a", "Delete")


def exercise():
    if args.ibus:
        keys(*"hobe", "Down", "Up", "period")
        expect("হবে।")
    if args.fcitx:
        # Move to the Latin alternative, then click the Bengali suggestion.
        keys(*"hobe", "Down")
        popup = run("xdotool", "search", "--onlyvisible", "--limit", "1",
                    "--name", "Fcitx5 Input Window")
        run("xdotool", "mousemove", "--window", popup, "22", "17", "click", "1")
        time.sleep(0.3)
        keys("period")
        expect("হবে।")
    keys(*"ami", "space", *"banglay", "space", *"gan", "space", *"gai", "period")
    expect("আমি বাংলায় গান গাই।")
    keys(*"ami", "BackSpace", "i", "space", *"bangla", "period")
    expect("আমি বাংলা।")
    keys(*"ami", "Escape", *"bangla", "period")
    expect("বাংলা।")
    keys(*"ami", "Up", "space", *"ami", "Down", "Up", "period")
    expect("ami আমি।")
    # A native delete followed by the mode change must not restore the previous line.
    press_f12()
    keys(*"hello", "period")
    expect("hello.")
    press_f12()
    keys(*"ami", "space", *"bangla", "space", *"likhi", "period", delay=12)
    expect("আমি বাংলা লিখি।")


def test_session():
    folder = Path(os.environ["XDG_DATA_HOME"]) / "Okkhor"
    folder.mkdir()
    db = sqlite3.connect(folder / "keyboard.sqlite3")
    db.execute("CREATE TABLE pref(k TEXT PRIMARY KEY, v TEXT NOT NULL)")
    db.execute("INSERT INTO pref VALUES ('settings', ?)", (json.dumps({"learning": False, "bangla": True}),))
    db.commit()
    db.close()
    processes = []
    try:
        if args.ibus:
            daemon = subprocess.Popen(["ibus-daemon", "--single", "--cache=none",
                                       "--emoji-extension=disable"])
            processes.append(daemon)
            for _ in range(60):
                result = subprocess.run(["ibus", "list-engine"], capture_output=True, text=True, timeout=5)
                if "okkhor - Okkhor" in result.stdout and "okkhor-national - BD" in result.stdout:
                    break
                time.sleep(0.2)
            else:
                raise RuntimeError("IBus did not discover both packaged layouts")
            print("Discovered both IBus layouts", flush=True)
        if args.fcitx:
            fc = subprocess.Popen(["fcitx5", "-D", "--disable", "wayland,waylandim,notificationitem,notifications,clipboard"])
            processes.append(fc)
            run("gdbus", "wait", "--session", "--timeout", "15", "org.fcitx.Fcitx5", timeout=20)
        if args.fcitx or args.ibus:
            editor = subprocess.Popen(["gnome-text-editor", "--standalone"])
            processes.append(editor)
            search = ("--pid", str(editor.pid))
        else:
            processes.append(subprocess.Popen(["flatpak", "run", "--nosocket=wayland", "--socket=x11",
                              "--env=GDK_BACKEND=x11", "org.okkhor.keyboard"]))
            search = ("--name", "অক্ষর • Okkhor")
        window = run("xdotool", "search", "--onlyvisible", "--sync", "--limit", "1", *search, timeout=35)
        time.sleep(1 if args.fcitx or args.ibus else 15)
        run("xdotool", "windowraise", window, "windowfocus", "--sync", window,
            "mousemove", "--window", window, "405", "275", "click", "1")
        time.sleep(0.5)
        if args.ibus:
            run("ibus", "engine", "okkhor", timeout=20)
            time.sleep(0.6)
            if run("ibus", "engine") != "okkhor":
                raise RuntimeError("IBus did not activate Okkhor")
        if args.fcitx:
            run("fcitx5-remote", "-o")
            run("fcitx5-remote", "-s", "okkhor")
            time.sleep(0.8)
            if run("fcitx5-remote", "-n") != "okkhor":
                keys("ctrl+space")
            if run("fcitx5-remote", "-n") != "okkhor":
                raise RuntimeError("Okkhor is not the active input method")
            plugin = os.environ["FCITX_ADDON_DIRS"].split(":")[0] + "/okkhor.so"
            if plugin not in Path(f"/proc/{fc.pid}/maps").read_text():
                raise RuntimeError("Fcitx did not load the packaged plug-in")
        exercise()
        if args.ibus:
            run("ibus", "engine", "okkhor-national")
            time.sleep(0.6)
            assert run("ibus", "engine") == "okkhor-national"
            keys(*"gfmd", "space", "h", "f", "shift+q", "shift+v", "f", "shift+g")
            expect("আমি বাংলা।")
            keys("j", "g", "shift+n", "space", "shift+a", "j", "space", "j", "z", "space", "j", "shift+z")
            expect("ক্ষ র্ক ক্র ক্য")
            keys("g", "Escape", "j", "d", "space", "g", "BackSpace", "1", "2", "3")
            expect("কি ১২৩")
            keys("g")
            run("ibus", "engine", "okkhor")
            time.sleep(0.6)
            keys(*"ami", "period")
            expect("আমি।")
    finally:
        for process in reversed(processes):
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    backend = parser.add_mutually_exclusive_group()
    backend.add_argument("--fcitx", metavar="DEB")
    backend.add_argument("--ibus", metavar="DEB")
    parser.add_argument("--session", action="store_true", help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.session:
        test_session()
    else:
        isolated_session()
