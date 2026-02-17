import { TYPE_COLORS } from '@/lib/constants';
import type { PokemonType } from '@/types/pokemon';

interface TypeBadgeProps {
  type: PokemonType | string;
  small?: boolean;
}

export function TypeBadge({ type, small }: TypeBadgeProps) {
  const color = TYPE_COLORS[type as PokemonType] || '#777';

  return (
    <span
      className={`inline-block rounded-full font-medium text-white capitalize ${
        small ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
      }`}
      style={{ backgroundColor: color }}
    >
      {type}
    </span>
  );
}
