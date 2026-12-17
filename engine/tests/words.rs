use okkhor_engine::candidates;

#[test]
fn common_words_and_suffixes() {
    let common="ami tumi se amra apni tini ora tara amar tomar tar amader bhalo kharap bangla banglay bangladesh Dhaka desh gram shohor mati akash batash pani nodi sagor pahar bon gach pata ful fol ghor bari boi khata kolom lekha pora gan kobita golpo alo chaya raat din shokal bikal shondha shomoy manush bondhu ma baba bhai bonu chele meye shishu khabar bhat mach mangsho dudh cha chini dim lobon taka kaj khela biddaloy shikkha shikkhok chatro rastay gari tren bus nouka pakhi kukur biral hathi bagh horin brishti rod megh taraTa chad surjo prithibi bhalobasha shanti shadhinota bijoy anondo shopno shobdo bhasha okkhor juktoborno shokti proshno uttor shastho kShomota";
    let mut inputs = std::collections::HashSet::new();
    for stem in common.split_whitespace() {
        for suffix in ["", "er", "ke", "o", "i"] {
            let raw = format!("{stem}{suffix}");
            let words = candidates(None, &raw);
            assert!(
                words[0]
                    .chars()
                    .any(|c| ('\u{0980}'..='\u{09ff}').contains(&c)),
                "{raw}"
            );
            assert_eq!(words.last(), Some(&raw));
            assert!(words.len() <= 6);
            inputs.insert(raw);
        }
    }
    assert!(inputs.len() >= 500);
}
