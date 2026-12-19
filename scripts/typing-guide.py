"""Generate the Bengali reference from both production maps. Run from the repo root."""
import json
import math
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont, shapeStr
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
phonetic = json.loads((ROOT / "ui/keymap.json").read_text())
national = json.loads((ROOT / "engine/national.json").read_text())
fonts = Path("/usr/share/fonts/truetype/noto")
for font, face in (("bn", "Bengali-Regular"), ("bold", "Bengali-Bold"),
                   ("key", "Mono-Bold"), ("en", "-Regular"), ("title", "-Bold")):
    pdfmetrics.registerFont(TTFont(font, fonts / f"NotoSans{face}.ttf"))
path = ROOT / "output/pdf/Okkhor-Layout-BN.pdf"
path.parent.mkdir(parents=True, exist_ok=True)
W, H = A4
L = 34
A = W - 2*L
c = Canvas(str(path), pagesize=A4, invariant=True, pageCompression=True)
c.setTitle("অক্ষর | বাংলা কীবোর্ডের লেআউট ও লেখার নিয়ম")
c.setAuthor("Okkhor")
ink, green, grey = "#102F2C", "#006C56", "#46625B"
pale, paper, rule, accent = "#E4F5ED", "#F3F7F5", "#C7DCD4", "#C1F1D5"


def rect(x, y, w, h, fill=paper, radius=6):
    c.setFillColor(HexColor(fill))
    c.roundRect(x, H-y-h, w, h, radius, fill=1, stroke=0)


def text(x, y, value, size=12, face="bn", color=ink, align="left", limit=None):
    value = str(value)
    if any(ch in "→≠≥≤" for ch in value):
        face = "key"
    missing = [ch for ch in value if ord(ch) not in pdfmetrics.getFont(face).face.charWidths]
    assert not missing, (face, value, missing)
    if face in ("bn", "bold"):
        value = shapeStr(value, face, size)
    width = pdfmetrics.stringWidth(value, face, size)
    if limit and width > limit:
        size *= limit/width
        width = limit
    x -= {"left": 0, "center": width/2, "right": width}[align]
    assert x >= 0 and x+width < W+0.1, (x, width, value)
    c.setFillColor(HexColor(color))
    c.setFont(face, size)
    c.drawString(x, H-y, value)


def heading(no, title, label):
    rect(L, 25, 27, 27, green, 7)
    text(L+13.5, 44, "অ", 18, "bold", "#FFFFFF", "center")
    text(L+36, 44, "Okkhor", 14, "title")
    text(W-L, 43, label, 9, "key", green, "right")
    text(L, 94, title, 28, "bold")
    rect(L, 794, A, 1, rule, 0)
    text(L, 815, "abdullahalmaksud.github.io/okkhor", 9, "en", green)
    c.linkURL("https://abdullahalmaksud.github.io/okkhor/", (L, 16, L+175, 42))
    text(W-L, 815, f"0{no}   /   04", 9, "key", grey, "right")


def grid(y, items, cols, height=26):
    step = (A+4)/cols
    for index, (keys, result) in enumerate(items):
        x = L+(index % cols)*step
        top = y+(index//cols)*height
        rect(x, top, step-4, height-3, paper, 4)
        text(x+7, top+height/2+2, keys, 10, "key", green, limit=step*.47)
        font = "bn" if any(ord(ch) >= 0x980 and ord(ch) <= 0x9ff or ch in "।॥◌" for ch in result) else "en"
        text(x+step-11, top+height/2+3, result, 13, font, align="right", limit=step*.43)
    return y+math.ceil(len(items)/cols)*height


def band(y, title, subtitle):
    text(L, y, title, 16, "bold", green)
    text(W-L, y, subtitle, 10.5, "bn", grey, "right")


heading(1, "বাংলা লেখার হাতেখড়ি", "LINUX    /    IBUS")
text(L, 120, "একটি কীবোর্ডে দুই লেআউট। একই শব্দ দুইভাবে লিখে দেখুন।", 13, color=grey)
for i, (title, source, keys) in enumerate([("ফোনেটিক", "Bangla (Okkhor)", "ami"),
                                          ("জাতীয়", "Bangla (BD)", "gfmd")]):
    x = L+i*(A+12)/2
    rect(x, 146, (A-12)/2, 120, ink if i == 0 else pale, 13)
    text(x+17, 174, title, 16, "bold", accent if i == 0 else green)
    text(x+17, 195, source, 10, "en", "#FFFFFF" if i == 0 else grey)
    text(x+17, 241, keys, 23, "key", "#FFFFFF" if i == 0 else ink)
    text(x+114, 239, "→", 18, "en", accent if i == 0 else green)
    text(x+153, 241, "আমি", 25, "bold", "#FFFFFF" if i == 0 else ink)
band(308, "কীবোর্ড যোগ করুন", "উবুন্টুতে প্রথমবার")
steps = [
    ("১", "প্যাকেজ ইনস্টলের পর একবার লগআউট করে আবার লগইন করুন।",
     "Settings  →  Keyboard  →  Input Sources  →  Add  →  Bangla"),
    ("২", "ইংরেজি প্রথমে রেখে পছন্দের বাংলা কীবোর্ড একটি বা দুটোই যোগ করুন।",
     "English (US)     /     Bangla (Okkhor)     /     Bangla (BD)"),
    ("৩", "লেখার ঘরে কার্সর রাখুন। ভাষা বদলাতে একসঙ্গে এই দুই কী চাপুন।",
     "Super + Space"),
]
for i, (number, instruction, keys) in enumerate(steps):
    y = 342+i*61
    rect(L, y-17, 25, 25, pale, 12)
    text(L+12, y+1, number, 13, "bold", green, "center")
    text(L+38, y, instruction, 12.5)
    text(L+38, y+21, keys, 10.7, "key", green)
band(541, "ফোনেটিকে বানান বাছুন", "ইংরেজি হরফে লিখুন")
rect(L, 559, A, 68, paper)
text(L+16, 600, "daw", 17, "key", green)
rect(L+100, 571, 225, 43, "#181D1C", 12)
rect(L+106, 576, 53, 33, "#FFFFFF", 8)
for index, word in enumerate(["দাও", "ডাও", "দাঁও", "daw"]):
    text(L+132+index*54, 598, word, 13, "bn" if index < 3 else "en",
         ink if not index else "#FFFFFF", "center")
text(W-L-15, 598, "নির্বাচিত শব্দটি বসবে", 11.5, color=grey, align="right")
for i, (key, meaning) in enumerate([("Up / Down", "আগের বা পরের বানান বাছুন।"),
                                    ("Enter", "শব্দটি বসান। আবার চাপলে নতুন লাইন বা সার্চ।"),
                                    ("Space", "শব্দের পরে একটি ফাঁক দিন।"),
                                    ("Backspace", "শেষ যে কীটি চেপেছেন, সেটি সরান।"),
                                    ("Esc", "অসমাপ্ত শব্দ বাতিল করুন।")]):
    text(L+4, 657+i*27, key, 10.5, "key", green)
    text(L+126, 657+i*27, meaning, 12.5)
c.showPage()

heading(2, "ফোনেটিক কী-ম্যাপ", "BANGLA (OKKHOR)")
text(L, 119, "কীগুলো পরপর চাপুন। ছোট ও বড় হাতের অক্ষর আলাদা।", 12, color=grey)
y = 152
for i, group in enumerate(phonetic):
    band(y, group["title"], ["", "বড় হাতের অক্ষরে শিফট চাপুন", "ব্যঞ্জনবর্ণের পরে কার দিন",
                            "একটানা লিখুন", "", "অভ্যাস করুন"][i])
    y = grid(y+10, group["items"], 4 if i == 5 else 7, 24)+24
assert y-24 < 790, y
c.showPage()

heading(3, "জাতীয় লেআউট", "BANGLA (BD)")
text(L, 120, "প্রতি ঘরে ওপরে ইংরেজি কী। নিচে বাঁ পাশে সাধারণ অক্ষর, ডানে শিফটসহ অক্ষর।", 12, color=grey)
base = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"]
shift = ['~!@#$%^&*()_+', 'QWERTYUIOP{}|', 'ASDFGHJKL:"', 'ZXCVBNM<>?']
assert set(''.join(base+shift)) == set(national['keys'])
step = (A+3)/13
for row, (lo, hi) in enumerate(zip(base, shift)):
    for i, (key, shifted) in enumerate(zip(lo, hi, strict=True)):
        x = L+step*(i+(13-len(lo))/2)
        y = 144+row*57
        rect(x, y, step-3, 53, pale if key == "g" else paper, 6)
        text(x+(step-3)/2, y+15, key.upper(), 9, "key", grey, "center")
        for n, symbol in enumerate([key, shifted]):
            val = national["keys"][symbol]
            if val[0] in "া ি ী ু ূ ৃ ে ৈ ো ৌ ্ ং ঁ ঃ".split():
                val = "◌"+val
            face = "bn" if any(ch in "।॥◌" or 0x980 <= ord(ch) < 0xA00 for ch in val) else "en"
            text(x+9.4+n*19, y+39, val, 12.7, face, green if n else ink, "center", 17.5)
text(L, 395, "গোল বিন্দুটি কার বা ফলার অবস্থান দেখায়। এটি টাইপ করতে হবে না।", 11.4, color=grey)
band(430, "স্বরবর্ণ", "অ লিখতে বড় হাতের এফ। অন্যগুলোতে হসন্তের পরে কার।")
vowels = [("F","অ")]+[("g"+k, v) for k, v in list(national["afterG"].items())[:10]]
grid(443, vowels, 6, 29)
band(538, "কার ও যুক্তবর্ণ", "ব্যঞ্জনবর্ণের পরে কার চাপুন")
grid(551, [("jf","কা"), ("jd","কি"), ("jD","কী"), ("js","কু"), ("jS","কূ"), ("ja","কৃ"),
           ("jc","কে"), ("jC","কৈ"), ("jx","কো"), ("jX","কৌ"), ("jgN","ক্ষ"), ("jgj","ক্ক"),
           ("Aj","র্ক"), ("jz","ক্র"), ("jZ","ক্য"), ("G","।"), ("gG","॥"), ("123","১২৩")], 6, 29)
rect(L, 665, A, 105, ink, 11)
text(L+16, 693, "পরপর চাপুন", 12, "bold", accent)
text(L+16, 731, "gfmd hfQVfG", 18, "key", "#FFFFFF")
text(W-L-20, 732, "আমি বাংলা।", 25, "bold", "#FFFFFF", "right")
text(L+16, 753, "দুই শব্দের মাঝে স্পেস দিন। বড় হাতের প্রতিটি অক্ষরের সঙ্গে শিফট চাপুন।", 11, color=accent)
c.showPage()

heading(4, "হসন্ত, ফলা ও বিশেষ চিহ্ন", "BANGLA (BD)    /    REFERENCE")
text(L, 122, "জাতীয় লেআউটে বানান নিজে লিখুন। এখানে ফোনেটিক সাজেশন আসে না।", 12, color=grey)
band(162, "হসন্তের ব্যবহার", "হসন্তের পরের কী অনুযায়ী অক্ষর বদলায়।")
for i, (keys, val, desc) in enumerate([
    ("g  f", "আ", "হসন্তের পরে আকার দিলে স্বাধীন স্বরবর্ণ হয়।"),
    ("j  g  N", "ক্ষ", "ক, হসন্ত ও ষ পরপর চাপলে যুক্তবর্ণ হয়।"),
    ("A  j", "র্ক", "রেফ আগে দিন। তারপর ব্যঞ্জনবর্ণ লিখুন।"),
    ("j  z   /   j  Z", "ক্র   ক্য", "র-ফলা বা য-ফলা ব্যঞ্জনবর্ণের পরে দিন।"),
    ("g  g", "◌্", "সরাসরি হসন্ত লিখতে একই কী দুবার চাপুন।"),
]):
    y=180+i*36
    rect(L, y, A, 33, paper if i % 2 == 0 else "#FFFFFF", 4)
    text(L+10, y+21, keys, 10, "key", green)
    text(L+152, y+22, val, 15, "bold", ink, "center")
    text(L+195, y+21, desc, 11.3, limit=A-205)
text(L, 383, "ভুল করে হসন্ত চাপলে ব্যাকস্পেস বা এস্কেপ দিয়ে বাতিল করুন।", 11.5, color=grey)
band(422, "বিশেষ চিহ্ন ও সংখ্যা", "দুটি কী পরপর চাপুন")
grid(436, [("g"+k,v) for k,v in list(national["afterG"].items())[10:]], 6, 26)
band(603, "অতিরিক্ত শর্টকাট", "ডান পাশের অল্ট কী কাজ করলে")
text(L, 627, "AltGr", 11, "key", green)
text(L+46, 627, "চেপে ধরে নিচের একটি কী চাপুন। এই সুবিধা সিস্টেমের সেটিংসের ওপর নির্ভর করে।", 11, limit=A-50)
grid(642, [(k, {"[":"ZWNJ","]":"ZWJ"}.get(k, v)) for k,v in national["altGr"].items()], 6, 27)
text(L, 749, "ZWNJ", 10, "key", green)
text(L+39, 749, "দিয়ে অক্ষর জোড়া লাগা আটকানো যায়।", 10.5)
text(L+252, 749, "ZWJ", 10, "key", green)
text(L+282, 749, "যুক্ত রূপ দেখাতে সাহায্য করে।", 10.5)
text(L, 776, "Key sources   /   Ekushey Jatiya.klc    +    Okkhor phonetic parser", 9, "en", grey)
c.linkURL("https://github.com/AbdullahAlMaksud/okkhor/blob/main/THIRD-PARTY.md", (L, 57, W-L, 80))
c.showPage()
c.save()
