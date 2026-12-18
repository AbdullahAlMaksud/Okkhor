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

[বাংলা নির্দেশিকা](Okkhor-BN.md#linux) · [Install and update on Linux](https://abdullahalmaksud.github.io/okkhor/#linux)

For Ubuntu GNOME, choose the DEB to type in other apps. Choose Flatpak for the scratchpad with signed updates. Both support 64-bit Intel and AMD PCs.

![Okkhor Ink · হবে / hobe](docs/assets/linux-suggestions.png)

### Ubuntu GNOME · Manual installation

[okkhor_amd64.deb ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/okkhor_amd64.deb)

[SHA256SUMS.txt ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt)

1. Download both files from the same release into a new folder. The DEB is built on Ubuntu 24.04 for amd64. Right-click inside the folder and choose **Open in Terminal**.
1. Check the download with the first command below. Continue only if you see **okkhor_amd64.deb: OK**. Open the DEB in App Center and click **Install**, or use the second command.

```sh
sha256sum -c SHA256SUMS.txt --ignore-missing
```

```sh
sudo apt install ./okkhor_amd64.deb
```

#### Start typing in other apps

1. Save your work, **sign out and sign back in**. Open **Okkhor → সেটিংস → কীবোর্ড যোগ করুন**. This adds Okkhor Phonetic to IBus and keeps your existing keyboard order.
1. For the black popup, choose **কালো সাজেশন প্যানেল → চালু করুন**. The optional Okkhor Suggestions extension applies to Okkhor on GNOME 46–50. Typing also works with the standard panel.
1. In Text Editor, press **Super + Space** to select Okkhor Phonetic. Type `hobe` to see **হবে**. Use ↑ or ↓ and Enter to choose a spelling. Press Super + Space again to switch back.

### Manual update · Ubuntu DEB

Save your text and quit Okkhor from the tray. Download the latest DEB and checksum into a new folder. Repeat the verification and apt install steps above, then sign out and back in. No uninstall is needed. A local DEB does not add an APT update repository.

Check the installed version with this command. If you used Fcitx 5 with 0.1.x, read the migration instructions below before updating.

```sh
dpkg-query -W okkhor
```

### Flatpak · First installation

For the scratchpad and voice typing, install from Okkhor’s signed repository. Flathub supplies the GNOME runtime. On Ubuntu, run this once if Flatpak is missing. On other distributions install Flatpak with your package manager.

```sh
sudo apt update
sudo apt install flatpak
```

Open the installer below in a Flatpak-capable software center, or run the following commands. Confirm the app and runtime when prompted.

[okkhor.flatpakref ↓](https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref)

```sh
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user --from https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref
```

Launch Okkhor and type `ami` in বাংলা mode. Flatpak leaves the system keyboard unchanged. For typing across apps on Ubuntu, use the DEB above or the separate Fcitx add-on below.

```sh
flatpak run org.okkhor.keyboard
```

### Flatpak · Update

Save your text, quit from the tray and run this command. Reopen the app when it finishes. Update any separately installed keyboard DEB manually.

```sh
flatpak update --user org.okkhor.keyboard
```

Check the version and origin. If you used a standalone .flatpak bundle, switch once to the signed source by adding `--reinstall` after `flatpak install` in the installation step.

```sh
flatpak info --user org.okkhor.keyboard
```

### Missing input source or switching from Fcitx 5?

After installing the full DEB, sign back in. In Ubuntu Settings → Keyboard → Input Sources → Add, look under Bangla for **Okkhor Phonetic**. Keep English (US) first if you want it as the default. For the theme, check Extensions → Okkhor Suggestions.

If you previously chose Fcitx via im-config and want Ubuntu’s IBus, run `im-config -n ibus` and sign out and back in. APT may offer to remove the old 0.1.x fcitx5-okkhor plug-in during DEB installation. Review the proposed changes.

To keep Fcitx, use the separate plug-in below. Since 0.2.0 the full DEB provides IBus. If you are upgrading the old full DEB and keeping Fcitx, update the full DEB first, then install the new plug-in before signing out.

### Fcitx 5 · Optional keyboard and theme

[fcitx5-okkhor_amd64.deb ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/fcitx5-okkhor_amd64.deb)

On Ubuntu amd64, download and verify the plug-in with the matching SHA256SUMS.txt as above. Look for **fcitx5-okkhor_amd64.deb: OK**. Run the same install command with each new verified file to update.

```sh
sudo apt install ./fcitx5-okkhor_amd64.deb
```

Only if setting up Fcitx for the first time, note your old framework with `im-config -m`, then run these commands.

```sh
sudo apt install im-config fcitx5-config-qt fcitx5-frontend-gtk3 fcitx5-frontend-gtk4 fonts-noto-core
im-config -n fcitx5
```

Sign out and back in. Run `fcitx5-configtool`. Keep Keyboard – English (US) first. Clear Only Show Current Language, add Okkhor Phonetic and click Apply. Try **Ctrl + Space** in Text Editor.

In Addons → Classic User Interface → Configure, set Theme and Dark Theme to **Okkhor Ink**. This affects all Fcitx keyboards using the classic panel. Some apps draw their own popup.

### Portable · Run and update from a folder

[Okkhor-Linux-x86_64-portable.tar.gz ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Linux-x86_64-portable.tar.gz)

Verify the archive as above. Extract it into an empty folder and keep the files together. To update, quit and extract the new archive in a fresh folder. Requires compatible GTK 3, WebKitGTK 4.1, Ayatana AppIndicator, ALSA and D-Bus libraries.

```sh
tar -xzf Okkhor-Linux-x86_64-portable.tar.gz
./okkhor/okkhor
```

### Fix an old Flatpak address

Run `flatpak remotes --user --columns=name,url`. Only if the remote named okkhor has /Okkhor/ with a capital O, correct the address once and retry the update.

```sh
flatpak remote-modify --user --url=https://abdullahalmaksud.github.io/okkhor/flatpak/ okkhor
```

### Remove Okkhor

Save your text and quit from the tray. Select US, remove Okkhor from Input Sources or Fcitx and restore your theme. Use `sudo apt remove okkhor` for the DEB, `sudo apt remove fcitx5-okkhor` for the plug-in or `flatpak uninstall --user org.okkhor.keyboard` for Flatpak. For portable, remove its folder. Shared settings and models usually remain in ~/.local/share/Okkhor.

## Speech and privacy

- Phonetic conversion and suggestions run locally. The Windows helper uses keyboard and mouse hooks to handle composition and reset it on focus or pointer changes. It checks editable-field metadata. To replace a complex draft it may compare a short range behind the caret with that draft. It does not use clipboard paste or save a typing history.
- Fields identified as passwords or read-only are excluded. Avoid sensitive fields. Apps can misreport accessibility information. Custom editors, elevated windows and editors without text range support may reject input or corrections. Turn off **অন্য অ্যাপে ফোনেটিক** to use only the scratchpad.
- The scratchpad is temporary. Settings, the dictionary, learned spellings and downloaded models are kept under **%LOCALAPPDATA%\\Okkhor** or **$XDG_DATA_HOME/Okkhor** (usually ~/.local/share/Okkhor). Disable spelling memory in Settings, or delete individual entries in the dictionary.
- Open **ভয়েস টাইপিং** to download the [Bangla Whisper Small Q5 model](https://huggingface.co/tastudioby0mf99/tas-bangla-whisper) once for local transcription. Grant microphone access, return to the scratchpad and use the microphone button. Each recording is limited to 60 seconds. Keep the scratchpad focused. Windows portable dictation targets the scratchpad.
- Optional Groq mode sends recorded audio to [Groq](https://console.groq.com/docs/speech-to-text) using your own API key. The OS credential store holds the key. Service quotas and charges may apply. A local fallback cannot retract an audio upload. Always proofread transcripts. In the [offline benchmark](VOICE-BN.md), the raw model had a 47.03% word error rate on 100 Bengali FLEURS clips. This does not measure cloud dictation.

## Project

The Rust engine uses [okkhor](https://github.com/gulshan/okkhor) and [upodesh](https://github.com/OpenBangla/upodesh). Tauri and React power the desktop UI. Offline dictation uses [whisper.cpp](https://github.com/ggml-org/whisper.cpp). Noto Serif Bengali and Noto Serif are bundled for the UI. See [third-party notices](THIRD-PARTY.md) and [release notes](CHANGELOG.md). Screenshots use sample content.
