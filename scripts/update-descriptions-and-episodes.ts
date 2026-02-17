/**
 * This script merges the enhanced descriptions and episode data
 * into the existing pokemon-base.json and pokemon-extended.json files.
 *
 * Run after all description and episode data files are created:
 *   npx tsx scripts/update-descriptions-and-episodes.ts
 */

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'public/data');
const SCRIPTS_DIR = path.join(process.cwd(), 'scripts');

async function loadModule(filename: string): Promise<Record<string, any>> {
  const fullPath = path.join(SCRIPTS_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    console.warn(`  Warning: ${filename} not found, skipping.`);
    return {};
  }
  const mod = await import(fullPath);
  // Return the first exported object
  const keys = Object.keys(mod);
  return keys.length > 0 ? mod[keys[0]] : {};
}

async function main() {
  console.log('Loading existing data...');
  const pokemonBase: any[] = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'pokemon-base.json'), 'utf-8')
  );
  const pokemonExtended: Record<string, any> = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'pokemon-extended.json'), 'utf-8')
  );

  // Load all description modules
  console.log('Loading description data...');
  const gen1 = await loadModule('pokemon-descriptions.ts');
  const gen2 = await loadModule('pokemon-descriptions-gen2.ts');
  const gen3 = await loadModule('pokemon-desc-gen3.ts');
  const gen4 = await loadModule('pokemon-desc-gen4.ts');
  const gen5 = await loadModule('pokemon-desc-gen5.ts');
  const gen6_7 = await loadModule('pokemon-desc-gen6-7.ts');
  const gen8_9 = await loadModule('pokemon-desc-gen8-9.ts');

  // Merge all descriptions into one map
  const allDescriptions: Record<number, string> = {
    ...gen1,
    ...gen2,
    ...gen3,
    ...gen4,
    ...gen5,
    ...gen6_7,
    ...gen8_9,
  };

  console.log(`  Total descriptions loaded: ${Object.keys(allDescriptions).length}`);

  // Load episode data
  console.log('Loading episode data...');
  const episodes = await loadModule('pokemon-episodes.ts');
  console.log(`  Total Pokemon with episodes: ${Object.keys(episodes).length}`);

  // Update pokemon-base.json descriptions
  console.log('Updating pokemon-base.json descriptions...');
  let descUpdated = 0;
  for (const pokemon of pokemonBase) {
    const newDesc = allDescriptions[pokemon.id];
    if (newDesc) {
      pokemon.description = newDesc;
      descUpdated++;
    }
  }
  console.log(`  Updated ${descUpdated} descriptions in pokemon-base.json`);

  // Update pokemon-extended.json with episodes and keep strategic_usage
  console.log('Updating pokemon-extended.json...');
  let epUpdated = 0;
  for (const [idStr, epData] of Object.entries(episodes)) {
    if (!pokemonExtended[idStr]) {
      pokemonExtended[idStr] = { episodes: [], strategic_usage: '' };
    }
    if (Array.isArray(epData) && epData.length > 0) {
      pokemonExtended[idStr].episodes = epData;
      epUpdated++;
    }
  }
  console.log(`  Updated episodes for ${epUpdated} Pokemon`);

  // Write updated files
  console.log('Writing updated files...');

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-base.json'),
    JSON.stringify(pokemonBase)
  );
  console.log('  pokemon-base.json updated');

  // Also update pokemon-list.json (it doesn't have descriptions, but regenerate anyway)
  const pokemonList = pokemonBase.map((p: any) => ({
    id: p.id,
    name_en: p.name_en,
    name_ko: p.name_ko,
    types: p.types,
    overall: p.overall,
    sprite_url: p.sprites.official_artwork,
    generation: p.generation,
  }));
  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-list.json'),
    JSON.stringify(pokemonList)
  );
  console.log('  pokemon-list.json updated');

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-extended.json'),
    JSON.stringify(pokemonExtended)
  );
  console.log('  pokemon-extended.json updated');

  console.log('Done! All descriptions and episodes have been merged.');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
