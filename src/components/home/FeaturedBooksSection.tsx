import { Link } from 'react-router-dom';
import { BookCard } from '../common/BookCard';
import { useFilteredBooks } from '../../hooks/useBooks';
import { sampleBooks } from '../../data/sampleBooks';

export const FeaturedBooksSection = () => {
  const { books, isLoading } = useFilteredBooks();
  const items = books.length ? books.slice(0, 4) : sampleBooks.slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">Китобҳои тавсияшуда</h2>
          <p className="mt-2 text-sm text-slate-400">Ин китобҳо бештар хонда мешаванд ва ба рӯйхати шумо илова мешаванд</p>
        </div>
        <Link to="/catalog" className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition">
          Ба каталог →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-72 rounded-3xl border border-white/20 bg-slate-900/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  );
};


