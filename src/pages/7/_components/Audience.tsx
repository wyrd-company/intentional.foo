import { useRef, useState } from 'react';
import CopyButton from './CopyButton';

const INSTALL = 'brew install wyrd-company/tools/intentional';
const PROMPT =
  'Install intentional (brew install wyrd-company/tools/intentional), then run `intentional skill` and follow it to prepare the next release of this repository. Do not commit or push unless I ask.';

const youSteps = [
  { cmd: 'intentional add --release-unit sample-library:minor \\\n  --message "Add a user-visible capability."', title: 'Say what the change means', body: 'When you make a change, you write a small intent file: which release unit, how big, and the changelog line. You commit it with the change.' },
  { cmd: 'intentional status', title: 'See the release before it happens', body: 'Pending intents, each unit’s current version from its tags, the next version, and any drift between manifests and tags.' },
  { cmd: 'intentional apply', title: 'Write the versions, once', body: 'Every manifest and changelog is updated in one planned operation, and the intents are consumed. Then you commit, the way you already do.' },
  { cmd: 'intentional tag --plan release-plan.json', title: 'Tag it, then verify it', body: 'Annotated tags record the release. Pushing and publishing stay with your CI. Anyone can run intentional verify later, offline.' },
];
const agentSteps = [
  { cmd: 'intentional skill', title: 'It reads the guide', body: 'The full workflow is embedded in the binary and prints as a SKILL.md, so the instructions always match the installed version.' },
  { cmd: 'intentional init', title: 'It sets up and declares', body: 'Initialization proposes release units with the evidence for each. Changes become intent files an agent can write without guessing your changelog format.' },
  { cmd: 'intentional status', title: 'It checks before it acts', body: 'Status shows what would be released. Apply can be previewed with a dry run, so the plan is reviewed before anything is written.' },
  { cmd: '# commit, push, publish', title: 'It stops where you say', body: 'Intentional never commits, pushes or publishes. The guide tells the agent to do those only when you have granted that authority.' },
];

const skill = `$ intentional skill
---
name: intentional
description: Operate Intentional's intent-driven polyglot versioning
  and release workflow safely. Use when an agent needs to initialize
  or adopt Intentional in a Git repository, author change intents...
---

# Operate Intentional

Use the installed \`intentional\` binary as the authority for its
supported command surface. Run \`intentional --help\` and the relevant
subcommand's \`--help\` before relying on flags not shown here.

## Preserve the authority boundary
...
Intentional may write its state, projected files, changelogs, and
annotated tags. It does not commit, push, publish packages, create
forge releases, or open pull requests.`;

export default function Audience() {
  const [mode, setMode] = useState<'you' | 'agent'>('you');
  const refs = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const modes = ['you', 'agent'] as const;
  const agent = mode === 'agent';
  const steps = agent ? agentSteps : youSteps;

  function onKey(e: React.KeyboardEvent, i: number) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = (i + 1) % 2;
      setMode(modes[next]);
      refs[next].current?.focus();
    }
  }

  return (
    <>
      <section className="a7-hero a7-wrap" aria-labelledby="hero-title">
        <div className="a7-toggle" role="tablist" aria-label="Who is reading">
          {modes.map((m, i) => (
            <button key={m} ref={refs[i]} role="tab" id={`tab-${m}`} aria-selected={mode === m} aria-controls="audience-panel" tabIndex={mode === m ? 0 : -1} onClick={() => setMode(m)} onKeyDown={(e) => onKey(e, i)}>
              {m === 'you' ? 'For you' : 'For your agent'}
            </button>
          ))}
        </div>
        <div id="audience-panel" role="tabpanel" aria-labelledby={`tab-${mode}`} className="a7-hero-grid">
          <div>
            <h1 id="hero-title" className="a7-h1">
              {agent ? <>Your agent can run the release. <em>Hand it the guide.</em></> : <>Say what a change means <em>when you make it.</em></>}
            </h1>
            <p className="a7-lead">
              {agent
                ? 'Intentional embeds a complete workflow guide for coding agents in every installed version. One command prints it as a ready-to-install SKILL.md, so the agent follows the same rules the CLI enforces, and never drifts from the version you run.'
                : 'Intentional is a release and versioning CLI for repositories that ship in more than one ecosystem. You declare each change’s effect as you make it. It works out the versions, writes your manifests and changelogs, and tags the release in Git. Commits, pushes and publishing stay yours.'}
            </p>
            {agent ? (
              <div className="a7-prompt">
                <div className="a7-prompt-head"><span>Paste this to your agent</span><CopyButton text={PROMPT} label="Copy prompt" /></div>
                <p>{PROMPT}</p>
              </div>
            ) : (
              <div className="a7-install">
                <code><span aria-hidden="true">$ </span>{INSTALL}</code>
                <CopyButton text={INSTALL} />
              </div>
            )}
            <p className="a7-links">
              <a href="/7/docs/">Read the get-started guide</a>
              <a href="https://github.com/wyrd-company/intentional">Source on GitHub</a>
              <a href="#release">Intentional Release: early preview</a>
            </p>
          </div>
          <div className="a7-stage">
            {agent ? (
              <figure>
                <figcaption><span className="a7-dots" aria-hidden="true" /> what the agent reads: <code>intentional skill</code> <span className="a7-note">(excerpt)</span></figcaption>
                <pre tabIndex={0}><code>{skill}</code></pre>
              </figure>
            ) : (
              <figure>
                <figcaption><span className="a7-dots" aria-hidden="true" /> <code>intentional add</code>, then <code>intentional status</code></figcaption>
                <img src="/brand/demo.gif" alt="Terminal recording: intentional add declares a change, then intentional status shows the pending release." width="800" height="500" />
              </figure>
            )}
          </div>
        </div>
      </section>

      <section className="a7-wrap a7-section" aria-labelledby="how-title">
        <p className="a7-eyebrow">{agent ? 'How your agent uses it' : 'How it works'}</p>
        <h2 id="how-title" className="a7-h2">{agent ? 'Same four moves, with a guide instead of a memory.' : 'Four moves, and the last one is yours.'}</h2>
        <ol className="a7-steps">
          {steps.map((s, i) => (
            <li key={s.title} className="a7-card">
              <span className="a7-num" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <pre><code>{s.cmd}</code></pre>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
