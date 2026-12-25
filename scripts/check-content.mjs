// Keeps private details out of this public repository's pages.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const RULES = [
  ["email address other than support@lexmend.com", /\b(?!(?:support|dko)@lexmend\.com)(?![\w.+-]+@example\.com)[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
  ["local home folder", /(\/Users\/|\/home\/|~\/github)/],
  ["source file path", /\b[\w/-]+\.(ts|tsx|swift|tfvars)\b/],
  ["server API path", /\/v1\/[a-z]/],
  ["infrastructure name", /\b(Cloud Run|Cloud SQL|Vertex|OpenTofu|tofu apply|gcloud)\b/i],
  ["link to a source repository", /github\.com\/(?!ollama\/)/i],
];

export function problems(text) {
  return text.split("\n").flatMap((line, i) => RULES.filter(([, re]) => re.test(line)).map(([name]) => ({ line: i + 1, name })));
}

export function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "scripts") return [];
    const path = join(dir, e.name);
    return e.isDirectory() ? files(path) : /\.(md|mdx|json|svg|css|js)$/.test(e.name) ? [path] : [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const found = files(".").flatMap((f) => problems(readFileSync(f, "utf8")).map((p) => `${f}:${p.line}: ${p.name}`));
  for (const f of found) console.error(f);
  if (found.length) process.exit(1);
  console.log("content check passed");
}
