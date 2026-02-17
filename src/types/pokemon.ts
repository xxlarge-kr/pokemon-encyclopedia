export type PokemonType =
  | 'normal' | 'fire' | 'water' | 'electric' | 'grass' | 'ice'
  | 'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug'
  | 'rock' | 'ghost' | 'dragon' | 'dark' | 'steel' | 'fairy';

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  special_attack: number;
  special_defense: number;
  speed: number;
}

export interface SpriteSet {
  default: string;
  official_artwork: string;
  dream_world: string;
  home: string;
}

export interface Ability {
  name: string;
  is_hidden: boolean;
  description: string;
}

export interface Move {
  name: string;
  type: PokemonType;
  category: 'physical' | 'special' | 'status';
  power: number | null;
  accuracy: number | null;
  pp: number;
  learn_method: 'level-up' | 'machine' | 'egg' | 'tutor';
  level_learned_at: number;
  description: string;
}

export interface EvolutionNode {
  id: number;
  name_en: string;
  name_ko: string;
  sprite_url: string;
  evolution_trigger: string;
  evolution_detail: string;
  children: EvolutionNode[];
}

export interface CounterPokemon {
  id: number;
  name_en: string;
  name_ko: string;
  sprite_url: string;
  reason: string;
  recommended_moves: RecommendedMove[];
}

export interface RecommendedMove {
  name: string;
  type: string;
  power: number;
  accuracy: number;
  description: string;
}

export interface TypeMatchup {
  strong_against: CounterPokemon[];
  weak_against: CounterPokemon[];
}

export interface EpisodeAppearance {
  series: string;
  episode: string;
  role: string;
}

export interface PokemonListItem {
  id: number;
  name_en: string;
  name_ko: string;
  types: PokemonType[];
  overall: number;
  sprite_url: string;
  generation: number;
}

export interface Pokemon {
  id: number;
  name_en: string;
  name_ko: string;
  types: PokemonType[];
  stats: PokemonStats;
  overall: number;
  abilities: Ability[];
  moves: Move[];
  evolution_chain: EvolutionNode[];
  matchups: TypeMatchup;
  description: string;
  episodes: EpisodeAppearance[];
  strategic_usage: string;
  generation: number;
  height: number;
  weight: number;
  base_experience: number;
  sprites: SpriteSet;
}

export interface PokemonFilters {
  search: string;
  generations: number[];
  types: PokemonType[];
  sortBy: 'id' | 'name' | 'overall';
  sortOrder: 'asc' | 'desc';
  page: number;
}
