export function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-gray-900 py-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
        <p>
          Data provided by{' '}
          <a
            href="https://pokeapi.co/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors"
          >
            PokeAPI
          </a>
        </p>
        <p className="mt-1">
          Pokemon is a trademark of Nintendo, Game Freak, and Creatures Inc.
        </p>
      </div>
    </footer>
  );
}
