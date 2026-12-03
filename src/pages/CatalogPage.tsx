import { useState, useMemo } from 'react';
import { MagnifyingGlassIcon, HeartIcon, ChevronRightIcon, SpeakerWaveIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { Link, useSearchParams } from 'react-router-dom';
import { useFilteredBooks } from '../hooks/useBooks';
import { useFiltersStore } from '../store/useFiltersStore';
import { useUserStore } from '../store/useUserStore';
import toast from 'react-hot-toast';

export const CatalogPage = () => {
  const { search, setSearch } = useFiltersStore();
  const { books, isLoading } = useFilteredBooks();
  const { user, toggleFavorite } = useUserStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const sortParam = searchParams.get('sort');
  const formatParam = searchParams.get('format');

  // Гирдани категорияҳо аз китобҳо
  const categories = useMemo(() => {
    const categoryMap = new Map<string, { name: string; count: number; books: typeof books }>();
    
    books.forEach((book) => {
      const catName = book.category || 'Дигар';
      if (!categoryMap.has(catName)) {
        categoryMap.set(catName, { name: catName, count: 0, books: [] });
      }
      const cat = categoryMap.get(catName)!;
      cat.count++;
      cat.books.push(book);
    });

    return Array.from(categoryMap.values()).sort((a, b) => b.count - a.count);
  }, [books]);

  // Филтр кардани китобҳо бо category, sort=latest ва format=audio
  const filteredBooks = useMemo(() => {
    let filtered = books;

    // Филтр кардани китобҳои аудио
    if (formatParam === 'audio') {
      filtered = filtered.filter((book) => {
        return book.format === 'audio' || book.hasAudio === true;
      });
    }

    // Агар sort=latest бошад, танҳо китобҳои 7 рӯзи охирро нишон диҳ
    if (sortParam === 'latest') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      filtered = filtered.filter((book) => {
        if (!book.createdAt) {
          return false; // Агар createdAt нест, китобро нишон надиҳ
        }
        const bookCreatedAt = new Date(book.createdAt);
        return bookCreatedAt >= sevenDaysAgo;
      });
      
      // Сортировка аз рӯи createdAt (навтарин аввал)
      filtered = filtered.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
    }

    // Филтр кардани китобҳо бо category
    if (selectedCategory) {
      filtered = filtered.filter((book) => book.category === selectedCategory);
    }

    return filtered;
  }, [books, selectedCategory, sortParam, formatParam]);

  const handleFavorite = (bookId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const favoriteBooks = user?.favoriteBooks || [];
    const isFavorite = favoriteBooks.includes(bookId);
    toggleFavorite(bookId);
    toast.success(isFavorite ? 'Аз писанддидаҳо хориҷ шуд' : 'Ба писанддидаҳо илова шуд');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {/* Search Bar */}
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-800/50 px-4 py-3">
            <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск книг..."
              className="flex-1 bg-transparent text-white placeholder:text-slate-400 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Categories */}
        {!selectedCategory && (
          <div className="mb-6 space-y-3">
            {categories.map((category) => {
              const bgImage = category.books[0]?.coverUrl || '';
              return (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className="group relative w-full overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/90 to-slate-900/90 p-3 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 text-left"
                >
                  {/* Background blur effect */}
                  {bgImage && (
                    <div
                      className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-300"
                      style={{
                        backgroundImage: `url(${bgImage})`,
                        filter: 'blur(20px)',
                        transform: 'scale(1.1)'
                      }}
                    />
                  )}
                  
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-white mb-1 group-hover:text-purple-400 transition-colors">{category.name}</h3>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-purple-500/20 px-1.5 py-0.5 rounded-full border border-purple-500/30">
                          <span className="text-xs font-semibold text-purple-400">{category.count}</span>
                          <span className="text-[10px] text-slate-400">Книга</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {category.books.slice(0, 3).map((book, idx) => (
                          <div
                            key={book.id}
                            className="relative overflow-hidden rounded-lg border-2 border-slate-700 shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:z-20"
                            style={{ zIndex: 3 - idx }}
                          >
                            <img
                              src={book.coverUrl}
                              alt={book.title}
                              className="h-14 w-10 object-cover"
                            />
                          </div>
                        ))}
                      </div>
                      <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-purple-400 transition-colors flex-shrink-0" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Back button if category selected */}
        {selectedCategory && (
          <button
            onClick={() => setSelectedCategory(null)}
            className="mb-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 hover:border-purple-500/50 text-xs font-medium text-purple-400 transition-all"
          >
            <ChevronRightIcon className="h-3.5 w-3.5 rotate-180" />
            Бозгашт ба категорияҳо
          </button>
        )}

        {/* Books List */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-32 rounded-2xl border border-white/20 bg-slate-800/50 animate-pulse" />
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="rounded-2xl border border-white/20 bg-slate-800/50 p-8 text-center text-slate-400">
            Китоб бо чунин филтрҳо ёфт нашуд.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBooks.map((book) => {
              const favoriteBooks = user?.favoriteBooks || [];
              const isFavorite = favoriteBooks.includes(book.id);
              const isFree = book.isFree || book.price === 0;
              const isPurchased = user?.purchasedBooks?.includes(book.id) || false;
              return (
                <Link
                  key={book.id}
                  to={`/book/${book.id}`}
                  className="group relative flex gap-3 rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/90 to-slate-900/90 p-3 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Cover Image */}
                  <div className="relative flex-shrink-0">
                    <div className="relative h-28 w-20 overflow-hidden rounded-lg shadow-xl">
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                      
                      {/* Rating Badge */}
                      <div className="absolute bottom-1 left-1 flex items-center gap-0.5 bg-slate-900/95 backdrop-blur-sm px-1.5 py-0.5 rounded-full border border-white/10 shadow-lg">
                        <StarSolidIcon className="h-2.5 w-2.5 text-yellow-400" />
                        <span className="text-[10px] font-semibold text-white">{book.rating.toFixed(1)}</span>
                      </div>
                      
                      {/* Audio Badge */}
                      {book.hasAudio && (
                        <div className="absolute top-1 right-1 flex items-center gap-0.5 rounded-full bg-gradient-to-r from-purple-600 to-purple-700 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-lg border border-purple-400/30">
                          <SpeakerWaveIcon className="h-2.5 w-2.5" />
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white mb-0.5 line-clamp-2 group-hover:text-purple-400 transition-colors">{book.title}</h3>
                      <p className="text-xs text-slate-400 mb-2">Автор: {book.author}</p>
                      
                      {/* Meta Info */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <div className="flex items-center gap-0.5 text-[10px] text-slate-500 bg-slate-700/50 px-1.5 py-0.5 rounded">
                          <span>{book.format.toUpperCase()}</span>
                          {book.hasAudio && <span className="text-purple-400">+A</span>}
                        </div>
                        <div className="flex items-center gap-0.5 text-[10px] text-slate-500 bg-slate-700/50 px-1.5 py-0.5 rounded">
                          <EyeIcon className="h-2.5 w-2.5" />
                          <span>{book.readers > 999 ? `${(book.readers / 1000).toFixed(1)}k` : book.readers}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 bg-slate-700/50 px-1.5 py-0.5 rounded">
                          {book.category}
                        </div>
                      </div>
                    </div>
                    
                    {/* Price */}
                    <div className="mt-auto pt-2 border-t border-slate-700/50">
                      {isFree ? (
                        <p className="text-sm font-bold text-green-400">Ройгон</p>
                      ) : isPurchased ? (
                        <p className="text-sm font-bold text-green-400">Харидшуда</p>
                      ) : book.discountText ? (
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-semibold text-red-400 line-through">
                            {book.price.toFixed()} смн
                          </p>
                          <p className="text-sm font-bold text-white">
                            {(() => {
                              const discountMatch = book.discountText.match(/-?(\d+)%/);
                              if (discountMatch) {
                                const discountPercent = parseInt(discountMatch[1], 10);
                                const discountedPrice = book.price * (1 - discountPercent / 100);
                                return discountedPrice.toFixed() + ' смн';
                              }
                              return book.price.toFixed() + ' смн';
                            })()}
                          </p>
                          <span className="text-[10px] font-semibold text-purple-400 bg-purple-500/20 px-1.5 py-0.5 rounded">
                            {book.discountText}
                          </span>
                        </div>
                      ) : (
                        <p className="text-sm font-bold text-white">{book.price.toFixed()} смн</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Favorite Button */}
                  <button
                    onClick={(e) => handleFavorite(book.id, e)}
                    onTouchStart={(e) => {
                      e.stopPropagation();
                    }}
                    className="absolute top-2 right-2 flex-shrink-0 p-1.5 rounded-full backdrop-blur-md border transition-all duration-300 hover:scale-110 active:scale-95 touch-manipulation z-10"
                    style={{ 
                      touchAction: 'manipulation',
                      backgroundColor: isFavorite ? 'rgba(239, 68, 68, 0.9)' : 'rgba(15, 23, 42, 0.9)',
                      borderColor: isFavorite ? 'rgba(248, 113, 113, 0.5)' : 'rgba(255, 255, 255, 0.2)'
                    }}
                  >
                    {isFavorite ? (
                      <HeartSolidIcon className="h-4 w-4 text-white" />
                    ) : (
                      <HeartIcon className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};


