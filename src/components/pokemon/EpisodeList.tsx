import type { EpisodeAppearance } from '@/types/pokemon';

interface EpisodeListProps {
  episodes: EpisodeAppearance[];
}

export function EpisodeList({ episodes }: EpisodeListProps) {
  if (episodes.length === 0) {
    return (
      <section className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
          Episode Appearances
        </h2>
        <p className="text-gray-500 italic text-sm">No episode data available for this Pokemon.</p>
      </section>
    );
  }

  // Group by series
  const grouped = episodes.reduce((acc, ep) => {
    (acc[ep.series] = acc[ep.series] || []).push(ep);
    return acc;
  }, {} as Record<string, EpisodeAppearance[]>);

  return (
    <section className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
        Episode Appearances
      </h2>
      <div className="space-y-6">
        {Object.entries(grouped).map(([series, eps]) => (
          <div key={series}>
            <h3 className="text-gray-300 font-semibold text-sm mb-2">{series}</h3>
            <div className="space-y-2">
              {eps.map((ep, i) => (
                <div key={i} className="bg-gray-700/30 rounded-lg p-3">
                  <p className="text-white text-sm font-medium">{ep.episode}</p>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">{ep.role}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
