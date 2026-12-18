// Select one version for all build jobs, then stamp only the runner's checkout.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const read = (file) => readFileSync(file, "utf8");
const base = JSON.parse(read("package.json")).version;
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
if (!semver.test(base)) throw new Error("Expected a major.minor.patch version in package.json");
const version = process.argv[2];

if (version === "--next") {
  const tags = (...args) =>
    execFileSync("git", ["tag", "--sort=-version:refname", ...args], { encoding: "utf8" })
      .split(/\r?\n/)
      .filter((tag) => tag.startsWith("v") && semver.test(tag.slice(1)));
  const [existing] = tags("--points-at", "HEAD");
  const [latest] = tags();
  if (existing) {
    console.log(existing.slice(1));
  } else if (!latest || base.localeCompare(latest.slice(1), "en", { numeric: true }) > 0) {
    console.log(base);
  } else {
    const [major, minor, patch] = latest.slice(1).split(".");
    console.log([major, minor, Number(patch) + 1].join("."));
  }
} else {
  if (!semver.test(version)) throw new Error("Expected a major.minor.patch version");
  for (const file of ["package.json", "package-lock.json"]) {
    const data = JSON.parse(read(file));
    data.version = version;
    if (file === "package-lock.json") data.packages[""].version = version;
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  }
  for (const [file, pattern] of [
    ["desktop/tauri.conf.json", /("version": ")[\d.]+/],
    ["desktop/Cargo.toml", /^(version = ")[\d.]+/m],
    ["Cargo.lock", /^(name = "okkhor-desktop"\r?\nversion = ")[\d.]+/m],
    ["native/linux/addon.conf", /^(Version=)[\d.]+/m],
  ]) {
    const original = read(file);
    if (!pattern.test(original)) throw new Error(`Missing version in ${file}`);
    writeFileSync(file, original.replace(pattern, (_, prefix) => prefix + version));
  }
}
