import Link from 'next/link';

export default function Brand({ compact = false, href = '/' }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-3">
      <span className="relative flex h-9 w-9 items-center justify-center border border-ink bg-ember text-night shadow-hard-sm transition-transform group-hover:-rotate-6">
        <span className="font-display text-xl font-black leading-none">P</span>
        <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 border border-ink bg-acid" />
      </span>
      {!compact && (
        <span className="font-mono text-sm font-bold uppercase tracking-[0.3em]">Parley</span>
      )}
    </Link>
  );
}
