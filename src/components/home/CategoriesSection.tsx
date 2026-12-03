import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '../../services/categories';
import { categories as fallbackCategories } from '../../data/sampleBooks';

export const CategoriesSection = () => {
  const { data: categories = fallbackCategories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">Категорияҳои машҳур</h2>
          <p className="mt-2 text-sm text-slate-400">Жанрҳо ва равияҳое, ки китобхонаи шумо пешниҳод мекунад</p>
        </div>
        <button className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition">
          Намоиши ҳама →
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 rounded-3xl border border-white/15 bg-slate-800/50 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <div
              key={category.id}
              className={`rounded-3xl border border-white/15 bg-gradient-to-br ${category.accent || category.color || 'from-slate-500 to-slate-700'} p-6 text-white shadow-lg shadow-black/20`}
            >
              <div className="text-3xl">{category.icon}</div>
              <p className="mt-4 text-lg font-semibold text-white">{category.name}</p>
              <p className="text-sm text-white/80">{category.description}</p>
              <p className="mt-3 text-xs font-medium uppercase text-white/70">{category.count} китоб</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};


