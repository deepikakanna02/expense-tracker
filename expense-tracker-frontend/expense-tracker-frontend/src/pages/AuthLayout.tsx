import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function AuthLayout({ title, italic, blurb, children }: { title: string; italic: string; blurb: string; children: ReactNode }) {
  return (
    <div className="k-auth">
      <div className="k-auth-panel">
        <div className="k-auth-top">
          <Link to="/" className="k-serif" style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.03em' }}>
            Kosh
          </Link>
          <Link to="/" style={{ fontSize: 14, color: 'rgba(255,255,255,.78)' }}>
            ← Back to home
          </Link>
        </div>
        <main className="k-auth-body">
          <div className="k-auth-copy">
            <h1>
              {title}
              <br />
              <span className="k-it">{italic}</span>
            </h1>
            <p>{blurb}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
