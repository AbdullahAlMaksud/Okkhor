# Okkhor · অক্ষর

A Bengali phonetic keyboard for Windows and Linux. Type **ami** and the active word changes from **আ** to **আম** to **আমি**. The desktop companion includes a scratchpad, an editable dictionary and optional voice typing.

[Linux setup](#linux) · [Website](https://abdullahalmaksud.github.io/okkhor/) · [Windows x64 ZIP](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Windows-x64.zip) · [Linux desktop DEB](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/okkhor_amd64.deb) · [Flatpak](https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref) · [Linux portable](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Linux-x86_64-portable.tar.gz) · [বাংলা নির্দেশিকা](Okkhor-BN.md) · [Contributing](CONTRIBUTING.md)

![Okkhor desktop preview with the Color theme and sample text](docs/assets/app-color.png)

## Windows quick start

1. Download and extract the **entire** ZIP. Keep OkkhorPhonetic.exe and the other files next to Okkhor.exe. The Windows 11 x64 preview needs WebView2 Runtime. The binaries are unsigned. Compare the output of the command below with [SHA256SUMS.txt](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt).
2. Start Okkhor.exe. Choose an English Windows keyboard layout and select বাংলা in Okkhor. Try typing **ami banglay gan gai** in the scratchpad or a supported text field.
3. Use Settings → ভাসমান টুলবার to show the floating toolbar. Drag the dots to move it, click বাংলা or EN to switch, and click the minus to hide it. Settings → থিম offers White, Color and Black.
4. Copy any scratchpad text you want to keep before quitting. The window close button hides the app. To stop the helper and exit fully, use the tray menu. Exit before replacing or deleting the application folder.

    Get-FileHash .\Okkhor-Windows-x64.zip -Algorithm SHA256

The portable helper starts with the app. No DLL registration is required. The optional Windows TSF implementation is experimental, requires separate developer setup and has not passed registration testing. Never activate two phonetic input methods simultaneously.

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

## Linux

[বাংলায় ধাপে ধাপে ইনস্টলেশন](Okkhor-BN.md#linux) · [Interactive installation guide](https://abdullahalmaksud.github.io/okkhor/#linux)

The DEBs target **Ubuntu 24.04 amd64**. Check with `dpkg --print-architecture`. Choose **one** desktop below. For a DEB or archive, download it and [SHA256SUMS.txt](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt) from the same release. Open a terminal in that folder and run `sha256sum -c SHA256SUMS.txt --ignore-missing`. Check for **OK** next to each file you intend to use. Stop on any mismatch.

### 1. Choose your desktop

**Ubuntu desktop + keyboard.** Download [okkhor_amd64.deb](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/okkhor_amd64.deb). This includes the editor, toolbar, voice runtime, Fcitx 5 keyboard and themes. Continue to step 2 after installing.

```sh
sudo apt update
sudo apt install ./okkhor_amd64.deb
okkhor
```

**Flatpak with signed updates (x86-64).** On Ubuntu, install Flatpak first. On other distributions use [your distribution's setup](https://flathub.org/en/setup). Okkhor comes from its own signed repository. Flathub provides the GNOME runtime. Accept the runtime installation if prompted.

```sh
sudo apt update
sudo apt install flatpak
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user --from https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref
flatpak run org.okkhor.keyboard
```

**Already installed from the old site?** Check `flatpak remotes --user --columns=name,url`. If the Okkhor remote is named `okkhor` and its address still uses an uppercase O, change its URL once. This preserves the signing key.

```sh
flatpak remote-modify --user --url=https://abdullahalmaksud.github.io/okkhor/flatpak/ okkhor
flatpak update --user org.okkhor.keyboard
```

**Portable desktop.** Extract the [archive](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Linux-x86_64-portable.tar.gz) and keep its files together. The host needs compatible GTK 3, WebKitGTK 4.1, Ayatana AppIndicator, ALSA and D-Bus libraries.

```sh
tar -xzf Okkhor-Linux-x86_64-portable.tar.gz
./okkhor/okkhor
```

The scratchpad works immediately. Download the optional offline voice model in Voice Typing. For a standalone Flatpak bundle or a build from source, see [CONTRIBUTING.md](CONTRIBUTING.md#flatpak-build-and-installation).

### 2. Type in other apps on Ubuntu

For **Flatpak or portable only**, download and verify [fcitx5-okkhor_amd64.deb](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/fcitx5-okkhor_amd64.deb) and run `sudo apt install ./fcitx5-okkhor_amd64.deb`. Skip this command for the full DEB. The two DEBs provide the same files and conflict with each other.

Install the configuration tool and input modules. `im-config` changes your user's input framework for the next login. Note your current choice with `im-config -m` first.

```sh
sudo apt install im-config fcitx5-config-qt fcitx5-frontend-gtk3 fcitx5-frontend-gtk4 fonts-noto-core
im-config -n fcitx5
```

1. Save your work, **sign out and sign back in**. Run `fcitx5-configtool`.
2. Keep **Keyboard – English (US)** first. Clear **Only Show Current Language**, search for **Okkhor Phonetic**, add it to the current group and click **Apply**.
3. For rounded suggestions, in **Addons → Classic User Interface → Configure**, set **Theme** to **Okkhor** or **Okkhor Dark**. Apply. This optional setting affects all Fcitx input methods. Some desktops draw their own panel.
4. In Text Editor, type English, then press **Ctrl + Space** to activate Okkhor. Type `ami banglay gan gai.` → **আমি বাংলায় গান গাই।** Try `hobe`, then ↑ / ↓ and Enter, or click a suggestion. Ctrl + Space returns to US. F12 switches language inside Okkhor.

![Okkhor suggestions in GNOME Text Editor](docs/assets/linux-suggestions.png)

### 3. Troubleshooting, updates and removal

- Missing keyboard? Check `fcitx5-remote -n` while a text field is focused. If it stays on US, check **Global Options → Trigger Input Method** for a different shortcut. If only one app fails, restart it after logging in and compare with Text Editor. See [Fcitx setup](https://fcitx-im.org/wiki/Setup_Fcitx_5) for Wayland and toolkit differences.
- Update the signed app with `flatpak update --user org.okkhor.keyboard`. For either DEB, download the newer file, verify it and repeat its apt install command. **Flatpak does not update the host plug-in.** Sign out and back in to load the new module.
- Save scratchpad text and quit from the tray. Switch to US, remove Okkhor in Fcitx Configuration and restore your previous theme. Use only the relevant commands: `sudo apt remove okkhor` for the full DEB, `sudo apt remove fcitx5-okkhor` for the separate add-on, or `flatpak uninstall --user org.okkhor.keyboard` for the app. For portable, remove the extracted folder. Restore your previous framework with `im-config` if desired, then log in again. Shared preferences and downloaded models normally remain in `~/.local/share/Okkhor`.

## Speech and privacy

- Phonetic conversion and suggestions run locally. The Windows helper uses keyboard and mouse hooks to handle composition and reset it on focus or pointer changes. It checks editable-field metadata. To replace a complex draft it may compare a short range behind the caret with that draft. It does not use clipboard paste or save a typing history.
- Fields identified as passwords or read-only are excluded. Avoid sensitive fields. Apps can misreport accessibility information. Custom editors, elevated windows and editors without text range support may reject input or corrections. Turn off **অন্য অ্যাপে ফোনেটিক** to use only the scratchpad.
- The scratchpad is temporary. Settings, the dictionary, learned spellings and downloaded models are kept under **%LOCALAPPDATA%\\Okkhor** or **$XDG_DATA_HOME/Okkhor** (usually ~/.local/share/Okkhor). Disable spelling memory in Settings, or delete individual entries in the dictionary.
- Open **ভয়েস টাইপিং** to download the [Bangla Whisper Small Q5 model](https://huggingface.co/tastudioby0mf99/tas-bangla-whisper) once for local transcription. Grant microphone access, return to the scratchpad and use the microphone button. Each recording is limited to 60 seconds. Keep the scratchpad focused. Windows portable dictation targets the scratchpad.
- Optional Groq mode sends recorded audio to [Groq](https://console.groq.com/docs/speech-to-text) using your own API key. The OS credential store holds the key. Service quotas and charges may apply. A local fallback cannot retract an audio upload. Always proofread transcripts. In the [offline benchmark](VOICE-BN.md), the raw model had a 47.03% word error rate on 100 Bengali FLEURS clips. This does not measure cloud dictation.

## Project

The Rust engine uses [okkhor](https://github.com/gulshan/okkhor) and [upodesh](https://github.com/OpenBangla/upodesh). Tauri and React power the desktop UI. Offline dictation uses [whisper.cpp](https://github.com/ggml-org/whisper.cpp). Noto Serif Bengali and Noto Serif are bundled for the UI. See [third-party notices](THIRD-PARTY.md) and [release notes](CHANGELOG.md). Screenshots use sample content.
