'use client';

import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface SortSelectorProps {
  sortBy: 'id' | 'name' | 'overall';
  sortOrder: 'asc' | 'desc';
  onSortByChange: (sortBy: 'id' | 'name' | 'overall') => void;
  onSortOrderChange: (sortOrder: 'asc' | 'desc') => void;
}

const sortOptions = [
  { value: 'id' as const, label: 'Number' },
  { value: 'name' as const, label: 'Name' },
  { value: 'overall' as const, label: 'Overall' },
];

export function SortSelector({ sortBy, sortOrder, onSortByChange, onSortOrderChange }: SortSelectorProps) {
  return (
    <div>
      <label className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-2 block">Sort</label>
      <div className="flex gap-1.5">
        {sortOptions.map(opt => (
          <button
            key={opt.value}
            onClick={() => onSortByChange(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              sortBy === opt.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
        <button
          onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="px-2 py-1.5 rounded-lg bg-gray-700 text-gray-400 hover:bg-gray-600 transition-colors"
          title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
        >
          {sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
        </button>
      </div>
    </div>
  );
}
