import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'public/data');

interface PokemonBase {
  id: number;
  name_en: string;
  name_ko: string;
  types: string[];
  stats: { hp: number; attack: number; defense: number; special_attack: number; special_defense: number; speed: number };
  overall: number;
  moves: Array<{ name: string; type: string; category: string; power: number | null; accuracy: number | null; pp: number; description: string }>;
  sprites: { official_artwork: string };
}

interface TypeRelations {
  double_damage_from: string[];
  double_damage_to: string[];
  half_damage_from: string[];
  half_damage_to: string[];
  no_damage_from: string[];
  no_damage_to: string[];
}

// Well-known popular Pokemon IDs for counter recommendations
const POPULAR_POKEMON_IDS = new Set([
  // Gen 1 starters final
  3, 6, 9,
  // Gen 1 iconic
  25, 65, 94, 112, 121, 130, 131, 134, 135, 136, 143, 149, 150, 151,
  // Gen 2
  157, 160, 196, 197, 212, 214, 230, 243, 244, 245, 248, 249, 250, 251,
  // Gen 3
  254, 257, 260, 282, 306, 330, 334, 348, 354, 373, 376, 380, 381, 384, 386,
  // Gen 4
  392, 395, 398, 407, 445, 448, 460, 461, 468, 472, 473, 475, 476, 483, 484, 487,
  // Gen 5
  497, 500, 503, 530, 553, 571, 579, 609, 612, 621, 625, 635, 637, 644, 645, 646,
  // Gen 6
  652, 655, 658, 663, 681, 691, 700, 706, 715, 716, 717, 718,
  // Gen 7
  724, 727, 730, 738, 748, 758, 763, 773, 778, 784, 785, 786, 787, 788, 791, 792,
  // Gen 8
  812, 815, 818, 823, 834, 839, 841, 858, 861, 876, 879, 887, 888, 889, 890,
  // Gen 9
  908, 911, 914, 923, 934, 954, 962, 975, 984, 985, 986, 987, 1007, 1008,
]);

function capitalize(str: string): string {
  return str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function main() {
  console.log('Loading data files...');
  const pokemonBase: PokemonBase[] = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'pokemon-base.json'), 'utf-8')
  );
  const typeRelations: Record<string, TypeRelations> = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'type-damage-relations.json'), 'utf-8')
  );

  const pokemonMap = new Map<number, PokemonBase>();
  for (const p of pokemonBase) {
    pokemonMap.set(p.id, p);
  }

  // Build popular pokemon pool
  const popularPool: PokemonBase[] = pokemonBase.filter(p =>
    POPULAR_POKEMON_IDS.has(p.id) || p.overall >= 500
  );

  console.log(`Popular pool: ${popularPool.length} pokemon`);

  // For each pokemon, generate matchups
  const matchups: Record<string, any> = {};

  for (const pokemon of pokemonBase) {
    // Compute types that this pokemon is strong against (its STAB types deal super effective damage)
    const strongAgainstTypes = new Set<string>();
    for (const type of pokemon.types) {
      const rel = typeRelations[type];
      if (rel) {
        for (const t of rel.double_damage_to) {
          strongAgainstTypes.add(t);
        }
      }
    }

    // Compute types that are super effective against this pokemon
    const weakAgainstTypes = new Set<string>();
    for (const type of pokemon.types) {
      const rel = typeRelations[type];
      if (rel) {
        for (const t of rel.double_damage_from) {
          weakAgainstTypes.add(t);
        }
      }
    }

    // Find popular pokemon of types this pokemon is strong against
    const strongTargets = popularPool
      .filter(p => p.id !== pokemon.id && p.types.some(t => strongAgainstTypes.has(t)))
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 5);

    const strong_against = strongTargets.map(target => {
      const vulnerableType = target.types.find(t => strongAgainstTypes.has(t)) || target.types[0];
      const stabType = pokemon.types.find(t => {
        const rel = typeRelations[t];
        return rel?.double_damage_to.includes(vulnerableType);
      }) || pokemon.types[0];

      // Find recommended moves of the effective type
      const recMoves = pokemon.moves
        .filter(m => m.type === stabType && m.category !== 'status' && m.power && m.power > 0)
        .sort((a, b) => (b.power || 0) - (a.power || 0))
        .slice(0, 3)
        .map(m => ({
          name: m.name,
          type: m.type,
          power: m.power || 0,
          accuracy: m.accuracy || 100,
          description: m.description,
        }));

      return {
        id: target.id,
        name_en: target.name_en,
        name_ko: target.name_ko,
        sprite_url: target.sprites.official_artwork,
        reason: `${capitalize(pokemon.name_en)}'s ${capitalize(stabType)}-type moves deal super effective damage against ${capitalize(target.name_en)} (${target.types.map(capitalize).join('/')}).`,
        recommended_moves: recMoves,
      };
    });

    // Find popular pokemon that are threats to this pokemon
    const weakTargets = popularPool
      .filter(p => p.id !== pokemon.id && p.types.some(t => weakAgainstTypes.has(t)))
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 5);

    const weak_against = weakTargets.map(threat => {
      const dangerousType = threat.types.find(t => weakAgainstTypes.has(t)) || threat.types[0];

      // Find the threat's dangerous moves
      const dangerMoves = threat.moves
        .filter(m => m.type === dangerousType && m.category !== 'status' && m.power && m.power > 0)
        .sort((a, b) => (b.power || 0) - (a.power || 0))
        .slice(0, 3)
        .map(m => ({
          name: m.name,
          type: m.type,
          power: m.power || 0,
          accuracy: m.accuracy || 100,
          description: m.description,
        }));

      return {
        id: threat.id,
        name_en: threat.name_en,
        name_ko: threat.name_ko,
        sprite_url: threat.sprites.official_artwork,
        reason: `${capitalize(threat.name_en)}'s ${capitalize(dangerousType)}-type moves deal super effective damage against ${capitalize(pokemon.name_en)} (${pokemon.types.map(capitalize).join('/')}).`,
        recommended_moves: dangerMoves,
      };
    });

    matchups[String(pokemon.id)] = { strong_against, weak_against };
  }

  fs.writeFileSync(
    path.join(DATA_DIR, 'type-matchups.json'),
    JSON.stringify(matchups)
  );
  console.log('type-matchups.json written');
  console.log('Done!');
}

main();
