'use client';

import { useState, useMemo } from 'react';
import { useDebounce } from './useDebounce';
import { PER_PAGE } from '@/lib/constants';
import type { PokemonListItem, PokemonFilters, PokemonType } from '@/types/pokemon';

const defaultFilters: PokemonFilters = {
  search: '',
  generations: [],
  types: [],
  sortBy: 'id',
  sortOrder: 'asc',
  page: 1,
};

export function usePokemonList(allPokemon: PokemonListItem[]) {
  const [filters, setFilters] = useState<PokemonFilters>(defaultFilters);
  const debouncedSearch = useDebounce(filters.search, 300);

  const filtered = useMemo(() => {
    let result = allPokemon;

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(p =>
        p.name_en.toLowerCase().includes(q) ||
        p.name_ko.includes(q) ||
        p.id.toString() === q ||
        `#${p.id}` === q
      );
    }

    if (filters.generations.length > 0) {
      result = result.filter(p => filters.generations.includes(p.generation));
    }

    if (filters.types.length > 0) {
      result = result.filter(p =>
        p.types.some(t => filters.types.includes(t as PokemonType))
      );
    }

    const sorted = [...result].sort((a, b) => {
      let cmp = 0;
      switch (filters.sortBy) {
        case 'id': cmp = a.id - b.id; break;
        case 'name': cmp = a.name_en.localeCompare(b.name_en); break;
        case 'overall': cmp = a.overall - b.overall; break;
      }
      return filters.sortOrder === 'desc' ? -cmp : cmp;
    });

    return sorted;
  }, [allPokemon, debouncedSearch, filters.generations, filters.types, filters.sortBy, filters.sortOrder]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const page = Math.min(filters.page, Math.max(1, totalPages));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const updateFilters = (partial: Partial<PokemonFilters>) => {
    setFilters(prev => {
      const next = { ...prev, ...partial };
      if (partial.search !== undefined || partial.generations !== undefined || partial.types !== undefined) {
        next.page = 1;
      }
      return next;
    });
  };

  return { pokemon: paginated, totalPages, total: filtered.length, filters, updateFilters };
}
