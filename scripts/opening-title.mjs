import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync } from "node:fs";

// Optional regeneration of the native splash title, independent of desktop fonts.
const font = process.argv[2];
if (!font) throw Error("Pass the path to NotoSerifBengali-Bold.ttf");
const mark = readFileSync(new URL("../ui/okkhor.svg", import.meta.url), "utf8");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 306 118" width="612" height="236">
<rect x="2" y="2" width="302" height="114" rx="55" fill="#fff8e5" stroke="#255745" stroke-width="2"/>
<g transform="translate(19 16) scale(.89)">${mark}</g>
<text x="193" y="83" font-family="Noto Serif Bengali" font-weight="700" text-anchor="middle" font-size="70" fill="#004b40">অক্ষর</text>
</svg>`;
const title = new Resvg(svg, {font:{loadSystemFonts:false,fontFiles:[font]}}).render();
writeFileSync(new URL("../desktop/art/title.png", import.meta.url), title.asPng());
