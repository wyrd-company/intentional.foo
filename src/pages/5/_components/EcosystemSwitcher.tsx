import { ecosystems } from './data';
import { useTabs, CopyButton } from './Tabs';

export default function EcosystemSwitcher() {
  const { active, setActive, refs, onKeyDown } = useTabs(ecosystems);
  const a5eco = ecosystems.find((e) => e.id === active)!;
  const render = (v: string) => a5eco.lines.map((l) => l.replace('{v}', v));
  const before = render(a5eco.from);
  const after = render(a5eco.to);

  const pane = (label: string, lines: string[], kind: 'before' | 'after') => (
    <div className="pane">
      <div className="pane-head">{label}</div>
      <pre aria-label={`${a5eco.file} ${label}`}>
        {lines.map((l, i) => {
          const changed = !a5eco.noFileChange && a5eco.lines[i].includes('{v}');
          const cls = changed ? (kind === 'before' ? 'ln del' : 'ln add') : 'ln';
          const mark = changed ? (kind === 'before' ? '-' : '+') : ' ';
          return (
            <code key={i} className={cls}>
              <span className="mk" aria-hidden="true">{mark}</span>
              <span className="sr-only">{changed ? (kind === 'before' ? 'removed: ' : 'added: ') : ''}</span>
              {l || ' '}
            </code>
          );
        })}
      </pre>
    </div>
  );

  return (
    <div className="a5eco" style={{ ['--tint' as string]: a5eco.tint, ['--accent' as string]: a5eco.accent, ['--ink' as string]: a5eco.ink }}>
      <div role="tablist" aria-label="Package ecosystem" className="eco-tabs" onKeyDown={onKeyDown}>
        {ecosystems.map((e) => (
          <button
            key={e.id}
            ref={(el) => { refs.current[e.id] = el; }}
            role="tab"
            id={`tab-${e.id}`}
            aria-selected={e.id === active}
            aria-controls="eco-panel"
            tabIndex={e.id === active ? 0 : -1}
            onClick={() => setActive(e.id)}
            className="eco-tab"
            style={{ ['--t' as string]: e.tint, ['--a' as string]: e.accent, ['--i' as string]: e.ink }}
          >
            <span className="dot" aria-hidden="true" />
            {e.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="eco-panel" aria-labelledby={`tab-${a5eco.id}`} className="eco-panel">
        <div className="eco-bar">
          <code className="file">{a5eco.file}</code>
          <span className="cmd">
            <code>intentional apply</code>
            <span className="ver"><s>{a5eco.from}</s> <span aria-hidden="true">→</span><span className="sr-only"> to </span> <b>{a5eco.to}</b></span>
          </span>
        </div>
        <div className="panes">
          {pane('Before', before, 'before')}
          {pane('After', after, 'after')}
        </div>
        {a5eco.noFileChange ? (
          <div className="tagline">
            <span className="tag-k">After tag</span>
            <code>git tag -l -n1 {a5eco.to}</code>
            <code className="tag-v">{a5eco.to}  Intentional tag record</code>
          </div>
        ) : null}
        <p className="eco-note">{a5eco.note}</p>
      </div>
    </div>
  );
}
