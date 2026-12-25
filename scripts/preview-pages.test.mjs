import assert from "node:assert/strict";
import { test } from "node:test";
import { pagesFor, route } from "./preview-pages.mjs";

const pages = ["index.mdx", "apps/mac.mdx", "apps/web.mdx"];
const read = (page) => (page === "apps/mac.mdx" ? '<img src="/images/apps/mac.png" />' : "");

test("shows changed pages and pages using a changed picture", () => {
  assert.deepEqual(pagesFor(["apps/web.mdx", "images/apps/mac.png"], pages, read), ["apps/mac.mdx", "apps/web.mdx"]);
});

test("shows the home page for menu or style changes, nothing for other files", () => {
  assert.deepEqual(pagesFor(["docs.json", "style.css"], pages, read), ["index.mdx"]);
  assert.deepEqual(pagesFor(["README.md", "scripts/x.mjs"], pages, read), []);
});

test("turns a file into its address", () => {
  assert.equal(route("index.mdx"), "/");
  assert.equal(route("apps/mac.mdx"), "/apps/mac");
});

test("shows the pages that use a changed snippet, never the snippet itself", () => {
  const pages = ["a.mdx", "b.mdx", "snippets/note.mdx"];
  const read = (p) => (p === "a.mdx" ? 'import { Note } from "/snippets/note.mdx";' : "");
  assert.deepEqual(pagesFor(["snippets/note.mdx"], pages, read), ["a.mdx"]);
});
