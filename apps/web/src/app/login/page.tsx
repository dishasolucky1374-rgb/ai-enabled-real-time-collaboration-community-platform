'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface AuthResponse {
  token: string;
  user: { id: string; email: string; name: string; role: string };
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002/api';
      const response = await fetch(`${apiUrl}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, ...(mode === 'register' ? { name } : {}) }),
      });
      const result = await response.json() as AuthResponse | { message?: string };
      if (!response.ok || !('token' in result)) {
        const message = 'message' in result ? result.message : undefined;
        throw new Error(message ?? `Sign in failed (HTTP ${response.status}).`);
      }
      sessionStorage.setItem('gather-token', result.token);
      router.push('/');
      router.refresh();
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Could not sign in.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <p className="eyebrow">YOUR PEOPLE ARE HERE</p>
        <h1>{mode === 'register' ? 'Make yourself at home.' : 'Welcome back.'}</h1>
        <p className="auth-intro">One account, more thoughtful conversations.</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && <label>Your name<input autoComplete="name" maxLength={80} onChange={(event) => setName(event.target.value)} required value={name} /></label>}
          <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
          <label>Password<input autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={mode === 'register' ? 12 : 1} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" disabled={saving} type="submit">{saving ? 'One moment...' : mode === 'register' ? 'Create your account' : 'Sign in'} <span aria-hidden="true">↗</span></button>
        </form>
        <p className="auth-switch">
          {mode === 'register' ? 'Already part of the community?' : 'New around here?'}{' '}
          <button onClick={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }} type="button">
            {mode === 'register' ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        <Link className="back-link" href="/">← Back to the community</Link>
      </div>
    </div>
  );
}
