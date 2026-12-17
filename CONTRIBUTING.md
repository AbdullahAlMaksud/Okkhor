# Working on Okkhor

Start with Node.js 22 or newer, npm, stable Rust, Cargo, Git and a C++17 compiler. Run commands from the repository root.

## Project layout

| Directory | Responsibility |
| --- | --- |
| ui | React, TypeScript, themes, app logo, keyboard reference |
| engine | Phonetic parsing, suggestions, SQLite preferences, voice IPC client and native C interface |
| desktop | Tauri windows, tray, credentials, audio capture and transcription |
| native/windows | Portable helper, isolated input tests and experimental TSF service |
| native/linux | Fcitx 5 add-on and configuration |
| docs | Static bilingual GitHub Pages site |

## Windows x64

Use PowerShell 7, LLVM-MinGW and the x86_64-pc-windows-gnu Rust toolchain. Ensure g++, clang, windres and rustup are on PATH. The Windows build uses rust-lld. The script also recognizes LLVM-MinGW under %LOCALAPPDATA%\OkkhorBuild. Install WebView2 Runtime for the UI. Save any open scratchpad, exit Okkhor from the tray and run the following.

    rustup toolchain install stable-x86_64-pc-windows-gnu
    $env:RUSTUP_TOOLCHAIN = "stable-x86_64-pc-windows-gnu"
    npm ci
    ./scripts/windows.ps1 -TestUI

Run **build/Okkhor.exe** with its neighboring files intact. The optional -Cuda flag downloads an additional whisper.cpp runtime to the local Okkhor data folder. The standard ZIP includes the CPU runtime. The GCC warnings about dllexport redeclarations in the optional TSF implementation are known. See the [developer notes in Bengali](Okkhor-BN.md) before experimenting with registration on a test system.

## Linux desktop and Fcitx 5

On Debian 12 or Ubuntu 24.04 install dependencies, then build the local speech runtime and app.

    sudo apt update
    sudo apt install build-essential pkg-config cmake libfcitx5core-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libasound2-dev libdbus-1-dev libssl-dev
    git clone --depth 1 --branch v1.8.2 https://github.com/ggml-org/whisper.cpp.git build/whisper-src
    cmake -S build/whisper-src -B build/whisper-cli -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF
    cmake --build build/whisper-cli --target whisper-cli -j 4
    WHISPER_CLI=build/whisper-cli/bin/whisper-cli bash scripts/linux.sh
    ./build/linux/okkhor

For an existing /usr/bin/whisper-cli, omit WHISPER_CLI. Configure a Linux Secret Service provider for cloud credentials. Install the add-on using **sudo cmake --install build/fcitx** or use the packaged plug-in. Avoid mixing the two installations. The Fcitx module and desktop app share local preferences.

## Build distributable files

On Windows, scripts/windows.ps1 creates build/Okkhor-Windows-x64.zip. To package an existing build, use **./scripts/portable.ps1**. Keep the extracted directory together.

For Ubuntu 24.04 amd64 install dpkg-dev and desktop-file-utils. Use the CPU-only whisper.cpp build flags from [.github/workflows/linux.yml](.github/workflows/linux.yml) for a redistributable build. After scripts/linux.sh, with the compiled runtime in build/linux/whisper, run the packaging script.

    WHISPER_LICENSE=build/whisper-src/LICENSE bash scripts/package-linux.sh

The DEB stages the desktop, CPU runtime and Fcitx plug-in. The portable tarball contains only the desktop and CPU runtime plus documentation and licenses. The workflow validates dependencies, opens the extracted desktop on a virtual X11 display and stores both files as **Okkhor-Linux-amd64** under GitHub Actions. An authenticated maintainer can also start it from the Actions tab. Publish the tested files with the Windows ZIP and SHA256SUMS.txt in GitHub Releases.

## Checks and pull requests

- Run **npm ci**, **npm run build** and **cargo test --workspace --locked**. The frontend build regenerates desktop icons from ui/okkhor.svg. The smoke feature uses test storage and simulated dictation. Never distribute a smoke build.
- Test a short word one key at a time, then test fast typing, candidate switching, Backspace, Escape, clicking between fields, password exclusion and a language change. Report the target application and OS version. Never attach private text, API keys or personal recordings.
- Changes to ui/keymap.json must pass the parser test in engine/tests/keymap.rs. Sync docs/assets/keymap.json and check the site in English and Bengali. For new icons also copy ui/okkhor.svg to docs/assets.
- Preview the site using **npx vite docs --host 127.0.0.1**. GitHub Pages serves **main /docs** without a build step. Release links and checksum filenames must match the published assets.
- For offline voice evaluation use **node scripts/benchmark.mjs CLI MODEL DEV_TSV WAV_DIRECTORY 100** with a local Bengali FLEURS dev set. Keep per-utterance JSONL output private. The two hardware-dependent audio tests are ignored by default.
- In a pull request describe the change, test coverage and known limitations. Include synthetic UI screenshots when helpful. Use the issue tracker for reproducible problems without posting sensitive data.
