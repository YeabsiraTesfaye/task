import Link from 'next/link';

interface HeaderProps {
  title: string;
  description?: string;
  backHref?: string;
}

export function Header({ title, description, backHref }: HeaderProps) {
  return (
    <header className="px-6 md:px-8 py-5 border-b border-canvas-warm bg-white shrink-0">
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors mb-2"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to dashboard
        </Link>
      )}
      <h1 className="font-display text-xl font-medium text-ink">{title}</h1>
      {description && (
        <p className="mt-0.5 text-sm text-ink-muted">{description}</p>
      )}
    </header>
  );
}
