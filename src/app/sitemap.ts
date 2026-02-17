import { MetadataRoute } from 'next';
import { POKEMON_COUNT } from '@/lib/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const pokemonPages = Array.from({ length: POKEMON_COUNT }, (_, i) => ({
    url: `https://pokemon-encyclopedia.example.com/pokemon/${i + 1}`,
    lastModified: new Date(),
  }));

  return [
    {
      url: 'https://pokemon-encyclopedia.example.com',
      lastModified: new Date(),
    },
    ...pokemonPages,
  ];
}
