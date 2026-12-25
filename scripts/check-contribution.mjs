// The rules of CONTRIBUTING.md that a script can check: that commits are signed off, what commit
// messages and pull request text may carry, and that nothing holds a key.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { patchSecrets, secretKinds } from "./check-secrets.mjs";

const TITLE = /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([^)]+\))?!?: \S/;

// The one credit line a commit message may carry.
const ASSISTANT = /^co-authored-by: Claude[^<\r\n]* <noreply@anthropic\.com>[ \t]*$/gim;

export function textProblems(text) {
  const problems = [];
  if (/^[ \t]*co-authored-by:/im.test(text)) problems.push("has a co-author line");
  if (/^[ \t]*[\w-]+-session:/im.test(text)) problems.push("has a session line");
  if (/generated (with|by) /i.test(text)) problems.push("credits a tool");
  if (/claude\.ai\//i.test(text)) problems.push("links to a private workspace");
  return problems;
}

export function commitProblems({ message, parents }) {
  const problems = textProblems(message.replace(ASSISTANT, ""));
  if (parents < 2 && !/^signed-off-by: .+ <[^<>]+@[^<>]+>[ \t]*$/im.test(message)) problems.push("is not signed off");
  return problems;
}

// The hidden comments of a description are not part of its text.
export function pullRequestProblems(title, body) {
  const problems = textProblems(`${title}\n${body.replace(/<!--[\s\S]*?-->/g, "")}`);
  if (!TITLE.test(title)) problems.push("has a title that is not a Conventional Commits title");
  return problems;
}

function commits(range) {
  const out = execFileSync("git", ["log", "--format=%H%x1f%P%x1f%B%x1e", range], { encoding: "utf8" });
  return out
    .split("\x1e")
    .map((entry) => entry.replace(/^\n/, ""))
    .filter(Boolean)
    .map((entry) => {
      const [sha, parents, message] = entry.split("\x1f");
      return { sha, message, parents: parents.split(" ").length };
    });
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

// Every tracked text file, as it is now.
function fileSecrets() {
  return git("ls-files", "-z")
    .split("\0")
    .filter(Boolean)
    .flatMap((file) => {
      const text = readFileSync(file, "utf8");
      if (text.includes("\0")) return [];
      return text.split("\n").flatMap((line, i) => secretKinds(line).map((kind) => `${file}:${i + 1} looks like a ${kind}`));
    });
}

function main(env) {
  const found = fileSecrets();
  const head = env.CHECK_HEAD || "HEAD";
  // A push that creates a branch has no earlier commit (all zeros): check everything on it.
  const range = /^0+$/.test(env.CHECK_BASE ?? "") ? head : `${env.CHECK_BASE || "origin/main"}..${head}`;
  found.push(...patchSecrets(git("log", "-p", "--no-color", "--no-ext-diff", "--format=%x1e%H", range)));
  for (const commit of commits(range)) {
    for (const kind of secretKinds(commit.message)) found.push(`commit ${commit.sha.slice(0, 7)} has what looks like a ${kind} in its message`);
    for (const problem of commitProblems(commit)) found.push(`commit ${commit.sha.slice(0, 7)} ${problem}`);
  }
  if (env.PR_TITLE) {
    // Hidden comments count here: anyone can read them in the page source.
    for (const kind of secretKinds(`${env.PR_TITLE}\n${env.PR_BODY ?? ""}`)) found.push(`the pull request has what looks like a ${kind}`);
    for (const problem of pullRequestProblems(env.PR_TITLE, env.PR_BODY ?? "")) found.push(`the pull request ${problem}`);
  }
  for (const line of found) console.error(line);
  if (found.length) process.exit(1);
  console.log("contribution check passed");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.env);
