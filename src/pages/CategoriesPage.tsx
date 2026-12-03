import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchBooks } from '../services/books';
import { fetchCategories } from '../services/categories';
import { FolderIcon } from '@heroicons/react/24/outline';
import { FolderIcon as FolderSolidIcon } from '@heroicons/react/24/solid';

export const CategoriesPage = () => {
  const [searchParams] = useSearchParams();
  const sortParam = searchParams.get('sort');
  const formatParam = searchParams.get('format');

  const {
    data: allBooks = [],
    isLoading: isLoadingBooks
  } = useQuery({
    queryKey: ['books'],
    queryFn: fetchBooks
  });

  const {
    data: dbCategories = [],
    isLoading: isLoadingCategories
  } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories
  });

  // Филтр кардани китобҳо - агар sort=latest бошад, танҳо китобҳои 7 рӯзи охир
  // Агар format=audio бошад, танҳо китобҳои аудио
  const filteredBooks = useMemo(() => {
    let filtered = allBooks;

    // Филтр кардани китобҳои аудио
    if (formatParam === 'audio') {
      filtered = filtered.filter((book) => {
        return book.format === 'audio' || book.hasAudio === true;
      });
    }

    // Филтр кардани китобҳои 7 рӯзи охир
    if (sortParam === 'latest') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      filtered = filtered.filter((book) => {
        if (!book.createdAt) {
          return false;
        }
        const bookCreatedAt = new Date(book.createdAt);
        return bookCreatedAt >= sevenDaysAgo;
      });
    }

    return filtered;
  }, [allBooks, sortParam, formatParam]);

  // Гирдани категорияҳо аз китобҳо бо шумораи китобҳо ва пайванд бо категорияҳои база
  const categoriesWithCount = useMemo(() => {
    const categoryMap = new Map<string, { name: string; count: number; books: typeof filteredBooks; categoryId?: string }>();
    
    filteredBooks.forEach((book) => {
      const catName = book.category || 'Дигар';
      if (!categoryMap.has(catName)) {
        // Ёфтани категория аз база бо номи категория
        const dbCategory = dbCategories.find(cat => cat.name === catName);
        categoryMap.set(catName, { 
          name: catName, 
          count: 0, 
          books: [],
          categoryId: dbCategory?.id
        });
      }
      const cat = categoryMap.get(catName)!;
      cat.count++;
      cat.books.push(book);
    });

    const categories = Array.from(categoryMap.values());
    
    // Агар sort=latest бошад, китобҳоро дар ҳар категория аз рӯи createdAt мураттаб кун
    if (sortParam === 'latest') {
      categories.forEach((category) => {
        category.books.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA; // Навтарин аввал
        });
      });
    }

    return categories.sort((a, b) => b.count - a.count);
  }, [filteredBooks, dbCategories, sortParam]);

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
  const getCategoryBackground = (categoryBooks: typeof allBooks) => {
    if (categoryBooks.length > 0) {
      return categoryBooks[0].coverUrl;
    }
    return '';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {/* Desktop Version */}
      <div className="hidden md:block">
        <div className="flex-1 overflow-y-auto bg-slate-950 px-8 py-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <FolderSolidIcon className="h-8 w-8 text-purple-500" />
              <h1 className="text-3xl font-bold text-white">
                {formatParam === 'audio' ? 'Аудиокитобҳо' : sortParam === 'latest' ? 'Китобҳои нав' : 'Категорияҳо'}
              </h1>
            </div>
            <p className="text-slate-400">
              {formatParam === 'audio'
                ? (categoriesWithCount.length > 0 
                    ? `Аудиокитобҳо дар ${categoriesWithCount.length} категория`
                    : 'Ҳанӯз аудиокитоб нест')
                : sortParam === 'latest' 
                ? (categoriesWithCount.length > 0 
                    ? `Китобҳои иловашуда дар 7 рӯзи охир дар ${categoriesWithCount.length} категория`
                    : 'Китобҳои нав дар 7 рӯзи охир нестанд')
                : (categoriesWithCount.length > 0 
                    ? `${categoriesWithCount.length} категория дар барнома`
                    : 'Ҳанӯз категория нест')}
            </p>
          </div>

          {/* Categories Grid */}
          {(isLoadingBooks || isLoadingCategories) ? (

            <div className="grid grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-2xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : categoriesWithCount.length > 0 ? (
            <div className="grid grid-cols-3 gap-6">
              {categoriesWithCount.map((category) => {
                const bgImage = getCategoryBackground(category.books);
                return (
                  <Link
                    key={category.name}
                    to={category.categoryId ? `/category/${category.categoryId}` : `/catalog?category=${encodeURIComponent(category.name)}`}
                    className="group relative overflow-hidden rounded-2xl bg-slate-800/50 border border-slate-700 hover:border-purple-500 hover:shadow-lg transition-all"
                  >
                    {/* Background Image with Blur */}
                    {bgImage && (
                      <div
                        className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity"
                        style={{
                          backgroundImage: `url(${bgImage})`,
                          filter: 'blur(20px)',
                          transform: 'scale(1.1)'
                        }}
                      />
                    )}
                    
                    {/* Content */}
                    <div className="relative z-10 p-6 h-full flex flex-col justify-between min-h-[200px]">
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-400 transition">
                          {getCategoryDisplayName(category.name)}
                        </h3>
                        <p className="text-slate-400 text-sm mb-4">
                          {category.count} китоб
                        </p>
                      </div>
                      
                      {/* Sample Books */}
                      {category.books.length > 0 && (
                        <div className="flex gap-2 mt-4">
                          {category.books.slice(0, 3).map((book) => (
                            <img
                              key={book.id}
                              src={book.coverUrl}
                              alt={book.title}
                              className="w-12 h-16 object-cover rounded-lg shadow-lg"
                            />
                          ))}
                          {category.books.length > 3 && (
                            <div className="w-12 h-16 rounded-lg bg-slate-700/50 flex items-center justify-center">
                              <span className="text-xs font-semibold text-slate-300">
                                +{category.books.length - 3}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <FolderIcon className="h-24 w-24 text-slate-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Категорияҳо нестанд</h2>
              <p className="text-slate-400 mb-6">
                Категорияҳо дар ин ҷо намоиш дода мешаванд
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Version */}
      <div className="md:hidden min-h-screen bg-slate-950 text-white pb-20">
        {/* Header */}
        <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg">
          <div className="px-4 py-4">
            <div className="flex items-center gap-3 mb-2">
              <FolderSolidIcon className="h-6 w-6 text-purple-500" />
              <h1 className="text-xl font-bold text-white">
                {formatParam === 'audio' ? 'Аудиокитобҳо' : sortParam === 'latest' ? 'Китобҳои нав' : 'Категорияҳо'}
              </h1>
            </div>
            <p className="text-sm text-slate-400">
              {formatParam === 'audio'
                ? (categoriesWithCount.length > 0 
                    ? `Аудиокитобҳо дар ${categoriesWithCount.length} категория`
                    : 'Ҳанӯз аудиокитоб нест')
                : sortParam === 'latest' 
                ? (categoriesWithCount.length > 0 
                    ? `Китобҳои 7 рӯзи охир дар ${categoriesWithCount.length} категория`
                    : 'Китобҳои нав нестанд')
                : (categoriesWithCount.length > 0 
                    ? `${categoriesWithCount.length} категория`
                    : 'Ҳанӯз категория нест')}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="py-4">
          {(isLoadingBooks || isLoadingCategories) ? (
            <div className="space-y-4 px-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-48 rounded-3xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : categoriesWithCount.length > 0 ? (
            <div className="space-y-4 px-4">
              {categoriesWithCount.map((category) => {
                const bgImage = getCategoryBackground(category.books);
                return (
                  <Link
                    key={category.name}
                    to={category.categoryId ? `/category/${category.categoryId}` : `/catalog?category=${encodeURIComponent(category.name)}`}
                    className="block relative overflow-hidden rounded-3xl bg-slate-800/50 border border-slate-700 active:scale-[0.98] transition"
                  >
                    {/* Background Image with Blur */}
                    {bgImage && (
                      <div
                        className="absolute inset-0 bg-cover bg-center opacity-20"
                        style={{
                          backgroundImage: `url(${bgImage})`,
                          filter: 'blur(30px)',
                          transform: 'scale(1.1)'
                        }}
                      />
                    )}
                    
                    {/* Content */}
                    <div className="relative z-10 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white mb-1">
                            {getCategoryDisplayName(category.name)}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {category.count} китоб
                          </p>
                        </div>
                        {category.books.length > 0 && (
                          <div className="flex gap-1.5 ml-4">
                            {category.books.slice(0, 3).map((book) => (
                              <img
                                key={book.id}
                                src={book.coverUrl}
                                alt={book.title}
                                className="w-10 h-14 object-cover rounded-lg shadow-lg"
                              />
                            ))}
                            {category.books.length > 3 && (
                              <div className="w-10 h-14 rounded-lg bg-slate-700/50 flex items-center justify-center">
                                <span className="text-xs font-semibold text-slate-300">
                                  +{category.books.length - 3}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 px-4">
              <FolderIcon className="h-20 w-20 text-slate-600 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">Категорияҳо нестанд</h2>
              <p className="text-sm text-slate-400 mb-6">
                Категорияҳо дар ин ҷо намоиш дода мешаванд
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

