import { Swords, Shield } from 'lucide-react';
import { CounterCard } from './CounterCard';
import type { TypeMatchup } from '@/types/pokemon';

interface TypeMatchupsProps {
  matchups: TypeMatchup;
}

export function TypeMatchups({ matchups }: TypeMatchupsProps) {
  const hasStrong = matchups.strong_against.length > 0;
  const hasWeak = matchups.weak_against.length > 0;

  if (!hasStrong && !hasWeak) return null;

  return (
    <section className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
        Type Matchups
      </h2>

      <div className="space-y-8">
        {hasStrong && (
          <div>
            <h3 className="text-green-400 font-semibold mb-3 flex items-center gap-2 text-sm">
              <Swords size={16} /> Strong Against
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchups.strong_against.map(counter => (
                <CounterCard key={counter.id} counter={counter} variant="strong" />
              ))}
            </div>
          </div>
        )}

        {hasWeak && (
          <div>
            <h3 className="text-red-400 font-semibold mb-3 flex items-center gap-2 text-sm">
              <Shield size={16} /> Weak Against
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchups.weak_against.map(counter => (
                <CounterCard key={counter.id} counter={counter} variant="weak" />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
