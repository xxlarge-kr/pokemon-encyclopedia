import type { Ability } from '@/types/pokemon';

interface AbilityListProps {
  abilities: Ability[];
  description: string;
}

export function AbilityList({ abilities, description }: AbilityListProps) {
  return (
    <section className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
        Abilities & Description
      </h2>

      {description && (
        <p className="text-gray-300 text-sm leading-relaxed mb-6 bg-gray-700/30 rounded-lg p-4 italic">
          {description}
        </p>
      )}

      <div className="space-y-3">
        {abilities.map(ability => (
          <div key={ability.name} className="bg-gray-700/30 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-white font-medium capitalize text-sm">
                {ability.name.replace(/-/g, ' ')}
              </h3>
              {ability.is_hidden && (
                <span className="px-2 py-0.5 rounded-full bg-purple-600/30 text-purple-300 text-[10px] font-medium">
                  Hidden
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm">{ability.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
