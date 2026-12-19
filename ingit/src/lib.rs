//! Ingit (ইঙ্গিত) — ranked, offline Bengali word completions for Roman input.
//! All instances read the same immutable build-time index.
mod fold;
const WORDS: &str = include_str!(concat!(env!("OUT_DIR"), "/words.bin"));
const OFFSETS: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/offsets.bin"));
const COMMON: &str = include_str!(concat!(env!("OUT_DIR"), "/common.txt"));
const COUNT: usize = OFFSETS.len() / 4 - 1;
const LIMIT: usize = 5;

fn offset(i: usize) -> usize {
    u32::from_le_bytes(OFFSETS[i * 4..i * 4 + 4].try_into().unwrap()) as usize
}

fn entry(i: usize) -> (&'static str, &'static str) {
    WORDS[offset(i)..offset(i + 1)].split_once('\0').unwrap()
}

// Entries are ordered first by key length. Each prefix therefore has one
// contiguous run per length, with exact matches in the first run.
fn lower_bound(len: usize, prefix: &str) -> usize {
    let (mut left, mut right) = (0, COUNT);
    while left < right {
        let mid = left + (right - left) / 2;
        let (key, _) = entry(mid);
        if (key.len(), key) < (len, prefix) {
            left = mid + 1
        } else {
            right = mid
        }
    }
    left
}

fn add(words: &mut Vec<&'static str>, word: &'static str) -> bool {
    if !words.contains(&word) {
        words.push(word)
    }
    words.len() == LIMIT
}

#[derive(Clone, Copy, Debug, Default)]
pub struct Suggest;
impl Suggest {
    pub const fn new() -> Self {
        Self
    }
    /// Return up to five unique words. The caller owns literal conversion,
    /// personal preferences and the option to keep the original Roman text.
    pub fn suggest(&self, input: &str) -> Vec<&'static str> {
        if !(2..=64).contains(&input.len()) || !input.bytes().all(|c| c.is_ascii_alphabetic()) {
            return Vec::new();
        }
        let key = fold::fold(input);
        let prefix = key.as_str();
        let mut result = Vec::with_capacity(LIMIT);
        let mut frequent = Vec::with_capacity(LIMIT);
        for row in COMMON.lines() {
            let (alias, word) = row.split_once(' ').unwrap();
            if alias == prefix {
                if add(&mut result, word) {
                    return result;
                }
            } else if frequent.len() < LIMIT && alias.starts_with(prefix) {
                add(&mut frequent, word);
            }
        }
        for len in key.len()..=(key.len() + 12).min(64) {
            if len == key.len() + 1 {
                for &word in &frequent {
                    if add(&mut result, word) {
                        return result;
                    }
                }
            }
            for i in lower_bound(len, prefix)..COUNT {
                let (candidate, word) = entry(i);
                if candidate.len() != len || !candidate.starts_with(prefix) {
                    break;
                }
                if add(&mut result, word) {
                    return result;
                }
            }
        }
        result
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn completions() {
        let s = Suggest::new();
        assert_eq!(s.suggest("bang"), ["বাংলা", "বাংলাদেশ", "বাঙালি", "বাংলার", "বাংলায়"]);
        assert!(s.suggest("bangla").contains(&"বাংলাদেশ"));
        assert_eq!(s.suggest("bhalo"), s.suggest("VALO"));
        assert_eq!(s.suggest("shadhinota")[0], "স্বাধীনতা");
        assert_eq!(s.suggest("projukti")[0], "প্রযুক্তি");
    }
    #[test]
    fn dictionary_outside_common_list() {
        for (key, expected) in [
            ("akas", "আকাশ"),
            ("pahar", "পাহাড়"),
            ("kolom", "কলম"),
            ("onusthan", "অনুষ্ঠান"),
            ("pustok", "পুস্তক"),
        ] {
            let words = Suggest.suggest(key);
            assert!(words.contains(&expected), "{key}: {words:?}");
        }
    }
    #[test]
    fn integrity() {
        assert_eq!(offset(COUNT), WORDS.len());
        let mut prev = (0, "", "");
        for i in 0..COUNT {
            let (key, word) = entry(i);
            let current = (key.len(), key, word);
            assert!(current > prev && !word.is_empty());
            prev = current;
        }
        for row in COMMON.lines() {
            let (alias, word) = row.split_once(' ').unwrap();
            let matches = Suggest.suggest(alias);
            assert!(matches.contains(&word), "{alias}: {matches:?}");
            for (i, w) in matches.iter().enumerate() {
                assert!(!matches[..i].contains(w))
            }
            assert!(matches.len() <= LIMIT);
        }
    }
    #[test]
    fn boundaries() {
        for raw in ["", "x", "বাংলা", "123", "hi!", "a\0b", &"a".repeat(65)] {
            assert!(Suggest.suggest(raw).is_empty());
        }
    }
}
