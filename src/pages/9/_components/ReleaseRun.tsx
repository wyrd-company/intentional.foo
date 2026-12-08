import { useEffect, useRef, useState } from 'react';

// A release as GitHub shows it on the commit: held for approval, then
// publishing, with one destination failing and being re-run on its own.
type S = 'done' | 'waiting' | 'running' | 'failed' | 'queued';
const steps = [
  { id: 'build', label: 'Build once' },
  { id: 'stage', label: 'Stage and test' },
  { id: 'approve', label: 'Approve production' },
  { id: 'gh', label: 'Publish: GitHub Releases' },
  { id: 'crates', label: 'Publish: crates.io' },
  { id: 'npm', label: 'Publish: npm' },
  { id: 'brew', label: 'Publish: Homebrew tap' },
  { id: 'action', label: 'Publish: Action major tag' },
];
const initial: S[] = ['done', 'done', 'waiting', 'queued', 'queued', 'queued', 'queued', 'queued'];
const word: Record<S, string> = { done: 'Done', waiting: 'Waiting for you', running: 'Running', failed: 'Failed, held', queued: 'Not started' };

export default function ReleaseRun() {
  const [st, setSt] = useState<S[]>(initial);
  const failedOnce = useRef(false);

  useEffect(() => {
    const r = st.indexOf('running');
    if (r < 0) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => {
      setSt((prev) => {
        const n = [...prev];
        if (steps[r].id === 'crates' && !failedOnce.current) { failedOnce.current = true; n[r] = 'failed'; return n; }
        n[r] = 'done';
        if (r + 1 < n.length) n[r + 1] = 'running';
        return n;
      });
    }, reduce ? 120 : 850);
    return () => window.clearTimeout(t);
  }, [st]);

  const waiting = st.indexOf('waiting');
  const failed = st.indexOf('failed');
  const running = st.indexOf('running');
  const finished = st.every((s) => s === 'done');

  let status = '';
  let action = '';
  if (waiting >= 0) { status = 'Staged and tested. Waiting for a person to approve production.'; action = 'Approve'; }
  else if (failed >= 0) { status = `${steps[failed].label.replace('Publish: ', '')} failed. The release is held there; nothing else starts over.`; action = 'Re-run this step'; }
  else if (running >= 0) { status = `${steps[running].label}. Waiting until it is really available.`; action = 'Running…'; }
  else if (finished) { status = 'Released. The same build, everywhere, from one tag.'; action = 'Start again'; }

  const onAction = () => {
    if (waiting >= 0) setSt((p) => p.map((s, i) => (i === waiting ? 'done' : i === waiting + 1 ? 'running' : s)));
    else if (failed >= 0) setSt((p) => p.map((s, i) => (i === failed ? 'running' : s)));
    else if (finished) { failedOnce.current = false; setSt(initial); }
  };
  const busy = running >= 0;

  return (
    <div className="a9-artifact a9-checks">
      <div className="a9-checks-head">
        <span><b>Intentional Release</b> <code>sample-cli@2.0.3</code></span>
        <code>on commit 4f2a9c1</code>
      </div>
      <ol className="a9-checks-list">
        {steps.map((s, i) => (
          <li key={s.id} className={`is-${st[i]}`}>
            <span className="a9-ck-mark" aria-hidden="true" />
            <span className="a9-ck-label">{s.label}</span>
            <span className="a9-ck-state">{word[st[i]]}</span>
          </li>
        ))}
      </ol>
      <div className="a9-checks-foot">
        <p role="status" aria-live="polite">{status}</p>
        <button type="button" onClick={busy ? undefined : onAction} aria-disabled={busy}>{action}</button>
      </div>
    </div>
  );
}
