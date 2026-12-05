import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Brand from '../components/Brand';
import { isLoggedIn } from '../utils/auth';

const features = [
  {
    number: '01',
    title: 'JWT authentication',
    text: 'Sign up, sign in and keep a secure session. Passwords are hashed and every token has an expiry.'
  },
  {
    number: '02',
    title: 'Live socket chat',
    text: 'Messages and AI replies arrive through Socket.io. No refresh, no waiting for the page to catch up.'
  },
  {
    number: '03',
    title: 'AI-powered replies',
    text: 'OpenAI GPT handles the conversation, with a local reply engine so the desk still works without a key.'
  },
  {
    number: '04',
    title: 'Persistent history',
    text: 'Every thread is saved and listed in the archive. Reopen an old conversation whenever you need it.'
  },
  {
    number: '05',
    title: 'Personalization',
    text: 'Rename the assistant, switch between two themes and choose a casual, professional or creative tone.'
  },
  {
    number: '06',
    title: 'Admin analytics',
    text: 'A separate desk for usage totals, message activity, response ratings and the newest members.'
  }
];

const steps = [
  { number: '01', title: 'Sign in', text: 'Create an account or return to your existing session.' },
  { number: '02', title: 'Send a message', text: 'Pick a conversation and write what is on your mind.' },
  { number: '03', title: 'Get a reply', text: 'The assistant answers live while the thread is saved.' },
  { number: '04', title: 'Come back', text: 'Open the archive later and continue exactly where you stopped.' }
];

const stack = ['Next.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Socket.io', 'OpenAI'];

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    setSignedIn(isLoggedIn());
  }, []);

  return (
    <>
      <Head>
        <title>Parley — AI conversation desk</title>
      </Head>

      <header className="sticky top-0 z-30 border-b border-ink/20 bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Brand />
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="label transition-colors hover:text-ink">
              Features
            </a>
            <a href="#flow" className="label transition-colors hover:text-ink">
              How it works
            </a>
            <a href="#stack" className="label transition-colors hover:text-ink">
              Stack
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link href="/chat" className="btn-primary py-2.5">
                Open console
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-small hidden bg-surface hover:bg-ink hover:text-surface sm:inline-flex">
                  Sign in
                </Link>
                <Link href="/register" className="btn-primary py-2.5">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-ink">
        <div className="pointer-events-none absolute right-6 top-28 hidden rotate-90 font-mono text-[10px] uppercase tracking-[0.5em] text-muted lg:block">
          Signal / Noise
        </div>

        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-3 border border-ink bg-panel px-3 py-1.5 shadow-hard-sm">
              <span className="h-2 w-2 animate-pulse bg-ember" />
              <span className="font-mono text-[9px] uppercase tracking-[0.22em]">
                Live AI conversation desk
              </span>
            </div>

            <h1 className="font-display text-[clamp(3.4rem,9vw,7.4rem)] font-semibold leading-[0.82] tracking-[-0.045em]">
              Talk to
              <br />
              <span className="italic text-ember">something</span>
              <br />
              that talks back.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-7 text-muted">
              Parley is a real-time conversation workspace. Sign in, send a thought, and watch the
              answer arrive over a live socket. Every thread is saved, rated and ready to reopen.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={signedIn ? '/chat' : '/register'} className="btn-primary">
                {signedIn ? 'Return to the desk' : 'Start a conversation'}
              </Link>
              <a href="#features" className="btn-ghost">
                See what it does
              </a>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-3 border-t border-ink/20 pt-5">
              {['JWT secured', 'Socket.io live', 'GPT-ready'].map((item) => (
                <div key={item}>
                  <span className="mb-1 block h-1.5 w-6 bg-ember" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:ml-auto lg:rotate-2">
              <div className="absolute -left-3 -top-3 h-full w-full border border-ink bg-acid" />
              <div className="relative border border-ink bg-panel shadow-hard-lg">
                <div className="flex items-center justify-between border-b border-ink px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 bg-ember" />
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                      Transmission 004
                    </span>
                  </div>
                  <span className="label">Live</span>
                </div>

                <div className="space-y-4 p-4">
                  <div className="ml-auto max-w-[82%] border border-ink bg-ember px-3 py-2 text-xs leading-5 text-night shadow-hard-sm">
                    I have an idea but I cannot make it sound right.
                  </div>
                  <div className="max-w-[88%] border border-ink bg-surface px-3 py-2 text-xs leading-5">
                    Start with the version you would say out loud. We can shape it after the thought
                    is on the page.
                  </div>
                  <div className="max-w-[88%] border border-ink bg-surface px-3 py-2 text-xs leading-5">
                    What is the one detail you do not want to lose?
                  </div>
                  <div className="flex w-fit items-center gap-1.5 border border-ink bg-surface px-3 py-2">
                    <span className="h-1.5 w-1.5 animate-blink bg-ink" />
                    <span className="h-1.5 w-1.5 animate-blink bg-ink" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 animate-blink bg-ink" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>

                <div className="border-t border-ink p-3">
                  <div className="flex items-center justify-between border border-ink bg-surface px-3 py-2">
                    <span className="text-[11px] text-muted">Write a message...</span>
                    <span className="font-mono text-[10px]">→</span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 rotate-3 border border-ink bg-acid px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-night shadow-hard-sm">
                Saved to archive
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b border-ink bg-ink py-3 text-surface">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 items-center gap-8 px-4 font-mono text-[10px] uppercase tracking-[0.24em]"
            >
              <span>Real-time replies</span>
              <span className="text-ember">◆</span>
              <span>Chat history</span>
              <span className="text-acid">◆</span>
              <span>Personalization</span>
              <span className="text-ember">◆</span>
              <span>Response ratings</span>
              <span className="text-acid">◆</span>
              <span>Admin analytics</span>
              <span className="text-ember">◆</span>
            </div>
          ))}
        </div>
      </div>

      <section id="features" className="border-b border-ink">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="label mb-4">Capabilities / 06</p>
              <h2 className="font-display text-5xl font-semibold leading-[0.95] tracking-tight sm:text-6xl">
                Everything a conversation needs.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-6 text-muted">
                The front end, the live layer and the archive are built as one loop, so nothing gets
                lost between a message and its answer.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {features.map((feature) => (
                <article
                  key={feature.number}
                  className="group border border-ink bg-panel p-5 transition-all hover:-translate-y-1 hover:shadow-hard"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <span className="font-mono text-[10px] font-bold text-ember">{feature.number}</span>
                    <span className="font-mono text-lg transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold leading-tight">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="flow" className="border-b border-ink bg-panel/60">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label mb-3">How it works</p>
              <h2 className="font-display text-5xl font-semibold leading-none tracking-tight">
                Four moves, one thread.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-muted">
              From the first sign-in to the last saved reply, the path stays short.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="border-t-2 border-ink pt-4">
                <span className="font-display text-4xl font-semibold text-ember">{step.number}</span>
                <h3 className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.16em]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="stack" className="border-b border-ink">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="label">Under the hood</p>
            <div className="flex flex-wrap gap-2">
              {stack.map((item) => (
                <span
                  key={item}
                  className="border border-ink bg-panel px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink text-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-[2fr_1fr] lg:items-end">
          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.24em] text-acid">
              Open the desk
            </p>
            <h2 className="font-display text-5xl font-semibold leading-[0.9] tracking-tight sm:text-6xl">
              Your next idea is one message away.
            </h2>
          </div>
          <div>
            <p className="mb-5 text-sm leading-6 text-surface/70">
              Bring a question, a draft or a half-formed thought. The assistant will meet you there.
            </p>
            <Link href={signedIn ? '/chat' : '/register'} className="btn-primary">
              {signedIn ? 'Continue the thread' : 'Create an account'}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <Brand />
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            AI chat bot / Next.js + Express + MongoDB
          </p>
          <div className="flex gap-4 text-xs">
            <Link href="/login" className="link-underline text-ink">
              Sign in
            </Link>
            <Link href="/register" className="link-underline text-ink">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
