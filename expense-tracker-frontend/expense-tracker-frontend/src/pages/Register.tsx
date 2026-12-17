import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { User } from '../lib/types';
import AuthLayout from './AuthLayout';
import { safeNext } from '../lib/format';

export default function Register() {
  const { token, signIn } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const next = safeNext(params.get('next'));

  if (token) return <Navigate to={next} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters for your password.');
    setBusy(true);
    setError('');
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/register', { name, email, password });
      signIn(res.data.token, res.data.user);
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not create your account.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Every rupee." italic="Explained." blurb="Track your spending, ask questions in plain words, and plan the years ahead.">
      <section className="k-auth-card" aria-labelledby="reg-h">
        <h2 id="reg-h">Create your account</h2>
        <p className="k-sub">Free, and it takes a minute.</p>
        <form onSubmit={submit}>
          <label className="k-field">
            <span>Your name</span>
            <input className="k-input" autoComplete="given-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="k-field">
            <span>Email</span>
            <input className="k-input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="k-field">
            <span>Password</span>
            <input className="k-input" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            <small style={{ color: 'rgba(255,255,255,.6)' }}>At least 8 characters.</small>
          </label>
          {error && (
            <p className="k-alert k-alert-error" role="alert" style={{ margin: 0 }}>
              {error}
            </p>
          )}
          <button type="submit" className="k-btn k-btn-light k-press" disabled={busy}>
            {busy ? 'Creating…' : 'Start for free'}
          </button>
        </form>
        <p className="k-auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </AuthLayout>
  );
}
