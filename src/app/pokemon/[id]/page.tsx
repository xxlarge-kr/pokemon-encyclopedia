import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { loadPokemonDetail, getAllPokemonIds } from '@/lib/api';
import { capitalize, padId } from '@/lib/utils';
import { HeroSection } from '@/components/pokemon/HeroSection';
import { StatsRadarChart } from '@/components/pokemon/StatsRadarChart';
import { AbilityList } from '@/components/pokemon/AbilityList';
import { EvolutionChain } from '@/components/pokemon/EvolutionChain';
import { TypeMatchups } from '@/components/pokemon/TypeMatchups';
import { EpisodeList } from '@/components/pokemon/EpisodeList';
import { MovesetTable } from '@/components/pokemon/MovesetTable';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return getAllPokemonIds().map(id => ({ id: String(id) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const pokemon = loadPokemonDetail(Number(id));
  if (!pokemon) return { title: 'Pokemon Not Found' };

  return {
    title: `${capitalize(pokemon.name_en)} / ${pokemon.name_ko} (#${padId(pokemon.id)}) | Pokemon Encyclopedia`,
    description: pokemon.description || `View stats, evolution chain, and type matchups for ${capitalize(pokemon.name_en)}.`,
    openGraph: {
      images: [pokemon.sprites.official_artwork],
    },
  };
}

export default async function PokemonDetailPage({ params }: PageProps) {
  const { id } = await params;
  const pokemon = loadPokemonDetail(Number(id));

  if (!pokemon) {
    notFound();
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <HeroSection pokemon={pokemon} />
      <StatsRadarChart stats={pokemon.stats} types={pokemon.types} overall={pokemon.overall} />
      <AbilityList abilities={pokemon.abilities} description={pokemon.description} />
      <EvolutionChain chain={pokemon.evolution_chain} currentId={pokemon.id} />
      <TypeMatchups matchups={pokemon.matchups} />
      <EpisodeList episodes={pokemon.episodes} />
      <MovesetTable moves={pokemon.moves} />
    </main>
  );
}
