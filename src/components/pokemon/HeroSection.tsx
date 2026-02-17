import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TypeBadge } from './TypeBadge';
import { padId, formatHeight, formatWeight } from '@/lib/utils';
import { TYPE_COLORS, POKEMON_COUNT } from '@/lib/constants';
import type { Pokemon, PokemonType } from '@/types/pokemon';

const GENERATION_LABELS: Record<number, string> = {
  1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX',
};

export function HeroSection({ pokemon }: { pokemon: Pokemon }) {
  const primaryColor = TYPE_COLORS[pokemon.types[0] as PokemonType] || '#6B7280';

  return (
    <section className="relative rounded-2xl overflow-hidden p-6 md:p-8" style={{
      background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}05)`,
    }}>
      {/* Navigation */}
      <div className="flex justify-between items-center mb-4">
        {pokemon.id > 1 ? (
          <Link href={`/pokemon/${pokemon.id - 1}`} className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm">
            <ChevronLeft size={16} />
            <span>#{padId(pokemon.id - 1)}</span>
          </Link>
        ) : <div />}
        {pokemon.id < POKEMON_COUNT ? (
          <Link href={`/pokemon/${pokemon.id + 1}`} className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm">
            <span>#{padId(pokemon.id + 1)}</span>
            <ChevronRight size={16} />
          </Link>
        ) : <div />}
      </div>

      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Artwork */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 flex-shrink-0">
          <Image
            src={pokemon.sprites.official_artwork}
            alt={pokemon.name_en}
            fill
            className="object-contain drop-shadow-2xl"
            sizes="(max-width: 768px) 256px, 320px"
            priority
          />
        </div>

        {/* Info */}
        <div className="flex-1 text-center md:text-left">
          <p className="text-gray-500 font-medium text-sm">#{padId(pokemon.id)}</p>
          <h1 className="text-4xl font-bold text-white capitalize mt-1" style={{ fontFamily: 'var(--font-heading)' }}>
            {pokemon.name_en}
          </h1>
          <p className="text-gray-400 text-lg mt-1">{pokemon.name_ko}</p>

          <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
            {pokemon.types.map(t => <TypeBadge key={t} type={t} />)}
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-3 mt-6 text-sm">
            <div>
              <span className="text-gray-500">Height</span>
              <p className="text-white font-medium">{formatHeight(pokemon.height)}</p>
            </div>
            <div>
              <span className="text-gray-500">Weight</span>
              <p className="text-white font-medium">{formatWeight(pokemon.weight)}</p>
            </div>
            <div>
              <span className="text-gray-500">Generation</span>
              <p className="text-white font-medium">{GENERATION_LABELS[pokemon.generation] || pokemon.generation}</p>
            </div>
            <div>
              <span className="text-gray-500">Base Exp</span>
              <p className="text-white font-medium">{pokemon.base_experience}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
