# Lexmend docs

The user guide at <https://www.lexmend.com/docs>. Pages are Markdown (`.mdx`), hosted by
[Mintlify](https://www.mintlify.com); `docs.json` holds the menu, colors, logo and footer.

```bash
npm run dev     # local preview at http://localhost:3333
npm run check   # content, picture, broken-link and build checks
```

Search does not work in the local preview unless you run `npx mint login`; it works on the hosted site.

## Writing

- Write for people who use Lexmend: what they can do, not how it is built.
- Only describe what a user can see today. Leave out unreleased or hidden features.
- This repository is public. No personal names or addresses (use `support@lexmend.com`), no internal
  names, and no source file paths. `npm test` checks the common cases.
- The little ink drop has no public name. Do not give it one.
- A change in the app that alters what a user sees needs the matching page changed here.
- Add a new page to the menu in `docs.json`.

## Languages

A page about a feature that depends on the language says so in one line under its title, from
`snippets/works-in.mdx`, not in the side menu. Change the list of languages there.

```mdx
import { WorksInAll } from "/snippets/works-in.mdx";

<WorksInAll but="The tone check is English only." />
```

- `WorksInAll`: every language Lexmend checks. `but` names a part that is narrower.
- `WorksInEnglish`: English only.
- `WorksInLearning`: English, Spanish, French, German, Chinese, Japanese, Korean, Italian and Portuguese, for Practice and Practice chat.
- Pages where language makes no difference (account, credits, installing) have no line.

## Pictures

Every picture is taken from the real app with made-up text and a made-up account, in light and dark, at 2×.
Each feature page and tutorial opens with a picture of the whole window, then closer ones for the steps.

| Kind | File name ends | Pixels | Written as |
|---|---|---|---|
| Window: sidebar, header and the feature in use | `-window` | 2080 × 1300 | `width="1040" height="650"` |
| Step: one part of the screen | anything else | 1120 wide, at most 2200 tall | half of each |
| Toolbar popup | `-popup` | 680 wide | half of each |

```mdx
<img className="shot block dark:hidden" src="/images/a/b-light.png" width="560" height="300" alt="What it shows" />
<img className="shot hidden dark:block" src="/images/a/b-dark.png" width="560" height="300" alt="What it shows" />
```

- `shot` gives the border and corners, and keeps a picture at its natural size or smaller, never larger. So
  text in a step picture is no larger than the page's. A window picture is scaled to the page; readers can
  click it to zoom.
- Crop empty space away. Outline the button a step is about.
- `npm test` flags a picture with the wrong size, attributes or class.

## Publishing

Mintlify builds the site from this repository's default branch once the repository is connected to it.
Every push or merge to `main` publishes; nothing in `.github/` does the publishing.

## Pull requests

Don't push to `main`: open a pull request and add it to the merge queue (**Merge when ready**). Only the
Mintlify app, which publishes edits from its editor, pushes there directly.
[CONTRIBUTING.md](CONTRIBUTING.md) says how to commit and what a public pull request may say.

`.github/workflows/check.yml` runs `npm run check` on every pull request, merge queue entry and push to `main`. On a pull
request (not in the queue) it also screenshots the changed pages: open the run and download **docs-preview**.

First time only, in the Mintlify dashboard: connect this repository, then under **Site > Publishing > Domain**
enter `www.lexmend.com/docs`. `www.lexmend.com` must pass `/docs`, `/_mintlify`, `/mintlify-assets` and
`/.well-known/vercel` through to the Mintlify site
([reverse proxy](https://www.mintlify.com/docs/deploy/reverse-proxy)).

When the browser extension is available, update the `banner` in `docs.json` and the "coming soon" wording, and
put the store install steps in place of "Try it early" on the browser extension page.

© Lexmend. All rights reserved.
