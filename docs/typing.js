// This preview runs locally. The input is never saved or sent to the server.
(() => {
  const input = $("#typing"), output = $("#result"), mode = $("#mode");
  const keyboard = $("#keyboard"), message = $("#message");
  const isNational = () => mode.value === "national";
  let map, sample = true, shifted = false, symbols = false, alt = false;
  let blink, notice;
  const special = {
    Shift: ["⇧", "Shift"], Backspace: ["⌫", "Backspace"], Enter: ["↵", "Enter"],
    Space: ["␣", "Space"], Symbols: ["123", "Numbers and symbols"], AltGr: ["AltGr", "AltGr"],
  };
  const letters = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const numbers = ["1234567890", "-=;'/[]\\`", "!@#$%&?"];
  const shiftedSymbols = "~!@#$%^&*()_+{}|:\"<>?";
  const baseSymbols = "`1234567890-=[]\\;',./";
  const keyButtons = [];

  function nationalText(text) {
    let value = "";
    for (let i = 0; i < text.length; i++) {
      const key = text[i], next = text[i + 1];
      if (key === "g" && (next === "g" || map.afterG[next])) {
        value += map.afterG[next] || "্";
        i++;
      } else value += map.keys[key] ?? key;
    }
    return value;
  }

  function render() {
    output.textContent = isNational() && map ? nationalText(input.value) : phoneticText(input.value);
    input.style.height = "auto";
    input.style.height = input.scrollHeight + "px";
    output.classList.toggle("example", sample);
    clearTimeout(blink);
    keyboard.querySelector(".lit")?.classList.remove("lit");
    if (sample && !symbols && !isNational()) keyboard.querySelector('[data-key="a"]')?.classList.add("lit");
  }

  function updateKeys() {
    for (const {button, row, col, action} of keyButtons) {
      if (action) {
        if (action === "Symbols") button.textContent = symbols ? "ABC" : "123";
        if (action === "AltGr") button.hidden = !isNational();
        if (action === "Shift" || action === "AltGr" || action === "Symbols") {
          button.setAttribute("aria-pressed", String(({Shift: shifted, AltGr: alt, Symbols: symbols})[action]));
        }
        continue;
      }
      const original = row === 3 ? ",."[col] : (symbols ? numbers : letters)[row][col];
      const index = baseSymbols.indexOf(original);
      const key = shifted ? (index === -1 ? original.toUpperCase() : shiftedSymbols[index]) : original;
      const value = isNational() && map ? (alt ? map.altGr[key] : map.keys[key]) : phoneticText(key);
      button.dataset.key = key;
      button.disabled = value === undefined;
      const legend = document.createElement("small");
      legend.textContent = key.toUpperCase();
      button.replaceChildren(value === "\u200c" ? "ZWNJ" : value === "\u200d" ? "ZWJ" : value || "·", legend);
      button.setAttribute("aria-label", key + " " + (value ?? ""));
    }
  }

  function light(key) {
    clearTimeout(blink);
    keyboard.querySelector(".lit")?.classList.remove("lit");
    const target = keyButtons.find(({button,action}) =>
      action === key || button.dataset.key?.toLowerCase() === key.toLowerCase());
    if (target) {
      target.button.classList.add("lit");
      blink = setTimeout(() => target.button.classList.remove("lit"), 260);
    }
  }

  function press(button, action) {
    if (action === "Shift" || action === "AltGr" || action === "Symbols") {
      if (action === "Shift") shifted = !shifted;
      else if (action === "Symbols") { symbols = !symbols; shifted = false; }
      else alt = !alt;
      updateKeys();
      return;
    }
    const key = button.dataset.key;
    let start = input.selectionStart, end = input.selectionEnd;
    if (sample) { start = 0; end = input.value.length; }
    if (action === "Backspace" && start === end && start > 0) {
      start -= start > 1 && input.value.codePointAt(start - 2) > 0xffff ? 2 : 1;
    }
    const insert = action ? ({Space: " ", Enter: "\n", Backspace: ""})[action] :
      alt ? map.altGr[key] : key;
    sample = false;
    input.setRangeText(insert, start, end, "end");
    if (shifted || alt) { shifted = alt = false; updateKeys(); }
    render();
    light(action || key);
    if (matchMedia("(pointer: fine)").matches) input.focus({preventScroll: true});
  }

  for (const [index, row] of [
    [...letters[0]], [...letters[1]], ["Shift", ...letters[2], "Backspace"],
    ["Symbols", "AltGr", "Space", ",", ".", "Enter"],
  ].entries()) {
    const line = document.createElement("div");
    keyboard.append(line);
    let col = 0;
    for (const token of row) {
      const action = special[token] ? token : null;
      const button = document.createElement("button");
      if (action) {
        button.dataset.action = action;
        button.textContent = special[action][0];
        button.setAttribute("aria-label", special[action][1]);
      }
      keyButtons.push({button, row: index, col, action});
      if (!action) col++;
      button.onmousedown = event => event.preventDefault();
      button.onclick = () => press(button, action);
      line.append(button);
    }
  }
  function describe() {
    $("#hint").textContent = isNational()
      ? (english ? "Type gfmd for আমি or jgN for ক্ষ. Use Shift for capitals." : "gfmd লিখে আমি বা jgN লিখে ক্ষ দেখুন। বড় হাতের অক্ষরে Shift চাপুন।")
      : (english ? $("#hint").dataset.en : $("#hint").dataset.bn);
    $("#copy").title = english ? "Copy Bangla text" : "বাংলা লেখা কপি করুন";
    $("#clear").title = english ? "Clear" : "লেখা মুছুন";
    for (const id of ["#clear", "#copy"]) $(id).setAttribute("aria-label", $(id).title);
  }
  function changeLayout() {
    shifted = alt = symbols = false;
    const example = isNational() ? "gfmd hfQVf" : "amar bangla";
    input.placeholder = example;
    if (sample) input.value = example;
    describe();
    updateKeys();
    render();
  }
  mode.options[1].disabled = true;
  nationalMap.then(data => {
    map = data;
    mode.options[1].disabled = false;
  }).catch(() => { mode.options[1].hidden = true; });
  mode.onchange = changeLayout;
  document.addEventListener("languagechange", describe);
  input.addEventListener("focus", () => { if (sample) input.select(); });
  input.addEventListener("beforeinput", () => { if (sample) input.select(); });
  input.addEventListener("input", event => {
    sample = false;
    render();
    light(event.data === " " ? "Space" : event.data || (event.inputType === "deleteContentBackward" ? "Backspace" : ""));
    if (!event.isComposing && event.data?.length === 1 && input.selectionStart === input.value.length) {
      output.scrollTop = output.scrollHeight;
    }
  });
  $(".editor").onclick = event => {
    if (!event.target.closest(".tools") && !window.getSelection().toString()) input.focus();
  };
  $("#clear").onclick = () => {
    input.value = "";
    sample = false;
    render();
    input.focus();
  };
  $("#copy").onclick = async () => {
    if (!output.textContent) return;
    clearTimeout(notice);
    try {
      await navigator.clipboard.writeText(output.textContent);
      message.textContent = english ? "Copied" : "কপি হয়েছে";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(output);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      message.textContent = "Ctrl + C";
    }
    notice = setTimeout(() => message.textContent = "", 1600);
  };
  changeLayout();
})();
