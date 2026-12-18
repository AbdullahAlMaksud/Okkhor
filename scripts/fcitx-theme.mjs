// Fcitx stretches the centre of each PNG, keeping its rounded corners at 1:1.
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

for (const [id, name, paper, ink, line, accent, selected] of [
  ["okkhor-ink", "Okkhor Ink", "#101012", "#ffffff", "#303034", "#ffffff", "#09090b"],
  ["okkhor", "Okkhor", "#fbfefc", "#294641", "#bed6ce", "#087560", "#ffffff"],
  ["okkhor-dark", "Okkhor Dark", "#182624", "#d4e5e0", "#405b55", "#83e5c9", "#10362d"],
]) {
  const dir = join(process.argv[2], id);
  mkdirSync(dir, { recursive: true });
  function png(file, size, body) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`;
    writeFileSync(join(dir, file + ".png"), new Resvg(svg).render().asPng());
  }
  png("panel", 36, `
    <rect x="1" y="2" width="34" height="34" rx="14" fill="#102d26" opacity=".10"/>
    <rect x="1.5" y=".5" width="33" height="33" rx="13" fill="${paper}" stroke="${line}"/>`);
  png("selection", 24, `<rect width="24" height="24" rx="7" fill="${accent}"/>`);
  for (const [arrow, path] of [["prev", "M10 4L6 8L10 12"], ["next", "M6 4L10 8L6 12"]]) {
    png(arrow, 16, `<path d="${path}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  }
  png("check", 16, `<circle cx="8" cy="8" r="4" fill="${accent}"/>`);
  writeFileSync(join(dir, "theme.conf"), `[Metadata]
Name=${name}
Version=1
Author=Okkhor
ScaleWithDPI=True

[InputPanel]
NormalColor=${ink}
HighlightCandidateColor=${selected}
HighlightColor=${selected}
HighlightBackgroundColor=${accent}

[InputPanel/TextMargin]
Left=12
Right=12
Top=7
Bottom=7

[InputPanel/ContentMargin]
Left=6
Right=6
Top=5
Bottom=7

[InputPanel/Background]
Image=panel.png
Color=${paper}
BorderColor=${line}

[InputPanel/Background/Margin]
Left=16
Right=16
Top=16
Bottom=16

[InputPanel/Highlight]
Image=selection.png
Color=${accent}

[InputPanel/Highlight/Margin]
Left=12
Right=12
Top=7
Bottom=7

[InputPanel/PrevPage]
Image=prev.png

[InputPanel/NextPage]
Image=next.png

[Menu]
NormalColor=${ink}
HighlightCandidateColor=${selected}

[Menu/Background]
Color=${paper}
BorderColor=${line}
BorderWidth=1

[Menu/Highlight]
Color=${accent}

[Menu/CheckBox]
Image=check.png

[Menu/SubMenu]
Image=next.png

[Menu/Separator]
Color=${line}
`);
}
