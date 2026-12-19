// Keep the desktop editor and native input methods on the same Unicode table.
use serde::Deserialize;
use std::{collections::HashMap, sync::LazyLock};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Map {
    keys: HashMap<char, String>,
    after_g: HashMap<char, String>,
    alt_gr: HashMap<char, String>,
}

static MAP: LazyLock<Map> =
    LazyLock::new(|| serde_json::from_str(include_str!("../national.json")).unwrap());

pub const ALT_GR: i32 = 0x1000;

#[derive(Default)]
pub struct National {
    pub pending: bool,
}

impl National {
    // Hold G for one key so no editor needs to delete part of a conjunct.
    // None passes the event through. Empty text consumes a dead key or cancel.
    pub fn input(&mut self, key: i32, apply: bool) -> Option<String> {
        let mut next = false;
        let text = match key {
            8 | 27 if self.pending => String::new(),
            13 | 260 if self.pending => "্".to_owned(),
            32 if self.pending => "্ ".to_owned(),
            _ => {
                let ch = char::from_u32((key & !ALT_GR) as u32)?;
                let alt = key & ALT_GR != 0;
                let table = if alt { &MAP.alt_gr } else { &MAP.keys };
                let value = table.get(&ch)?;
                if self.pending {
                    match MAP.after_g.get(&ch).filter(|_| !alt) {
                        Some(vowel) => vowel.clone(),
                        None if key == b'g' as i32 => "্".to_owned(),
                        None => format!("্{value}"),
                    }
                } else if key == b'g' as i32 {
                    next = true;
                    String::new()
                } else {
                    value.clone()
                }
            }
        };
        if apply {
            self.pending = next;
        }
        Some(text)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn type_keys(keys: &str) -> String {
        let mut n = National::default();
        keys.bytes()
            .map(|c| n.input(c.into(), true).unwrap())
            .collect()
    }
    #[test]
    fn rows_and_layers() {
        assert_eq!(MAP.keys.len(), 94);
        for key in 33..=126 {
            assert!(National::default().input(key, false).is_some());
        }
        assert_eq!(type_keys("qwertyuiopQWERTYUIOP"), "ঙযডপটচজহগড়ংয়ঢফঠছঝঞঘঢ়");
        assert_eq!(type_keys("asdfgghjklASDFGHJKL"), "ৃুিা্বকতদর্ূীঅ।ভখথধ");
        assert_eq!(type_keys("zxcvbnmZXCVBNM"), "্রোেরনসম্যৌৈলণষশ");
        assert_eq!(type_keys("1234567890$^&"), "১২৩৪৫৬৭৮৯০৳×ঁ");
        assert_eq!(type_keys("gfgdgDgsgSgagcgCgxgX"), "আইঈউঊঋএঐওঔ");
        assert_eq!(
            type_keys(r##"!"#%*()_-=+[]{};:,<.>/?"##),
            r##"!"#%*()_-=+[]{};:,<.>/?"##.replace('"', "”")
        );
        assert_eq!(type_keys("`~'\\|@"), "‘“’ৎঃ@");
        assert_eq!(type_keys("g`g1g2g3g4g5g6g7g8g9g0"), "~৴৵৶৷৸৻৺ৡঌ৹");
        assert_eq!(type_keys("g!g#g$g%g^g&g*g(g)"), "ঀঽ৲ৄৠৼৣৢ৽");
        assert_eq!(type_keys("gfmd"), "আমি");
        assert_eq!(type_keys("hfQVfG"), "বাংলা।");
        assert_eq!(type_keys("jgjjgNAjjzjZ"), "ক্কক্ষর্কক্রক্য");
        assert_eq!(type_keys("jdjcjxjX"), "কিকেকোকৌ");
        assert_eq!(type_keys("gGg-g<g>g+"), "॥÷≤≥≠");
    }
    #[test]
    fn dead_key_cancel_preview_and_altgr() {
        let mut n = National::default();
        assert_eq!(n.input(103, false).as_deref(), Some(""));
        assert!(!n.pending);
        for k in [8, 27] {
            n.input(103, true);
            assert!(n.pending);
            assert_eq!(n.input(k, true).as_deref(), Some(""));
            assert!(!n.pending);
        }
        let alt: String = "68[]qyuiojklcvnm."
            .bytes()
            .map(|key| n.input(ALT_GR | i32::from(key), true).unwrap())
            .collect();
        assert_eq!(alt, "÷°\u{200c}\u{200d}ঙ্কঞ্চঞ্জজ্ঞঙ্গক্ষৰৱৗব়্যষ্ণহ্ম়");
        assert_eq!(n.input(ALT_GR | 91, true).as_deref(), Some("\u{200c}"));
        assert_eq!(n.input(ALT_GR | 97, true), None);
        assert_eq!(n.input(32, true), None);
    }
}
