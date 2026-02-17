export default function PokemonLoading() {
  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Hero skeleton */}
      <div className="rounded-2xl bg-gray-800/50 p-8 animate-pulse">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-64 h-64 bg-gray-700 rounded-xl" />
          <div className="flex-1 space-y-4">
            <div className="h-4 w-16 bg-gray-700 rounded" />
            <div className="h-10 w-48 bg-gray-700 rounded" />
            <div className="h-5 w-24 bg-gray-700 rounded" />
            <div className="flex gap-2">
              <div className="h-7 w-16 bg-gray-700 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="bg-gray-800 rounded-xl p-6 animate-pulse">
        <div className="h-6 w-32 bg-gray-700 rounded mb-6" />
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-1/2 h-[300px] bg-gray-700/50 rounded" />
          <div className="w-full lg:w-1/2 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-4 bg-gray-700 rounded" />
            ))}
          </div>
        </div>
      </div>

      {/* Other sections skeleton */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-gray-800 rounded-xl p-6 animate-pulse">
          <div className="h-6 w-40 bg-gray-700 rounded mb-4" />
          <div className="space-y-3">
            <div className="h-16 bg-gray-700/50 rounded" />
            <div className="h-16 bg-gray-700/50 rounded" />
          </div>
        </div>
      ))}
    </main>
  );
}
