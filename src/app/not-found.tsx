import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-4">?</div>
      <h1 className="text-2xl font-bold text-white mb-2">Page Not Found</h1>
      <p className="text-gray-400 mb-6">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
      >
        Back to Pokedex
      </Link>
    </main>
  );
}
