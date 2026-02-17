import type { PokemonType } from '@/types/pokemon';

export const TYPE_COLORS: Record<PokemonType, string> = {
  normal:   '#A8A77A',
  fire:     '#EE8130',
  water:    '#6390F0',
  electric: '#F7D02C',
  grass:    '#7AC74C',
  ice:      '#96D9D6',
  fighting: '#C22E28',
  poison:   '#A33EA1',
  ground:   '#E2BF65',
  flying:   '#A98FF3',
  psychic:  '#F95587',
  bug:      '#A6B91A',
  rock:     '#B6A136',
  ghost:    '#735797',
  dragon:   '#6F35FC',
  dark:     '#705746',
  steel:    '#B7B7CE',
  fairy:    '#D685AD',
};

export const STAT_MAX = 255;
export const OVERALL_MAX = 780;
export const POKEMON_COUNT = 1025;
export const PER_PAGE = 48;

export const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const ALL_TYPES: PokemonType[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

export const GENERATION_RANGES: Record<number, [number, number]> = {
  1: [1, 151],
  2: [152, 251],
  3: [252, 386],
  4: [387, 493],
  5: [494, 649],
  6: [650, 721],
  7: [722, 809],
  8: [810, 905],
  9: [906, 1025],
};

export const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
export const ARTWORK_BASE = `${SPRITE_BASE}/other/official-artwork`;
export const DREAM_WORLD_BASE = `${SPRITE_BASE}/other/dream-world`;
export const HOME_BASE = `${SPRITE_BASE}/other/home`;
