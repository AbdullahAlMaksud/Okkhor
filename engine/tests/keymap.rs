use okkhor::parser::Parser;
#[test]
fn displayed_keys_follow_the_phonetic_parser() {
    let groups: serde_json::Value =
        serde_json::from_str(include_str!("../../ui/keymap.json")).unwrap();
    let parser = Parser::new_phonetic();
    let mut differences = Vec::new();
    for group in groups.as_array().unwrap() {
        for item in group["items"].as_array().unwrap() {
            let raw = item[0].as_str().unwrap();
            let expected = item[1].as_str().unwrap();
            let actual = parser.convert(raw);
            if actual != expected {
                differences.push(format!("{raw} gives {actual}, expected {expected}"));
            }
        }
    }
    assert!(differences.is_empty(), "{}", differences.join("\n"));
}
