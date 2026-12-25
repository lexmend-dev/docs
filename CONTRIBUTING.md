# Contributing

This repository is public, so everything in it and around it can be read by anyone.

## Changes

- One pull request per change. Never push to `main`; pull requests merge through the merge queue.
- Titles of commits and pull requests follow [Conventional Commits](https://www.conventionalcommits.org), such as `docs: describe the theme button`.

## Identity

Commit and sign off as the project identity. In your checkout:

```bash
git config user.name dkolmd
git config user.email dko@lexmend.com
```

Then commit with `git commit -s`. A commit an assistant helped write may also carry its `Co-Authored-By` line; no one else's.

## Public text

A pull request description says only what changed and how it was checked.

Leave out, in commit messages, pull requests, comments, releases and pages:

- personal names and addresses
- lines that credit a tool or an assistant, except that co-author line in a commit message
- links to private workspaces, chats or sessions

Naming a product or AI model that the documentation is about is fine.

## Secrets

Never put a key, token or password in a file, commit, pull request or screenshot, not even an expired one; use an obvious placeholder. If one gets out, revoke it first.

## Checks

```bash
npm run check
```

It checks the pages, and the commits on your branch against the rules above. On a pull request, the same check also reads the title and description.
