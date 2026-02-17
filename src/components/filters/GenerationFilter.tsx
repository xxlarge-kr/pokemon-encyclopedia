'use client';

import { GENERATIONS } from '@/lib/constants';

interface GenerationFilterProps {
  selected: number[];
  onChange: (generations: number[]) => void;
}

export function GenerationFilter({ selected, onChange }: GenerationFilterProps) {
  const toggle = (gen: number) => {
    if (selected.includes(gen)) {
      onChange(selected.filter(g => g !== gen));
    } else {
      onChange([...selected, gen]);
    }
  };

  return (
    <div>
      <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">Generation</label>
      <div className="flex flex-wrap gap-1.5">
        {GENERATIONS.map(gen => (
          <button
            key={gen}
            onClick={() => toggle(gen)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selected.includes(gen)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            Gen {gen}
          </button>
        ))}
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
