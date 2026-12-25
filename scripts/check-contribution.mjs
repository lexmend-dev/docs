// The rules of CONTRIBUTING.md that a script can check: who commits and signs off, and what commit
// messages and pull request text may carry. It allows the project identity only.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const EMAIL = "dko@lexmend.com";
const NAMES = ["dkolmd", "DKO"]; // DKO: the account's display name, on merges made by GitHub.
const GITHUB = "GitHub <noreply@github.com>";
const TITLE = /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([^)]+\))?!?: \S/;

const mine = (who) => NAMES.some((name) => who === `${name} <${EMAIL}>`);

export function textProblems(text) {
  const problems = [];
  if (/^[ \t]*co-authored-by:/im.test(text)) problems.push("has a co-author line");
  if (/^[ \t]*[\w-]+-session:/im.test(text)) problems.push("has a session line");
  if (/generated (with|by) /i.test(text)) problems.push("credits a tool");
  if (/claude\.ai\//i.test(text)) problems.push("links to a private workspace");
  for (const [, who] of text.matchAll(/^[ \t]*signed-off-by:[ \t]*(.*?)[ \t]*$/gim)) {
    if (!mine(who)) problems.push("is signed off by someone other than the project identity");
  }
  return problems;
}

export function commitProblems({ author, committer, message, parents }) {
  const problems = textProblems(message);
  if (!mine(author)) problems.push("has an author other than the project identity");
  if (!mine(committer) && committer !== GITHUB) problems.push("has a committer other than the project identity");
  if (parents < 2 && !mine(message.match(/^signed-off-by: (.*?)\s*$/im)?.[1])) problems.push("is not signed off");
  return problems;
}

// The hidden comments of a description are not part of its text.
export function pullRequestProblems(title, body) {
  const problems = textProblems(`${title}\n${body.replace(/<!--[\s\S]*?-->/g, "")}`);
  if (!TITLE.test(title)) problems.push("has a title that is not a Conventional Commits title");
  return problems;
}

function commits(range) {
  const out = execFileSync("git", ["log", "--format=%H%x1f%an <%ae>%x1f%cn <%ce>%x1f%P%x1f%B%x1e", range], { encoding: "utf8" });
  return out
    .split("\x1e")
    .map((entry) => entry.replace(/^\n/, ""))
    .filter(Boolean)
    .map((entry) => {
      const [sha, author, committer, parents, message] = entry.split("\x1f");
      return { sha, author, committer, message, parents: parents.split(" ").length };
    });
}

function main(env) {
  const found = [];
  const head = env.CHECK_HEAD || "HEAD";
  // A push that creates a branch has no earlier commit (all zeros): check everything on it.
  const range = /^0+$/.test(env.CHECK_BASE ?? "") ? head : `${env.CHECK_BASE || "origin/main"}..${head}`;
  for (const commit of commits(range)) {
    for (const problem of commitProblems(commit)) found.push(`commit ${commit.sha.slice(0, 7)} ${problem}`);
  }
  if (env.PR_TITLE) {
    for (const problem of pullRequestProblems(env.PR_TITLE, env.PR_BODY ?? "")) found.push(`the pull request ${problem}`);
  }
  for (const line of found) console.error(line);
  if (found.length) process.exit(1);
  console.log("contribution check passed");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.env);
