import { PokemonCard } from './PokemonCard';
import type { PokemonListItem } from '@/types/pokemon';

export function PokemonGrid({ pokemon }: { pokemon: PokemonListItem[] }) {
  if (pokemon.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">No Pokemon found.</p>
        <p className="text-gray-600 text-sm mt-1">Try adjusting your filters or search.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {pokemon.map(p => (
        <PokemonCard key={p.id} pokemon={p} />
      ))}
    </div>
  );
}
