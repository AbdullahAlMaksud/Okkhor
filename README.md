# Okkhor · অক্ষর

Type **ami** with Phonetic or **gfmd** with Bangladesh National to write **আমি**. Linux uses one offline IBus engine. Windows includes a scratchpad, floating toolbar, tray, themes, dictionary and optional voice typing.

[বাংলা নির্দেশিকা](Okkhor-BN.md) · [Linux](#linux) · [Windows](#windows-x64) · [Releases](https://github.com/AbdullahAlMaksud/okkhor/releases) · [Build from source](CONTRIBUTING.md)

This guide describes the two-layout build. Until the four files below appear in Releases, use [test artifacts from a successful run](https://github.com/AbdullahAlMaksud/okkhor/actions/workflows/linux.yml?query=branch%3Acodex%2Fibus-national-packaging) or follow the [v0.2.0 guide](https://github.com/AbdullahAlMaksud/okkhor/blob/v0.2.0/README.md) for the old packages. GitHub wraps test artifacts in a ZIP. Extract that outer ZIP first. The Linux artifact includes both packages and the checksum list. The GitHub CLI download command below applies after publication.

| Platform | Choose one file | Update |
| --- | --- | --- |
| Ubuntu GNOME amd64 | `okkhor-ibus_amd64.deb` | Install the new DEB |
| Other compatible IBus x86-64 systems | `Okkhor-IBus-x86_64.zip` | Run the new installer |
| Windows x64 | `Okkhor-Setup-x64.exe` | Quit from the tray and run the new setup |
| Windows x64 without installation | `Okkhor-Portable-x64.exe` | Quit from the tray and replace the EXE |

## Linux

**Upgrading from the full Okkhor DEB removes the Linux editor, toolbar and voice tools.** Save open notes first. The dictionary stays in your data folder. Use one packaging method at a time. The release build targets Ubuntu 24.04 amd64. Other distributions need compatible GLib, glibc and IBus 1.5.26 or newer.

### Install or update

Download the DEB and `SHA256SUMS.txt` from the same release into an empty directory. Open a terminal there. The last command runs only after the named file passes verification. You can also open the verified DEB in App Center.

```sh
grep -E '^[0-9a-f]{64}  okkhor-ibus_amd64\.deb$' SHA256SUMS.txt | sha256sum -c - &&
sudo apt install ./okkhor-ibus_amd64.deb
```

With [GitHub CLI](https://cli.github.com/), use this in a new directory instead. For updates, repeat with the new release.

```sh
gh release download -R AbdullahAlMaksud/okkhor \
  -p 'okkhor-ibus_amd64.deb' -p 'SHA256SUMS.txt' &&
grep -E '^[0-9a-f]{64}  okkhor-ibus_amd64\.deb$' SHA256SUMS.txt | sha256sum -c - &&
sudo apt install ./okkhor-ibus_amd64.deb
```

For the ZIP, install IBus first. Download the ZIP and checksum list, open an empty download folder containing only those files, and run the following. Keep the extracted folder for removal. The script checks the CPU, libraries and existing installation before copying files into `/usr`.

```sh
grep -E '^[0-9a-f]{64}  Okkhor-IBus-x86_64\.zip$' SHA256SUMS.txt | sha256sum -c - &&
unzip Okkhor-IBus-x86_64.zip &&
cd Okkhor-IBus &&
sudo bash install.sh
```

### Add input sources

Sign out and back in. Open **Settings → Keyboard → Input Sources → Add → Bangla** and add Okkhor followed by BD. Keep your preferred default first. Existing Okkhor Phonetic users already have the first Bangla source. On other desktops use `ibus-setup` with IBus active.

1. **English (US)** — your existing keyboard.
2. **Bangla (Okkhor)** — phonetic. Type `hobe`, choose with ↑ or ↓, accept with Space or Enter, cancel with Esc. To use the black suggestion panel, enable **Okkhor Suggestions** in GNOME Extensions on Shell 46–50.
3. **Bangla (BD)** — National. Type `gfmd hfQVfG` for আমি বাংলা। Hold Shift for uppercase keys. Enter vowel signs after consonants. Try `jd` → কি, `jgN` → ক্ষ, `Aj` → র্ক, `jz` → ক্র and `jZ` → ক্য. Press `gg` for an explicit virama. See the [key table](engine/national.json) and [sources](THIRD-PARTY.md).

[View the Ubuntu Settings screenshot](docs/assets/input-sources.png)

Switch with **Super + Space**. If a source is missing, check `ibus list-engine | grep okkhor` after signing back in. On Ubuntu configured for Fcitx, use Input Method Configuration (`im-config`) to select IBus and sign back in. Do this only if you intend to switch frameworks. Installing Okkhor leaves your input sources unchanged.

### Remove or migrate

Select US, remove the two Bangla sources and run `sudo apt remove okkhor-ibus` or `sudo bash uninstall.sh` in the extracted ZIP directory. Sign back in. Remove a ZIP installation before switching to the DEB and vice versa.

The [v0.2.0 desktop, Fcitx and bundle](https://github.com/AbdullahAlMaksud/okkhor/releases/tag/v0.2.0) and [signed Flatpak repository](https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref) remain available. Flatpak does not install these IBus sources. Save notes, exit the desktop and disable the old Fcitx entry before switching. You can remove that add-on with `sudo apt remove fcitx5-okkhor` or the user Flatpak with `flatpak uninstall --user org.okkhor.keyboard`. Keep the data directory if you want to reuse your dictionary.

## Windows x64

1. Choose Setup for a Start Menu entry and removal via **Settings → Apps → Installed apps**, or run Portable directly. Both use [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). Portable extracts runtime files temporarily, uses the same personal data folder and has no startup switch. The EXEs are unsigned. Compare `Get-FileHash .\Okkhor-Setup-x64.exe -Algorithm SHA256` (or the portable file) with the matching release checksum.
2. Select an English keyboard in Windows. Choose **ফোনেটিক** or **জাতীয়** in the scratchpad. The selected layout also applies in supported text fields when **অন্য অ্যাপে বাংলা** is enabled. Try the examples above.
3. Enable **ভাসমান টুলবার** in Settings. Drag the dots to move the toolbar, click বাংলা or EN to switch, and click the minus to hide it.
4. Copy any text you want to keep. Closing the window hides the app. Quit from the tray before updating or switching packages.

![Desktop preview with sample text](docs/assets/app-color.png)

## Language indicator and shortcuts

The toolbar and tray use a green **অ** in Bengali and a blue **A** in English. The application launcher keeps the Okkhor logo. Choose a shortcut or microphone in the settings menu with a click or the arrow keys. Enter accepts a choice and Esc closes the list.

![Bengali toolbar](docs/assets/toolbar-white.png) ![English toolbar](docs/assets/toolbar-english.png)

## Keyboard reference

| Key | Action |
| --- | --- |
| F12 | Switch Bengali and English. F8 and F9 are alternatives in Settings. |
| ↑ / ↓ | Change the active spelling |
| Space | Accept the current spelling and insert a space |
| Enter | Accept the current word. Press again to submit or start a line. |
| Backspace | Undo one phonetic key during composition |
| Esc | Cancel composition or recording |
| Ctrl + Alt + Space | Start or stop voice typing in the scratchpad |

Search 119 examples in **ফোনেটিক কী-ম্যাপ** or [look up a key online](https://abdullahalmaksud.github.io/okkhor/#map). Case matters. Try **t** for ত, **T** for ট, **kh** for খ, **kSh** for ক্ষ and **Ngk** for ঙ্ক. Custom dictionary entries take priority.

![Searchable phonetic map](docs/assets/app-map.png)

## Windows speech and privacy

- Phonetic conversion and suggestions run locally. The Windows helper uses keyboard and mouse hooks to handle composition and reset it on focus or pointer changes. It checks editable-field metadata. To replace a complex draft it may compare a short range behind the caret with that draft. It does not use clipboard paste or save a typing history.
- Fields identified as passwords or read-only are excluded. Avoid sensitive fields. Apps can misreport accessibility information. Custom editors, elevated windows and editors without text range support may reject input or corrections. Turn off **অন্য অ্যাপে বাংলা** to use only the scratchpad.
- The scratchpad is temporary. Settings, the dictionary, learned spellings and downloaded models are kept under **%LOCALAPPDATA%\\Okkhor** or **$XDG_DATA_HOME/Okkhor** (usually ~/.local/share/Okkhor). Disable spelling memory in Settings, or delete individual entries in the dictionary.
- Open **ভয়েস টাইপিং** to download the [Bangla Whisper Small Q5 model](https://huggingface.co/tastudioby0mf99/tas-bangla-whisper) once for local transcription. Grant microphone access, return to the scratchpad and use the microphone button. Each recording is limited to 60 seconds. Keep the scratchpad focused. Windows portable dictation targets the scratchpad.
- Optional Groq mode sends recorded audio to [Groq](https://console.groq.com/docs/speech-to-text) using your own API key. The OS credential store holds the key. Service quotas and charges may apply. A local fallback cannot retract an audio upload. Always proofread transcripts. In the [offline benchmark](VOICE-BN.md), the raw model had a 47.03% word error rate on 100 Bengali FLEURS clips. This does not measure cloud dictation.

## Project

The Rust engine uses [okkhor](https://github.com/gulshan/okkhor) and [upodesh](https://github.com/OpenBangla/upodesh). Tauri and React power the desktop UI. Offline dictation uses [whisper.cpp](https://github.com/ggml-org/whisper.cpp). Noto Serif Bengali and Noto Serif are bundled for the UI. See [third-party notices](THIRD-PARTY.md) and [release notes](CHANGELOG.md). Screenshots use sample content.
