import { useState } from 'react';
import { bump, levels, manifests, messages, units, type Level } from './data';

const fmtUnit = (id: string) => units.find((u) => u.id === id)!;

export default function Bump() {
  const [level, setLevel] = useState<Level>('minor');
  const [picked, setPicked] = useState<string[]>(units.map((u) => u.id));
  const on = (id: string) => picked.includes(id);
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? (p.length > 1 ? p.filter((x) => x !== id) : p) : units.map((u) => u.id).filter((x) => x === id || p.includes(x))));

  const next = (id: string) => {
    const u = fmtUnit(id);
    return on(id) ? bump(u.version, level) : u.version;
  };
  const chosen = units.filter((u) => on(u.id));
  const summary = `${level} change to ${chosen.map((u) => `${u.id}, ${u.version} to ${bump(u.version, level)}`).join('; ')}.`;

  return (
    <div className="b-frame">
      <div className="b-ctl">
        <fieldset className="b-units">
          <legend>Release units in the intent</legend>
          <div className="b-units-row">
            {units.map((u) => {
              const last = on(u.id) && picked.length === 1;
              return (
                <label key={u.id} className={on(u.id) ? 'b-chip is-on' : 'b-chip'}>
                  <input type="checkbox" checked={on(u.id)} onChange={() => toggle(u.id)} aria-describedby={last ? 'b-last' : undefined} />
                  <span className="b-box" aria-hidden="true" />
                  <code>{u.id}</code>
                </label>
              );
            })}
          </div>
          <span id="b-last" className="x-sr">An intent names at least one release unit.</span>
        </fieldset>
        <fieldset className="b-levels">
          <legend>This change is a</legend>
          <div className="b-opts">
            {levels.map((l) => (
              <label key={l} className={l === level ? 'b-opt is-on' : 'b-opt'}>
                <input type="radio" name="b-level" value={l} checked={l === level} onChange={() => setLevel(l)} />
                <span className="b-word">{l}</span>
                <span className="b-to"><span className="b-from">1.4.0</span> <span aria-hidden="true">→</span><span className="x-sr"> to </span> {bump('1.4.0', l)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="x-sr" aria-live="polite">{summary}</p>

      <div className="b-pair">
        <section className="b-cell" aria-labelledby="b-h-add">
          <h3 id="b-h-add" className="b-h"><code>intentional add</code><span>writes the intent with the change</span></h3>
          <pre className="b-intent"><code>{'---\n'}{chosen.map((u) => (
            <span key={u.id}>{u.id}: <mark>{level}</mark>{'\n'}</span>
          ))}{'---\n\n'}{messages[level]}</code></pre>
          <p className="b-note">One small Markdown file in <code>.intentional/intents/</code>, committed with the change it describes, by the person who made it.</p>
        </section>
        <section className="b-cell" aria-labelledby="b-h-status">
          <h3 id="b-h-status" className="b-h"><code>intentional status</code><span>previews every next version</span></h3>
          <table className="b-status">
            <thead><tr><th scope="col">Release unit</th><th scope="col">Now</th><th scope="col">Next</th><th scope="col">Writes to</th></tr></thead>
            <tbody>
              {units.map((u) => (
                <tr key={u.id} className={on(u.id) ? '' : 'is-off'}>
                  <th scope="row"><code>{u.id}</code></th>
                  <td><code>{u.version}</code></td>
                  <td><code className={on(u.id) ? 'b-hl' : ''}>{on(u.id) ? bump(u.version, level) : 'no intent'}</code></td>
                  <td>{u.kind}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="b-note">A release unit is what versions together: one version, one changelog, one primary tag, projected into one manifest, several, or none. Nothing has been written yet.</p>
        </section>
      </div>

      <section className="b-apply" aria-labelledby="b-h-apply">
        <h3 id="b-h-apply" className="b-h"><code>intentional apply</code><span>writes eight manifests in one planned operation. Only the version line moves.</span></h3>
        <ul className="b-grid">
          {manifests.map((m) => {
            const u = fmtUnit(m.unit);
            const active = on(m.unit);
            const v = next(m.unit);
            return (
              <li key={m.id} className={active ? 'b-m' : 'b-m is-off'}>
                <div className="b-m-head">
                  <span className="b-m-eco">{m.label}</span>
                  <code className="b-m-file">{m.file}</code>
                </div>
                {m.lines.length ? (
                  <pre className="b-m-body"><code>{m.lines.map((l, i) => {
                    if (!l.includes('{v}')) return <span key={i} className="b-ln">{l || ' '}{'\n'}</span>;
                    const [a, b] = l.split('{v}');
                    return (
                      <span key={i} className="b-ln b-ln-v">{a}<span key={v} className={active ? 'b-ver is-new' : 'b-ver'}>{v}</span>{b}{'\n'}</span>
                    );
                  })}</code></pre>
                ) : (
                  <div className="b-m-body b-m-go">
                    <p>No file to write. The tag is the version.</p>
                    <code key={v} className={active ? 'b-ver b-go-tag is-new' : 'b-ver b-go-tag'}>{u.tag(v)}</code>
                    {active && level === 'major' ? <p className="b-go-v2">From v2, Go also expects <code>/v2</code> at the end of the module path in <code>go.mod</code>. That edit is part of your breaking change; <code>apply</code> leaves the file alone.</p> : null}
                  </div>
                )}
                <div className="b-m-foot">
                  <code>{m.unit}</code>
                  <span>{active ? <><span className="x-sr">changed from </span><s>{u.version}</s> <span aria-hidden="true">→</span><span className="x-sr"> to </span> <b>{v}</b></> : 'unchanged, not in this intent'}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="b-cell b-logcell" aria-labelledby="b-h-log">
        <h3 id="b-h-log" className="b-h"><code>apply</code><span>also writes one changelog entry per unit. Then you commit; <code>intentional</code> never commits, pushes or publishes.</span></h3>
        <div className="b-logs">
          {chosen.map((u) => (
            <pre key={u.id + level} className="b-log"><code><span className="b-log-unit">{u.id} changelog</span>{'\n'}## {bump(u.version, level)}{'\n\n'}- {messages[level]}</code></pre>
          ))}
        </div>
      </section>
      <section className="b-cell b-tagcell" aria-labelledby="b-h-tag">
        <h3 id="b-h-tag" className="b-h"><code>intentional tag</code><span>records the release as annotated tags</span></h3>
        <ul className="b-tags">
          {chosen.map((u) => (
            <li key={u.id + level}><code>{u.tag(bump(u.version, level))}</code></li>
          ))}
        </ul>
        <p className="b-note">Each tag binds the version, its commit, the <code>intentional</code> version and the plan digest. Anyone can check the release later with <code>intentional verify</code>, offline, from Git alone.</p>
      </section>
    </div>
  );
}
