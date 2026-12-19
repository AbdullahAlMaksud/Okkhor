// Keep aspirates distinct. Fold common spellings on both sides of the index.
pub fn fold(roman: &str) -> String {
    let mut text = roman.to_ascii_lowercase();
    for (from, to) in [
        ("chh", "ch"),
        ("sh", "s"),
        ("bh", "v"),
        ("ph", "f"),
        ("ee", "i"),
        ("oo", "u"),
        ("aa", "a"),
    ] {
        if text.contains(from) {
            text = text.replace(from, to);
        }
    }
    text
}
