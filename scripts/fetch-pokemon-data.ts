import fs from 'fs';
import path from 'path';
import pLimit from 'p-limit';

const POKEMON_COUNT = 1025;
const API_BASE = 'https://pokeapi.co/api/v2';
const DATA_DIR = path.join(process.cwd(), 'public/data');
const limit = pLimit(5);

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, retries = 3): Promise<any> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url);
      if (response.status === 429) {
        console.warn(`Rate limited, waiting... (attempt ${attempt + 1})`);
        await sleep(3000 * (attempt + 1));
        continue;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
      return response.json();
    } catch (error) {
      if (attempt === retries - 1) throw error;
      console.warn(`Retry ${attempt + 1} for ${url}`);
      await sleep(1000 * (attempt + 1));
    }
  }
}

function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? parseInt(match[1]) : 0;
}

function getOfficialArtwork(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

interface RawPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  types: Array<{ slot: number; type: { name: string } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  abilities: Array<{ ability: { name: string; url: string }; is_hidden: boolean }>;
  moves: Array<{
    move: { name: string; url: string };
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: { name: string };
      version_group: { name: string };
    }>;
  }>;
  sprites: any;
}

interface RawSpecies {
  id: number;
  name: string;
  names: Array<{ language: { name: string }; name: string }>;
  flavor_text_entries: Array<{ flavor_text: string; language: { name: string }; version: { name: string } }>;
  evolution_chain: { url: string } | null;
  generation: { name: string; url: string };
}

async function main() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const ids = Array.from({ length: POKEMON_COUNT }, (_, i) => i + 1);

  // Step A: Fetch all /pokemon/{id}
  console.log(`Fetching ${POKEMON_COUNT} pokemon base data...`);
  const pokemonRaw: RawPokemon[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const results = await Promise.all(
      batch.map(id => limit(() => fetchWithRetry(`${API_BASE}/pokemon/${id}`)))
    );
    pokemonRaw.push(...results);
    console.log(`  Pokemon: ${Math.min(i + 50, ids.length)}/${ids.length}`);
  }

  // Step B: Fetch all /pokemon-species/{id}
  console.log(`Fetching ${POKEMON_COUNT} species data...`);
  const speciesRaw: RawSpecies[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const results = await Promise.all(
      batch.map(id => limit(() => fetchWithRetry(`${API_BASE}/pokemon-species/${id}`)))
    );
    speciesRaw.push(...results);
    console.log(`  Species: ${Math.min(i + 50, ids.length)}/${ids.length}`);
  }

  // Build species map
  const speciesMap = new Map<number, RawSpecies>();
  for (const s of speciesRaw) {
    speciesMap.set(s.id, s);
  }

  // Step C: Fetch evolution chains
  const chainIds = new Set<number>();
  for (const s of speciesRaw) {
    if (s.evolution_chain?.url) {
      chainIds.add(extractIdFromUrl(s.evolution_chain.url));
    }
  }
  console.log(`Fetching ${chainIds.size} evolution chains...`);
  const chainIdArray = [...chainIds];
  const chainRaw: any[] = [];
  for (let i = 0; i < chainIdArray.length; i += 50) {
    const batch = chainIdArray.slice(i, i + 50);
    const results = await Promise.all(
      batch.map(id => limit(() => fetchWithRetry(`${API_BASE}/evolution-chain/${id}`)))
    );
    chainRaw.push(...results);
    console.log(`  Chains: ${Math.min(i + 50, chainIdArray.length)}/${chainIdArray.length}`);
  }

  // Step D: Fetch all 18 types
  console.log('Fetching 18 type data...');
  const typeRaw = await Promise.all(
    Array.from({ length: 18 }, (_, i) => i + 1).map(id =>
      limit(() => fetchWithRetry(`${API_BASE}/type/${id}`))
    )
  );

  // Step E: Fetch unique ability descriptions
  const abilityUrls = new Set<string>();
  for (const p of pokemonRaw) {
    for (const a of p.abilities) {
      abilityUrls.add(a.ability.url);
    }
  }
  console.log(`Fetching ${abilityUrls.size} ability descriptions...`);
  const abilityUrlArray = [...abilityUrls];
  const abilityRaw: any[] = [];
  for (let i = 0; i < abilityUrlArray.length; i += 50) {
    const batch = abilityUrlArray.slice(i, i + 50);
    const results = await Promise.all(
      batch.map(url => limit(() => fetchWithRetry(url)))
    );
    abilityRaw.push(...results);
    console.log(`  Abilities: ${Math.min(i + 50, abilityUrlArray.length)}/${abilityUrlArray.length}`);
  }
  const abilityMap = new Map<string, string>();
  for (const a of abilityRaw) {
    const entry = a.effect_entries?.find((e: any) => e.language.name === 'en');
    abilityMap.set(a.name, entry?.short_effect || entry?.effect || 'No description available.');
  }

  // Step F: Fetch unique move details
  const moveUrls = new Set<string>();
  for (const p of pokemonRaw) {
    for (const m of p.moves) {
      moveUrls.add(m.move.url);
    }
  }
  console.log(`Fetching ${moveUrls.size} move details...`);
  const moveUrlArray = [...moveUrls];
  const moveRaw: any[] = [];
  for (let i = 0; i < moveUrlArray.length; i += 50) {
    const batch = moveUrlArray.slice(i, i + 50);
    const results = await Promise.all(
      batch.map(url => limit(() => fetchWithRetry(url)))
    );
    moveRaw.push(...results);
    console.log(`  Moves: ${Math.min(i + 50, moveUrlArray.length)}/${moveUrlArray.length}`);
  }
  const moveMap = new Map<string, any>();
  for (const m of moveRaw) {
    moveMap.set(m.name, {
      type: m.type?.name || 'normal',
      category: m.damage_class?.name || 'status',
      power: m.power,
      accuracy: m.accuracy,
      pp: m.pp || 0,
      description: m.effect_entries?.find((e: any) => e.language.name === 'en')?.short_effect || '',
    });
  }

  // === TRANSFORM DATA ===
  console.log('Transforming data...');

  const generationMap: Record<string, number> = {
    'generation-i': 1, 'generation-ii': 2, 'generation-iii': 3,
    'generation-iv': 4, 'generation-v': 5, 'generation-vi': 6,
    'generation-vii': 7, 'generation-viii': 8, 'generation-ix': 9,
  };

  // Build pokemon-names-ko.json
  const namesKo: Record<string, string> = {};
  for (const s of speciesRaw) {
    const koName = s.names.find(n => n.language.name === 'ko');
    namesKo[String(s.id)] = koName?.name || s.name;
  }

  // Build pokemon-base.json
  const pokemonBase = pokemonRaw.map(p => {
    const species = speciesMap.get(p.id);
    const koName = namesKo[String(p.id)] || p.name;
    const genName = species?.generation?.name || 'generation-i';

    // Get best English flavor text
    const flavorEntry = species?.flavor_text_entries
      ?.filter(f => f.language.name === 'en')
      ?.pop();
    const description = flavorEntry?.flavor_text?.replace(/[\n\f\r]/g, ' ') || '';

    // Stats
    const statsObj: Record<string, number> = {};
    for (const s of p.stats) {
      statsObj[s.stat.name] = s.base_stat;
    }
    const stats = {
      hp: statsObj['hp'] || 0,
      attack: statsObj['attack'] || 0,
      defense: statsObj['defense'] || 0,
      special_attack: statsObj['special-attack'] || 0,
      special_defense: statsObj['special-defense'] || 0,
      speed: statsObj['speed'] || 0,
    };
    const overall = Object.values(stats).reduce((a, b) => a + b, 0);

    // Types
    const types = p.types
      .sort((a, b) => a.slot - b.slot)
      .map(t => t.type.name);

    // Abilities
    const abilities = p.abilities.map(a => ({
      name: a.ability.name,
      is_hidden: a.is_hidden,
      description: abilityMap.get(a.ability.name) || 'No description available.',
    }));

    // Moves — keep level-up and machine from latest version group
    const moves: any[] = [];
    const seenMoves = new Set<string>();
    for (const m of p.moves) {
      if (seenMoves.has(m.move.name)) continue;
      const details = m.version_group_details;
      const latest = details[details.length - 1];
      if (!latest) continue;
      const method = latest.move_learn_method.name;
      if (!['level-up', 'machine', 'egg', 'tutor'].includes(method)) continue;

      const moveInfo = moveMap.get(m.move.name);
      if (!moveInfo) continue;

      seenMoves.add(m.move.name);
      moves.push({
        name: m.move.name,
        type: moveInfo.type,
        category: moveInfo.category,
        power: moveInfo.power,
        accuracy: moveInfo.accuracy,
        pp: moveInfo.pp,
        learn_method: method,
        level_learned_at: latest.level_learned_at || 0,
        description: moveInfo.description,
      });
    }

    // Sort moves: level-up by level, then others alphabetically
    moves.sort((a, b) => {
      if (a.learn_method === 'level-up' && b.learn_method === 'level-up') {
        return a.level_learned_at - b.level_learned_at;
      }
      if (a.learn_method === 'level-up') return -1;
      if (b.learn_method === 'level-up') return 1;
      return a.name.localeCompare(b.name);
    });

    // Sprites
    const sprites = {
      default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`,
      official_artwork: getOfficialArtwork(p.id),
      dream_world: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/${p.id}.svg`,
      home: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${p.id}.png`,
    };

    return {
      id: p.id,
      name_en: p.name,
      name_ko: koName,
      types,
      stats,
      overall,
      abilities,
      moves,
      height: p.height,
      weight: p.weight,
      base_experience: p.base_experience || 0,
      generation: generationMap[genName] || 1,
      description,
      sprites,
    };
  });

  // Build pokemon-list.json (lightweight for list page)
  const pokemonList = pokemonBase.map(p => ({
    id: p.id,
    name_en: p.name_en,
    name_ko: p.name_ko,
    types: p.types,
    overall: p.overall,
    sprite_url: p.sprites.official_artwork,
    generation: p.generation,
  }));

  // Build evolution-chains.json
  function parseChain(chain: any): any {
    const speciesId = extractIdFromUrl(chain.species.url);
    const koName = namesKo[String(speciesId)] || chain.species.name;

    let trigger = '';
    let detail = '';
    if (chain.evolution_details && chain.evolution_details.length > 0) {
      const ed = chain.evolution_details[0];
      trigger = ed.trigger?.name || '';
      if (trigger === 'level-up') {
        if (ed.min_level) detail = `Level ${ed.min_level}`;
        else if (ed.min_happiness) detail = 'High Friendship';
        else if (ed.known_move) detail = `Knows ${ed.known_move.name}`;
        else if (ed.location) detail = `At ${ed.location.name}`;
        else if (ed.time_of_day) detail = `Level up (${ed.time_of_day})`;
        else detail = 'Level Up';
      } else if (trigger === 'use-item') {
        detail = ed.item?.name?.replace(/-/g, ' ') || 'Use Item';
      } else if (trigger === 'trade') {
        detail = ed.held_item ? `Trade holding ${ed.held_item.name.replace(/-/g, ' ')}` : 'Trade';
      } else if (trigger === 'shed') {
        detail = 'Shedinja';
      } else {
        detail = trigger.replace(/-/g, ' ');
      }
    }

    return {
      id: speciesId,
      name_en: chain.species.name,
      name_ko: koName,
      sprite_url: getOfficialArtwork(speciesId),
      evolution_trigger: trigger,
      evolution_detail: detail,
      children: (chain.evolves_to || []).map((child: any) => parseChain(child)),
    };
  }

  const evolutionChains: Record<string, any> = {};
  const pokemonToChain: Record<string, number> = {};
  for (const chain of chainRaw) {
    const parsed = parseChain(chain.chain);
    evolutionChains[String(chain.id)] = parsed;

    // Build reverse lookup: pokemon ID -> chain ID
    function walkChain(node: any) {
      pokemonToChain[String(node.id)] = chain.id;
      for (const child of node.children || []) {
        walkChain(child);
      }
    }
    walkChain(parsed);
  }

  // Build type-matchups raw data
  const typeMatchupsRaw: Record<string, any> = {};
  for (const t of typeRaw) {
    typeMatchupsRaw[t.name] = {
      double_damage_from: t.damage_relations.double_damage_from.map((d: any) => d.name),
      double_damage_to: t.damage_relations.double_damage_to.map((d: any) => d.name),
      half_damage_from: t.damage_relations.half_damage_from.map((d: any) => d.name),
      half_damage_to: t.damage_relations.half_damage_to.map((d: any) => d.name),
      no_damage_from: t.damage_relations.no_damage_from.map((d: any) => d.name),
      no_damage_to: t.damage_relations.no_damage_to.map((d: any) => d.name),
    };
  }

  // === WRITE FILES ===
  console.log('Writing data files...');

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-base.json'),
    JSON.stringify(pokemonBase)
  );
  console.log('  pokemon-base.json written');

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-list.json'),
    JSON.stringify(pokemonList)
  );
  console.log('  pokemon-list.json written');

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-names-ko.json'),
    JSON.stringify(namesKo)
  );
  console.log('  pokemon-names-ko.json written');

  fs.writeFileSync(
    path.join(DATA_DIR, 'evolution-chains.json'),
    JSON.stringify(evolutionChains)
  );
  console.log('  evolution-chains.json written');

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-to-chain.json'),
    JSON.stringify(pokemonToChain)
  );
  console.log('  pokemon-to-chain.json written');

  fs.writeFileSync(
    path.join(DATA_DIR, 'type-damage-relations.json'),
    JSON.stringify(typeMatchupsRaw)
  );
  console.log('  type-damage-relations.json written');

  console.log('Done! All data files generated.');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
