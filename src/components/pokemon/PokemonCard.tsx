'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { TypeBadge } from './TypeBadge';
import { padId } from '@/lib/utils';
import { TYPE_COLORS } from '@/lib/constants';
import type { PokemonListItem, PokemonType } from '@/types/pokemon';

export function PokemonCard({ pokemon }: { pokemon: PokemonListItem }) {
  const [imgError, setImgError] = useState(false);
  const primaryColor = TYPE_COLORS[pokemon.types[0] as PokemonType] || '#777';

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <div
        className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:scale-105 hover:shadow-lg transition-all duration-200 cursor-pointer group"
        style={{ '--hover-color': primaryColor } as React.CSSProperties}
      >
        <div className="relative w-full aspect-square mb-3">
          {imgError ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-700/50 rounded-lg">
              <svg className="w-16 h-16 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
                <line x1="2" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" />
                <line x1="15" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
          ) : (
            <Image
              src={pokemon.sprite_url}
              alt={pokemon.name_en}
              fill
              className="object-contain drop-shadow-lg group-hover:drop-shadow-2xl transition-all"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
              onError={() => setImgError(true)}
            />
          )}
        </div>
        <p className="text-gray-500 text-xs font-medium">#{padId(pokemon.id)}</p>
        <h3 className="text-white font-semibold capitalize text-sm mt-0.5">{pokemon.name_en}</h3>
        <p className="text-gray-400 text-xs">{pokemon.name_ko}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {pokemon.types.map(t => <TypeBadge key={t} type={t} small />)}
        </div>
        <p className="text-gray-500 text-xs mt-2">BST: {pokemon.overall}</p>
      </div>
    </Link>
  );
}
