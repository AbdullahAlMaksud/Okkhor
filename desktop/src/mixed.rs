// Only replace complete terms. Avoid translating ordinary Bengali words such as মিটিংয়ের.
fn english(token: &str) -> &str {
    match token {
        "গুগল" => "Google",
        "জুম" => "Zoom",
        "ড্রাইভ" => "Drive",
        "মিটিং" => "meeting",
        "ফাইল" => "file",
        "ডাউনলোড" => "download",
        "আপলোড" => "upload",
        "ইমেইল" | "ইমেল" => "email",
        "গিটহাব" => "GitHub",
        "লিনাক্স" => "Linux",
        "উইন্ডোজ" => "Windows",
        "ইন্টারনেট" => "internet",
        "ফেসবুক" => "Facebook",
        "ইউটিউব" => "YouTube",
        "লিংক" | "লিঙ্ক" => "link",
        "কম্পিউটার" => "computer",
        "সফটওয়্যার" | "সফটওয়্যার" => "software",
        "কীবোর্ড" | "কিবোর্ড" => "keyboard",
        "ল্যাপটপ" => "laptop",
        "ওয়েবসাইট" | "ওয়েবসাইট" => "website",
        "ফোল্ডার" => "folder",
        "পিডিএফ" => "PDF",
        "হোয়াটসঅ্যাপ" | "হোয়াটসঅ্যাপ" => "WhatsApp",
        "কোড" => "code",
        "ডেস্কটপ" => "desktop",
        "সার্ভার" => "server",
        "প্রজেক্ট" => "project",
        "এপিআই" => "API",
        "এআই" => "AI",
        "অ্যাপ" => "app",
        "চ্যাটজিপিটি" => "ChatGPT",
        _ => token,
    }
}
pub fn normalize(input: &str) -> String {
    let mut result = String::new();
    let mut word = String::new();
    for ch in input.chars() {
        if ch.is_whitespace() || ch.is_ascii_punctuation() || "।…“”‘’—–".contains(ch)
        {
            result.push_str(english(&word));
            word.clear();
            result.push(ch);
        } else {
            word.push(ch);
        }
    }
    result.push_str(english(&word));
    result
}
#[test]
fn handles_punctuation() {
    assert_eq!(
        normalize("আজ জুম মিটিং। গুগল ড্রাইভ থেকে ফাইল ডাউনলোড করো।"),
        "আজ Zoom meeting। Google Drive থেকে file download করো।"
    );
    assert_eq!(
        normalize("ফাইলটি ঠিক আছে, GitHub-এর লিঙ্ক?"),
        "ফাইলটি ঠিক আছে, GitHub-এর link?"
    );
}
