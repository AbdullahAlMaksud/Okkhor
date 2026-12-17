"""Run the packaged desktop on an isolated Xvfb display and exercise its toolbar."""

import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import time


def xdotool(*args):
    return subprocess.check_output(["xdotool", *args], text=True, timeout=30).strip()


def wait_for(predicate, seconds=15):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        if app.poll() is not None:
            raise RuntimeError(f"Okkhor exited with status {app.returncode}")
        if predicate():
            return
        time.sleep(0.1)
    raise RuntimeError(f"Timed out waiting for {predicate.__name__}")


def settings():
    return json.loads(db.execute("SELECT v FROM pref WHERE k='settings'").fetchone()[0])


def switch_to_english():
    # WebKit paints the controls asynchronously after the native window appears.
    if not settings().get("bangla", True):
        return True
    xdotool("mousemove", "--window", bar, "158", "34", "click", "1")
    return False


def check_size():
    geometry = xdotool("getwindowgeometry", "--shell", bar).splitlines()
    if "WIDTH=314" not in geometry or "HEIGHT=68" not in geometry:
        raise RuntimeError(f"Unexpected toolbar size: {geometry}")


def toolbar_hidden():
    if settings()["bar"]:
        return False
    info = subprocess.check_output(["xwininfo", "-id", bar], text=True, timeout=5)
    return "IsUnMapped" in info


if len(sys.argv) < 2:
    sys.exit("Pass a desktop executable or a flatpak run command")

with tempfile.TemporaryDirectory() as profile:
    folder = Path(profile) / "Okkhor"
    folder.mkdir()
    db = sqlite3.connect(folder / "keyboard.sqlite3")
    db.execute("CREATE TABLE pref(k TEXT PRIMARY KEY, v TEXT NOT NULL)")
    db.execute("INSERT INTO pref VALUES ('settings', ?)", (json.dumps({"bar": True}),))
    db.commit()
    env = dict(os.environ, XDG_DATA_HOME=profile, GDK_BACKEND="x11")
    # Keep the installed Flatpak accessible while isolating its shared Okkhor profile.
    data_home = Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local/share"))
    env.setdefault("FLATPAK_USER_DIR", str(data_home / "flatpak"))
    env.pop("WAYLAND_DISPLAY", None)
    app = subprocess.Popen(sys.argv[1:], env=env)
    try:
        xdotool("search", "--sync", "--onlyvisible", "--name", "অক্ষর • Okkhor")
        bar = xdotool("search", "--sync", "--onlyvisible", "--limit", "1", "--name", "Okkhor toolbar")
        check_size()
        # A cold Flatpak session may need to start portals and WebKit processes.
        xdotool("windowraise", bar)
        wait_for(switch_to_english, seconds=60)
        check_size()
        xdotool("mousemove", "--window", bar, "286", "34", "click", "1")
        wait_for(toolbar_hidden)
        print("Toolbar 314x68, language switch and hide passed")
    except Exception as error:
        if os.environ.get("GITHUB_ACTIONS") == "true":
            print(f"::error title=Toolbar smoke test::{error}", flush=True)
        raise
    finally:
        db.close()
        app.terminate()
        app.wait(timeout=10)
