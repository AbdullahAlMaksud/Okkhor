# Okkhor · অক্ষর

A Bengali phonetic keyboard for Windows and Linux. Type **ami** and the active word changes from **আ** to **আম** to **আমি**. The desktop companion includes a scratchpad, an editable dictionary and optional voice typing.

[Website](https://abdullahalmaksud.github.io/Okkhor/) · [Windows x64 ZIP](https://github.com/AbdullahAlMaksud/Okkhor/releases/latest/download/Okkhor-Windows-x64.zip) · [Linux desktop DEB](https://github.com/AbdullahAlMaksud/Okkhor/releases/latest/download/okkhor_amd64.deb) · [Flatpak](https://abdullahalmaksud.github.io/Okkhor/okkhor.flatpakref) · [Linux portable](https://github.com/AbdullahAlMaksud/Okkhor/releases/latest/download/Okkhor-Linux-x86_64-portable.tar.gz) · [বাংলা নির্দেশিকা](Okkhor-BN.md) · [Contributing](CONTRIBUTING.md)

![Okkhor desktop preview with the Color theme and sample text](docs/assets/app-color.png)

## Windows quick start

1. Download and extract the **entire** ZIP. Keep OkkhorPhonetic.exe and the other files next to Okkhor.exe. The Windows 11 x64 preview needs WebView2 Runtime. The binaries are unsigned. Compare the output of the command below with [SHA256SUMS.txt](https://github.com/AbdullahAlMaksud/Okkhor/releases/latest/download/SHA256SUMS.txt).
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

Search 119 examples in **ফোনেটিক কী-ম্যাপ** or [look up a key online](https://abdullahalmaksud.github.io/Okkhor/#map). Case matters. Try **t** for ত, **T** for ট, **kh** for খ, **kSh** for ক্ষ and **Ngk** for ঙ্ক. Custom dictionary entries take priority.

![Searchable phonetic map](docs/assets/app-map.png)

## Linux

**Ubuntu 24.04 x86-64** is the build target for the DEB and portable archive. The desktop package includes the editor, tray, toolbar, whisper.cpp CPU runtime and Fcitx 5 plug-in. Install the downloaded file with apt to resolve dependencies.

    sudo apt install ./okkhor_amd64.deb
    okkhor

This replaces the older fcitx5-okkhor plug-in package. Select Fcitx 5 in your desktop settings, sign out and back in and add **Okkhor Phonetic** in Fcitx Configuration. Inline composition depends on client preedit support. Uninstall with **sudo apt remove okkhor**.

**Portable desktop** runs from an extracted directory. It includes the editor and CPU voice runtime. It leaves system input methods unchanged. For typing across applications install the DEB. The host needs compatible GTK 3, WebKitGTK 4.1, Ayatana AppIndicator, ALSA and D-Bus libraries.

    tar -xzf Okkhor-Linux-x86_64-portable.tar.gz
    ./okkhor/okkhor

**Flatpak x86-64** bundles the desktop and CPU voice runtime. Install the [signed Flatpak](https://abdullahalmaksud.github.io/Okkhor/okkhor.flatpakref) from Okkhor’s own repository for updates. Install the Fcitx 5 plug-in on the host for typing in other apps.

    flatpak install --user --from https://abdullahalmaksud.github.io/Okkhor/okkhor.flatpakref
    flatpak run org.okkhor.keyboard
    flatpak update --user org.okkhor.keyboard

For a standalone install, download the [bundle](https://github.com/AbdullahAlMaksud/Okkhor/releases/latest/download/Okkhor-Linux-x86_64.flatpak) and [checksum](https://github.com/AbdullahAlMaksud/Okkhor/releases/latest/download/Okkhor-Linux-x86_64.flatpak.sha256) from the same release. For system-wide typing, install the Fcitx 5 add-on on the host. See the [Flatpak build and installation instructions](CONTRIBUTING.md#flatpak-build-and-installation).

    sha256sum -c Okkhor-Linux-x86_64.flatpak.sha256
    flatpak install --user --bundle ./Okkhor-Linux-x86_64.flatpak
    flatpak run org.okkhor.keyboard

Both portable editions keep preferences and models in the user data directory. They do not include the offline speech model. The older [Debian 12 Fcitx-only package](https://github.com/AbdullahAlMaksud/Okkhor/releases/tag/v0.1.2) remains available. See the [build instructions](CONTRIBUTING.md) for other systems.

## Speech and privacy

- Phonetic conversion and suggestions run locally. The Windows helper uses keyboard and mouse hooks to handle composition and reset it on focus or pointer changes. It checks editable-field metadata. To replace a complex draft it may compare a short range behind the caret with that draft. It does not use clipboard paste or save a typing history.
- Fields identified as passwords or read-only are excluded. Avoid sensitive fields. Apps can misreport accessibility information. Custom editors, elevated windows and editors without text range support may reject input or corrections. Turn off **অন্য অ্যাপে ফোনেটিক** to use only the scratchpad.
- The scratchpad is temporary. Settings, the dictionary, learned spellings and downloaded models are kept under **%LOCALAPPDATA%\\Okkhor** or **$XDG_DATA_HOME/Okkhor** (usually ~/.local/share/Okkhor). Disable spelling memory in Settings, or delete individual entries in the dictionary.
- Open **ভয়েস টাইপিং** to download the [Bangla Whisper Small Q5 model](https://huggingface.co/tastudioby0mf99/tas-bangla-whisper) once for local transcription. Grant microphone access, return to the scratchpad and use the microphone button. Each recording is limited to 60 seconds. Keep the scratchpad focused. Windows portable dictation targets the scratchpad.
- Optional Groq mode sends recorded audio to [Groq](https://console.groq.com/docs/speech-to-text) using your own API key. The OS credential store holds the key. Service quotas and charges may apply. A local fallback cannot retract an audio upload. Always proofread transcripts. In the [offline benchmark](VOICE-BN.md), the raw model had a 47.03% word error rate on 100 Bengali FLEURS clips. This does not measure cloud dictation.

## Project

The Rust engine uses [okkhor](https://github.com/gulshan/okkhor) and [upodesh](https://github.com/OpenBangla/upodesh). Tauri and React power the desktop UI. Offline dictation uses [whisper.cpp](https://github.com/ggml-org/whisper.cpp). Noto Serif Bengali and Noto Serif are bundled for the UI. See [third-party notices](THIRD-PARTY.md) and [release notes](CHANGELOG.md). Screenshots use sample content.
