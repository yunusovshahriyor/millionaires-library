import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronRightIcon, 
  StarIcon,
  RectangleStackIcon
} from '@heroicons/react/24/outline';
import { useQuery } from '@tanstack/react-query';
import { useFilteredBooks } from '../hooks/useBooks';
import { BookCard } from '../components/common/BookCard';
import { fetchCategories } from '../services/categories';
import { fetchStories } from '../services/stories';
import type { Category } from '../types/book';

// Компоненти Stories Section
const StoriesSection = () => {
  const { data: stories = [], isLoading } = useQuery({
    queryKey: ['stories'],
    queryFn: fetchStories
  });

  if (isLoading) {
    return (
      <div className="pl-4 py-4">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex-shrink-0 w-20 animate-pulse">
              <div className="h-20 w-20 rounded-full bg-slate-800/50 mb-2" />
              <div className="h-3 w-16 bg-slate-800/50 rounded mx-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stories.length === 0) {
    return null;
  }

  return (
    <div className="pl-4 py-4 bg-slate-950/95 backdrop-blur-lg">
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {stories.map((story) => (
          <Link
            key={story.id}
            to={`/stories/${story.id}`}
            className="flex-shrink-0 flex flex-col items-center gap-2 group"
          >
            <div className="relative">
              <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-gradient-to-r from-purple-500 to-cyan-500 ring-2 ring-purple-500/50 group-hover:ring-purple-400 transition-all">
                <img
                  src={story.slides[0]?.imageUrl || ''}
                  alt={story.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <p className="text-xs text-white text-center max-w-[80px] line-clamp-1 group-hover:text-purple-400 transition">
              {story.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const HomePage = () => {
  const { books, isLoading } = useFilteredBooks();
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [showAudioOnly, setShowAudioOnly] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  // Гирифтани категорияҳо аз база
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        const categories = await fetchCategories();
        setDbCategories(categories);
      } finally {
        setCategoriesLoading(false);
      }
    };
    loadCategories();
  }, []);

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

  // Фильтр кардани китобҳо ба асоси аудио
  const filteredBooks = useMemo(() => {
    let filtered = books;
    
    // Фильтр ба асоси аудио
    if (showAudioOnly) {
      filtered = filtered.filter(book => book.hasAudio || book.format === 'audio');
    }
    
    return filtered;
  }, [books, showAudioOnly]);

  // Категорияи "Ҳамаи китобҳо" дар аввал
  const allBooksCategory = {
    name: showAudioOnly ? 'Аудио китобҳо' : 'Ҳамаи китобҳо',
    count: filteredBooks.length,
    books: filteredBooks
  };

  // Категорияҳои дигар
  const otherCategories = categories.filter(cat => cat.name !== 'Ҳамаи китобҳои дар барнома мавҷуд буда');

  // Мутобиқ кардани номи категорияҳо
  const getCategoryDisplayName = (name: string) => {
    const nameMap: Record<string, string> = {
      'Бизнес': '',
      'Адабиёт': '',
      'Молиявӣ': '',
      'Рушди шахсӣ': ''
    };
    return nameMap[name] || name;
  };

  // Background image барои категорияҳо (аз китобҳои категория)
  const getCategoryBackground = (categoryBooks: typeof books) => {
    if (categoryBooks.length > 0) {
      return categoryBooks[0].coverUrl;
    }
    return '';
  };



  return (
    <>
      {/* Desktop Version */}
      <div className="hidden md:block">
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto bg-slate-950 px-8 py-6">
          {/* Categories */}
          <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {categoriesLoading ? (
              <>
                {/* All button skeleton */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 animate-pulse whitespace-nowrap">
                  <div className="w-6 h-6 rounded bg-slate-700" />
                  <div className="h-4 w-24 rounded bg-slate-700" />
                </div>
                {/* Audio button skeleton */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 animate-pulse whitespace-nowrap">
                  <div className="w-6 h-6 rounded bg-slate-700" />
                  <div className="h-4 w-16 rounded bg-slate-700" />
                </div>
              </>
            ) : (
              <>
            {/* All button */}
            <button
              onClick={() => {
                setShowAudioOnly(false);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition whitespace-nowrap ${
                !showAudioOnly
                  ? 'bg-purple-500/20 border-purple-500 shadow-md'
                  : 'bg-slate-800 border-slate-700 hover:border-purple-500 hover:shadow-md'
              }`}
            >
              <span className={`inline-flex items-center justify-center ${!showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`} style={{ width: '1.5rem', height: '1.5rem', fontSize: '1.125rem' }}>
                <RectangleStackIcon className="h-6 w-6" />
              </span>
              <span className={`text-sm font-medium ${!showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`}>Ҳамаи китобҳо</span>
            </button>
            
            {/* Audio button */}
            <button
              onClick={() => {
                setShowAudioOnly(true);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition whitespace-nowrap ${
                showAudioOnly
                  ? 'bg-purple-500/20 border-purple-500 shadow-md'
                  : 'bg-slate-800 border-slate-700 hover:border-purple-500 hover:shadow-md'
              }`}
            >
              <span className={`inline-flex items-center justify-center ${showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`} style={{ width: '1.5rem', height: '1.5rem', fontSize: '1.125rem' }}>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              </span>
              <span className={`text-sm font-medium ${showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`}>Аудиоҳо</span>
            </button>
              </>
            )}
            
            {/* Categories from database */}
            {!categoriesLoading && dbCategories.map((category) => (
              <Link
                key={category.id}
                to={`/category/${category.id}`}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:border-purple-500 hover:shadow-md transition whitespace-nowrap"
              >
                <span className="inline-flex items-center justify-center" style={{ width: '1.5rem', height: '1.5rem', fontSize: '1.125rem' }}>{category.icon}</span>
                <span className="text-sm font-medium text-slate-300">{category.name}</span>
              </Link>
            ))}
      </div>

          {isLoading ? (
            <div className="space-y-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-3xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {/* Ройхати ҳамаи китобҳо - горизонталӣ */}
              {allBooksCategory.books.length > 0 && (
              <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-white">{allBooksCategory.name}</h2>
                    <Link
                      to="/category/all"
                      className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-purple-400 transition"
                    >
                      Ҳамаи китобҳо
                      <ChevronRightIcon className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {allBooksCategory.books.map((book) => (
                      <BookCard key={book.id} book={book} />
                    ))}
              </div>
            </div>
              )}
            
              {/* Категорияҳо - вертикалӣ */}
              {otherCategories.map((category) => {
                const dbCategory = dbCategories.find(cat => cat.name === category.name);
                const categoryLink = dbCategory ? `/category/${dbCategory.id}` : `/catalog?category=${encodeURIComponent(category.name)}`;
                return (
                <div key={category.name}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-white">{getCategoryDisplayName(category.name)}</h2>
                    <Link
                      to={categoryLink}
                      className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-purple-400 transition"
                    >
                      Ҳамаи китобҳо
                      <ChevronRightIcon className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {category.books.map((book) => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
          )}
          </div>
        </div>

      {/* Mobile Version */}
      <div className="md:hidden min-h-screen bg-slate-950 text-white pb-20">
        {/* Stories Section */}
        <StoriesSection />

        {/* Categories Navigation - Mobile */}
        <div className="pl-4 py-2 bg-slate-950/95 backdrop-blur-lg">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {categoriesLoading ? (
              <>
                {/* All button skeleton */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 animate-pulse whitespace-nowrap flex-shrink-0">
                  <div className="w-4 h-4 rounded bg-slate-700" />
                  <div className="h-3 w-12 rounded bg-slate-700" />
                </div>
                {/* Audio button skeleton */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 animate-pulse whitespace-nowrap flex-shrink-0">
                  <div className="w-4 h-4 rounded bg-slate-700" />
                  <div className="h-3 w-10 rounded bg-slate-700" />
                </div>
              </>
            ) : (
              <>
                {/* All button */}
                <button
                  onClick={() => {
                    setShowAudioOnly(false);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition whitespace-nowrap flex-shrink-0 ${
                    !showAudioOnly
                      ? 'bg-purple-500/20 border-purple-500 shadow-md'
                      : 'bg-slate-800 border-slate-700 hover:border-purple-500 hover:shadow-md'
                  }`}
                >
                  <span className={`inline-flex items-center justify-center ${!showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`} style={{ width: '1rem', height: '1rem', fontSize: '1rem' }}>
                    <RectangleStackIcon className="h-4 w-4" />
                  </span>
                  <span className={`text-xs font-medium ${!showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`}>Ҳама</span>
                </button>
                
                {/* Audio button */}
                <button
                  onClick={() => {
                    setShowAudioOnly(true);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition whitespace-nowrap flex-shrink-0 ${
                    showAudioOnly
                      ? 'bg-purple-500/20 border-purple-500 shadow-md'
                      : 'bg-slate-800 border-slate-700 hover:border-purple-500 hover:shadow-md'
                  }`}
                >
                  <span className={`inline-flex items-center justify-center ${showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`} style={{ width: '1rem', height: '1rem', fontSize: '1rem' }}>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                  </span>
                  <span className={`text-xs font-medium ${showAudioOnly ? 'text-purple-400' : 'text-slate-300'}`}>Аудио</span>
                </button>
              </>
            )}
            
            {/* Categories from database */}
            {!categoriesLoading && (showAllCategories ? dbCategories : dbCategories.slice(0, 5)).map((category) => (
              <Link
                key={category.id}
                to={`/category/${category.id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:border-purple-500 hover:shadow-md transition whitespace-nowrap flex-shrink-0"
              >
                <span className="inline-flex items-center justify-center" style={{ width: '1rem', height: '1rem', fontSize: '1rem' }}>{category.icon}</span>
                <span className="text-xs font-medium text-slate-300">{category.name}</span>
              </Link>
            ))}
            
            {/* Кнопкаи "Ҳамаи категорияҳо" / "Кӯтоҳ кардан" */}
            {!categoriesLoading && dbCategories.length > 5 && (
              <button
                onClick={() => setShowAllCategories(!showAllCategories)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-500/50 bg-purple-500/10 hover:bg-purple-500/20 hover:border-purple-500 transition whitespace-nowrap flex-shrink-0"
              >
                <span className="text-xs font-medium text-purple-400">
                  {showAllCategories ? 'Кӯтоҳ кардан' : 'Ҳамаи категорияҳо'}
                </span>
                <ChevronRightIcon className={`h-4 w-4 text-purple-400 transition-transform ${showAllCategories ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <div className="py-4">
          {isLoading ? (
            <div className="space-y-6 pl-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-3xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Категорияи "Ҳамаи китобҳо" */}
              {allBooksCategory.books.length > 0 && (
                <div className="relative overflow-hidden rounded-2xl ml-4">
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${getCategoryBackground(allBooksCategory.books)})`,
                      filter: 'blur(40px) brightness(0.3)',
                      transform: 'scale(1.1)'
                    }}
                  />
                  <div className="relative z-10 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h2 className="text-xl font-bold text-white mb-1">{allBooksCategory.name}</h2>
                        <p className="text-sm text-slate-300">{allBooksCategory.count} адад</p>
                      </div>
                      <Link
                        to="/category/all"
                        className="flex-shrink-0 h-8 w-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition"
                      >
                        <ChevronRightIcon className="h-5 w-5 text-white" />
                      </Link>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                      {allBooksCategory.books.map((book) => (
                        <Link
                          key={book.id}
                          to={`/book/${book.id}`}
                          className="flex-shrink-0 w-24"
                        >
                          <div className="relative">
                            <img
                              src={book.coverUrl}
                              alt={book.title}
                              className="h-36 w-24 object-cover rounded-lg shadow-xl mb-2"
                            />
                            <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <StarIcon key={i} className="h-2.5 w-2.5 text-yellow-400 fill-yellow-400" />
                              ))}
                            </div>
                          </div>
                          <h3 className="text-xs font-semibold text-white mb-0.5 line-clamp-2 leading-tight">{book.title}</h3>
                          <p className="text-xs text-slate-400 line-clamp-1">{book.author}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Категорияҳои дигар */}
              {otherCategories.map((category) => {
                const bgImage = getCategoryBackground(category.books);
                return (
                  <div key={category.name} className="relative overflow-hidden rounded-2xl ml-4">
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage: `url(${bgImage})`,
                        filter: 'blur(40px) brightness(0.3)',
                        transform: 'scale(1.1)'
                      }}
                    />
                    <div className="relative z-10 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h2 className="text-xl font-bold text-white mb-1">{getCategoryDisplayName(category.name)}</h2>
                          <p className="text-sm text-slate-300">{category.count} адад</p>
                        </div>
                        <Link
                          to={(() => {
                            const dbCategory = dbCategories.find(cat => cat.name === category.name);
                            return dbCategory ? `/category/${dbCategory.id}` : `/catalog?category=${encodeURIComponent(category.name)}`;
                          })()}
                          className="flex-shrink-0 h-8 w-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition"
                        >
                          <ChevronRightIcon className="h-5 w-5 text-white" />
                        </Link>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {category.books.map((book) => (
                          <Link
                            key={book.id}
                            to={`/book/${book.id}`}
                            className="flex-shrink-0 w-24"
                          >
                            <div className="relative">
                              <img
                                src={book.coverUrl}
                                alt={book.title}
                                className="h-36 w-24 object-cover rounded-lg shadow-xl mb-2"
                              />
                              <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <StarIcon key={i} className="h-2.5 w-2.5 text-yellow-400 fill-yellow-400" />
                                ))}
                              </div>
                            </div>
                            <h3 className="text-xs font-semibold text-white mb-0.5 line-clamp-2 leading-tight">{book.title}</h3>
                            <p className="text-xs text-slate-400 line-clamp-1">{book.author}</p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};


