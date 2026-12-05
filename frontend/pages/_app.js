import Head from 'next/head';
import { Fraunces, Space_Mono } from 'next/font/google';
import '../styles/globals.css';

const display = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  style: ['normal', 'italic']
});

const mono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
  display: 'swap'
});

export default function App({ Component, pageProps }) {
  return (
    <div className={`${display.variable} ${mono.variable} min-h-screen`}>
      <Head>
        <title>Parley — AI conversation desk</title>
        <meta
          name="description"
          content="Parley is a real-time AI conversation desk with secure accounts, saved history, personalization and analytics."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <Component {...pageProps} />
    </div>
  );
}
