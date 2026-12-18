# অক্ষর · Okkhor

উইন্ডোজ ও লিনাক্সের বাংলা ফোনেটিক কীবোর্ড, শব্দের সাজেশন ও ভয়েস টাইপিং। এটি পরীক্ষামূলক সংস্করণ। অ্যাপের লেখার খাতা ও টুলবারে Noto Serif Bengali এবং Noto Serif ফন্ট অন্তর্ভুক্ত আছে। Windows-এর ভাসমান সাজেশনে Noto Serif Bengali ইনস্টল থাকলে সেটি ব্যবহৃত হয়। অন্য অ্যাপের লেখায় সেই অ্যাপের নিজস্ব ফন্ট প্রযোজ্য।

[ওয়েবসাইট](https://abdullahalmaksud.github.io/okkhor/) · [ডাউনলোড ও SHA-256](https://github.com/AbdullahAlMaksud/okkhor/releases/latest) · [ইংরেজি নির্দেশিকা](https://github.com/AbdullahAlMaksud/okkhor#readme)

## ফোনেটিক কী-ম্যাপ ও থিম

বাঁ পাশের **ফোনেটিক কী-ম্যাপ** পাতায় ১১৯টি উদাহরণ আছে। বাংলা অক্ষর বা ইংরেজি কী লিখে খুঁজুন। ছোট ও বড় হাতের অক্ষর মিলিয়ে লিখতে হবে। যেমন `o` দিলে অ, `a` দিলে আ, `k` দিলে ক, `kh` দিলে খ, `t` দিলে ত, `T` দিলে ট, `kSh` দিলে ক্ষ আর `Ngk` দিলে ঙ্ক। পরপর কী চেপে লিখুন।

**সেটিংস → থিম** থেকে White, Color বা Black বাছুন। নিচের সূর্য, প্যালেট ও চাঁদ বোতাম দিয়েও থিম বদলানো যায়। টুলবারের থিমও বদলাবে।

বাংলা মোডে টুলবার ও ট্রেতে সবুজ **অ** এবং ইংরেজিতে নীল **A** দেখা যায়। শর্টকাট ও মাইক্রোফোনের ড্রপডাউনে টিক চিহ্ন দেওয়া অপশনটি সক্রিয়। ↑ ↓ দিয়ে তালিকায় চলুন, Enter দিয়ে বাছুন আর Esc দিয়ে তালিকা বন্ধ করুন।

## Windows 11 x64

১. Okkhor-Windows-x64.zip আনজিপ করে সব ফাইল একসঙ্গে রাখুন। অ্যাপটি ডিজিটালি সই করা হয়নি। Okkhor.exe চালিয়ে লেখার খাতা খুলুন। এর জন্য কীবোর্ড ইনস্টল করতে হয় না। WebView2 Runtime প্রয়োজন।
২. ইংরেজি কীবোর্ডে **ami banglay gan gai** লিখুন। প্রতি কী চাপার সঙ্গে লেখা বদলাবে। যেমন a → আ, am → আম, ami → আমি। Space চাপলে একটি ফাঁক বসবে। বিকল্প বানান বেছে নিতে ↑ বা ↓ তারপর Enter চাপুন। লেখা কপি করে অন্য অ্যাপে পেস্ট করতে পারবেন।
৩. **ভয়েস টাইপিং** পাতায় মডেল ও মাইক্রোফোন যাচাই করুন। প্রথম ব্যবহারে প্রয়োজনে ১৬৭ MiB বাংলা মডেল ডাউনলোড করুন। লেখার খাতায় মাইক বোতাম বা **Ctrl + Alt + Space** দিয়ে রেকর্ড শুরু ও শেষ করুন। একবারে সর্বোচ্চ ৬০ সেকেন্ড। কথা শেষ করে অপেক্ষা করুন। ফল সরাসরি কার্সরে বসবে।
৪. বন্ধ করার বোতামে উইন্ডো লুকায়। পুরোপুরি বন্ধ করতে সিস্টেম ট্রে থেকে **বন্ধ করুন** বেছে নিন। খাতার লেখা সংরক্ষিত থাকে না। অ্যাপ বন্ধের আগে প্রয়োজনীয় লেখা কপি করুন।

| শর্টকাট | কাজ |
|---|---|
| F12 | বাংলা ও English বদল |
| Ctrl + Alt + Space | ভয়েস শুরু বা শেষ |
| Esc | অসমাপ্ত শব্দ বা রেকর্ডিং বাতিল |
| ↑ ↓ ও Enter | সাজেশন বাছাই ও বসানো |

### অন্য অ্যাপে ফোনেটিক

Okkhor.exe ও OkkhorPhonetic.exe একই ফোল্ডারে রাখুন। Okkhor.exe চালালে ফোনেটিক অংশটি নিজে থেকে চালু হয়। সাধারণ ফোনেটিক ব্যবহারের জন্য DLL নিবন্ধন করতে হয় না।

১. Windows-এর ইংরেজি কীবোর্ড ব্যবহার করুন। অক্ষরের টুলবারে বাংলা নির্বাচন করুন। বাঁ পাশের বিন্দুগুলো ধরে টুলবার সরানো যায়। মাইনাস চিহ্ন দিয়ে লুকিয়ে ফেললে সেটিংস থেকে ভাসমান টুলবার চালু করুন। F12 দিয়েও ভাষা বদলানো যায়।
২. ব্রাউজারের সার্চ বক্স বা সাধারণ টেক্সট বক্সে ক্লিক করে ami লিখুন। ইনপুট বক্সে সঙ্গে সঙ্গে আ → আম → আমি দেখাবে। নিচে ভাসমান সাজেশন থাকবে। ↑ ↓ দিয়ে বিকল্প নিন। Space চাপলে শব্দের পরে ফাঁক বসবে। Enter চাপলে শুধু শব্দ বসবে। সার্চ চালাতে আবার Enter চাপুন।
৩. Backspace রোমান অক্ষর এক ধাপ সরায়। Esc চাপলে চলতি শব্দ বাতিল হয়। অন্য ঘরে গেলে আগের ঘরে দৃশ্যমান লেখাটি থেকে যায়। ইংরেজি টাইপ করতে EN নির্বাচন করুন। শুধু লেখার খাতায় ব্যবহার করতে সেটিংস থেকে **অন্য অ্যাপে ফোনেটিক** বন্ধ করুন।

বাংলা মোডে Windows-এর শনাক্তযোগ্য লেখার ঘরে বর্তমান শব্দ স্থানীয়ভাবে রূপান্তর হয়। ক্লিপবোর্ড ব্যবহৃত হয় না। সাধারণ টাইপিং লগ রাখা হয় না। জটিল বানান পাল্টানোর সময় Windows-এর অ্যাক্সেসিবিলিটি দিয়ে কার্সরের পেছনের ছোট অংশটি চলতি শব্দের সঙ্গে মেলে কি না যাচাই করা হতে পারে। কিছু এডিটরে এই সুবিধা না থাকলে সংশোধন বা সাজেশন বদল কাজ নাও করতে পারে। নিজে বেছে নেওয়া বিকল্প বানান ‘বানান মনে রাখুন’ চালু থাকলে অভিধানে থাকে। পাসওয়ার্ড হিসেবে শনাক্ত ক্ষেত্র, শুধু-পড়ার ঘর, অ্যাডমিন উইন্ডো এবং অ্যাক্সেসিবিলিটি থেকে শনাক্ত করা যায় না এমন কাস্টম এডিটরে এটি ব্যবহার করবেন না। সিস্টেম ট্রে থেকে বের হলে ফোনেটিক অংশটিও বন্ধ হয়। বাইরের অ্যাপে এই সংস্করণে শুধু ফোনেটিক ইনপুট যুক্ত হয়েছে। ভয়েসের জন্য লেখার খাতা ব্যবহার করুন।

### ঐচ্ছিক TSF ডেভেলপার সেটআপ

- বিশ্বস্ত কোড সাইনিং সার্টিফিকেট দিয়ে DLL সাইন করে স্থায়ী, সুরক্ষিত ফোল্ডারে রাখুন। [Windows IME requirements](https://learn.microsoft.com/en-us/windows/apps/develop/input/input-method-editors) অনুসরণ করুন।
- অনুমোদিত টেস্ট মেশিনে প্রয়োজনীয় অধিকারসহ ৬৪-বিট PowerShell থেকে বিল্ডের Keyboard.ps1 -Action Install চালান। Windows-এ Bangla (Bangladesh) ভাষা যোগ করে Win + Space দিয়ে Okkhor Phonetic নির্বাচন করুন। ইনস্টলার ডিফল্ট কীবোর্ড বদলায় না। ভয়েস ব্যবহারের সময় Okkhor.exe চালু রাখুন।
- আনইনস্টলের জন্য অন্য কীবোর্ডে ফিরুন। একই ফোল্ডার থেকে Keyboard.ps1 -Action Uninstall চালান। DLL সরানোর আগে সংশ্লিষ্ট অ্যাপগুলো বন্ধ করুন।

## Linux

[ওয়েবসাইটে ইনস্টল ও আপডেটের ধাপ দেখুন](https://abdullahalmaksud.github.io/okkhor/#linux)

Ubuntu GNOME-এ অন্য অ্যাপেও বাংলা লিখতে DEB নিন। সাইন করা আপডেটসহ লেখার খাতার জন্য Flatpak নিন। দুটোই ৬৪-বিট Intel ও AMD কম্পিউটারের জন্য।

![Okkhor Ink · হবে / hobe](docs/assets/linux-suggestions.png)

### Ubuntu GNOME · ম্যানুয়াল ইনস্টল

[okkhor_amd64.deb ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/okkhor_amd64.deb)

[SHA256SUMS.txt ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt)

1. একই রিলিজের ওপরের দুটি ফাইল নতুন একটি ফোল্ডারে নামান। DEB তৈরি হয়েছে Ubuntu 24.04 amd64-এ। ফোল্ডারের ভেতরে ডান ক্লিক করে **Open in Terminal** বাছুন।
1. নিচের প্রথম কমান্ডে **okkhor_amd64.deb: OK** এলে DEB ফাইলটি App Center-এ খুলে **Install** চাপুন। টার্মিনাল থেকে ইনস্টল করতে দ্বিতীয় কমান্ড দিন।

```sh
sha256sum -c SHA256SUMS.txt --ignore-missing
```

```sh
sudo apt install ./okkhor_amd64.deb
```

#### অন্য অ্যাপে বাংলা লিখুন

1. কাজ সেভ করে **লগআউট করে আবার লগইন করুন**। **অক্ষর → সেটিংস → কীবোর্ড যোগ করুন** চাপুন। আগের কীবোর্ডগুলোর ক্রম ঠিক রেখে IBus-এ Okkhor Phonetic যোগ হবে।
1. কালো পপআপের জন্য **কালো সাজেশন প্যানেল → চালু করুন** চাপুন। ঐচ্ছিক Okkhor Suggestions এক্সটেনশনটি GNOME 46–50-এ শুধু অক্ষরের জন্য কাজ করে। সাধারণ প্যানেলেও টাইপ করা যায়।
1. Text Editor খুলে **Super + Space** চেপে Okkhor Phonetic বাছুন। `hobe` লিখলে **হবে** দেখাবে। ↑ বা ↓ দিয়ে বানান বেছে Enter চাপুন। আগের কীবোর্ডে ফিরতে আবার Super + Space চাপুন।

### ম্যানুয়াল আপডেট · Ubuntu DEB

লেখা সেভ করে ট্রে থেকে অক্ষর বন্ধ করুন। নতুন ফোল্ডারে সর্বশেষ DEB ও SHA256SUMS.txt নামান। ওপরের যাচাই ও apt install কমান্ড আবার চালান। লগআউট করে আবার লগইন করুন। পুরোনো অ্যাপ সরাতে হবে না। এই DEB-এর আপডেট নিজে ডাউনলোড করতে হয়।

ইনস্টল করা ভার্সন দেখতে নিচের কমান্ড দিন। ০.১.x-এ Fcitx 5 ব্যবহার করলে আপডেটের আগে নিচে কীবোর্ড বদলের নিয়ম পড়ুন।

```sh
dpkg-query -W okkhor
```

### Flatpak · প্রথমবার ইনস্টল

লেখার খাতা ও ভয়েস টাইপিংয়ের অ্যাপটি অক্ষরের নিজস্ব সাইন করা রিপোজিটরি থেকে আসবে। GNOME রানটাইম আসবে Flathub থেকে। Ubuntu-তে Flatpak না থাকলে একবার নিচের কমান্ড দিন। অন্য ডিস্ট্রিবিউশনে প্যাকেজ ম্যানেজার দিয়ে Flatpak ইনস্টল করুন।

```sh
sudo apt update
sudo apt install flatpak
```

নিচের ফাইলটি Flatpak সমর্থিত সফটওয়্যার সেন্টারে খুলুন অথবা কমান্ডগুলো চালান। অনুমতি চাইলে অ্যাপ ও রানটাইমের নাম দেখে সম্মতি দিন।

[okkhor.flatpakref ↓](https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref)

```sh
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user --from https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref
```

অক্ষর খুলে বাংলা মোডে `ami` লিখুন। Flatpak সিস্টেমের কীবোর্ড বদলায় না। Ubuntu-তে অন্য অ্যাপেও লিখতে ওপরের DEB অথবা নিচের Fcitx প্লাগইন ব্যবহার করুন।

```sh
flatpak run org.okkhor.keyboard
```

### Flatpak · আপডেট

লেখা সেভ করে ট্রে থেকে অক্ষর বন্ধ করুন। নিচের কমান্ড চালিয়ে আপডেট শেষ হলে আবার অ্যাপ খুলুন। আলাদা কীবোর্ড DEB থাকলে সেটি ম্যানুয়ালি আপডেট করুন।

```sh
flatpak update --user org.okkhor.keyboard
```

ভার্সন ও উৎস দেখতে নিচের কমান্ড দিন। আগে একক .flatpak বান্ডল ব্যবহার করলে সাইন করা উৎসে যেতে ইনস্টলের ধাপে `flatpak install`-এর পরে একবার `--reinstall` যোগ করে চালান।

```sh
flatpak info --user org.okkhor.keyboard
```

### কীবোর্ড দেখাচ্ছে না বা Fcitx 5 থেকে বদলাতে চান?

পূর্ণ DEB ইনস্টলের পর আবার লগইন করুন। Ubuntu Settings → Keyboard → Input Sources → Add → Bangla-তে **Okkhor Phonetic** খুঁজুন। US ডিফল্ট রাখতে English (US) প্রথমে রাখুন। থিমের জন্য Extensions → Okkhor Suggestions দেখুন।

আগে im-config দিয়ে Fcitx চালু করে থাকলে এবং এখন IBus চাইলে `im-config -n ibus` চালিয়ে লগআউট করে আবার লগইন করুন। DEB ইনস্টলে APT পুরোনো ০.১.x-এর fcitx5-okkhor প্লাগইন সরাতে চাইতে পারে। তালিকাটি দেখে সম্মতি দিন।

Fcitx রাখতে চাইলে নিচের আলাদা প্লাগইন নিন। ০.২.০ থেকে পূর্ণ DEB-এ IBus থাকে। পুরোনো পূর্ণ DEB আপডেট করেও Fcitx রাখতে চাইলে আগে পূর্ণ DEB আপডেট করুন। তারপর নতুন প্লাগইন ইনস্টল করে লগআউট করুন।

### Fcitx 5 · ঐচ্ছিক কীবোর্ড ও থিম

[fcitx5-okkhor_amd64.deb ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/fcitx5-okkhor_amd64.deb)

Ubuntu amd64-এ প্লাগইন ও একই রিলিজের SHA256SUMS.txt নামিয়ে ওপরের মতো যাচাই করুন। **fcitx5-okkhor_amd64.deb: OK** দেখে ইনস্টল করুন। আপডেটের জন্য নতুন ফাইল যাচাই করে একই ইনস্টল কমান্ড দিন।

```sh
sudo apt install ./fcitx5-okkhor_amd64.deb
```

প্রথমবার Fcitx সেটআপের সময় শুধু এই ধাপটি লাগবে। `im-config -m` দিয়ে আগের সেটিং লিখে রেখে কমান্ডগুলো চালান।

```sh
sudo apt install im-config fcitx5-config-qt fcitx5-frontend-gtk3 fcitx5-frontend-gtk4 fonts-noto-core
im-config -n fcitx5
```

লগআউট করে আবার লগইন করুন। `fcitx5-configtool` খুলে Keyboard – English (US) প্রথমে রাখুন। Only Show Current Language-এর টিক তুলে Okkhor Phonetic যোগ করে Apply চাপুন। Text Editor-এ **Ctrl + Space** চাপুন।

Addons → Classic User Interface → Configure থেকে Theme ও Dark Theme-এ **Okkhor Ink** বাছুন। এই থিম ক্লাসিক প্যানেলের সব Fcitx কীবোর্ডে প্রযোজ্য। কিছু অ্যাপ নিজস্ব পপআপ দেখায়।

### পোর্টেবল · ফোল্ডার থেকে চালানো ও আপডেট

[Okkhor-Linux-x86_64-portable.tar.gz ↓](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Linux-x86_64-portable.tar.gz)

ওপরের মতো আর্কাইভ যাচাই করে খালি ফোল্ডারে খুলুন। ফাইলগুলো একসঙ্গে রাখুন। আপডেট করতে অ্যাপ বন্ধ করে নতুন আর্কাইভ আলাদা ফোল্ডারে খুলুন। GTK 3, WebKitGTK 4.1, Ayatana AppIndicator, ALSA ও D-Bus লাগবে।

```sh
tar -xzf Okkhor-Linux-x86_64-portable.tar.gz
./okkhor/okkhor
```

### পুরোনো Flatpak ঠিকানা ঠিক করুন

`flatpak remotes --user --columns=name,url` চালান। শুধু okkhor রিমোটের ঠিকানায় বড় হাতের O দিয়ে /Okkhor/ থাকলে একবার এই কমান্ড দিয়ে আপডেট আবার চালান।

```sh
flatpak remote-modify --user --url=https://abdullahalmaksud.github.io/okkhor/flatpak/ okkhor
```

### অক্ষর সরান

লেখা সেভ করে ট্রে থেকে অ্যাপ বন্ধ করুন। US বেছে Input Sources বা Fcitx থেকে অক্ষর সরান ও আগের থিম ফিরিয়ে নিন। DEB সরাতে `sudo apt remove okkhor`, প্লাগইনের জন্য `sudo apt remove fcitx5-okkhor` অথবা Flatpak-এর জন্য `flatpak uninstall --user org.okkhor.keyboard` চালান। পোর্টেবলের ফোল্ডার সরান। সেটিংস ও মডেল সাধারণত ~/.local/share/Okkhor-এ থাকে।

### সোর্স থেকে বিল্ড

**ডেস্কটপ অ্যাপ ও ভয়েস** ব্যবহারের জন্য সোর্স থেকে বিল্ড করুন। Git, Node.js 22+, stable Rust ও C++ কম্পাইলার প্রয়োজন।

    sudo apt install build-essential pkg-config cmake libibus-1.0-dev libfcitx5core-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libasound2-dev libdbus-1-dev libssl-dev
    git clone --depth 1 --branch v1.8.2 https://github.com/ggml-org/whisper.cpp.git build/whisper-src
    cmake -S build/whisper-src -B build/whisper-cli -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF
    cmake --build build/whisper-cli --target whisper-cli -j 4
    WHISPER_CLI=build/whisper-cli/bin/whisper-cli bash scripts/linux.sh
    ./build/linux/okkhor

.deb ইনস্টল না করে সোর্স থেকে শুধু Fcitx প্লাগইন বসাতে sudo cmake --install build/fcitx ব্যবহার করুন। ক্লাউডের কী রাখার জন্য Linux Secret Service প্রয়োজন।

## গোপনীয়তা ও ভয়েস

- ডিফল্ট অফলাইন। [BanglaASR-এর Whisper Small Q5 রূপান্তর](https://huggingface.co/tastudioby0mf99/tas-bangla-whisper) ও [whisper.cpp](https://github.com/ggml-org/whisper.cpp) দিয়ে নিজের পিসিতে ভয়েস প্রক্রিয়া হয়। ১০০% সঠিক বানান বা ইংরেজি শব্দের লিপি নিশ্চিত নয়।
- মিশ্র ভাষা অপশন সাধারণ প্রযুক্তির শব্দ যেমন গুগল ড্রাইভ → Google Drive আকারে রাখে। প্রয়োজনে বন্ধ করুন।
- Groq বেছে নিলে নিজের কী দিন। রেকর্ডিং শেষ করার পরে অডিও [Groq](https://console.groq.com/docs/speech-to-text)-এর সার্ভারে যায়। নিজের প্ল্যানের সীমা ও খরচ প্রযোজ্য। কোটা, নেটওয়ার্ক বা সার্ভার সমস্যায় স্থানীয় মডেল থাকলে অফলাইনে ফেরে। পাঠানো হয়ে যাওয়া ক্লাউড অনুরোধ বাতিল করে ফেরত নেওয়া যায় না।
- মাইক্রোফোনের অডিও মেমরিতেই প্রক্রিয়া হয়। API কী অপারেটিং সিস্টেমের ক্রেডেনশিয়াল স্টোরে থাকে। পছন্দের বানান, সেটিংস ও মডেল Windows-এ %LOCALAPPDATA%\Okkhor এবং Linux-এ $XDG_DATA_HOME/Okkhor (সাধারণত ~/.local/share/Okkhor) ফোল্ডারে থাকে।
- অভিধানে শব্দ হাতে যোগ বা মুছতে পারবেন। বিকল্প বানান মনে রাখা বন্ধ করা যায়। পাসওয়ার্ড হিসেবে শনাক্ত ঘরে নেটিভ ইনপুট নিষ্ক্রিয় হয়। অন্য অ্যাপ ঘরের ধরন ঠিকভাবে জানাবে এমন নিশ্চয়তা নেই।

## বিল্ড ও পরীক্ষা

- Windows-এ Node.js 22+, Rust x86_64-pc-windows-gnu, LLVM-MinGW ও PowerShell 7 দিয়ে **./scripts/windows.ps1 -TestUI** চালান। GTK বা Visual Studio প্রয়োজন নেই। ঐচ্ছিক NVIDIA রানটাইমের জন্য -Cuda যোগ করুন। টুলচেইন ও ক্যাশ %LOCALAPPDATA%\OkkhorBuild-এ রাখা যায়। অ্যাপের ট্রে মেনু থেকে বের হয়ে বিল্ড চালান।
- npm ci, npm run build, cargo test --locked --workspace দিয়ে পরীক্ষা করা যায়। UI smoke ফিচার শুধু পরীক্ষায় ব্যবহার করুন। সেখানে মাইক খোলে না এবং পরীক্ষার পর অ্যাপ বন্ধ হয়।
- FLEURS-এর বাংলা dev অডিও দিয়ে পরিমাপ করতে node scripts/benchmark.mjs CLI MODEL DEV_TSV WAV_DIRECTORY 100 চালান। প্রথম ১০০টি অডিওতে একাধিক বক্তার একই বাক্য থাকতে পারে। স্ক্রিপ্টে বিরামচিহ্ন বাদ দিয়ে শব্দভিত্তিক edit distance হিসাব করা হয়।
- রিলিজের আগে Word, Notepad, Chrome, VS Code, GTK ও Qt-তে বাংলা, যুক্তবর্ণ, শর্টকাট, পাসওয়ার্ড, ফোকাস বদল, মাইকের অনুমতি না পাওয়া, ক্লাউড কোটা এবং আনইনস্টল পরীক্ষা করুন।

ফোনেটিক নিয়মের জন্য [okkhor](https://github.com/gulshan/okkhor), সাজেশনের জন্য [upodesh](https://github.com/OpenBangla/upodesh) ব্যবহৃত হয়েছে। engine/tests/upstream.rs ফাইলটি okkhor 0.10.0-এর MIT লাইসেন্সের টেস্ট। এর লাইসেন্স পাশেই রাখা আছে।
