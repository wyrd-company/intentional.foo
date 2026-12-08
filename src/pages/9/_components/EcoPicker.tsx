import { useEffect, useRef, useState } from 'react';
import { ecosystems } from './data';

// The ecosystem names, set as large type, are the tabs. The manifest below is
// the artifact: only its version line moves, from the old version to the new.
export default function EcoPicker() {
  const [active, setActive] = useState(ecosystems[0].id);
  const [applied, setApplied] = useState(false);
  const [seen, setSeen] = useState(false);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const box = useRef<HTMLDivElement | null>(null);
  const eco = ecosystems.find((e) => e.id === active)!;

  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setApplied(true); return; }
    setApplied(false);
    const t = window.setTimeout(() => setApplied(true), 650);
    return () => window.clearTimeout(t);
  }, [active, seen]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = ecosystems.findIndex((x) => x.id === active);
    let n = i;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % ecosystems.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + ecosystems.length) % ecosystems.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = ecosystems.length - 1;
    else return;
    e.preventDefault();
    setActive(ecosystems[n].id);
    refs.current[ecosystems[n].id]?.focus();
  };

  const v = applied ? eco.to : eco.from;

  return (
    <div className="a9-eco" ref={box}>
      <div role="tablist" aria-label="Package ecosystem" className="a9-eco-names" onKeyDown={onKeyDown}>
        {ecosystems.map((e) => (
          <button
            key={e.id}
            ref={(el) => { refs.current[e.id] = el; }}
            role="tab"
            type="button"
            id={`a9-eco-${e.id}`}
            aria-selected={e.id === active}
            aria-controls="a9-eco-panel"
            tabIndex={e.id === active ? 0 : -1}
            onClick={() => setActive(e.id)}
          >
            {e.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="a9-eco-panel" aria-labelledby={`a9-eco-${eco.id}`} className="a9-artifact a9-file">
        <div className="a9-file-head">
          <code>{eco.file}</code>
          <code className="a9-file-cmd">$ intentional apply</code>
        </div>
        <pre className="a9-code" aria-label={`${eco.file} after intentional apply`}>
          {eco.lines.map((l, i) => {
            const isV = !eco.noFileChange && l.includes('{v}');
            const [pre, post] = l.split('{v}');
            return (
              <span key={`${eco.id}-${i}`} className={`a9-ln${isV ? ' is-v' : ''}${isV && applied ? ' is-on' : ''}`}>
                <span className="a9-no" aria-hidden="true">{i + 1}</span>
                <code>{isV ? <>{pre}<span className="a9-v">{v}</span>{post}</> : (l || ' ')}</code>
                {isV && <span className="a9-was" aria-hidden="true">{applied ? `was ${eco.from}` : ''}</span>}
              </span>
            );
          })}
        </pre>
        {eco.noFileChange && (
          <div className={`a9-gotag${applied ? ' is-on' : ''}`}>
            <code>$ intentional tag</code>
            <code className="a9-gotag-v">{applied ? eco.to : '…'}</code>
          </div>
        )}
        <p className="a9-file-note">
          <strong>{eco.noFileChange ? `No line changes. The tag ${eco.to} is the version.` : `${eco.from} becomes ${eco.to}.`}</strong> {eco.note}
        </p>
      </div>
    </div>
  );
}
