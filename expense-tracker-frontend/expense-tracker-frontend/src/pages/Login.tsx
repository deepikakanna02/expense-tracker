import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { safeNext } from '../lib/format';
import type { User } from '../lib/types';
import AuthLayout from './AuthLayout';


export default function Login() {
  const { token, signIn } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const next = safeNext(params.get('next'));

  if (token) return <Navigate to={next} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
      signIn(res.data.token, res.data.user);
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not log in.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome" italic="back." blurb="Your month is waiting, already added up.">
      <section className="k-auth-card" aria-labelledby="login-h">
        <h2 id="login-h">Log in</h2>
        <p className="k-sub">Use the email you signed up with.</p>
        <form onSubmit={submit}>
          <label className="k-field">
            <span>Email</span>
            <input className="k-input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="k-field">
            <span>Password</span>
            <input className="k-input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && (
            <p className="k-alert k-alert-error" role="alert" style={{ margin: 0 }}>
              {error}
            </p>
          )}
          <button type="submit" className="k-btn k-btn-light k-press" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <p className="k-auth-switch">
          New to Kosh? <Link to={`/register${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>Create an account</Link>
        </p>
      </section>
    </AuthLayout>
  );
}
