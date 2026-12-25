import assert from "node:assert/strict";
import { test } from "node:test";
import { patchSecrets, secretKinds } from "./check-secrets.mjs";

// Made up here, so no file holds anything shaped like a key.
const token = `ghp_${"a1".repeat(18)}`;

test("names the kind of a key, and leaves ordinary text alone", () => {
  assert.deepEqual(secretKinds(`use ${token} to sign in`), ["GitHub token"]);
  assert.deepEqual(secretKinds("Paste your API key in Settings. Keys start with sk-."), []);
});

test("finds a key added by a commit without printing it", () => {
  const found = patchSecrets(`\x1eabcdef0123\n+++ b/page.mdx\n+${token}\n-${token}\n`);
  assert.deepEqual(found, ["commit abcdef0 adds what looks like a GitHub token in page.mdx"]);
});
