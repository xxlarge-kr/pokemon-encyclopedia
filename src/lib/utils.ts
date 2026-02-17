import { GENERATION_RANGES, ARTWORK_BASE } from './constants';

export function padId(id: number): string {
  return String(id).padStart(3, '0');
}

export function getOfficialArtwork(id: number): string {
  return `${ARTWORK_BASE}/${id}.png`;
}

export function getGenerationFromId(id: number): number {
  for (const [gen, [start, end]] of Object.entries(GENERATION_RANGES)) {
    if (id >= start && id <= end) return Number(gen);
  }
  return 9;
}

export function formatStatName(stat: string): string {
  const map: Record<string, string> = {
    'hp': 'HP',
    'attack': 'ATK',
    'defense': 'DEF',
    'special-attack': 'SP.ATK',
    'special-defense': 'SP.DEF',
    'speed': 'SPD',
  };
  return map[stat] || stat.toUpperCase();
}

export function formatHeight(dm: number): string {
  return `${(dm / 10).toFixed(1)} m`;
}

export function formatWeight(hg: number): string {
  return `${(hg / 10).toFixed(1)} kg`;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
