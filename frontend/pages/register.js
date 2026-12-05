import Head from 'next/head';
import Brand from '../components/Brand';
import AuthForm from '../components/AuthForm';

export default function RegisterPage() {
  return (
    <>
      <Head>
        <title>Create account — Parley</title>
      </Head>

      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden border-r border-ink bg-ink p-10 text-surface lg:flex lg:flex-col lg:justify-between">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(rgb(243 239 230 / 0.16) 1px, transparent 1px), linear-gradient(90deg, rgb(243 239 230 / 0.16) 1px, transparent 1px)',
              backgroundSize: '34px 34px'
            }}
          />
          <div className="pointer-events-none absolute -right-16 top-1/4 rotate-90 font-display text-[15rem] leading-none text-surface/5">
            P
          </div>

          <div className="relative">
            <Brand />
          </div>

          <div className="relative">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-acid">
              Make it yours
            </p>
            <h1 className="mt-5 font-display text-[clamp(4rem,8vw,7rem)] font-semibold leading-[0.8] tracking-[-0.05em]">
              Parley<span className="text-ember">.</span>
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-6 text-surface/70">
              Your account keeps the whole desk together: the conversations, the assistant name,
              the theme and the feedback you leave behind.
            </p>
          </div>

          <div className="relative flex items-center justify-between border-t border-surface/20 pt-5">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-surface/50">
              Account / Secure
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-surface/50">
              Est. 2026
            </span>
          </div>
        </aside>

        <main className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <Brand />
            </div>
            <AuthForm mode="register" />
          </div>
        </main>
      </div>
    </>
  );
}
