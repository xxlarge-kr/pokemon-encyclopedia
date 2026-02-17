import fs from 'fs';
import path from 'path';
import type { PokemonListItem, Pokemon, EvolutionNode, TypeMatchup } from '@/types/pokemon';

const DATA_DIR = path.join(process.cwd(), 'public/data');

function readJSON(filename: string): any {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8'));
}

export function loadPokemonList(): PokemonListItem[] {
  return readJSON('pokemon-list.json');
}

export function loadPokemonDetail(id: number): Pokemon | null {
  const allPokemon: any[] = readJSON('pokemon-base.json');
  const pokemon = allPokemon.find(p => p.id === id);
  if (!pokemon) return null;

  const matchups: Record<string, TypeMatchup> = readJSON('type-matchups.json');
  const extended: Record<string, any> = readJSON('pokemon-extended.json');
  const chains: Record<string, EvolutionNode> = readJSON('evolution-chains.json');
  const pokemonToChain: Record<string, number> = readJSON('pokemon-to-chain.json');

  const chainId = pokemonToChain[String(id)];
  const chain = chainId ? chains[String(chainId)] : null;

  return {
    ...pokemon,
    evolution_chain: chain ? [chain] : [],
    matchups: matchups[String(id)] || { strong_against: [], weak_against: [] },
    episodes: extended[String(id)]?.episodes || [],
    strategic_usage: extended[String(id)]?.strategic_usage || '',
  };
}

export function getAllPokemonIds(): number[] {
  return Array.from({ length: 1025 }, (_, i) => i + 1);
}
