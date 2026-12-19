const $ = (selector) => document.querySelector(selector);
let layouts = {}, layout = "phonetic";
let english = false,
  groups = [],
  selected = 0;
const labels = { national: ["Letters and symbols", "After g", "AltGr", "Examples"], phonetic: [
  "Vowels",
  "Consonants",
  "Vowel signs & forms",
  "Conjuncts",
  "Digits & symbols",
  "Words",
] };
const texts = [...document.querySelectorAll("[data-en]")];
texts.forEach((node) => (node.dataset.bn = node.textContent));
function renderKeys() {
  const query = $("input").value.trim().normalize();
  const matches = groups.flatMap((group, i) =>
    !query && selected !== i
      ? []
      : group.items.filter(
          ([key, value]) =>
            key.includes(query) || value.normalize().includes(query),
        ),
  );
  $("#filters").replaceChildren(
    ...groups.map(({ title }, i) => {
      const button = document.createElement("button");
      button.textContent = english ? labels[layout][i] : title;
      button.setAttribute("aria-pressed", String(!query && selected === i));
      button.onclick = () => {
        selected = i;
        $("input").value = "";
        renderKeys();
        $("#filters").children[i].focus({ preventScroll: true });
      };
      return button;
    }),
  );
  $("#keys").replaceChildren(
    ...matches.map(([key, value]) => {
      const item = document.createElement("div"),
        keycap = document.createElement("kbd"),
        bn = document.createElement("strong");
      keycap.textContent = key;
      bn.textContent = value;
      item.append(bn, keycap);
      return item;
    }),
  );
  const total = groups.reduce((n, group) => n + group.items.length, 0);
  $("#count").textContent = english
    ? matches.length + " of " + total + " examples"
    : total.toLocaleString("bn-BD") + "টির মধ্যে " + matches.length.toLocaleString("bn-BD") + "টি উদাহরণ";
}
$("#language").onclick = () => {
  english = !english;
  document.documentElement.lang = english ? "en" : "bn";
  texts.forEach((node) => (node.textContent = english ? node.dataset.en : node.dataset.bn));
  $("#language").textContent = english ? "বাংলা" : "English";
  $("#manual").href = "https://github.com/AbdullahAlMaksud/okkhor" +
    (english ? "#readme" : "/blob/main/Okkhor-BN.md");
  renderKeys();
};
function choices(selector, choose) {
  const buttons = document.querySelectorAll(selector);
  for (const button of buttons) {
    button.onclick = () => {
      for (const other of buttons) other.setAttribute("aria-pressed", String(button === other));
      choose(button);
    };
  }
}
choices(".suggestions button", (button) => ($("#chosen").textContent = button.textContent));
choices("[data-ink]", (button) => $(".suggestions").classList.toggle("ink", button.dataset.ink === "true"));
choices("[data-layout]", (button) => {
  layout = button.dataset.layout;
  selected = 0;
  groups = layouts[layout] || [];
  $("input").value = "";
  $("input").placeholder = layout === "national" ? "ক, j, ক্ষ, jgN…" : "খ, kh, ক্ষ, kSh…";
  renderKeys();
});
function openSection() {
  if (location.hash === "#cli") $("#cli").open = true;
  if (["#cli", "#linux", "#guide"].includes(location.hash)) {
    $(location.hash).scrollIntoView({ behavior: "instant" });
  }
}
window.addEventListener("hashchange", openSection);
$("input").addEventListener("input", renderKeys);
Promise.all(["keymap", "national"].map((file) =>
  fetch("assets/" + file + ".json").then((res) => res.json())
))
  .then(([phonetic, map]) => {
    const entries = (table, prefix = "") => Object.entries(table).map(([k, value]) =>
      [prefix + k, value === "\u200c" ? "ZWNJ" : value === "\u200d" ? "ZWJ" : value]
    );
    layouts = { phonetic, national: [
      { title: "অক্ষর ও চিহ্ন", items: entries(map.keys) },
      { title: "হসন্তের পর", items: entries(map.afterG, "g") },
      { title: "AltGr", items: entries(map.altGr, "AltGr+") },
      { title: "উদাহরণ", items: [["gfmd", "আমি"], ["hfQVfG", "বাংলা।"], ["jgN", "ক্ষ"], ["jd", "কি"], ["Aj", "র্ক"], ["jz", "ক্র"], ["jZ", "ক্য"]] },
    ] };
    groups = layouts[layout];
    renderKeys();
    document.fonts.ready.then(openSection);
  })
  .catch(() => ($("#count").textContent = "Key map unavailable"));

for (const block of document.querySelectorAll("#linux pre")) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.bn = "কপি";
  button.dataset.en = "Copy";
  button.textContent = button.dataset.bn;
  button.setAttribute("aria-live", "polite");
  texts.push(button);
  const code = block.querySelector("code");
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = english ? "Copied" : "কপি হয়েছে";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Ctrl + C";
    }
    setTimeout(() => (button.textContent = english ? "Copy" : "কপি"), 1800);
  };
  block.append(button);
}
