import assert from "node:assert/strict";
import { test } from "node:test";
import { commitProblems, pullRequestProblems } from "./check-contribution.mjs";

const me = "dkolmd <dko@lexmend.com>";
const good = { author: me, committer: me, parents: 1, message: `docs: add a page\n\nSigned-off-by: ${me}\n` };

test("accepts a signed-off commit by the project identity, and a merge made by GitHub", () => {
  assert.deepEqual(commitProblems(good), []);
  const merge = { ...good, author: "DKO <dko@lexmend.com>", committer: "GitHub <noreply@github.com>", parents: 2, message: "Merge pull request #1" };
  assert.deepEqual(commitProblems(merge), []);
});

test("refuses another identity, a missing sign-off and attribution lines", () => {
  const other = "Sam Example <sam@example.com>";
  assert.equal(commitProblems({ ...good, author: other }).length, 1);
  assert.equal(commitProblems({ ...good, message: "docs: add a page" }).length, 1);
  assert.equal(commitProblems({ ...good, message: `${good.message}Co-Authored-By: ${other}\n` }).length, 1);
  assert.equal(commitProblems({ ...good, message: `${good.message}Some-Session: https://claude.ai/code/x\n` }).length, 2);
});

test("allows the assistant's co-author line in a commit, not in pull request text", () => {
  const line = "Co-Authored-By: Claude <noreply@anthropic.com>";
  assert.deepEqual(commitProblems({ ...good, message: `${good.message}${line}\n` }), []);
  assert.equal(pullRequestProblems("docs: add a page", line).length, 1);
});

test("reads the pull request's visible text, and allows naming an AI model", () => {
  assert.deepEqual(pullRequestProblems("docs: list the Claude models", "<!-- note -->\nAdds Claude to the model list."), []);
  assert.equal(pullRequestProblems("Update pages", "Generated with a tool").length, 2);
});
