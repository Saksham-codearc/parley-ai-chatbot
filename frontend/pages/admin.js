import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Brand from '../components/Brand';
import * as authService from '../services/authService';
import * as adminService from '../services/adminService';
import { clearSession, getToken } from '../utils/auth';
import { applyTheme, savedTheme } from '../utils/theme';
import { initials, shortDate } from '../utils/format';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAnalytics = async (quiet = false) => {
    if (quiet) setRefreshing(true);
    try {
      const analytics = await adminService.getAnalytics();
      setData(analytics);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      if (quiet) setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return undefined;
    }

    let alive = true;

    (async () => {
      try {
        const { user: current } = await authService.me();
        if (!alive) return;
        if (current.role !== 'admin') {
          router.replace('/chat');
          return;
        }

        setUser(current);
        applyTheme(current.preferences?.theme || savedTheme());
        const analytics = await adminService.getAnalytics();
        if (alive) setData(analytics);
      } catch {
        if (!alive) return;
        clearSession();
        router.replace('/login');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="border border-ink bg-panel px-6 py-4 shadow-hard">
          <p className="label">Opening analytics...</p>
        </div>
      </div>
    );
  }

  const maxDaily = Math.max(...(data?.daily || []).map((day) => day.count), 1);
  const maxRating = Math.max(...(data?.ratings || []).map((row) => row.count), 1);
  const totalWeek = (data?.daily || []).reduce((sum, day) => sum + day.count, 0);

  const stats = [
    { label: 'Members', value: data?.totals.users ?? 0, note: 'registered accounts' },
    { label: 'Conversations', value: data?.totals.conversations ?? 0, note: 'saved threads' },
    { label: 'Messages', value: data?.totals.messages ?? 0, note: 'user + assistant' },
    {
      label: 'Avg rating',
      value: data?.averageRating ? data.averageRating : '—',
      note: `${data?.totals.ratedMessages ?? 0} rated replies`
    }
  ];

  return (
    <>
      <Head>
        <title>Admin analytics — Parley</title>
      </Head>

      <div className="min-h-screen bg-surface">
        <header className="border-b border-ink bg-surface/85 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Brand href="/chat" />
            <div className="flex items-center gap-3">
              <span className="label hidden sm:inline">Admin desk</span>
              <Link href="/chat" className="btn-small bg-panel hover:bg-ink hover:text-surface">
                Back to chat
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-5 py-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label mb-3">Analytics / Live</p>
              <h1 className="font-display text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
                The room, in numbers.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                Usage, activity and response quality across the desk. Signed in as{' '}
                <span className="font-semibold text-ink">{user?.name}</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadAnalytics(true)}
              className="btn-ghost py-2.5"
              disabled={refreshing}
            >
              {refreshing ? 'Refreshing...' : 'Refresh data'}
            </button>
          </div>

          {error && (
            <div className="mb-5 border border-ember bg-ember/10 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={stat.label} className="border border-ink bg-panel p-5 shadow-hard">
                <div className="flex items-start justify-between">
                  <span className="label">{stat.label}</span>
                  <span className="font-mono text-[10px] text-ember">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-3 font-display text-5xl font-semibold leading-none">{stat.value}</p>
                <p className="mt-2 text-xs text-muted">{stat.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <section className="border border-ink bg-panel p-5 shadow-hard lg:col-span-2">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="label">Message activity</p>
                  <h2 className="font-display text-2xl font-semibold">Last 7 days</h2>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  Saved messages
                </span>
              </div>

              <div className="flex h-56 items-end gap-3 border-b border-ink pb-0">
                {(data?.daily || []).map((day) => (
                  <div key={day.date} className="flex h-full flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full border border-ink bg-ember transition-all"
                        style={{ height: `${Math.max(4, (day.count / maxDaily) * 100)}%` }}
                        title={`${day.count} messages`}
                      />
                    </div>
                    <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
                      {new Date(`${day.date}T00:00:00`).toLocaleDateString([], { weekday: 'short' })}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                <span>{totalWeek} messages this week</span>
                <span>Peak {maxDaily}</span>
              </div>
            </section>

            <section className="border border-ink bg-panel p-5 shadow-hard">
              <p className="label">Response ratings</p>
              <h2 className="font-display text-2xl font-semibold">What lands.</h2>

              <div className="mt-5 space-y-3">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const row = data?.ratings.find((item) => item.rating === rating);
                  const count = row?.count || 0;
                  return (
                    <div key={rating} className="flex items-center gap-3">
                      <span className="w-5 font-mono text-[10px] text-muted">{rating}★</span>
                      <div className="h-3 flex-1 border border-ink bg-surface">
                        <div
                          className="h-full bg-acid"
                          style={{ width: `${(count / maxRating) * 100}%` }}
                        />
                      </div>
                      <span className="w-5 text-right font-mono text-[10px] text-muted">{count}</span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-5 border-t border-ink/20 pt-4 text-xs leading-5 text-muted">
                Average score of{' '}
                <span className="font-semibold text-ink">
                  {data?.averageRating ? data.averageRating : '—'}
                </span>{' '}
                from {data?.totals.ratedMessages ?? 0} rated replies.
              </p>
            </section>

            <section className="border border-ink bg-panel shadow-hard lg:col-span-2">
              <div className="flex items-center justify-between border-b border-ink p-5">
                <div>
                  <p className="label">Newest members</p>
                  <h2 className="font-display text-2xl font-semibold">Who joined.</h2>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  Latest 6
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink/20">
                      <th className="label px-5 py-3">Name</th>
                      <th className="label px-5 py-3">Email</th>
                      <th className="label px-5 py-3">Role</th>
                      <th className="label px-5 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recentUsers || []).map((member) => (
                      <tr key={member.id} className="border-b border-ink/10 last:border-0">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-ink bg-ember font-mono text-[9px] font-bold text-night">
                              {initials(member.name)}
                            </span>
                            <span className="font-medium">{member.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted">{member.email}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`border border-ink px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] ${
                              member.role === 'admin' ? 'bg-acid text-night' : 'bg-surface'
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-muted">{shortDate(member.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="border border-ink bg-ink p-5 text-surface shadow-hard">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-surface/50">
                System
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Desk status.</h2>
              <ul className="mt-5 space-y-3 text-xs">
                {[
                  ['Auth', 'JWT active'],
                  ['Realtime', 'Socket.io'],
                  ['Storage', 'MongoDB / local'],
                  ['AI', 'OpenAI + fallback']
                ].map(([label, value]) => (
                  <li
                    key={label}
                    className="flex items-center justify-between border-b border-surface/15 pb-2 last:border-0"
                  >
                    <span className="text-surface/60">{label}</span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-acid">
                      {value}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
