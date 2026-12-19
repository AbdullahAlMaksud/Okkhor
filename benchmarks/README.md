# Linux IBus phonetic comparison

**Scope.** This measures the engine processes and synchronous IBus calls on one Ubuntu machine. It does not measure the time from a physical key press to the first visible pixel, total desktop RAM, installation speed, typing accuracy or National layout performance. See the [Windows 0.5.0 comparison](WINDOWS-0.5.0.md) and the [0.4.0 baseline](WINDOWS.md).

## Results

| IBus engine | Warm PSS (MiB) | Final PSS (MiB) | Final RSS (MiB) | Median key call, ms (range) | p95, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Okkhor 0.3.2-1 | 6.549 | 6.598 | 13.379 | 1.204 (1.095–3.123) | 3.732 |
| OpenBangla 2.0.0 | 20.827 | 20.827 | 31.037 | 1.030 (1.003–1.256) | 3.230 |
| ibus-avro 1.2+git20230914-3 | 51.883 | 44.234 | 72.578 | 19.534 (18.522–22.411) | 40.554 |

Okkhor had the lowest post-typing PSS in all six rounds. OpenBangla had the shortest median IBus response time overall. Its range of run medians overlapped Okkhor’s. Both returned sooner than ibus-avro in this workload.

## Method

- Ubuntu 26.04.1 LTS, x86-64, Intel Core i5-10300H, kernel 7.0.0-48-generic, IBus 1.5.34-rc2, GJS 1.88.0. Tested 2026-12-19. A single machine can give different timings under different CPU scheduling, power and background load.
- The public Okkhor and OpenBangla binaries target Ubuntu 24.04. The ibus-avro package comes from Ubuntu 26.04 Universe. We used the host libraries for all three. No engine was rebuilt. Each trial ran in a fresh offline Bubblewrap namespace with an empty home, Xvfb, D-Bus and an IBus daemon. The harness redirects the Okkhor XML executable path to the unpacked binary. No installed user dictionaries, GNOME extensions, rendered panels or external network services were involved.
- Each of the six possible orders of the three engines ran once, sequentially. Each new engine typed one warm-up passage and five measured repetitions of the same short passage with default suggestions on. There were 60 measured words, 275 non-space presses and 275 visible lookup updates per run. The sample deliberately repeats familiar words. Longer text, a more varied vocabulary and different suggestion settings can change the results.
- We sent each character through the IBus input context, then a release event, and allowed about 8 ms for dispatch before the next key. Only the synchronous letter press call was timed with a monotonic clock. Spaces triggered commits. Timing excludes key releases, spaces and the dispatch pauses. All three engines had to commit the same Bengali text ignoring spaces, since applications may insert unhandled spaces themselves. A visible lookup update does not imply identical suggestions or identical work.
- We sampled Linux process memory from `/proc/PID/smaps_rollup` after warm-up and again 300 ms after processing the measured passage. PSS apportions shared pages among processes. RSS counts all resident shared pages for each process. The table covers the active engine (including GJS for ibus-avro). No separate OpenBangla GUI process was detected. Common infrastructure such as IBus, D-Bus, the display server and the test driver is excluded. These are snapshots, not peak memory.
- Each table entry is the median of six run-level measurements. For key response we report both the median of the run medians and the median of the run 95th percentiles. The range in parentheses shows the smallest and largest run median. The [raw run summaries](results.jsonl) include process names and both memory snapshots.

**Input**

`ami bangla likhi amar sOnar bangla tumi kemon acho bhalo hobe desh`

**Expected words**

আমি বাংলা লিখি আমার সোনার বাংলা তুমি কেমন আছ ভাল হবে দেশ

## Reproduce

On a compatible Ubuntu x86-64 host, use Python 3 with PyGObject, gir1.2-ibus-1.0, IBus, GJS, GTK 3 introspection, Qt 5 runtime libraries, dbus-run-session, Bubblewrap, dpkg-deb, glib-compile-schemas and Xvfb. The user must be able to create unprivileged Bubblewrap namespaces and read memory statistics for their own processes. Run without sudo. Extract only trusted packages. Download the following into an empty working folder and check the hashes before running the scripts.

| Package | SHA-256 |
| --- | --- |
| [Okkhor 0.3.2-1](https://github.com/AbdullahAlMaksud/okkhor/releases/download/v0.3.2/okkhor-ibus_amd64.deb) | `4d87b26dcd52d8755076b995975e6ffcbc1d8db73bb44f551b4a7dc4bb46e9df` |
| [OpenBangla Keyboard 2.0.0](https://github.com/OpenBangla/OpenBangla-Keyboard/releases/download/2.0.0/OpenBangla-Keyboard_2.0.0-ubuntu24.04.deb) | `45f0afd5c4c33d49e67d3dc53389b3d79bd92b8f6ccec97c749600c616c5c22f` |
| [ibus-avro 1.2+git20230914-3](https://archive.ubuntu.com/ubuntu/pool/universe/i/ibus-avro/ibus-avro_1.2+git20230914-3_all.deb) | `2f1beff80769ae2df98ccdf4cdeabe3489f0b21b39477b7ab0da83c590af3af7` |

Place [ibus.py](ibus.py) and [summarize.py](summarize.py) in that directory. Compare the three hashes printed by the first command with the table. If any hash differs from the table, stop.

```sh
sha256sum *.deb
```

```sh
/usr/bin/python3 ibus.py okkhor-ibus_amd64.deb ibus-avro_1.2+git20230914-3_all.deb OpenBangla-Keyboard_2.0.0-ubuntu24.04.deb > my-runs.jsonl
/usr/bin/python3 summarize.py < my-runs.jsonl
```
