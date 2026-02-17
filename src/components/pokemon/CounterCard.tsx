import Image from 'next/image';
import Link from 'next/link';
import { TypeBadge } from './TypeBadge';
import type { CounterPokemon } from '@/types/pokemon';

interface CounterCardProps {
  counter: CounterPokemon;
  variant: 'strong' | 'weak';
}

export function CounterCard({ counter, variant }: CounterCardProps) {
  const borderColor = variant === 'strong' ? 'border-green-500/30' : 'border-red-500/30';

  return (
    <Link href={`/pokemon/${counter.id}`}>
      <div className={`bg-gray-700/50 rounded-lg p-4 border ${borderColor} hover:bg-gray-700 transition-colors h-full`}>
        <div className="flex items-center gap-3 mb-2">
          <div className="relative w-12 h-12 flex-shrink-0">
            <Image
              src={counter.sprite_url}
              alt={counter.name_en}
              fill
              className="object-contain"
              sizes="48px"
            />
          </div>
          <div>
            <p className="text-white font-medium text-sm capitalize">{counter.name_en}</p>
            <p className="text-gray-400 text-xs">{counter.name_ko}</p>
          </div>
        </div>
        <p className="text-gray-300 text-xs leading-relaxed mb-2">{counter.reason}</p>
        {counter.recommended_moves.length > 0 && (
          <div className="space-y-1">
            {counter.recommended_moves.map(move => (
              <div key={move.name} className="flex items-center gap-2 text-xs">
                <TypeBadge type={move.type} small />
                <span className="text-gray-300 capitalize">{move.name.replace(/-/g, ' ')}</span>
                {move.power > 0 && <span className="text-gray-500 ml-auto">{move.power} PWR</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
