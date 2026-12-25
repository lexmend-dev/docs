// Every page with a "Works in" line imports the shared component it uses, and only that.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { files } from "./check-content.mjs";

const SNIPPET = "snippets/works-in.mdx";

test("pages import the language lines they use", () => {
  const names = [...readFileSync(SNIPPET, "utf8").matchAll(/export const (\w+)/g)].map((m) => m[1]);
  for (const file of files(".").filter((f) => f.endsWith(".mdx") && f !== SNIPPET)) {
    const text = readFileSync(file, "utf8");
    const used = [...text.matchAll(/<(WorksIn\w*|OtherLanguagesBeta)\b/g)].map((m) => m[1]);
    const imported = text.match(/^import \{ (.+) \} from "\/snippets\/works-in\.mdx";$/m)?.[1].split(", ") ?? [];
    assert.deepEqual(imported.sort(), [...new Set(used)].sort(), file);
    for (const name of used) assert.ok(names.includes(name), `${file}: ${name}`);
  }
});
