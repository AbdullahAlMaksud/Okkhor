# Working on Okkhor

Start with Node.js 22 or newer, npm, stable Rust, Cargo, Git and a C++ compiler. The Linux input methods use C++20. Run commands from the repository root.

## Project layout

| Directory | Responsibility |
| --- | --- |
| ui | React, TypeScript, themes, app logo, keyboard reference |
| engine | Phonetic parsing, suggestions, SQLite preferences, voice IPC client and native C interface |
| desktop | Tauri windows, tray, credentials, audio capture and transcription |
| native/windows | Portable helper, isolated input tests and experimental TSF service |
| native/linux | IBus engine, GNOME extension and Fcitx 5 add-on |
| docs | Static bilingual GitHub Pages site |

## Windows x64

Use PowerShell 7, LLVM-MinGW and the x86_64-pc-windows-gnu Rust toolchain. Ensure g++, clang, windres and rustup are on PATH. The Windows build uses rust-lld. The script also recognizes LLVM-MinGW under %LOCALAPPDATA%\OkkhorBuild. Install WebView2 Runtime for the UI. Save any open scratchpad, exit Okkhor from the tray and run the following.

    rustup toolchain install stable-x86_64-pc-windows-gnu
    $env:RUSTUP_TOOLCHAIN = "stable-x86_64-pc-windows-gnu"
    npm ci
    ./scripts/windows.ps1 -TestUI

Run **build/Okkhor.exe** with its neighboring files intact. The optional -Cuda flag downloads an additional whisper.cpp runtime to the local Okkhor data folder. The standard ZIP includes the CPU runtime. The GCC warnings about dllexport redeclarations in the optional TSF implementation are known. See the [developer notes in Bengali](Okkhor-BN.md) before experimenting with registration on a test system.

## Linux desktop, IBus and Fcitx 5

On Debian 12 or Ubuntu 24.04 install dependencies, then build the local speech runtime and app.

    sudo apt update
    sudo apt install build-essential pkg-config cmake libibus-1.0-dev libfcitx5core-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libasound2-dev libdbus-1-dev libssl-dev
    git clone --depth 1 --branch v1.8.2 https://github.com/ggml-org/whisper.cpp.git build/whisper-src
    cmake -S build/whisper-src -B build/whisper-cli -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DGGML_NATIVE=OFF -DGGML_AVX=OFF -DGGML_AVX2=OFF -DGGML_FMA=OFF -DGGML_F16C=OFF
    cmake --build build/whisper-cli --target whisper-cli -j 4
    WHISPER_CLI=build/whisper-cli/bin/whisper-cli bash scripts/linux.sh
    ./build/linux/okkhor

For an existing /usr/bin/whisper-cli, omit WHISPER_CLI. Configure a Linux Secret Service provider for cloud credentials. For Fcitx only, install the add-on using **sudo cmake --install build/fcitx** or use the packaged plug-in. Avoid mixing the two installations. The Fcitx module and desktop app share local preferences.

## Build distributable files

On Windows, scripts/windows.ps1 creates build/Okkhor-Windows-x64.zip. To package an existing build, use **./scripts/portable.ps1**. Keep the extracted directory together.

For Ubuntu 24.04 amd64 install dpkg-dev and desktop-file-utils. Use the CPU-only whisper.cpp build flags from [.github/workflows/linux.yml](.github/workflows/linux.yml) for a redistributable build. After scripts/linux.sh, with the compiled runtime in build/linux/whisper, run the packaging script.

    WHISPER_LICENSE=build/whisper-src/LICENSE bash scripts/package-linux.sh

The full DEB stages the desktop, CPU runtime, IBus engine and optional GNOME Shell extension. The extension loads its stylesheet only while Okkhor Phonetic is selected. The separate `fcitx5-okkhor_amd64.deb` stages only the plug-in and its themes. CMake renders the theme assets using Node and the project’s installed resvg dependency. The portable tarball contains the desktop and CPU runtime plus documentation and licenses. Build on Ubuntu 24.04 for the published DEB and portable target. Building on a newer host can raise their minimum glibc and Fcitx versions.

## Flatpak build and installation

After generating the portable archive, run the following on x86-64 Linux. The packaging script rebuilds the desktop with Tauri's D-Bus tray backend, stages the CPU runtime and notices from the archive, validates the launcher, then exports a local repository and a single-file bundle.

    sudo apt install flatpak
    flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
    flatpak install --user flathub org.gnome.Platform//51
    bash scripts/package-flatpak.sh

The bundle, its SHA-256 file and the local `flatpak-repo` directory are in `build/linux`. Exit Okkhor from its tray menu and run these commands from the directory containing the bundle and checksum. Use the version printed by the packaging script.

    sha256sum -c Okkhor-0.2.0-x86_64.flatpak.sha256
    flatpak install --user --bundle ./Okkhor-0.2.0-x86_64.flatpak
    flatpak run org.okkhor.keyboard

To replace an existing local Flatpak, verify the new checksum, quit Okkhor and run `flatpak install --user --bundle --reinstall ./Okkhor-0.2.0-x86_64.flatpak` with the new filename.

If the toolbar disappears around a button after a language switch, check for a forced `WEBKIT_DISABLE_DMABUF_RENDERER=1` setting. To use WebKit's default renderer for one launch, quit Okkhor and run `flatpak run --unset-env=WEBKIT_DISABLE_DMABUF_RENDERER org.okkhor.keyboard`.

The desktop shares `$XDG_DATA_HOME/Okkhor` (normally `~/.local/share/Okkhor`) with the host Fcitx 5 plug-in. To type outside the scratchpad, install the host plug-in using the Linux instructions above and select Okkhor Phonetic in Fcitx. The Flatpak uses the desktop's Secret Service for optional cloud credentials and PulseAudio for microphone access. The native login-startup toggle is hidden in this build. Use `flatpak uninstall --user org.okkhor.keyboard` to remove the Flatpak.

The [desktop workflow](.github/workflows/linux.yml) runs on pushes to main, pull requests and manual runs. It builds and tests the workspace, installs the Flatpak, checks its Whisper executable and exercises the toolbar in both packaged apps under Xvfb. Download **Okkhor-Linux-amd64** from a successful run for the DEB, portable archive, Flatpak and checksum. Distribute the bundle with its checksum for manual installation. The site job imports this same tested bundle into a signed [Flatpak repository](https://docs.flatpak.org/en/latest/hosting-a-repository.html). It signs the commit and metadata, then verifies a fresh install before publishing. Okkhor hosts the application. Flathub supplies its GNOME runtime.

    flatpak remote-add --user --if-not-exists okkhor https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakrepo
    flatpak install --user okkhor org.okkhor.keyboard
    flatpak update --user org.okkhor.keyboard

The public signing certificate is [okkhor-signing-public.asc](native/linux/okkhor-signing-public.asc), fingerprint `2C43 6544 B59C 678E 7A3D 4A31 6555 578F 7203 DD6A`. The signing key is provided only to the site job by the `OKKHOR_FLATPAK_SIGNING_KEY` Actions secret. Keep its offline backup outside Git. The original certificate was issued with an incorrect clock. The import helper attaches the corrected public certificate to the same private key. Signing and client verification use the current time.

To test the keyboard in isolated displays, install Xvfb, xauth, xclip, xdotool, dbus-x11, libglib2.0-bin, ibus, ibus-gtk4, fcitx5, fcitx5-frontend-gtk4 and gnome-text-editor. Test each DEB separately. Run the last command after installing the Flatpak.

    python3 scripts/check-linux-input.py --ibus build/linux/okkhor_*_amd64.deb
    python3 scripts/check-linux-input.py --fcitx build/linux/fcitx5-okkhor_amd64.deb
    python3 scripts/check-linux-input.py

## Automatic releases

Pushing to `main` queues a desktop build. Linux and Windows run in parallel. Pull requests and manual runs build and test without publishing. Only the release job has permission to write repository contents. It publishes the tested commit after both jobs succeed, then the site job uploads `docs` with the signed repository. A separate GitHub Pages job checks the uploaded artifact ID and name before deploying. If only deployment fails, re-run the failed job to reuse that upload while it is still available.

The workflow uses the higher of the version in `package.json` and the next patch after the latest stable `vX.Y.Z` tag. It stamps both runners with the same version without pushing another commit. To reproduce a tagged build locally, run `node scripts/release-version.mjs X.Y.Z` before building. A rerun of an already published commit keeps its downloads. To start a new minor or major series, run that command with the intended version and commit the updated metadata.

GitHub Releases uses stable names for the DEB (`okkhor_amd64.deb`) and Flatpak (`Okkhor-Linux-x86_64.flatpak`). The Actions artifacts keep versioned filenames. Check the release downloads with `SHA256SUMS.txt` or use the individual Flatpak checksum. The release job uses the automatically provided GitHub token.

## Checks and pull requests

- Run **npm ci**, **npm run build** and **cargo test --workspace --locked**. The frontend build regenerates desktop icons from ui/okkhor.svg. The smoke feature uses test storage and simulated dictation. Never distribute a smoke build.
- Test a short word one key at a time, then test fast typing, candidate switching, Backspace, Escape, clicking between fields, password exclusion and a language change. Report the target application and OS version. Never attach private text, API keys or personal recordings.
- Changes to ui/keymap.json must pass the parser test in engine/tests/keymap.rs. Sync docs/assets/keymap.json and check the site in English and Bengali. For new icons also copy ui/okkhor.svg to docs/assets.
- Preview the site using **npx vite docs --host 127.0.0.1**. The Pages job deploys **docs** after publication. Release links and checksum filenames must match the published assets.
- For offline voice evaluation use **node scripts/benchmark.mjs CLI MODEL DEV_TSV WAV_DIRECTORY 100** with a local Bengali FLEURS dev set. Keep per-utterance JSONL output private. The two hardware-dependent audio tests are ignored by default.
- In a pull request describe the change, test coverage and known limitations. Include synthetic UI screenshots when helpful. Use the issue tracker for reproducible problems without posting sensitive data.
