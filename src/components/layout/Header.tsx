import Link from 'next/link';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800 pt-[env(safe-area-inset-top)]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
            Pokedex
          </span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors text-sm">
            Home
          </Link>
        </nav>
      </div>
    </header>
  );
}
