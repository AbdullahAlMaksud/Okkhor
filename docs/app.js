const $ = (selector) => document.querySelector(selector);
let english = false,
  groups = [],
  selected = 0;
const labels = [
  "Vowels",
  "Consonants",
  "Vowel signs & forms",
  "Conjuncts",
  "Digits & symbols",
  "Words",
];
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
      button.textContent = english ? labels[i] : title;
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
  $("#count").textContent = english
    ? matches.length + " of 119 examples"
    : "১১৯টির মধ্যে " + matches.length.toLocaleString("bn-BD") + "টি উদাহরণ";
}
$("#language").onclick = () => {
  english = !english;
  document.documentElement.lang = english ? "en" : "bn";
  texts.forEach(
    (node) => (node.textContent = english ? node.dataset.en : node.dataset.bn),
  );
  $("#language").textContent = english ? "বাংলা" : "English";
  $("#manual").href =
    "https://github.com/AbdullahAlMaksud/okkhor" +
    (english ? "#readme" : "/blob/main/Okkhor-BN.md");
  updateToolbar();
  renderKeys();
};
function updateToolbar() {
  const theme = document.querySelector("[data-theme][aria-pressed=true]")
    .dataset.theme;
  $("#bar").src =
    "assets/toolbar-" + theme + (english ? "-english" : "") + ".png";
}
for (const button of document.querySelectorAll("[data-theme]")) {
  button.onclick = () => {
    for (const other of document.querySelectorAll("[data-theme]"))
      other.setAttribute("aria-pressed", String(other === button));
    $("#app").src = "assets/app-" + button.dataset.theme + ".png";
    updateToolbar();
  };
}
$("input").addEventListener("input", renderKeys);
fetch("assets/keymap.json")
  .then((res) => res.json())
  .then((data) => {
    groups = data;
    renderKeys();
    // The key map above the guide grows after the browser handles a deep link.
    if (location.hash === "#linux") {
      document.fonts.ready.then(() => {
        if (location.hash === "#linux")
          $("#linux").scrollIntoView({ behavior: "instant" });
      });
    }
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
