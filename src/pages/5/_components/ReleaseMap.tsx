import { useTabs } from './Tabs';

const dests = [
  { id: 'gh', label: 'GitHub Releases', sub: 'release page', c: '#ece9fd', a: '#4338ca', note: 'The staged build is attached to the release for the tag.' },
  { id: 'crates', label: 'crates.io', sub: 'Cargo', c: '#fdeedd', a: '#b45309', note: 'The crate is tested from the very file that will be published, then published.' },
  { id: 'npm', label: 'npm', sub: 'registry', c: '#fde9e7', a: '#c53030', note: 'The package is tested from the very file that will be published, then published.' },
  { id: 'brew', label: 'Homebrew tap', sub: 'brew install', c: '#dff4f4', a: '#0e7490', note: 'Your tap gets the same build, so brew users install what staging tested.' },
  { id: 'action', label: 'Action major tag', sub: 'v2', c: '#e6f3df', a: '#2f6b2a', note: 'The floating major version tag of a GitHub Action moves to the new release.' },
];
const steps = ['Build once', 'Stage and test', 'Approve (Gated)', 'Publish everywhere'];

export default function ReleaseMap() {
  const { active, setActive, refs, onKeyDown } = useTabs(dests);
  const cur = dests.find((d) => d.id === active)!;
  return (
    <div className="a5rm" style={{ ['--a' as string]: cur.a, ['--t' as string]: cur.c }}>
      <div className="rm-grid">
        <div className="rm-src">
          <p className="rm-k">One tag</p>
          <code className="rm-tag">sample-cli@2.0.3</code>
          <ol className="rm-steps">
            {steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
        <svg className="rm-arrow" viewBox="0 0 60 200" aria-hidden="true" preserveAspectRatio="none">
          {dests.map((d, i) => (
            <path key={d.id} d={`M0 100 C30 100 30 ${20 + i * 40} 58 ${20 + i * 40}`} fill="none" stroke={d.a} strokeWidth={d.id === active ? 3.5 : 1.5} opacity={d.id === active ? 1 : 0.35} />
          ))}
        </svg>
        <div className="rm-dests" role="tablist" aria-label="Destinations" aria-orientation="vertical" onKeyDown={onKeyDown}>
          {dests.map((d) => (
            <button
              key={d.id}
              role="tab"
              type="button"
              id={`rm-tab-${d.id}`}
              aria-selected={d.id === active}
              aria-controls="rm-panel"
              tabIndex={d.id === active ? 0 : -1}
              ref={(el) => { refs.current[d.id] = el; }}
              onClick={() => setActive(d.id)}
              className="rm-dest"
              style={{ ['--a' as string]: d.a, ['--t' as string]: d.c }}
            >
              <span className="dot" />
              <span className="rm-name">{d.label}</span>
              <span className="rm-sub">{d.sub}</span>
            </button>
          ))}
        </div>
      </div>
      <div id="rm-panel" role="tabpanel" aria-labelledby={`rm-tab-${active}`} className="rm-panel">
        <p><strong>{cur.label}.</strong> {cur.note} Release waits until the package is really available to the people who install it.</p>
      </div>
    </div>
  );
}
