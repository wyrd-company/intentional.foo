import { useState } from 'react';
import { destinations, ladder, type Rung } from './data';

const TAG = 'sample-cli@2.0.3';

type Step = { id: string; name: string; who: string; line: string; from: Rung; kind?: 'gate' };
const steps: Step[] = [
  { id: 'build', name: 'Build once', who: 'Your workflows', line: 'Your workflows build the release one time.', from: 'versioned' },
  { id: 'stage', name: 'Stage and test', who: 'The service', line: 'Smoke tests run against the very files that will ship.', from: 'versioned' },
  { id: 'gate', name: 'Approve', who: 'A person you trust', line: 'Production waits for one press in GitHub.', from: 'gated', kind: 'gate' },
  { id: 'publish', name: 'Publish', who: 'The service', line: 'The same build goes everywhere.', from: 'versioned' },
];

export default function Ladder() {
  const [rung, setRung] = useState<Rung>('gated');
  const [approved, setApproved] = useState(false);
  const [retried, setRetried] = useState(false);
  const idx = ladder.findIndex((l) => l.id === rung);
  const has = (r: Rung) => ladder.findIndex((l) => l.id === r) <= idx;
  const choose = (r: Rung) => { setRung(r); setApproved(false); setRetried(false); };
  const cur = ladder[idx];

  const published = !has('gated') || approved;
  type Row = { name: string; state: string; mark: 'done' | 'wait' | 'fail'; action?: { label: string; run: () => void } };
  const rows: Row[] = [
    { name: 'Build once', state: 'Built by your release workflow', mark: 'done' },
    { name: 'Stage and test', state: 'Passed against the files that will ship', mark: 'done' },
  ];
  if (has('proven')) rows.push({ name: 'Provenance', state: 'Recorded: commit 4f2a9c1, the workflow that built it, the checks it passed', mark: 'done' });
  if (has('gated')) rows.push(approved
    ? { name: 'Approve production', state: 'Approved', mark: 'done' }
    : { name: 'Approve production', state: 'Waiting for a person you trust', mark: 'wait', action: { label: 'Approve', run: () => setApproved(true) } });
  if (!published) rows.push({ name: 'Publish', state: 'Held until production is approved', mark: 'wait' });
  else {
    rows.push(retried
      ? { name: 'Publish to crates.io', state: 'Retried. Published and available', mark: 'done' }
      : { name: 'Publish to crates.io', state: 'Failed. Held here, nothing else restarted', mark: 'fail', action: { label: 'Re-run step', run: () => setRetried(true) } });
    rows.push({ name: 'Publish to the other four', state: 'Published and available', mark: 'done' });
  }

  return (
    <div className="l-frame">
      <fieldset className="l-ctl">
        <legend>Accountability level for this repository</legend>
        <div className="l-steps">
          {ladder.map((l, i) => (
            <label key={l.id} className={['l-rung', i <= idx ? 'is-in' : '', l.id === rung ? 'is-on' : ''].join(' ')} style={{ ['--i' as string]: i }}>
              <input type="radio" name="l-level" value={l.id} checked={l.id === rung} onChange={() => choose(l.id)} />
              <span className="l-word">{l.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="l-adds" aria-live="polite"><b>{cur.label}.</b> {cur.adds} {idx > 0 ? <span className="l-plus">Plus everything below it.</span> : null}</p>

      <section className="l-path" aria-labelledby="l-path-h">
        <h3 id="l-path-h" className="x-sr">The release path at {cur.label}</h3>
        <div className="l-track" style={{ ['--gate' as string]: has('gated') ? '1fr' : '0fr' }}>
          <div className="l-node is-shown">
            <div className="l-node-in l-tag">
              <span className="l-k">intentional tag</span>
              <code>{TAG}</code>
              <span className="l-line">Versions, changelog and a tag record anyone can verify.</span>
            </div>
          </div>
          {steps.map((s) => {
            const shown = has(s.from);
            return (
              <div key={s.id} className={['l-node', s.kind === 'gate' ? 'l-gate' : '', shown ? 'is-shown' : 'is-gone'].join(' ')} aria-hidden={!shown}>
                <div className="l-node-in">
                  <span className="l-k">{s.who}</span>
                  <b>{s.name}</b>
                  <span className="l-line">{s.line}</span>
                </div>
              </div>
            );
          })}
          <div className="l-dwrap">
          <p className="l-dhead">{has('tracked') ? 'Five destinations, each waited on until the package is available' : 'Five destinations'}</p>
          <ul className="l-dests" aria-label="Destinations">
            {destinations.map((d) => (
              <li key={d.id}>
                <b>{d.label}</b>
                <span className="l-line">{d.note}</span>
              </li>
            ))}
          </ul>
          </div>
        </div>
        <div className={has('tracked') ? 'l-rail is-shown' : 'l-rail'} aria-hidden={!has('tracked')}>
          <div><span className="l-rk">Tracked</span>The service follows every step above, from tag to publication. A failed step or a slow registry holds the release where you can see it.</div>
        </div>
        <div className={has('proven') ? 'l-rail l-rail-2 is-shown' : 'l-rail l-rail-2'} aria-hidden={!has('proven')}>
          <div><span className="l-rk">Proven</span>A record of who released what, from which commit and workflow, and what was checked along the way.</div>
        </div>
      </section>

      <section className="l-gh" aria-labelledby="l-gh-h">
        <h3 id="l-gh-h" className="l-gh-h">In GitHub, on the release commit</h3>
        {has('tracked') ? (
          <ul className="l-runs">
            {rows.map((r) => (
              <li key={r.name} className={`l-run is-${r.mark}`}>
                <span className="l-mark" aria-hidden="true" />
                <span className="x-sr">{r.mark === 'done' ? 'Done: ' : r.mark === 'fail' ? 'Failed: ' : 'Waiting: '}</span>
                <b>{r.name}</b>
                <span className="l-state">{r.state}</span>
                {r.action ? <button type="button" onClick={r.action.run}>{r.action.label}</button> : <span />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="l-quiet">Nothing to watch at Versioned: the tags are the record, and <code>intentional verify</code> checks them from Git alone. Climb to Tracked and each release's progress and recovery appear here.</p>
        )}
      </section>
    </div>
  );
}
