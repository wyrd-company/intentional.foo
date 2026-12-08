import { installTabs } from './data';
import { useTabs, CopyButton } from './Tabs';

export default function InstallTabs() {
  const { active, setActive, refs, onKeyDown } = useTabs(installTabs);
  const t = installTabs.find((x) => x.id === active)!;
  return (
    <div className="inst">
      <div role="tablist" aria-label="Install with" className="inst-tabs" onKeyDown={onKeyDown}>
        {installTabs.map((x) => (
          <button
            key={x.id}
            ref={(el) => { refs.current[x.id] = el; }}
            role="tab"
            id={`itab-${x.id}`}
            aria-selected={x.id === active}
            aria-controls="inst-panel"
            tabIndex={x.id === active ? 0 : -1}
            onClick={() => setActive(x.id)}
            className="inst-tab"
          >
            {x.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="inst-panel" aria-labelledby={`itab-${t.id}`} className="inst-panel">
        <div className="inst-cmd">
          <code><span aria-hidden="true">$ </span>{t.cmd}</code>
          <CopyButton text={t.cmd} />
        </div>
        <p>{t.hint}</p>
      </div>
    </div>
  );
}
