use std::{env, fs, path::PathBuf};
#[path = "src/fold.rs"]
mod fold;

// A consonant carries an implicit vowel unless a sign or virama replaces it.
// This is a search key, never the spelling shown to the user.
fn roman(word: &str) -> Option<String> {
    let mut key = String::new();
    let mut pending = false;
    for c in word.chars() {
        if matches!(c, 'ঁ' | '়') {
            continue;
        }
        if pending
            && !matches!(
                c,
                'া' | 'ি' | 'ী' | 'ু' | 'ূ' | 'ৃ' | 'ে' | 'ৈ' | 'ো' | 'ৌ' | '্' | 'ৗ'
            )
        {
            key.push('o');
        }
        pending = matches!(c, 'ক'..='হ' | 'ড়' | 'ঢ়' | 'য়');
        key.push_str(match c {
            'অ' | 'ও' | 'ো' => "o",
            'আ' | 'া' => "a",
            'ই' | 'ঈ' | 'ি' | 'ী' => "i",
            'উ' | 'ঊ' | 'ু' | 'ূ' => "u",
            'এ' | 'ে' => "e",
            'ঐ' | 'ৈ' => "oi",
            'ঔ' | 'ৌ' | 'ৗ' => "ou",
            'ঋ' | 'ৃ' => "ri",
            'ক' => "k",
            'খ' => "kh",
            'গ' => "g",
            'ঘ' => "gh",
            'ঙ' | 'ং' => "ng",
            'চ' => "ch",
            'ছ' => "chh",
            'জ' | 'য' => "j",
            'ঝ' => "jh",
            'ঞ' => "n",
            'ট' | 'ত' | 'ৎ' => "t",
            'ঠ' | 'থ' => "th",
            'ড' | 'দ' => "d",
            'ঢ' | 'ধ' => "dh",
            'ণ' | 'ন' => "n",
            'প' => "p",
            'ফ' => "f",
            'ব' => "b",
            'ভ' => "bh",
            'ম' => "m",
            'য়' => "y",
            'র' | 'ড়' | 'ঢ়' => "r",
            'ল' => "l",
            'শ' | 'ষ' | 'স' => "s",
            'হ' | 'ঃ' => "h",
            '্' => "",
            _ => return None,
        });
    }
    Some(fold::fold(&key))
}

fn main() {
    println!("cargo:rerun-if-changed=data/words.txt");
    println!("cargo:rerun-if-changed=data/common.txt");
    println!("cargo:rerun-if-changed=src/fold.rs");
    println!("cargo:rerun-if-changed=build.rs");
    let mut rows = Vec::new();
    for word in include_str!("data/words.txt").lines() {
        if let Some(key) = roman(word) {
            if !key.is_empty() && key.len() <= 64 {
                rows.push((key.len(), key, word));
            }
        }
    }
    rows.sort_unstable();
    rows.dedup();
    assert!(rows.len() > 140_000, "incomplete word list");
    let mut bytes = Vec::new();
    let mut offsets = Vec::new();
    for (_, key, word) in rows {
        offsets.extend_from_slice(&u32::try_from(bytes.len()).unwrap().to_le_bytes());
        bytes.extend_from_slice(key.as_bytes());
        bytes.push(0);
        bytes.extend_from_slice(word.as_bytes());
    }
    offsets.extend_from_slice(&u32::try_from(bytes.len()).unwrap().to_le_bytes());
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap());
    fs::write(out.join("words.bin"), bytes).unwrap();
    fs::write(out.join("offsets.bin"), offsets).unwrap();

    let mut common = String::new();
    for line in include_str!("data/common.txt").lines() {
        let (key, word) = line.split_once(' ').unwrap();
        assert!(key.bytes().all(|b| b.is_ascii_alphabetic()) && !word.contains(' '));
        common.push_str(&format!("{} {}\n", fold::fold(key), word));
    }
    fs::write(out.join("common.txt"), common).unwrap();
}
