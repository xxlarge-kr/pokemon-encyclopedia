import { loadPokemonList } from '@/lib/api';
import { PokemonListPage } from '@/components/pokemon/PokemonListPage';

export default function Home() {
  const allPokemon = loadPokemonList();
  return <PokemonListPage initialPokemon={allPokemon} />;
}
