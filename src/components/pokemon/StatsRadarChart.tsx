'use client';

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import { TYPE_COLORS, STAT_MAX, OVERALL_MAX } from '@/lib/constants';
import type { PokemonStats, PokemonType } from '@/types/pokemon';

interface StatsRadarChartProps {
  stats: PokemonStats;
  types: (PokemonType | string)[];
  overall: number;
}

const statLabels = [
  { key: 'hp', label: 'HP' },
  { key: 'attack', label: 'ATK' },
  { key: 'defense', label: 'DEF' },
  { key: 'special_attack', label: 'SP.ATK' },
  { key: 'special_defense', label: 'SP.DEF' },
  { key: 'speed', label: 'SPD' },
];

function StatBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-3 mb-2">
      <span className="text-gray-400 text-xs w-14 text-right font-medium">{label}</span>
      <span className="text-white text-xs w-8 text-right font-bold" style={{ fontFamily: 'var(--font-heading)' }}>{value}</span>
      <div className="flex-1 h-2.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function StatsRadarChart({ stats, types, overall }: StatsRadarChartProps) {
  const typeColor = TYPE_COLORS[types[0] as PokemonType] || '#6390F0';

  const data = statLabels.map(s => ({
    stat: s.label,
    value: stats[s.key as keyof PokemonStats],
    fullMark: STAT_MAX,
  }));

  // Overall bar color
  const overallPct = (overall / OVERALL_MAX) * 100;
  const overallColor = overall >= 500 ? '#4ade80' : overall >= 350 ? '#facc15' : '#f87171';

  return (
    <section className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Base Stats</h2>

      <div className="flex flex-col lg:flex-row items-center gap-8">
        {/* Radar chart */}
        <div className="w-full lg:w-1/2">
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={data} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis
                dataKey="stat"
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <PolarRadiusAxis
                domain={[0, STAT_MAX]}
                tick={false}
                axisLine={false}
              />
              <Radar
                dataKey="value"
                stroke={typeColor}
                fill={typeColor}
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Stat bars */}
        <div className="w-full lg:w-1/2">
          {data.map(d => (
            <StatBar key={d.stat} label={d.stat} value={d.value} max={STAT_MAX} color={typeColor} />
          ))}

          {/* Overall */}
          <div className="mt-4 pt-4 border-t border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm font-medium">Overall</span>
              <span className="text-white font-bold text-lg" style={{ fontFamily: 'var(--font-heading)' }}>
                {overall}
              </span>
            </div>
            <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(overallPct, 100)}%`, backgroundColor: overallColor }}
              />
            </div>
            <p className="text-gray-500 text-xs mt-1 text-right">/ {OVERALL_MAX}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
