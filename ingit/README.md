# ইঙ্গিত · Ingit

Ingit is Okkhor's offline Roman-to-Bangla suggestion library. It uses only Rust's standard library. It works without a database, network connection or a running desktop. The caller handles the user's dictionary, literal phonetic typing and committing a choice.

```rust
use okkhor_ingit::Suggest;

let engine = Suggest::new();
assert_eq!(engine.suggest("bang"), ["বাংলা", "বাংলাদেশ", "বাঙালি", "বাংলার", "বাংলায়"]);
assert_eq!(engine.suggest("bhalo"), engine.suggest("valo"));
```

Run `cargo test --locked -p okkhor-ingit` from the repository root. To embed the library from a sibling crate use `okkhor-ingit = { path = "../ingit" }`.

## How it works

- The build script converts Bangla spellings into search keys. It accounts for inherent vowels, vowel signs and virama. The original strings are kept for display. Alternate Roman spellings such as `bh/v`, `sh/s` and `ee/i` share keys.
- Records are sorted by key length, key and spelling. The read-only index embeds 32-bit offsets into a UTF-8 string table. No filesystem reads or dictionary deserialization are needed at runtime.
- Exact curated matches precede exact dictionary matches. Common prefix completions come next. Lower-bound searches find the shortest remaining completions up to 12 additional key letters. The search stops at five distinct suggestions.
- Input must be 2–64 ASCII letters. Okkhor's keyboard only calls the library for 2–24 letters, leaves the existing saved choice and literal conversion first, caps Bangla candidates at five and keeps the original Roman text available.
- Edit [common.txt](data/common.txt) to add a spelling or prioritize a completion. Each line is one Roman key, one space and one Bengali word. Order matters. Folding applies to both the curated keys and input. This is a deterministic spelling heuristic, not a frequency model or a guarantee of all pronunciations.

## Data

The original [OpenBangla word list](https://github.com/OpenBangla/upodesh/blob/2aee9a5c8270cfe3c7abb578df1884f0913fff80/data/source-words.txt) from upodesh 0.4.0 is included under its [MIT license](data/LICENSE-upodesh.txt). SHA-256 of the source file is `ebc1f8478495d971b8315b88d8aba47cb14b6d535ec4e9a4380b4c8e3d24948e`. The build drops unsupported rows and duplicate key/word pairs. Ingit generates its own index and uses no Upodesh code or precompiled search tables.
