// Assemble the Fcitx plug-in package without requiring dpkg on a Windows build host.
import { gzipSync } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

function archive(files) {
  const chunks = [];
  for (const [name, data] of Object.entries(files)) {
    const block = Buffer.alloc(512);
    const octal = (v, n) => v.toString(8).padStart(n - 1, "0") + "\0";
    block.write("./" + name, 0);
    block.write(octal(name.endsWith(".so") ? 0o755 : 0o644, 8), 100);
    block.write(octal(0, 8), 108);
    block.write(octal(0, 8), 116);
    block.write(octal(data.length, 12), 124);
    block.write(octal(0, 12), 136);
    block.write("        0", 148);
    block.write("ustar\0" + "00", 257);
    block.write("root", 265);
    block.write("root", 297);
    const sum = block.reduce((a, b) => a + b, 0);
    block.write(octal(sum, 7) + " ", 148);
    chunks.push(block, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  return gzipSync(Buffer.concat([...chunks, Buffer.alloc(1024)]));
}
const bytes = readFileSync("build/linux/okkhor.so");
if (
  !bytes.subarray(0, 4).equals(Buffer.from([127, 69, 76, 70])) ||
  bytes.readUInt16LE(18) !== 62
)
  throw Error("Requires x86-64 ELF");
const files = {
  "usr/lib/x86_64-linux-gnu/fcitx5/okkhor.so": bytes,
  "usr/share/fcitx5/addon/okkhor.conf": readFileSync("native/linux/addon.conf"),
  "usr/share/fcitx5/inputmethod/okkhor.conf": readFileSync(
    "native/linux/input.conf",
  ),
  "usr/share/doc/fcitx5-okkhor/copyright": Buffer.from(
    ["okkhor", "upodesh"]
      .map((x) => readFileSync("build/notices/" + x + ".txt", "utf8"))
      .join("\n"),
  ),
};
const metadata = [
  "Package: fcitx5-okkhor",
  "Version: 0.1.2-1",
  "Section: utils",
  "Priority: optional",
  "Architecture: amd64",
  "Maintainer: Okkhor contributors <noreply@example.invalid>",
  "Depends: fcitx5 (>= 5.0.21), libfcitx5core7, libfcitx5config6, libfcitx5utils2, libc6 (>= 2.36), libstdc++6, libgcc-s1",
  "Description: Okkhor Bengali phonetic input method for Fcitx 5",
  " Includes keyboard input and word suggestions. Voice requires the Okkhor desktop companion.",
  "",
].join("\n");
const md5sum = Object.entries(files)
  .map(([n, b]) => createHash("md5").update(b).digest("hex") + "  " + n + "\n")
  .join("");
const parts = [Buffer.from("!<arch>\n")];
for (const [name, body] of Object.entries({
  "debian-binary": Buffer.from("2.0\n"),
  "control.tar.gz": archive({
    control: Buffer.from(metadata),
    md5sums: Buffer.from(md5sum),
  }),
  "data.tar.gz": archive(files),
})) {
  parts.push(
    Buffer.from(
      (name + "/").padEnd(16) +
        "0".padEnd(12) +
        "0".padEnd(6) +
        "0".padEnd(6) +
        "100644".padEnd(8) +
        String(body.length).padEnd(10) +
        String.fromCharCode(96, 10),
    ),
    body,
  );
  if (body.length % 2) parts.push(Buffer.from("\n"));
}
writeFileSync(
  "build/linux/fcitx5-okkhor_0.1.2-1_amd64.deb",
  Buffer.concat(parts),
);
