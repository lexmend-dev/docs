import assert from "node:assert/strict";
import { test } from "node:test";
import { commitProblems, pullRequestProblems } from "./check-contribution.mjs";

const signOff = "Signed-off-by: Sam Example <sam@example.com>";
const good = { parents: 1, message: `docs: add a page\n\n${signOff}\n` };

test("accepts a signed-off commit, and a merge commit without a sign-off", () => {
  assert.deepEqual(commitProblems(good), []);
  assert.deepEqual(commitProblems({ parents: 2, message: "Merge pull request #1" }), []);
});

test("refuses a missing sign-off and attribution lines", () => {
  assert.equal(commitProblems({ ...good, message: "docs: add a page" }).length, 1);
  assert.equal(commitProblems({ ...good, message: `${good.message}Co-Authored-By: Sam Example <sam@example.com>\n` }).length, 1);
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
