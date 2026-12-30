#!/usr/bin/env node
// Captures reproducible screenshots and an interactive WebM walkthrough of the
// release.intentional.foo Interview UI rendered by the companion
// intentional-release Worker (src/template-updates-ui.ts, including its real
// CSS and browser JavaScript) using synthetic data and agent-browser.
//
// Usage:
//   node scripts/capture-interview-ui.mjs
//   INTENTIONAL_RELEASE_DIR=/path/to/intentional-release node scripts/capture-interview-ui.mjs

import { execFile } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "public/docs/release");
mkdirSync(outDir, { recursive: true });

const defaultReleaseDir = resolve(root, "../../intentional-release/main");
const releaseDir = resolve(
  process.env.INTENTIONAL_RELEASE_DIR ?? defaultReleaseDir,
);
const uiModulePath = join(releaseDir, "src/template-updates-ui.ts");
const schemaModulePath = join(releaseDir, "src/template-updates-schema.ts");

if (!existsSync(uiModulePath) || !existsSync(schemaModulePath)) {
  throw new Error(
    `Cannot find intentional-release UI modules under ${releaseDir}. Set INTENTIONAL_RELEASE_DIR to a checkout of wyrd-company/intentional-release.`,
  );
}

const { renderSessionPage, UI_CSS, UI_JS } = await import(
  pathToFileURL(uiModulePath).href
);
const { parseBatchFormData, validateBatchSubmission } = await import(
  pathToFileURL(schemaModulePath).href
);

// Verify the Worker browser script parses cleanly before launching Chromium.
// biome-ignore lint/security/noGlobalEval: syntax validation of bundled UI_JS
new Function(UI_JS);

const ACTOR = { id: 1, login: "octocat" };
const CSRF_TOKEN = "synthetic-csrf-token";
const TARGET_COMMIT = "062925d9bba3bc81d28c8d844b88c7bf8ee038ee";
const FORMAL_TEMPLATE = `gh:wyrd-company/intentional-release@${TARGET_COMMIT}#templates/release-chain`;

const DEMO_BATCH = {
  context: {},
  messages: [],
  schema: {
    type: "object",
    properties: {
      otel_tracing: {
        type: "boolean",
        title: "Send a trace of each release to an OpenTelemetry collector?",
        default: false,
      },
      linux_runner: {
        type: "string",
        title:
          "Which Linux runner builds, packages and tests, with read-only access?",
        description:
          "A runner label such as ubuntu-latest or blacksmith-4vcpu-ubuntu-2404.",
        pattern: "^[A-Za-z0-9._-]+$",
      },
    },
    required: ["otel_tracing", "linux_runner"],
    additionalProperties: false,
  },
};

function makeSession(overrides = {}) {
  return {
    sessionId: "tu_demo_questions",
    repositoryId: 12345678,
    repositoryFullName: "example/service-app",
    repositoryOwnerId: 987654,
    targetVersion: "0.11.0",
    targetCommit: TARGET_COMMIT,
    installedVersion: "0.10.0",
    formalTemplate: FORMAL_TEMPLATE,
    baseSha: "1111111111111111111111111111111111111111",
    tohaRecordSha256: "2".repeat(64),
    round: 1,
    state: "waiting_for_answers",
    dispatchState: "none",
    dispatchRunId: null,
    dispatchRunUrl: null,
    dispatchError: null,
    currentBatch: DEMO_BATCH,
    accumulatedAnswers: {},
    lastSubmittedAnswers: {},
    answeredByLogin: null,
    answeredById: null,
    prUrl: null,
    prNumber: null,
    issueUrl: null,
    changes: null,
    conflictedFiles: null,
    detail: null,
    createdAt: 1735689600000,
    updatedAt: 1735689600000,
    expiresAt: 1738281600000,
    ...overrides,
  };
}

const PR_OPENED_SESSION = makeSession({
  sessionId: "tu_demo_pr_opened",
  round: 2,
  state: "pr_opened",
  dispatchState: "dispatched",
  answeredByLogin: "octocat",
  answeredById: 1,
  prUrl: "https://github.com/example/service-app/pull/42",
  prNumber: 42,
  changes: [
    { path: ".github/workflows/release.yml", action: "updated" },
    { path: ".github/workflows/otel-trace.yml", action: "added" },
    { path: ".toha.json", action: "updated" },
  ],
});

const UNCONFIRMED_SESSION = makeSession({
  sessionId: "tu_demo_unconfirmed",
  state: "dispatching",
  dispatchState: "unconfirmed",
  dispatchError:
    "Dispatch confirmation was not received from GitHub. Check your repository's Actions tab first to confirm whether a run already started before retrying.",
});

// Mutable interactive session for the live browser walkthrough recording.
let flowSession = makeSession({ sessionId: "tu_demo_flow" });
let flowStatusPolls = 0;

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function sendWebResponse(res, webRes, statusOverride) {
  const html = await webRes.text();
  res.writeHead(statusOverride ?? webRes.status, {
    "content-type": "text/html; charset=utf-8",
  });
  res.end(html);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");

  if (url.pathname === "/updates/assets/ui.css") {
    res.writeHead(200, { "content-type": "text/css; charset=utf-8" });
    res.end(UI_CSS);
    return;
  }
  if (url.pathname === "/updates/assets/ui.js") {
    res.writeHead(200, {
      "content-type": "application/javascript; charset=utf-8",
    });
    res.end(UI_JS);
    return;
  }

  if (url.pathname === "/updates/tu_demo_questions") {
    await sendWebResponse(
      res,
      renderSessionPage({
        session: makeSession({ sessionId: "tu_demo_questions" }),
        actor: ACTOR,
        csrfToken: CSRF_TOKEN,
        validationErrors: {
          linux_runner: "Does not match the required format.",
        },
        submittedValues: {
          otel_tracing: true,
          linux_runner: "invalid runner!",
        },
      }),
    );
    return;
  }

  if (url.pathname === "/updates/tu_demo_unconfirmed") {
    await sendWebResponse(
      res,
      renderSessionPage({
        session: UNCONFIRMED_SESSION,
        actor: ACTOR,
        csrfToken: CSRF_TOKEN,
      }),
    );
    return;
  }

  if (url.pathname === "/updates/tu_demo_pr_opened") {
    await sendWebResponse(
      res,
      renderSessionPage({
        session: PR_OPENED_SESSION,
        actor: ACTOR,
        csrfToken: CSRF_TOKEN,
      }),
    );
    return;
  }

  if (url.pathname === "/updates/tu_demo_flow" && req.method === "GET") {
    await sendWebResponse(
      res,
      renderSessionPage({
        session: flowSession,
        actor: ACTOR,
        csrfToken: CSRF_TOKEN,
      }),
    );
    return;
  }

  if (
    url.pathname === "/updates/tu_demo_flow/answers" &&
    req.method === "POST"
  ) {
    const raw = await readBody(req);
    const params = new URLSearchParams(raw);
    const parsed = parseBatchFormData(DEMO_BATCH.schema, params);
    const validated = validateBatchSubmission(DEMO_BATCH.schema, parsed);
    if (!validated.ok) {
      await sendWebResponse(
        res,
        renderSessionPage({
          session: flowSession,
          actor: ACTOR,
          csrfToken: CSRF_TOKEN,
          validationErrors: validated.errors,
          submittedValues: parsed,
        }),
        422,
      );
      return;
    }
    flowStatusPolls = 0;
    flowSession = makeSession({
      sessionId: "tu_demo_flow",
      state: "dispatched",
      dispatchState: "dispatched",
      answeredByLogin: "octocat",
      answeredById: 1,
      accumulatedAnswers: validated.answers,
    });
    res.writeHead(303, { location: "/updates/tu_demo_flow" });
    res.end();
    return;
  }

  if (url.pathname === "/updates/tu_demo_flow/status" && req.method === "GET") {
    flowStatusPolls += 1;
    if (flowStatusPolls >= 1 && flowSession.state === "dispatched") {
      flowSession = {
        ...PR_OPENED_SESSION,
        sessionId: "tu_demo_flow",
        round: 1,
      };
    }
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        state: flowSession.state,
        round: flowSession.round,
        dispatch_state: flowSession.dispatchState,
      }),
    );
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

await new Promise((resolveListen) =>
  server.listen(0, "127.0.0.1", resolveListen),
);
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;
const browserEnv = {
  ...process.env,
  PATH: `/home/linuxbrew/.linuxbrew/bin:${process.env.PATH ?? ""}`,
};

async function browser(...args) {
  return execFileAsync("agent-browser", args, { env: browserEnv });
}

try {
  await browser("set", "viewport", "900", "760");

  // 1. Capture the 3 static state screenshots from the real Worker renderer.
  for (const [route, file] of [
    ["/updates/tu_demo_questions", "interview-ui-questions.png"],
    ["/updates/tu_demo_unconfirmed", "interview-ui-unconfirmed.png"],
    ["/updates/tu_demo_pr_opened", "interview-ui-pr-opened.png"],
  ]) {
    await browser("open", `${base}${route}`);
    const { stdout: errs } = await browser("errors");
    if (errs.trim()) {
      throw new Error(`Browser JS errors on ${route}: ${errs.trim()}`);
    }
    await browser("screenshot", "--full", join(outDir, file));
  }

  // 2. Record the real end-to-end Interview UI walkthrough (validation error ->
  //    correction -> submission -> real UI_JS status polling -> PR opened).
  const videoPath = join(outDir, "interview-ui-walkthrough.webm");
  await browser("open", `${base}/updates/tu_demo_flow`);
  await browser("record", "restart", videoPath, "--fps", "15", "--cursor");
  await delay(600);

  // Select Yes for otel_tracing and submit an invalid linux_runner to show validation.
  await browser("check", 'input[name="otel_tracing"][value="true"]');
  await browser("fill", 'input[name="linux_runner"]', "invalid runner!");
  await delay(400);
  await browser("click", 'button[type="submit"].primary');
  await delay(1000);

  // Correct linux_runner and submit again; UI_JS polls /status (after 4s) and reloads to PR #42.
  await browser("fill", 'input[name="linux_runner"]', "ubuntu-latest");
  await delay(400);
  await browser("click", 'button[type="submit"].primary');
  await browser("wait", "--text", "Open Pull Request #42");
  await delay(1500);

  const { stdout: flowErrs } = await browser("errors");
  if (flowErrs.trim()) {
    throw new Error(`Browser JS errors during walkthrough: ${flowErrs.trim()}`);
  }
  await browser("record", "stop");
} finally {
  try {
    await browser("record", "stop");
  } catch {
    // ignore
  }
  try {
    await browser("close");
  } catch {
    // ignore
  }
  server.close();
}

console.log(
  "Captured Interview UI screenshots and walkthrough recording into public/docs/release/",
);
