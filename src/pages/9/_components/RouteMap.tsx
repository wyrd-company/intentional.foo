import { useRef, useState } from 'react';

// The five destinations as large type. Choosing one draws its route from the
// one tag, station by station, down to that destination.
const TAG = 'sample-cli@2.0.3';
const built = 'Built once, by your own workflows';
const staged = 'Staged and tested';
const stagedPkg = 'Tested from the very file that will be published';
const approve = 'Approved for production by a person you trust (at Gated)';

const dests = [
  { id: 'gh', label: 'GitHub Releases', stations: [built, staged, approve, `The staged build is attached to the release for ${TAG}`] },
  { id: 'crates', label: 'crates.io', stations: [built, stagedPkg, approve, 'Published to crates.io', 'Held until the crate is really available to install'] },
  { id: 'npm', label: 'npm', stations: [built, stagedPkg, approve, 'Published to npm', 'Held until the package is really available to install'] },
  { id: 'brew', label: 'Homebrew tap', stations: [built, staged, approve, 'The same build goes to your tap', 'brew install gets what staging tested'] },
  { id: 'action', label: 'Action major tag', stations: [built, staged, approve, 'The floating major tag v2 moves to this release'] },
];

export default function RouteMap() {
  const [active, setActive] = useState(dests[0].id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cur = dests.find((d) => d.id === active)!;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = dests.findIndex((d) => d.id === active);
    let n = i;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % dests.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + dests.length) % dests.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = dests.length - 1;
    else return;
    e.preventDefault();
    setActive(dests[n].id);
    refs.current[dests[n].id]?.focus();
  };

  return (
    <div className="a9-route" id="a9-route">
      <p className="a9-bigtag"><span className="a9-sr">The tag </span><code>{TAG}</code></p>
      <div className="a9-route-grid">
        <div className="a9-dests" role="tablist" aria-label="Destination" aria-orientation="vertical" onKeyDown={onKeyDown}>
          {dests.map((d) => (
            <button
              key={d.id}
              ref={(el) => { refs.current[d.id] = el; }}
              role="tab"
              type="button"
              id={`a9-dest-${d.id}`}
              aria-selected={d.id === active}
              aria-controls="a9-route-panel"
              tabIndex={d.id === active ? 0 : -1}
              onClick={() => setActive(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div id="a9-route-panel" role="tabpanel" aria-labelledby={`a9-dest-${cur.id}`} className="a9-route-panel">
          <ol className="a9-stations" key={cur.id}>
            <li className="a9-st a9-st-tag" style={{ ['--i' as string]: 0 }}><code>{TAG}</code> is tagged</li>
            {cur.stations.map((s, i) => (
              <li key={s} className="a9-st" style={{ ['--i' as string]: i + 1 }}>{s}</li>
            ))}
            <li className="a9-st a9-st-end" style={{ ['--i' as string]: cur.stations.length + 1 }}>{cur.label}</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
