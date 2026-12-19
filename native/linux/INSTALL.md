# অক্ষর • IBus

Ubuntu GNOME-এ DEB নিন। আগের পূর্ণ Okkhor DEB থেকে বদলালে ডেস্কটপ অ্যাপ, খাতা ও ভয়েস সরবে। আগে লেখা সেভ করুন। পুরোনো অভিধান রাখা হবে। একই সময়ে একটি ইনস্টল পদ্ধতি ব্যবহার করুন।

- DEB ফাইলটি App Center থেকে ইনস্টল করুন অথবা ডাউনলোড ফোল্ডারে `sudo apt install ./okkhor-ibus_amd64.deb` চালান।
- ZIP হলে x86-64 Linux-এ আগে IBus ইনস্টল করুন। প্রকাশিত চেকসাম মিলিয়ে ZIP খুলুন। Okkhor-IBus ফোল্ডারে `sudo bash install.sh` চালান। ইনস্টলারটি রেখে দিন।
- লগআউট করে আবার ঢুকুন। Settings → Keyboard → Input Sources → Add → Bangla থেকে আগে **Okkhor**, তারপর **BD** যোগ করুন। English (US) প্রথমে রাখুন। অন্য ডেস্কটপে `ibus-setup` ব্যবহার করুন।
- Super + Space দিয়ে কীবোর্ড বদলান। ফোনেটিকে `ami` → আমি। জাতীয়তে `gfmd` → আমি, `hfQVfG` → বাংলা। বড় হাতের অক্ষরে Shift চাপুন। কার বসান ব্যঞ্জনবর্ণের পরে। `g` হসন্ত, `gg` সরাসরি হসন্ত, `A` রেফ, `z` র-ফলা, `Z` য-ফলা।
- GNOME-এ শব্দের দুই পাশের ফাঁক সমান রাখতে Extensions থেকে Okkhor Suggestions চালু করুন। কালো প্যানেলের জন্য এক্সটেনশনের সেটিংসে Black panel বাছুন।
- আপডেট করতে একই পদ্ধতিতে নতুন প্যাকেজ ইনস্টল করুন। সরাতে আগে US বেছে দুই সোর্স সরান। DEB-এর জন্য `sudo apt remove okkhor-ibus` অথবা ZIP-এর জন্য `sudo bash uninstall.sh` চালিয়ে আবার লগইন করুন।

## English

Use the DEB on Ubuntu GNOME or extract the verified ZIP on compatible x86-64 Linux with IBus installed. Use the commands above. Replacing the old desktop DEB removes the editor and voice tools. Save your notes first. Sign back in, add **Bangla (Okkhor)** for phonetic typing and **Bangla (BD)** for National, and switch with Super + Space. Type `ami` or `gfmd` respectively for আমি. Repeat the same installation method for updates.


[বাংলা লেআউট ও লেখার নিয়ম · PDF](https://github.com/AbdullahAlMaksud/okkhor/releases/latest/download/Okkhor-Layout-BN.pdf) · [GitHub CLI ও আপডেট](https://abdullahalmaksud.github.io/okkhor/#cli)
