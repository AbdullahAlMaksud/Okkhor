# অক্ষর · Okkhor

ফোনেটিকে **ami** অথবা জাতীয় লেআউটে **gfmd** লিখলেই **আমি**। লিনাক্সে একটি IBus প্যাকেজে পাবেন দুটি লেআউট।

[লিনাক্স ও উইন্ডোজ ডাউনলোড](https://abdullahalmaksud.github.io/okkhor/download.html) · [Ubuntu ও Debian DEB](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/okkhor-ibus_amd64.deb) · [Linux ZIP](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-IBus-x86_64.zip) · [হ্যাশ যাচাই](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt) · [English](README.md)

[দুই লেআউটের কী-ম্যাপ ও লেখার নিয়ম · চার পৃষ্ঠার বাংলা PDF](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Layout-BN.pdf)

## Linux

**পুরোনো পূর্ণ DEB বদলালে খাতা, টুলবার ও ভয়েস সরে যাবে। আগে লেখা সেভ করুন।** ব্যক্তিগত অভিধান থেকে যাবে। নতুন প্যাকেজ অফলাইনে চলে। আলাদা অ্যাপ খুলতে হয় না।

### Ubuntu ও Debian-এ ইনস্টল ও আপডেট

ওপরের DEB লিংক থেকে `okkhor-ibus_amd64.deb` ফাইলটি নামান।

<details>
<summary>ইনস্টলের আগে যাচাই করুন (ঐচ্ছিক)</summary>

একই রিলিজ থেকে [SHA256SUMS.txt](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt) একই ফোল্ডারে নামান। সেখানে টার্মিনাল খুলে এই কমান্ড চালান। ফলাফলে `OK` না এলে ইনস্টল করবেন না।

```sh
grep -E '^[0-9a-f]{64}  okkhor-ibus_amd64\.deb$' SHA256SUMS.txt | sha256sum -c -
```

</details>

DEB ফাইলে **ডাবল ক্লিক** করে প্যাকেজ ইনস্টলারে **Install** চাপুন। অথবা ফাইলটি যে ফোল্ডারে আছে, সেখানে **Open in Terminal** বেছে এই কমান্ড চালান।

```sh
sudo apt install ./okkhor-ibus_amd64.deb
```

### GitHub CLI দিয়ে ইনস্টল ও আপডেট

Ubuntu 24.04 ও Debian 13-এ DEB পরীক্ষা করা হয়েছে। আগে থেকেই [GitHub CLI](https://cli.github.com/) ব্যবহার করলে `gh auth status` দিয়ে লগইন আছে কি না দেখুন। নিচের কমান্ডে নতুন ফোল্ডারে ফাইল নামবে, হ্যাশ মিলবে, তারপর APT দিয়ে ইনস্টল হবে। আপডেটের জন্য একই কমান্ড আবার চালান। GitHub অ্যাকাউন্ট না থাকলে ওপরের সরাসরি ডাউনলোড ব্যবহার করুন।

```sh
dir=$(mktemp -d) && cd "$dir" &&
gh release download -R AbdullahAlMaksud/okkhor \
  -p 'okkhor-ibus_amd64.deb' -p 'SHA256SUMS.txt' &&
grep -E '^[0-9a-f]{64}  okkhor-ibus_amd64\.deb$' SHA256SUMS.txt | sha256sum -c - &&
sudo apt install ./okkhor-ibus_amd64.deb
```

### Fedora ও অন্যান্য লিনাক্সে ZIP দিয়ে ইনস্টল ও আপডেট

`Okkhor-IBus-x86_64.zip` একটি খালি ফোল্ডারে নামান। x86-64 কম্পিউটারে IBus 1.5.26 বা নতুন সংস্করণ এবং সামঞ্জস্যপূর্ণ glibc ও GLib লাগবে। ZIP দিয়ে ইনস্টল ও অপসারণ Debian 13 ও Fedora 44-এ পরীক্ষা করা হয়েছে।

<details>
<summary>ইনস্টলের আগে যাচাই করুন (ঐচ্ছিক)</summary>

একই রিলিজ থেকে [SHA256SUMS.txt](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/SHA256SUMS.txt) একই ফোল্ডারে নামান। সেখানে টার্মিনাল খুলে এই কমান্ড চালান। ফলাফলে `OK` না এলে ইনস্টল করবেন না।

```sh
grep -E '^[0-9a-f]{64}  Okkhor-IBus-x86_64\.zip$' SHA256SUMS.txt | sha256sum -c -
```

</details>

ZIP ফাইলের ফোল্ডারে টার্মিনাল খুলে নিচের কমান্ডগুলো চালান।

```sh
unzip Okkhor-IBus-x86_64.zip &&
cd Okkhor-IBus &&
sudo bash install.sh
```

আনইনস্টলের জন্য `Okkhor-IBus` ফোল্ডারটি রাখুন। আপডেটে নতুন ZIP দিয়ে একই ধাপ অনুসরণ করুন। DEB ও ZIP একসঙ্গে ইনস্টল করবেন না।

### কীবোর্ড যোগ ও ব্যবহার

লগআউট করে আবার ঢুকুন। **Settings → Keyboard → Input Sources → Add → Bangla** থেকে আগে **Okkhor**, তারপর **BD** যোগ করুন। আগে থেকে Okkhor Phonetic থাকলে শুধু BD যোগ করুন। আগের ডিফল্ট নিজে থেকে বদলাবে না।

| ক্রম | নাম | ব্যবহার |
| --- | --- | --- |
| ১ | English (US) | আগের ইংরেজি কীবোর্ড |
| ২ | Bangla (Okkhor) | ফোনেটিক। `ami` → আমি, `hobe` → হবে |
| ৩ | Bangla (BD) | জাতীয়। `gfmd` → আমি, `hfQVfG` → বাংলা। |

[Ubuntu Settings-এর ছবি দেখুন](docs/assets/input-sources.png)

**Super + Space** দিয়ে বদলান। ফোনেটিকে ↑ ↓ দিয়ে শব্দ বাছুন। Enter দিয়ে বসান, Space দিলে সঙ্গে ফাঁকও বসবে। Esc দিয়ে বাতিল করুন। সাজেশনের দুই পাশে সমান ফাঁক রাখতে GNOME Shell 46–50-এ Extensions থেকে **Okkhor Suggestions** চালু করুন। সিস্টেমের রং থাকবে। কালো প্যানেল চাইলে এক্সটেনশনের সেটিংসে **Black panel** চালু করুন।

জাতীয়তে বড় হাতের অক্ষরের জন্য Shift চাপুন। আগে ব্যঞ্জনবর্ণ, পরে কার দিন। `jd` → কি, `jgN` → ক্ষ, `Aj` → র্ক, `jz` → ক্র, `jZ` → ক্য। `g` দিয়ে পরের অক্ষর যুক্ত করুন, শুধু হসন্তের জন্য `gg` চাপুন। [সম্পূর্ণ কী-ম্যাপ](engine/national.json) ও [উৎস](THIRD-PARTY.md) দেখুন।

কীবোর্ড না দেখালে আবার লগইন করে `ibus list-engine | grep okkhor` চালান। অন্য ডেস্কটপে `ibus-setup` দেখুন। Fcitx থেকে IBus-এ যেতে চাইলে Ubuntu-তে `im-config` খুলে IBus বেছে আবার লগইন করুন।

### সরানো ও পুরোনো সংস্করণ

আগে US বেছে দুটি বাংলা সোর্স সরান। DEB হলে `sudo apt remove okkhor-ibus` চালান। ZIP হলে আগের Okkhor-IBus ফোল্ডারে `sudo bash uninstall.sh` চালান। এরপর আবার লগইন করুন। ইনস্টলের পদ্ধতি বদলালেও আগে পুরোনো প্যাকেজ সরান।

[পুরোনো ডেস্কটপ, Fcitx ও Flatpak](https://github.com/AbdullahAlMaksud/okkhor/releases/tag/v0.2.0) এবং [সাইন করা Flatpak রিপোজিটরি](https://abdullahalmaksud.github.io/okkhor/okkhor.flatpakref) আলাদা আছে। Flatpak দিয়ে নতুন IBus সোর্স যোগ হয় না। স্থানান্তরের আগে লেখা সেভ করে পুরোনো অ্যাপ ও Fcitx-এ Okkhor বন্ধ করুন। প্রয়োজন হলে `sudo apt remove fcitx5-okkhor` বা `flatpak uninstall --user org.okkhor.keyboard` চালান। অভিধান রাখতে ডেটা ফোল্ডার মুছবেন না।

## Windows

এই রিলিজটি লিনাক্সের জন্য। নতুন উইন্ডোজ প্যাকেজের পরীক্ষা বাকি। [আগের উইন্ডোজ সংস্করণের ডাউনলোড ও ব্যবহারবিধি](https://github.com/AbdullahAlMaksud/okkhor/blob/v0.2.0/Okkhor-BN.md) দেখুন।
