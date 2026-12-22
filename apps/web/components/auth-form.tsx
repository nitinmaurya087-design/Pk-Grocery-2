'use client';
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { loginSchema, registerSchema } from '@pk-groceries/shared';
import { API_BASE } from '@/lib/api';
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === 'register';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const form = new FormData(event.currentTarget);
    const values = isRegister
      ? {
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          phone: String(form.get('phone') ?? ''),
          password: String(form.get('password') ?? ''),
        }
      : {
          identifier: String(form.get('identifier') ?? ''),
          password: String(form.get('password') ?? ''),
        };
    const parsed = isRegister ? registerSchema.safeParse(values) : loginSchema.safeParse(values);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? 'Check your details.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(
        `${API_BASE}/api/v1/auth/${mode === 'register' ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-PK-Session': 'cookie' },
          credentials: 'include',
          body: JSON.stringify(parsed.data),
        },
      );
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const fieldErrors =
          result && typeof result === 'object' && 'fieldErrors' in result && result.fieldErrors
            ? Object.values(result.fieldErrors as Record<string, string[] | undefined>)
                .flat()
                .find((msg): msg is string => typeof msg === 'string' && msg.length > 0)
            : undefined;
        setMessage(
          fieldErrors ??
            (result && typeof result.message === 'string'
              ? result.message
              : isRegister
                ? 'We could not create your account.'
                : 'Invalid email/phone or password.'),
        );
        return;
      }
      sessionStorage.removeItem('pk-customer-token');
      window.location.assign('/cart');
    } catch {
      setMessage('Sign in is temporarily unavailable. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="wrap section" style={{ maxWidth: 520 }}>
      <Link href="/">← PK Groceries</Link>
      <form
        className="loginbox"
        onSubmit={submit}
        style={{ margin: '28px auto', boxShadow: '0 12px 45px #15271d0d' }}
      >
        <div className="brand">
          <span className="mark">PK</span> PK Groceries
        </div>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="sub">
          {isRegister
            ? 'Save your details for a quicker checkout.'
            : 'Sign in to view your cart and orders.'}
        </p>
        {isRegister && (
          <>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              required
              placeholder="e.g. Karan Kamal"
            />
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="e.g. john@example.com"
            />
            <label htmlFor="phone">Mobile number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="e.g. 9780419971"
            />
          </>
        )}
        {!isRegister && (
          <>
            <label htmlFor="identifier">Email or mobile number</label>
            <input
              id="identifier"
              name="identifier"
              autoComplete="username"
              required
              placeholder="e.g. john@example.com"
            />
          </>
        )}
        <label htmlFor="password">Password</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            minLength={isRegister ? 10 : 1}
            placeholder={isRegister ? 'At least 10 characters' : 'Your password'}
            style={{ flex: 1 }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            style={{
              width: 'auto',
              marginTop: 0,
              padding: '10px 14px',
              background: '#eef3ec',
              color: '#15271d',
              border: '1px solid #dce4dc',
            }}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {!isRegister && (
          <p className="hint" style={{ marginTop: 6, marginBottom: 4 }}>
            <Link href="/help">Forgot password? Get store assistance</Link>
          </p>
        )}
        <button disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>
        {message && (
          <p role="alert" className="error">
            {message}
          </p>
        )}
        <div className="auth-switch">
          <p className="hint" style={{ margin: '16px 0 8px' }}>
            {isRegister ? 'Already have an account?' : 'New to PK Groceries?'}
          </p>
          <Link className="auth-switch-btn" href={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Sign in to existing account' : 'Create an account'}
          </Link>
        </div>
      </form>
    </main>
  );
}
