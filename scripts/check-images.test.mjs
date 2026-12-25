import assert from "node:assert/strict";
import { test } from "node:test";
import { imageProblems, pngSize } from "./check-images.mjs";

const tag = (theme, extra = 'width="560" height="300"', cls = "shot block") => `<img className="${cls}" src="/images/a/b-${theme}.png" ${extra} alt="B" />`;
const page = (...args) => `${tag("light", ...args)}\n${tag("dark", ...args)}`;
const size = (width, height) => () => ({ width, height });

test("accepts a picture that follows the standard", () => {
  assert.deepEqual(imageProblems(page(), size(1120, 600)), []);
});

test("flags wrong pixels, shown size, class, theme and file", () => {
  assert.match(imageProblems(page(), size(1568, 600)).join("\n"), /step picture is 1120/);
  assert.match(imageProblems(page('width="1120" height="600"'), size(1120, 600)).join("\n"), /set width="560"/);
  assert.match(imageProblems(page(undefined, "block"), size(1120, 600)).join("\n"), /className "shot"/);
  assert.match(imageProblems(tag("light"), size(1120, 600)).join("\n"), /both the light and the dark/);
  assert.match(imageProblems(page(), () => null).join("\n"), /not found/);
});

test("reads a PNG's size", () => {
  const png = Buffer.alloc(24);
  png.write("IHDR", 12, "latin1");
  png.writeUInt32BE(1120, 16);
  png.writeUInt32BE(600, 20);
  assert.deepEqual(pngSize(png), { width: 1120, height: 600 });
});
