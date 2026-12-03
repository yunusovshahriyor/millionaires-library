import { BookCard } from '../common/BookCard';
import { useFilteredBooks } from '../../hooks/useBooks';

export const BooksGrid = () => {
  const { books, isLoading } = useFilteredBooks();

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-80 rounded-3xl border border-slate-200 bg-white/80 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!books.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Китоб бо чунин филтрҳо ёфт нашуд. Филтрҳоро тағйир диҳед.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
};


