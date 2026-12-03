import { useParams, Link } from 'react-router-dom';
import { useMemo } from 'react';
import { ArrowLeftIcon, RectangleStackIcon, HeartIcon, SpeakerWaveIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { useFilteredBooks } from '../hooks/useBooks';
import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '../services/categories';
import { BookCard } from '../components/common/BookCard';
import { useUserStore } from '../store/useUserStore';
import toast from 'react-hot-toast';

export const CategoryPage = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const { books, isLoading } = useFilteredBooks();
  const { user, toggleFavorite } = useUserStore();
  
  // Гирифтани категорияҳо аз база
  const { data: dbCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories
  });

  // Ёфтани категория бо ID ё "all" барои ҳамаи китобҳо
  const category = useMemo(() => {
    if (!categoryId) return null;
    if (categoryId === 'all') {
      return { id: 'all', name: 'Ҳамаи китобҳо', icon: '📚', description: '' };
    }
    return dbCategories.find(cat => cat.id === categoryId);
  }, [categoryId, dbCategories]);

  // Фильтр кардани китобҳо ба асоси категория
  const categoryBooks = useMemo(() => {
    if (!category) return [];
    if (category.id === 'all') {
      return books;
    }
    return books.filter(book => book.category === category.name);
  }, [books, category]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl pl-4 md:px-4 py-6">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-32 rounded-2xl bg-slate-800/50 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl pl-4 md:px-4 py-6">
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 transition mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Бозгашт ба категорияҳо
          </Link>
          <div className="text-center py-16">
            <h2 className="text-2xl font-bold text-white mb-2">Категория ёфт нашуд</h2>
            <p className="text-slate-400">Категорияи интихобшуда мавҷуд нест.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl pl-4 md:px-4 py-4">
          {/* Mobile - Link to Catalog */}
          <Link
            to="/catalog"
            className="md:hidden inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 transition mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Бозгашт ба категорияҳо
          </Link>
          {/* Desktop - Link to Categories */}
          <Link
            to="/categories"
            className="hidden md:inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 transition mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Бозгашт ба категорияҳо
          </Link>
          <div className="flex items-center gap-3">
            {category.id === 'all' ? (
              <RectangleStackIcon className="h-8 w-8 text-purple-400" />
            ) : (
              <span className="text-3xl">{category.icon}</span>
            )}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">{category.name}</h1>
              <p className="text-sm text-slate-400 mt-1">
                {categoryBooks.length} китоб
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl pl-4 md:px-4 py-6">
        {categoryBooks.length === 0 ? (
          <div className="rounded-2xl border border-white/20 bg-slate-800/50 p-8 text-center text-slate-400">
            Дар ин категория китоб нест.
          </div>
        ) : (
          <>
            {/* Mobile Version - List Layout */}
            <div className="md:hidden space-y-3">
              {categoryBooks.map((book) => {
                const favoriteBooks = user?.favoriteBooks || [];
                const isFavorite = favoriteBooks.includes(book.id);
                const isFree = book.isFree || book.price === 0;
                const isPurchased = user?.purchasedBooks?.includes(book.id) || false;
                
                const handleFavorite = (e: React.MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleFavorite(book.id);
                  toast.success(isFavorite ? 'Аз писанддидаҳо хориҷ шуд' : 'Ба писанддидаҳо илова шуд');
                };

                return (
                  <Link
                    key={book.id}
                    to={`/book/${book.id}`}
                    className="group relative flex gap-3 rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/90 to-slate-900/90 p-3 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300"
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
                        <h3 className="text-sm font-bold text-white mb-1 line-clamp-1 group-hover:text-purple-400 transition-colors">{book.title}</h3>
                        <p className="text-xs text-slate-400 mb-2">Автор: {book.author}</p>
                        
                        {/* Meta Info Tags */}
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
                      onClick={handleFavorite}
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

            {/* Desktop Version - Grid Layout */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {categoryBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

