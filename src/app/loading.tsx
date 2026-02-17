export default function Loading() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="h-8 w-48 bg-gray-800 rounded animate-pulse mb-2" />
      <div className="h-4 w-72 bg-gray-800 rounded animate-pulse mb-6" />
      <div className="h-12 bg-gray-800 rounded-xl animate-pulse mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 48 }).map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-xl p-4 animate-pulse">
            <div className="aspect-square bg-gray-700 rounded-lg mb-3" />
            <div className="h-3 w-12 bg-gray-700 rounded mb-2" />
            <div className="h-4 w-20 bg-gray-700 rounded mb-1" />
            <div className="h-3 w-16 bg-gray-700 rounded" />
          </div>
        ))}
      </div>
    </main>
  );
}
