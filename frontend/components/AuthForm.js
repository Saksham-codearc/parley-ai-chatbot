import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import * as authService from '../services/authService';
import { isLoggedIn, setSession } from '../utils/auth';
import { applyTheme } from '../utils/theme';
import { resetSocket } from '../utils/socket';

export default function AuthForm({ mode }) {
  const router = useRouter();
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn()) router.replace('/chat');
  }, [router]);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = isRegister
        ? await authService.register(form)
        : await authService.login({ email: form.email, password: form.password });

      setSession(data.token, data.user);
      applyTheme(data.user.preferences?.theme || 'dawn');
      resetSocket();
      router.push('/chat');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <p className="label mb-4">{isRegister ? 'Access / 02' : 'Access / 01'}</p>
      <h1 className="font-display text-4xl font-semibold leading-[0.95] tracking-tight sm:text-5xl">
        {isRegister ? (
          <>
            Create your
            <br />
            <span className="italic text-ember">desk.</span>
          </>
        ) : (
          <>
            Back to the
            <br />
            <span className="italic text-ember">desk.</span>
          </>
        )}
      </h1>
      <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
        {isRegister
          ? 'One account keeps your conversations, preferences and feedback in one place.'
          : 'Sign in to pick up the thread, or start a fresh transmission.'}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {isRegister && (
          <label className="block">
            <span className="label mb-2 block">Name</span>
            <input
              className="field"
              name="name"
              value={form.name}
              onChange={update}
              placeholder="Saksham Rana"
              autoComplete="name"
              required
            />
          </label>
        )}

        <label className="block">
          <span className="label mb-2 block">Email</span>
          <input
            className="field"
            type="email"
            name="email"
            value={form.email}
            onChange={update}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label className="block">
          <span className="label mb-2 block">Password</span>
          <span className="relative block">
            <input
              className="field pr-16"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={update}
              placeholder="At least 6 characters"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted hover:text-ink"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        {error && (
          <div className="border border-ember bg-ember/10 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
            {error}
          </div>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Opening...' : isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/20 pt-4 text-xs text-muted">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em]">JWT session / 7 day expiry</span>
        <Link href={isRegister ? '/login' : '/register'} className="link-underline text-ink">
          {isRegister ? 'I already have an account' : 'Create an account'}
        </Link>
      </div>
    </div>
  );
}
