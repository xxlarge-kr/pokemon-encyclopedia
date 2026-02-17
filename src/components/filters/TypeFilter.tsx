'use client';

import { ALL_TYPES, TYPE_COLORS } from '@/lib/constants';
import type { PokemonType } from '@/types/pokemon';

interface TypeFilterProps {
  selected: PokemonType[];
  onChange: (types: PokemonType[]) => void;
}

export function TypeFilter({ selected, onChange }: TypeFilterProps) {
  const toggle = (type: PokemonType) => {
    if (selected.includes(type)) {
      onChange(selected.filter(t => t !== type));
    } else {
      onChange([...selected, type]);
    }
  };

  return (
    <div>
      <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">Type</label>
      <div className="flex flex-wrap gap-1.5">
        {ALL_TYPES.map(type => {
          const isActive = selected.includes(type);
          return (
            <button
              key={type}
              onClick={() => toggle(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                isActive ? 'text-white ring-2 ring-white/30' : 'text-white/70 hover:text-white'
              }`}
              style={{
                backgroundColor: isActive ? TYPE_COLORS[type] : `${TYPE_COLORS[type]}40`,
              }}
            >
              {type}
            </button>
          );
        })}
        {selected.length > 0 && (
          <button
            onClick={() => onChange([])}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-700 text-gray-400 hover:bg-gray-600"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
