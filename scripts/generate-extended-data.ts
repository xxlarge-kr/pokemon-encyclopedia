import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'public/data');

interface PokemonBase {
  id: number;
  name_en: string;
  types: string[];
  stats: { hp: number; attack: number; defense: number; special_attack: number; special_defense: number; speed: number };
  overall: number;
}

function capitalize(str: string): string {
  return str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function determineRole(stats: PokemonBase['stats']): string {
  const { hp, attack, defense, special_attack, special_defense, speed } = stats;
  if (speed >= 100 && attack >= 100) return 'Physical Sweeper';
  if (speed >= 100 && special_attack >= 100) return 'Special Sweeper';
  if (attack >= 120 && speed < 60) return 'Wallbreaker';
  if (special_attack >= 120 && speed < 60) return 'Special Wallbreaker';
  if (defense >= 100 && hp >= 80) return 'Physical Wall';
  if (special_defense >= 100 && hp >= 80) return 'Special Wall';
  if (defense >= 90 && special_defense >= 90 && hp >= 80) return 'Mixed Wall';
  if (hp >= 100 && (defense >= 80 || special_defense >= 80)) return 'Tank';
  if (speed >= 110) return 'Fast Attacker';
  if (attack >= 100 || special_attack >= 100) return 'Attacker';
  return 'Versatile Pokemon';
}

function getRoleDescription(role: string): string {
  const descriptions: Record<string, string> = {
    'Physical Sweeper': 'dealing heavy physical damage while outspeeding many opponents',
    'Special Sweeper': 'dealing heavy special damage while outspeeding many opponents',
    'Wallbreaker': 'breaking through defensive Pokemon with overwhelming physical power',
    'Special Wallbreaker': 'breaking through defensive Pokemon with overwhelming special power',
    'Physical Wall': 'absorbing physical hits and stalling out opponents',
    'Special Wall': 'absorbing special hits and supporting its team defensively',
    'Mixed Wall': 'tanking hits from both physical and special attackers',
    'Tank': 'taking hits while dealing consistent damage',
    'Fast Attacker': 'outspeeding opponents and striking before they can react',
    'Attacker': 'dealing consistent damage to opposing Pokemon',
    'Versatile Pokemon': 'filling various roles depending on the team composition',
  };
  return descriptions[role] || 'contributing to its team in battle';
}

// Hardcoded episode data for iconic Pokemon
const ICONIC_EPISODES: Record<number, Array<{ series: string; episode: string; role: string }>> = {
  25: [
    { series: 'Pokemon Indigo League', episode: 'EP001 - Pokemon, I Choose You!', role: 'Ash receives Pikachu as his starter Pokemon from Professor Oak. Despite initial reluctance, Pikachu bonds with Ash after defending him from a flock of Spearow.' },
    { series: 'Pokemon Indigo League', episode: 'EP014 - Electric Shock Showdown', role: 'Pikachu battles Lt. Surge\'s Raichu at Vermilion Gym, using its speed advantage to win.' },
    { series: 'Pokemon Indigo League', episode: 'EP081 - Pallet Party Panic', role: 'Pikachu helps defend Pallet Town from Team Rocket\'s attack.' },
    { series: 'Pokemon The Movie', episode: 'Mewtwo Strikes Back', role: 'Pikachu plays a central role in the conflict with Mewtwo, refusing to fight its clone.' },
    { series: 'Pokemon Journeys', episode: 'EP132 - The Finals IV: Partner', role: 'Pikachu battles Leon\'s Charizard in the Masters Eight Finals.' },
  ],
  6: [
    { series: 'Pokemon Indigo League', episode: 'EP011 - Charmander the Stray Pokemon', role: 'Ash rescues an abandoned Charmander left in the rain by its neglectful trainer Damian.' },
    { series: 'Pokemon Indigo League', episode: 'EP046 - Attack of the Prehistoric Pokemon', role: 'Charmeleon evolves into Charizard during a battle with Aerodactyl, but becomes disobedient.' },
    { series: 'Pokemon Indigo League', episode: 'EP105 - Charizard Chills', role: 'Charizard nearly freezes to death and Ash nurses it back to health, finally earning its loyalty.' },
    { series: 'Pokemon Journeys', episode: 'EP132 - The Finals IV: Partner', role: 'Leon\'s Gigantamax Charizard battles Ash\'s Pikachu in the World Championship Finals.' },
  ],
  150: [
    { series: 'Pokemon The Movie', episode: 'Mewtwo Strikes Back', role: 'Mewtwo is the main antagonist, created from Mew\'s DNA by Team Rocket. Questions its existence and purpose.' },
    { series: 'Pokemon Mewtwo Returns', episode: 'Special', role: 'Mewtwo protects a colony of cloned Pokemon from Giovanni\'s pursuit on Mount Quena.' },
    { series: 'Pokemon Journeys', episode: 'EP046 - Getting More Than You Battled For!', role: 'Ash encounters Mewtwo and attempts to catch it during a research expedition.' },
  ],
  151: [
    { series: 'Pokemon The Movie', episode: 'Mewtwo Strikes Back', role: 'Mew appears as a playful legendary Pokemon who confronts Mewtwo and helps resolve the conflict.' },
    { series: 'Pokemon Journeys', episode: 'EP046 - Getting More Than You Battled For!', role: 'Mew is briefly sighted, reigniting interest in the mythical Pokemon.' },
  ],
  133: [
    { series: 'Pokemon Indigo League', episode: 'EP040 - The Battling Eevee Brothers', role: 'An Eevee is pressured by four brothers to evolve using evolution stones, but its young trainer wants to keep it as Eevee.' },
    { series: 'Pokemon XY', episode: 'EP089 - A Frolicking Find in the Flowers!', role: 'Serena befriends an Eevee that loves performing, which becomes her partner Pokemon.' },
  ],
  94: [
    { series: 'Pokemon Indigo League', episode: 'EP023 - The Tower of Terror', role: 'Ash encounters Gengar at the Pokemon Tower in Lavender Town. Gengar is playful but spooky, pranking visitors.' },
    { series: 'Pokemon Journeys', episode: 'EP016 - A Chilling Curse!', role: 'Ash catches a Gengar that was abandoned by its former trainer at the Cerise Laboratory.' },
  ],
  448: [
    { series: 'Pokemon Movie', episode: 'Lucario and the Mystery of Mew', role: 'Sir Aaron\'s Lucario is the main character, awakening from a crystal prison after centuries to find its master.' },
    { series: 'Pokemon Journeys', episode: 'EP045 - Sword and Shield, Slumbering Weald!', role: 'Ash\'s Riolu evolves into Lucario during a battle, strengthening their Aura bond.' },
  ],
  130: [
    { series: 'Pokemon Indigo League', episode: 'EP016 - Pokemon Shipwreck', role: 'James\' Magikarp evolves into Gyarados on a sinking ship, going on a rampage.' },
    { series: 'Pokemon Chronicles', episode: 'EP006 - Cerulean Blues', role: 'Misty battles a rampaging Gyarados that has taken over the Cerulean City Gym.' },
  ],
  143: [
    { series: 'Pokemon Indigo League', episode: 'EP041 - Wake Up Snorlax!', role: 'A sleeping Snorlax blocks a river, causing a village\'s water supply to dry up. Ash uses a PokeFlute to wake it.' },
    { series: 'Pokemon Indigo League', episode: 'EP069 - Lights, Camera, Quacktion!', role: 'Ash\'s Snorlax competes in a Pokemon movie audition, showing its surprising acting talent.' },
  ],
  149: [
    { series: 'Pokemon Indigo League', episode: 'EP113 - Hello, Pummelo!', role: 'Drake\'s Dragonite is the final opponent in the Orange League Championship, proving to be an immensely powerful adversary.' },
    { series: 'Pokemon Journeys', episode: 'EP111 - The Spectral Express!', role: 'Ash\'s Dragonite helps in a dramatic rescue mission aboard a ghost train.' },
  ],
  39: [
    { series: 'Pokemon Indigo League', episode: 'EP045 - The Song of Jigglypuff', role: 'A Jigglypuff follows Ash and friends, singing its lullaby and drawing on the faces of those who fall asleep.' },
  ],
  54: [
    { series: 'Pokemon Indigo League', episode: 'EP027 - Hypno\'s Naptime', role: 'Psyduck joins Misty\'s team by accident, constantly popping out of its Pokeball with chronic headaches.' },
  ],
  52: [
    { series: 'Pokemon Indigo League', episode: 'EP070 - Go West Young Meowth', role: 'Meowth\'s backstory is revealed — he learned to walk and talk like a human to impress a female Meowth named Meowzie in Hollywood.' },
  ],
};

function main() {
  console.log('Loading pokemon base data...');
  const pokemonBase: PokemonBase[] = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, 'pokemon-base.json'), 'utf-8')
  );

  const extendedData: Record<string, any> = {};

  for (const pokemon of pokemonBase) {
    const role = determineRole(pokemon.stats);
    const typeStr = pokemon.types.map(capitalize).join('/');
    const mainStat = pokemon.stats.attack > pokemon.stats.special_attack ? 'Attack' : 'Sp. Atk';
    const mainStatVal = Math.max(pokemon.stats.attack, pokemon.stats.special_attack);

    const strategic_usage = `${capitalize(pokemon.name_en)} is a ${typeStr}-type ${role}. ` +
      `With ${pokemon.stats.speed} base Speed and ${mainStatVal} base ${mainStat}, ` +
      `it excels at ${getRoleDescription(role)}. ` +
      `Its base stat total of ${pokemon.overall} ${pokemon.overall >= 500 ? 'makes it a strong competitive choice' : 'suits it for in-game use'}.`;

    extendedData[String(pokemon.id)] = {
      episodes: ICONIC_EPISODES[pokemon.id] || [],
      strategic_usage,
    };
  }

  fs.writeFileSync(
    path.join(DATA_DIR, 'pokemon-extended.json'),
    JSON.stringify(extendedData)
  );
  console.log('pokemon-extended.json written');
  console.log('Done!');
}

main();
