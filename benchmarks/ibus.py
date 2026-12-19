"""Compare Linux IBus engines in a disposable session. See README.md for setup."""
import argparse
import itertools
import json
import os
from pathlib import Path
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

ENGINES = ("okkhor", "ibus-avro", "OpenBangla")
WORDS = "ami bangla likhi amar sOnar bangla tumi kemon acho bhalo hobe desh".split()


def run(packages, smoke):
    xvfb = shutil.which("Xvfb")
    if not xvfb:
        raise SystemExit("Install Xvfb first")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        for file in packages:
            subprocess.run(["dpkg-deb", "-x", file, root], check=True)
        share = root / "usr/share"
        schema = share / "glib-2.0/schemas"
        subprocess.run(["glib-compile-schemas", schema], check=True)
        # Use only the three package components and the host's simple XKB engine.
        comp = share / "ibus/component"
        (comp / "simple.xml").symlink_to("/usr/share/ibus/component/simple.xml")
        xml = comp / "okkhor.xml"
        xml.write_text(xml.read_text().replace("/usr/libexec/", "/packages/usr/libexec/"))
        cmd = ["bwrap", "--unshare-all", "--die-with-parent", "--clearenv",
               "--ro-bind", "/usr", "/usr", "--tmpfs", "/usr/share",
               "--ro-bind", "/etc", "/etc", "--dev", "/dev", "--proc", "/proc",
               "--tmpfs", "/tmp", "--dir", "/tmp/.X11-unix", "--dir", "/var/lib/xkb", "--dir", "/home/test", "--dir", "/run/user/test",
               "--chdir", "/home/test", "--ro-bind", Path(__file__).resolve(), "/bench.py",
               "--ro-bind", root, "/packages"]
        for name in ["bin", "lib", "lib64", "sbin"]:
            cmd += ["--symlink", "usr/" + name, "/" + name]
        for name in ["ibus", "glib-2.0", "dbus-1", "fonts", "fontconfig", "locale", "X11", "xkeyboard-config-2", "icons", "mime", "themes", "xml"]:
            path = "/usr/share/" + name
            if Path(path).exists():
                cmd += ["--ro-bind", path, path]
        for name in ("ibus-avro", "openbangla-keyboard"):
            cmd += ["--ro-bind", share / name, "/usr/share/" + name]
        env = dict(HOME="/home/test", LANG="C.UTF-8", PATH="/usr/bin:/bin",
                   XDG_RUNTIME_DIR="/run/user/test", GSETTINGS_BACKEND="memory",
                   GSETTINGS_SCHEMA_DIR="/packages/usr/share/glib-2.0/schemas",
                   IBUS_COMPONENT_PATH="/packages/usr/share/ibus/component",
                   GIO_USE_VFS="local", NO_AT_BRIDGE="1", QT_ACCESSIBILITY="0", GTK_IM_MODULE="simple")
        cmd += ["--ro-bind", xvfb, "/Xvfb"]
        for key, value in env.items():
            cmd += ["--setenv", key, value]
        cmd += ["dbus-run-session", "--", "/usr/bin/python3", "/bench.py", "--engine"]
        for trial, order in enumerate(itertools.permutations(ENGINES), 1):
            for name in order:
                out = subprocess.run([*cmd, name], capture_output=True, text=True, timeout=55)
                if out.returncode:
                    print(out.returncode, out.stdout[-500:], file=sys.stderr)
                    sys.stderr.write(out.stderr[:800]+out.stderr[-1400:])
                    raise SystemExit(f"Failed: {name}")
                record = json.loads(out.stdout.splitlines()[-1])
                print(json.dumps(dict(trial=trial, **record), ensure_ascii=False), flush=True)
            if smoke:
                return


def memory(name):
    targets = {"okkhor": b"/packages/usr/libexec/ibus-engine-okkhor",
               "ibus-avro": b"/usr/share/ibus-avro/main-gjs.js",
               "OpenBangla": b"/usr/share/openbangla-keyboard/ibus-openbangla"}
    total = dict(Pss=0, Rss=0)
    processes = []
    for pid in Path("/proc").glob("[0-9]*"):
        try:
            args = (pid / "cmdline").read_bytes().split(b"\0")
            if targets[name] not in args and b"/usr/share/openbangla-keyboard/openbangla-gui" not in args:
                continue
            processes.append(Path(os.fsdecode(args[0])).name)
            for line in (pid / "smaps_rollup").read_text().splitlines():
                field = line.split(":")[0]
                if field in total:
                    total[field] += int(line.split()[1])
        except (FileNotFoundError, ProcessLookupError):
            continue
    assert processes and total["Pss"], processes
    return dict(processes=processes, pss_kib=total["Pss"], rss_kib=total["Rss"])


def measure(name):
    import gi
    gi.require_version("IBus", "1.0")
    from gi.repository import IBus, GLib, Gio
    os.chmod(os.environ["XDG_RUNTIME_DIR"], 0o700)
    loop = GLib.MainContext.default()

    def spin(seconds):
        until = time.monotonic() + seconds
        while time.monotonic() < until:
            while loop.pending():
                loop.iteration(False)
            time.sleep(.001)

    IBus.init()
    bus = IBus.Bus.new()
    for _ in range(50):
        if bus.is_connected():
            break
        spin(.1)
    assert bus.is_connected()
    ctx = bus.create_input_context("keyboard-benchmark")
    ctx.set_capabilities(IBus.Capabilite.FOCUS | IBus.Capabilite.PREEDIT_TEXT |
                         IBus.Capabilite.LOOKUP_TABLE | IBus.Capabilite.AUXILIARY_TEXT)
    ctx.focus_in()
    spin(.15)
    assert bus.set_global_engine(name)
    spin(1.0)
    assert ctx.get_engine().get_name() == name
    commits, suggestions, events = [], [], []
    # Observe raw signals outside the timed call to avoid PyGObject ownership
    # warnings when wrapping IBusText and IBusLookupTable.
    def observe(connection, sender, path, interface, signal, params):
        if signal == "CommitText":
            commits.append(params.unpack()[0][2])
        elif signal == "UpdateLookupTable" and params.get_child_value(1).get_boolean():
            suggestions.append(True)

    ctx.get_connection().signal_subscribe(None, "org.freedesktop.IBus.InputContext",
        None, ctx.get_object_path(), None, Gio.DBusSignalFlags.NONE, observe)

    def word(raw, timed):
        for ch in raw + " ":
            code = ord(ch)
            start = time.perf_counter_ns()
            handled = ctx.process_key_event(code, 0, 0)
            elapsed = time.perf_counter_ns() - start
            if ch != " ":
                assert handled, (name, raw, ch)
                if timed:
                    events.append(elapsed)
            ctx.process_key_event(code, 0, int(IBus.ModifierType.RELEASE_MASK))
            spin(.008)

    for raw in WORDS:
        word(raw, False)
    spin(.3)
    warm = memory(name)
    commits.clear()
    suggestions.clear()
    for _ in range(5):
        for raw in WORDS:
            word(raw, True)
    spin(.3)
    result = "".join(commits)
    final = memory(name)
    expected = "আমি বাংলা লিখি আমার সোনার বাংলা তুমি কেমন আছ ভাল হবে দেশ"
    assert result.replace(" ", "") == expected.replace(" ", "") * 5, result[:120]
    assert len(suggestions) == len(events) == 275, (len(suggestions), len(events))
    ctx.focus_out()
    ctx.destroy()
    print(json.dumps(dict(engine=name, warm=warm, final=final, keys=len(events),
                          words=5*len(WORDS),
                          lookups=len(suggestions), median_us=statistics.median(events)/1000,
                          p95_us=statistics.quantiles(events,n=100,method="inclusive")[94]/1000),
                     ensure_ascii=False), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=ENGINES)
    parser.add_argument("--smoke", action="store_true")
    parser.add_argument("packages", nargs="*")
    args = parser.parse_args()
    if args.engine:
        if not Path("/packages/usr/share/ibus/component").is_dir():
            parser.error("--engine is only for the disposable session")
        os.environ["DISPLAY"] = ":93"
        display = subprocess.Popen(["/Xvfb", ":93", "-nolisten", "tcp", "-screen", "0", "800x600x24"])
        for _ in range(80):
            if Path("/tmp/.X11-unix/X93").exists():
                break
            time.sleep(.02)
        assert display.poll() is None
        daemon = subprocess.Popen(["ibus-daemon", "--single", "--cache=none", "--emoji-extension=disable"],
                                  stdout=subprocess.DEVNULL)
        try:
            measure(args.engine)
        finally:
            daemon.terminate()
            daemon.wait(5)
            display.terminate()
            display.wait(5)
    elif len(args.packages) == 3:
        run(args.packages, args.smoke)
    else:
        parser.error("supply the Okkhor, ibus-avro and OpenBangla DEBs")
