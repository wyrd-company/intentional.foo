import { useState } from 'react';

export default function EarlyPreview({ id = 'preview' }: { id?: string }) {
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState('');
  return (
    <div className="a7-preview">
      {done ? (
        <p className="a7-thanks" role="status">Thanks. We have noted {email} for the Intentional Release early preview.</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
        >
          <label htmlFor={`${id}-email`}>Email address</label>
          <div className="a7-preview-row">
            <input id={`${id}-email`} name="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit">Join the early preview</button>
          </div>
        </form>
      )}
    </div>
  );
}
