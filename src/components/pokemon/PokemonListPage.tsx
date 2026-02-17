'use client';

import { usePokemonList } from '@/hooks/usePokemonList';
import { SearchBar } from '@/components/layout/SearchBar';
import { GenerationFilter } from '@/components/filters/GenerationFilter';
import { TypeFilter } from '@/components/filters/TypeFilter';
import { SortSelector } from '@/components/filters/SortSelector';
import { PokemonGrid } from './PokemonGrid';
import { Pagination } from '@/components/ui/Pagination';
import type { PokemonListItem, PokemonType } from '@/types/pokemon';

export function PokemonListPage({ initialPokemon }: { initialPokemon: PokemonListItem[] }) {
  const { pokemon, totalPages, total, filters, updateFilters } = usePokemonList(initialPokemon);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
          Pokedex
        </h1>
        <p className="text-gray-400 text-sm">Browse all {initialPokemon.length} Pokemon across every generation</p>
      </div>

      <div className="space-y-4 mb-6">
        <SearchBar value={filters.search} onChange={v => updateFilters({ search: v })} />

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 space-y-3">
            <GenerationFilter
              selected={filters.generations}
              onChange={g => updateFilters({ generations: g })}
            />
            <TypeFilter
              selected={filters.types}
              onChange={t => updateFilters({ types: t as PokemonType[] })}
            />
          </div>
          <SortSelector
            sortBy={filters.sortBy}
            sortOrder={filters.sortOrder}
            onSortByChange={s => updateFilters({ sortBy: s })}
            onSortOrderChange={o => updateFilters({ sortOrder: o })}
          />
        </div>
      </div>

      <p className="text-gray-500 text-sm mb-4">
        {total} Pokemon found
        {totalPages > 1 && ` — Page ${filters.page} of ${totalPages}`}
      </p>

      <PokemonGrid pokemon={pokemon} />
      <Pagination
        currentPage={filters.page}
        totalPages={totalPages}
        onChange={p => updateFilters({ page: p })}
      />
    </main>
  );
}
