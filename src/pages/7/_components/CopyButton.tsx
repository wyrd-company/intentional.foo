import { useState } from 'react';

type Props = { text: string; label?: string; copiedLabel?: string; className?: string };

export default function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', className = '' }: Props) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  }
  return (
    <button type="button" onClick={copy} className={`a7-copy ${className}`}>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        {done ? <path d="M3 8.5l3.2 3L13 4.5" /> : <><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" /></>}
      </svg>
      <span>{done ? copiedLabel : label}</span>
      <span className="sr-only" aria-live="polite">{done ? 'Copied to clipboard' : ''}</span>
    </button>
  );
}
