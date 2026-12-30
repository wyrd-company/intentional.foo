#!/usr/bin/env node
// Captures reproducible screenshots of the release.intentional.foo Interview UI
// states documented in docs/user/release/update-template.md using synthetic data
// and agent-browser.
//
// Usage: node scripts/capture-interview-ui.mjs

import { execFile } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "public/docs/release");
mkdirSync(outDir, { recursive: true });

// Exact CSS served by release.intentional.foo (/updates/assets/ui.css)
const UI_CSS = `:root {
  color-scheme: light dark;
  --bg: #f8fafc;
  --card: #ffffff;
  --text: #0f172a;
  --muted: #475569;
  --border: #cbd5e1;
  --accent: #0b57d0;
  --accent-text: #ffffff;
  --danger-bg: #fef2f2;
  --danger-border: #dc2626;
  --danger-text: #991b1b;
  --ok-bg: #f0fdf4;
  --ok-border: #16a34a;
  --ok-text: #166534;
  --code-bg: #f1f5f9;
}
* { box-sizing: border-box; }
body { margin: 0; padding: 2rem 1rem; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.5; background: var(--bg); color: var(--text); }
main.card { max-width: 44rem; margin: 0 auto; background: var(--card); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.75rem; }
header.meta { border-bottom: 1px solid var(--border); padding-bottom: 1rem; margin-bottom: 1.5rem; }
header.meta h1 { margin: 0 0 0.25rem; font-size: 1.35rem; }
.sub { color: var(--muted); font-size: 0.92rem; margin: 0; }
code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 0.9em; }
pre { background: var(--code-bg); border: 1px solid var(--border); border-radius: 0.5rem; padding: 0.75rem 1rem; overflow-x: auto; }
.banner { border-radius: 0.5rem; padding: 0.85rem 1rem; margin-bottom: 1.25rem; border: 1px solid var(--border); }
.banner.error { background: var(--danger-bg); border-color: var(--danger-border); color: var(--danger-text); }
.banner.ok { background: var(--ok-bg); border-color: var(--ok-border); color: var(--ok-text); }
.field { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1.35rem; }
.field label { font-weight: 600; }
.hint { color: var(--muted); font-size: 0.88rem; }
.field-error { color: var(--danger-text); font-size: 0.9rem; font-weight: 600; }
input[type="text"], textarea, select { width: 100%; padding: 0.55rem 0.7rem; border: 1px solid var(--border); border-radius: 0.4rem; background: var(--card); color: var(--text); font: inherit; }
input[aria-invalid="true"] { border-color: var(--danger-border); }
fieldset { border: 1px solid var(--border); border-radius: 0.5rem; padding: 0.75rem 1rem; margin: 0 0 1.35rem; }
legend { font-weight: 600; padding: 0 0.25rem; }
.choice { display: flex; align-items: center; gap: 0.5rem; margin: 0.35rem 0; }
.choice label { font-weight: 400; }
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; margin-top: 1.25rem; }
button, a.btn { display: inline-block; padding: 0.55rem 1.05rem; border-radius: 0.45rem; font: inherit; font-weight: 600; text-decoration: none; border: 1px solid transparent; }
button[type="submit"].primary, a.btn.primary { background: var(--accent); color: var(--accent-text); }
button.secondary, a.btn.secondary { background: transparent; color: var(--text); border-color: var(--border); }
table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.92rem; }
th, td { text-align: left; padding: 0.5rem 0.6rem; border-bottom: 1px solid var(--border); }
.footer-bar { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; font-size: 0.88rem; color: var(--muted); }
`;

const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} — Intentional Release</title>
  <link rel="stylesheet" href="/ui.css">
</head>
<body>
  <main class="card">
    ${body}
    <footer class="footer-bar">
      <span>Signed in as <strong>octocat</strong></span>
      <button type="button" class="secondary">Sign out</button>
    </footer>
  </main>
</body>
</html>`;

const pages = {
  "/interview": page(
    "Template update 0.11.0",
    `<header class="meta">
      <h1>Update <code>release-chain</code> for example/service-app</h1>
      <p class="sub"><code>0.10.0</code> &rarr; <code>0.11.0</code> &middot; Round 1</p>
    </header>
    <div class="banner error" role="alert">
      <strong>Please fix the following errors:</strong>
      <ul><li><code>linux_runner</code>: Does not match the required format.</li></ul>
    </div>
    <form>
      <fieldset>
        <legend>Send a trace of each release to an OpenTelemetry collector? <span aria-hidden="true">*</span></legend>
        <div class="choice"><input type="radio" id="otel-y" name="otel_tracing" checked><label for="otel-y">Yes</label></div>
        <div class="choice"><input type="radio" id="otel-n" name="otel_tracing"><label for="otel-n">No</label></div>
      </fieldset>
      <div class="field">
        <label for="runner">Which Linux runner builds, packages and tests, with read-only access? <span aria-hidden="true">*</span></label>
        <input type="text" id="runner" value="invalid runner!" aria-invalid="true">
        <span class="hint">A runner label such as ubuntu-latest or blacksmith-4vcpu-ubuntu-2404.</span>
        <span class="field-error" role="alert">Does not match the required format.</span>
      </div>
      <div class="actions">
        <button type="submit" class="primary">Submit answers</button>
      </div>
    </form>`,
  ),
  "/unconfirmed": page(
    "Unconfirmed dispatch",
    `<header class="meta">
      <h1>Update <code>release-chain</code> for example/service-app</h1>
      <p class="sub"><code>0.10.0</code> &rarr; <code>0.11.0</code> &middot; Round 1</p>
    </header>
    <div class="banner error" role="alert">
      <strong>Unconfirmed dispatch</strong>
      <p>Dispatch confirmation was not received from GitHub. Check your repository's Actions tab first to confirm whether a run already started before retrying.</p>
    </div>
    <div class="actions">
      <button type="submit" class="primary">Retry dispatch</button>
      <a class="btn secondary" href="#">Open Actions tab</a>
    </div>
    <h2>Local CLI fallback</h2>
    <pre><code>toha apply gh:wyrd-company/intentional-release@062925d9bba3bc81d28c8d844b88c7bf8ee038ee#templates/release-chain . --update</code></pre>`,
  ),
  "/opened": page(
    "Pull request opened (0.11.0)",
    `<header class="meta">
      <h1>Update <code>release-chain</code> for example/service-app</h1>
      <p class="sub"><code>0.10.0</code> &rarr; <code>0.11.0</code> &middot; Round 2</p>
    </header>
    <div class="banner ok">
      <strong>Pull request opened</strong>
      <p>Answered by @octocat.</p>
    </div>
    <p><a class="btn primary" href="#">Open Pull Request #42</a></p>
    <h2>Changed files</h2>
    <table>
      <thead><tr><th>Path</th><th>Change</th></tr></thead>
      <tbody>
        <tr><td><code>.github/workflows/release.yml</code></td><td>updated</td></tr>
        <tr><td><code>.github/workflows/otel-trace.yml</code></td><td>added</td></tr>
        <tr><td><code>.toha.json</code></td><td>updated</td></tr>
      </tbody>
    </table>`,
  ),
};

const server = createServer((req, res) => {
  if (req.url === "/ui.css") {
    res.writeHead(200, { "content-type": "text/css; charset=utf-8" });
    res.end(UI_CSS);
    return;
  }
  const html = pages[req.url];
  if (html) {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  res.writeHead(404);
  res.end("Not found");
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  await execFileAsync("agent-browser", ["set", "viewport", "900", "760"]);
  for (const [route, file] of [
    ["/interview", "interview-ui-questions.png"],
    ["/unconfirmed", "interview-ui-unconfirmed.png"],
    ["/opened", "interview-ui-pr-opened.png"],
  ]) {
    await execFileAsync("agent-browser", ["open", `${base}${route}`]);
    await execFileAsync("agent-browser", [
      "screenshot",
      "--full",
      join(outDir, file),
    ]);
  }
} finally {
  try {
    await execFileAsync("agent-browser", ["close"]);
  } catch {
    // ignore
  }
  server.close();
}
console.log("Captured Interview UI screenshots into public/docs/release/");
