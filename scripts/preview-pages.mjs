// Screenshots the pages a pull request changes, from the local preview.
// Usage: node scripts/preview-pages.mjs <base commit>
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { files } from "./check-content.mjs";

const SITE = process.env.PREVIEW_SITE ?? "http://localhost:3333";
const SHARED = ["docs.json", "style.css"];
const LIMIT = 30;

// Page files to show for the changed files: changed pages, pages using a changed
// picture or snippet, and the home page when the menu or the styles change.
export function pagesFor(changed, pages, read) {
  const show = new Set();
  // Snippets are not pages of their own: show the pages that use them.
  const real = pages.filter((p) => !p.startsWith("snippets/"));
  for (const file of changed) {
    if (real.includes(file)) show.add(file);
    else if (SHARED.includes(file)) show.add("index.mdx");
    else if (/^(images|logo|snippets)\//.test(file)) {
      for (const page of real) if (read(page).includes(`/${file}`)) show.add(page);
    }
  }
  return [...show].sort();
}

export const route = (page) => "/" + page.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "");

async function main(base) {
  const changed = execFileSync("git", ["diff", "--name-only", "--diff-filter=d", `${base}...HEAD`], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  const pages = files(".").filter((f) => f.endsWith(".mdx"));
  const all = pagesFor(changed, pages, (f) => readFileSync(f, "utf8"));
  const show = all.slice(0, LIMIT);

  const summary = ["## Docs preview", ""];
  if (!show.length) summary.push("No page changes to show.");
  else summary.push(`Screenshots are in the **docs-preview** artifact of this run.`, "", ...show.map((p) => `- ${route(p)}`));
  if (all.length > LIMIT) summary.push("", `Showing ${LIMIT} of ${all.length} pages.`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n");
  console.log(summary.join("\n"));
  if (!show.length) return;

  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch(
    existsSync(process.env.PREVIEW_BROWSER ?? "") ? { executablePath: process.env.PREVIEW_BROWSER } : { channel: "chrome" },
  );
  mkdirSync("preview", { recursive: true });
  try {
    for (const page of show) {
      const tab = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      const response = await tab.goto(SITE + route(page), { waitUntil: "load", timeout: 120_000 });
      if (!response?.ok()) throw new Error(`${route(page)} answered ${response?.status()}`);
      await tab.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
      await tab.screenshot({ path: `preview/${page.replace(/\.mdx$/, "").replaceAll("/", "-")}.png`, fullPage: true });
      await tab.close();
    }
  } finally {
    await browser.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv[2] ?? "origin/main");
