import assert from "node:assert/strict";
import { test } from "node:test";
import { files, problems } from "./check-content.mjs";

test("allows the support address and placeholders", () => {
  assert.deepEqual(problems("Email support@lexmend.com or user@example.com"), []);
});

test("flags private details", () => {
  for (const line of ["someone@mail.test.org", "/Users/me/x", "see core/src/quoted.ts", "GET /v1/inbox", "runs on Cloud Run", "https://github.com/acme/app"]) {
    assert.equal(problems(line).length, 1, line);
  }
});

test("checks every page and the site settings", () => {
  const found = files(".");
  for (const name of ["docs.json", "index.mdx", "README.md", "logo/light.svg"]) assert.ok(found.includes(name), name);
});
