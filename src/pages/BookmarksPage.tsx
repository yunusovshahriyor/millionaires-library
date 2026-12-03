import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchBooks } from '../services/books';
import { useUserStore } from '../store/useUserStore';
import { BookCard } from '../components/common/BookCard';
import { BookCardMobile } from '../components/common/BookCardMobile';
import { BookmarkIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import { useNavigate } from 'react-router-dom';

export const BookmarksPage = () => {
  const { user } = useUserStore();
  const navigate = useNavigate();

  const {
    data: allBooks = [],
    isLoading
  } = useQuery({
    queryKey: ['books'],
    queryFn: fetchBooks
  });

  // Гирдани китобҳои нигоҳдошта
  const bookmarkedBooks = useMemo(() => {
    if (!user?.savedBooks || user.savedBooks.length === 0) {
      return [];
    }
    
    return allBooks.filter((book) => 
      user.savedBooks?.includes(book.id)
    );
  }, [allBooks, user?.savedBooks]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center pb-20 md:pb-0">
        <div className="text-center">
          <BookmarkIcon className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Лутфан ворид шавед</h2>
          <p className="text-slate-400 mb-6">Барои дидани китобҳои нигоҳдошта, лутфан ба система ворид шавед</p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
          >
            Ворид шудан
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {/* Desktop Version */}
      <div className="hidden md:block">
        <div className="flex-1 overflow-y-auto bg-slate-950 px-8 py-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <BookmarkSolidIcon className="h-8 w-8 text-purple-500" />
              <h1 className="text-3xl font-bold text-white">Китобҳои нигоҳдошта</h1>
            </div>
            <p className="text-slate-400">
              {bookmarkedBooks.length > 0 
                ? `${bookmarkedBooks.length} китоб дар рӯйхати нигоҳдоштаҳо`
                : 'Ҳанӯз китобе дар рӯйхати нигоҳдоштаҳо нест'}
            </p>
          </div>

          {/* Books Grid */}
          {isLoading ? (
            <div className="grid grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : bookmarkedBooks.length > 0 ? (
            <div className="grid grid-cols-6 gap-4">
              {bookmarkedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <BookmarkIcon className="h-24 w-24 text-slate-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Китобҳои нигоҳдошта нестанд</h2>
              <p className="text-slate-400 mb-6">
                Китобҳое, ки шумо нигоҳ медоред, дар ин ҷо намоиш дода мешаванд
              </p>
              <button
                onClick={() => navigate('/catalog')}
                className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
              >
                Бозгашт ба каталог
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Version */}
      <div className="md:hidden min-h-screen bg-slate-950 text-white pb-20">
        {/* Header */}
        <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg telegram-header">
          <div className="pl-4 py-4">
            <div className="flex items-center gap-3 mb-2">
              <BookmarkSolidIcon className="h-6 w-6 text-purple-500" />
              <h1 className="text-xl font-bold text-white">Китобҳои нигоҳдошта</h1>
            </div>
            <p className="text-sm text-slate-400">
              {bookmarkedBooks.length > 0 
                ? `${bookmarkedBooks.length} китоб`
                : 'Ҳанӯз китобе нест'}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="py-4">
          {isLoading ? (
            <div className="space-y-4 pl-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-3xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : bookmarkedBooks.length > 0 ? (
            <div className="space-y-3 pl-4">
              {bookmarkedBooks.map((book) => (
                <BookCardMobile key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 pl-4">
              <BookmarkIcon className="h-20 w-20 text-slate-600 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">Китобҳои нигоҳдошта нестанд</h2>
              <p className="text-sm text-slate-400 mb-6">
                Китобҳое, ки шумо нигоҳ медоред, дар ин ҷо намоиш дода мешаванд
              </p>
              <button
                onClick={() => navigate('/catalog')}
                className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
              >
                Бозгашт ба каталог
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

