'use client';

import { useState, useMemo } from 'react';
import { TypeBadge } from './TypeBadge';
import type { Move } from '@/types/pokemon';

interface MovesetTableProps {
  moves: Move[];
}

const LEARN_METHODS = [
  { value: 'all', label: 'All' },
  { value: 'level-up', label: 'Level Up' },
  { value: 'machine', label: 'TM/HM' },
  { value: 'egg', label: 'Egg' },
  { value: 'tutor', label: 'Tutor' },
] as const;

export function MovesetTable({ moves }: MovesetTableProps) {
  const [filter, setFilter] = useState<string>('all');
  const [sortCol, setSortCol] = useState<'name' | 'power' | 'accuracy' | 'level'>('level');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (col: typeof sortCol) => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    let result = filter === 'all' ? moves : moves.filter(m => m.learn_method === filter);
    const sorted = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortCol) {
        case 'name': cmp = a.name.localeCompare(b.name); break;
        case 'power': cmp = (a.power || 0) - (b.power || 0); break;
        case 'accuracy': cmp = (a.accuracy || 0) - (b.accuracy || 0); break;
        case 'level': cmp = a.level_learned_at - b.level_learned_at; break;
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });
    return sorted;
  }, [moves, filter, sortCol, sortDir]);

  // Check which methods exist
  const availableMethods = new Set(moves.map(m => m.learn_method));

  return (
    <section className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
        Moveset
      </h2>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {LEARN_METHODS.map(m => {
          if (m.value !== 'all' && !availableMethods.has(m.value)) return null;
          return (
            <button
              key={m.value}
              onClick={() => setFilter(m.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === m.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <p className="text-gray-500 text-xs mb-3">{filtered.length} moves</p>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700 text-xs">
              <th className="text-left py-2 pr-4 cursor-pointer hover:text-white" onClick={() => handleSort('name')}>
                Move {sortCol === 'name' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-left py-2 pr-4">Type</th>
              <th className="text-left py-2 pr-4">Cat.</th>
              <th className="text-right py-2 pr-4 cursor-pointer hover:text-white" onClick={() => handleSort('power')}>
                PWR {sortCol === 'power' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right py-2 pr-4 cursor-pointer hover:text-white" onClick={() => handleSort('accuracy')}>
                ACC {sortCol === 'accuracy' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right py-2 pr-4">PP</th>
              <th className="text-right py-2 cursor-pointer hover:text-white" onClick={() => handleSort('level')}>
                Lv. {sortCol === 'level' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((move, i) => (
              <tr key={`${move.name}-${i}`} className="border-b border-gray-700/50 hover:bg-gray-700/30 text-xs">
                <td className="py-2 pr-4 text-white capitalize font-medium">{move.name.replace(/-/g, ' ')}</td>
                <td className="py-2 pr-4"><TypeBadge type={move.type} small /></td>
                <td className="py-2 pr-4 text-gray-400 capitalize">{move.category}</td>
                <td className="py-2 pr-4 text-right text-gray-300">{move.power || '—'}</td>
                <td className="py-2 pr-4 text-right text-gray-300">{move.accuracy ? `${move.accuracy}%` : '—'}</td>
                <td className="py-2 pr-4 text-right text-gray-300">{move.pp}</td>
                <td className="py-2 text-right text-gray-400">{move.level_learned_at || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
