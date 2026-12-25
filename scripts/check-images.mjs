// Flags pictures that break the guide's picture standard (README, "Pictures").
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { files } from "./check-content.mjs";

const SCALE = 2;
/** Width in pixels of each kind of picture: the name says which. */
const KINDS = [
  { name: "window", test: (n) => n.endsWith("-window"), width: 2080, height: 1300 },
  { name: "popup", test: (n) => n.endsWith("-popup"), width: 680, maxHeight: 1400 },
  { name: "step", test: () => true, width: 1120, maxHeight: 2200 },
];

export function pngSize(buffer) {
  if (buffer.toString("latin1", 12, 16) !== "IHDR") throw new Error("not a PNG");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** Problems with the <img> tags of one page; `size` returns a picture's pixels, or null when there is no such file. */
export function imageProblems(text, size) {
  const out = [];
  const seen = new Map();
  for (const [tag] of text.matchAll(/<img\s[^>]*src="\/images\/[^"]+\.png"[^>]*>/g)) {
    const src = attribute(tag, "src");
    const say = (what) => out.push(`${src}: ${what}`);
    const theme = src.match(/-(light|dark)\.png$/)?.[1];
    if (!theme) {
      say("needs a -light and a -dark file");
      continue;
    }
    const name = src.slice(0, -`-${theme}.png`.length);
    seen.set(name, (seen.get(name) ?? new Set()).add(theme));
    const px = size(src);
    if (!px) {
      say("file not found");
      continue;
    }
    const kind = KINDS.find((k) => k.test(name));
    if (px.width !== kind.width || (kind.height && px.height !== kind.height))
      say(`a ${kind.name} picture is ${kind.width}${kind.height ? ` × ${kind.height}` : ""} pixels wide, not ${px.width} × ${px.height}`);
    if (kind.maxHeight && px.height > kind.maxHeight) say(`taller than ${kind.maxHeight} pixels: crop it`);
    if (attribute(tag, "width") !== String(px.width / SCALE) || attribute(tag, "height") !== String(Math.round(px.height / SCALE)))
      say(`set width="${px.width / SCALE}" height="${Math.round(px.height / SCALE)}"`);
    if (!attribute(tag, "className")?.split(" ").includes("shot")) say('needs className "shot"');
    if (!attribute(tag, "alt")) say("needs alt text");
    const other = size(src.replace(`-${theme}.png`, `-${theme === "light" ? "dark" : "light"}.png`));
    if (!other) say("its other theme is missing");
    else if (other.width !== px.width || other.height !== px.height) say("light and dark differ in size");
  }
  for (const [name, themes] of seen) if (themes.size < 2) out.push(`${name}: show both the light and the dark picture`);
  return [...new Set(out)];
}

export const sizeIn = (root) => (src) => {
  const path = join(root, src);
  return existsSync(path) ? pngSize(readFileSync(path)) : null;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const found = files(".")
    .filter((f) => f.endsWith(".mdx"))
    .flatMap((f) => imageProblems(readFileSync(f, "utf8"), sizeIn(".")).map((p) => `${f}: ${p}`));
  for (const f of found) console.error(f);
  if (found.length) process.exit(1);
  console.log("picture check passed");
}
