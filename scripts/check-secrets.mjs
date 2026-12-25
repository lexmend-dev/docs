// Looks for keys and tokens in this public repository's files, commits and pull request text.
// It reports where one is and what kind it looks like, never the value.
const KINDS = [
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY/],
  ["AWS access key", /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}/],
  ["AI provider key", /\bsk-(ant-|proj-|or-v1-)?[A-Za-z0-9_-]{24,}/],
  ["payment key", /\b(sk|rk)_live_[A-Za-z0-9]{16,}|\bpolar_[a-z]{2,4}_[A-Za-z0-9]{24,}/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{16,}/],
  ["signed token", /\beyJ[A-Za-z0-9_-]{12,}\.eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{8,}/],
  ["address with a password", /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/:@]+@/i],
  ["written-out secret", /\b(api[_-]?key|secret|token|password)["']?\s*[:=]\s*["'][A-Za-z0-9+/_=.-]{20,}["']/i],
];

export function secretKinds(text) {
  return KINDS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

// `patch` is the output of `git log -p --format=%x1e%H`: only added lines count, so a key that was
// committed and removed again is still found.
export function patchSecrets(patch) {
  const found = [];
  let sha = "";
  let file = "";
  for (const line of patch.split("\n")) {
    if (line.startsWith("\x1e")) sha = line.slice(1, 8);
    else if (line.startsWith("+++ ")) file = line.slice(6);
    else if (line.startsWith("+")) {
      for (const kind of secretKinds(line.slice(1))) found.push(`commit ${sha} adds what looks like a ${kind} in ${file}`);
    }
  }
  return [...new Set(found)];
}
