const $ = (selector) => document.querySelector(selector);
let english = false;
const texts = [...document.querySelectorAll("[data-en]")];
texts.forEach((node) => (node.dataset.bn = node.textContent));
$("#language").onclick = () => {
  english = !english;
  document.documentElement.lang = english ? "en" : "bn";
  texts.forEach((node) => (node.textContent = english ? node.dataset.en : node.dataset.bn));
  $("#language").textContent = english ? "বাংলা" : "English";
  $("#language").lang = english ? "bn" : "en";
  document.dispatchEvent(new Event("languagechange"));
  try { sessionStorage.setItem("okkhor-language", document.documentElement.lang); } catch {}
};
try {
  if (sessionStorage.getItem("okkhor-language") === "en") $("#language").click();
} catch {}
