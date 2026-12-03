import { Link } from 'react-router-dom';
import { useBooks } from '../../hooks/useBooks';
import { StarIcon } from '@heroicons/react/24/solid';
import { ClockIcon, UserGroupIcon, BookOpenIcon, SparklesIcon } from '@heroicons/react/24/outline';

export const HeroSection = () => {
  const { data: books = [], isLoading } = useBooks();
  
  // Китобҳои нав (аз рӯи createdAt ё updatedAt)
  const newBooks = books
    .filter(book => book.createdAt || book.updatedAt)
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
      const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 4); // 4 китоби нав
  
  // Китобҳои featured (агар мавҷуд бошанд)
  const featuredBooks = books
    .filter(book => book.isFeatured)
    .slice(0, 4);
  
  // Агар китобҳои featured нестанд, китобҳои беҳтаринро истифода барем
  const displayBooks = featuredBooks.length > 0 ? featuredBooks : newBooks.length > 0 ? newBooks : books.slice(0, 4);

  // Функсия барои муайян кардани китоби нав
  const isNewBook = (book: typeof books[0]) => {
    if (!book.createdAt && !book.updatedAt) return false;
    const bookDate = new Date(book.createdAt || book.updatedAt || 0);
    const daysDiff = (Date.now() - bookDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= 30; // Китобҳои нав (аз 30 рӯз пеш)
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 text-white min-h-screen flex items-center">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute left-20 top-20 h-96 w-96 rounded-full bg-purple-600 blur-[180px] animate-pulse opacity-40" />
        <div className="absolute right-10 top-40 h-80 w-80 rounded-full bg-blue-600 blur-[160px] animate-pulse opacity-30" style={{ animationDelay: '1s' }} />
        <div className="absolute left-1/2 bottom-20 h-72 w-72 rounded-full bg-pink-600 blur-[140px] animate-pulse opacity-20" style={{ animationDelay: '2s' }} />
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] opacity-20" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-2 lg:gap-16 z-10">
        {/* Left Section */}
        <div className="flex flex-col justify-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 backdrop-blur-sm w-fit animate-fade-in">
            <SparklesIcon className="h-4 w-4 text-purple-400" />
            <p className="text-sm font-semibold uppercase tracking-wider text-purple-300">
              Китобхонаи Миллионер
            </p>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight bg-gradient-to-r from-white via-purple-100 to-white bg-clip-text text-transparent animate-fade-in-up">
            Дунёи донишҳои молиявӣ дар як китобхона
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Дастрасӣ ба китобҳои молиявӣ, соҳибкорӣ ва рушди шахсӣ бо форматҳои PDF, Audio ва EPUB. Омӯзиши замонавӣ ва диққатҷалбкунанда.
          </p>

          {/* Key Features */}
          <div className="flex flex-wrap gap-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm">
              <BookOpenIcon className="h-5 w-5 text-purple-400" />
              <span className="text-sm text-slate-300">PDF, Audio, EPUB</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm">
              <ClockIcon className="h-5 w-5 text-blue-400" />
              <span className="text-sm text-slate-300">Хондани офлайн</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm">
              <UserGroupIcon className="h-5 w-5 text-green-400" />
              <span className="text-sm text-slate-300">52,000+ хонандагон</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 pt-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link
              to="/catalog"
              className="group relative overflow-hidden rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-purple-500/50 transition-all hover:scale-105 hover:shadow-xl hover:shadow-purple-500/60"
            >
              <span className="relative z-10 flex items-center gap-2">
                Оғози хониш
                <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-pink-700 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link
              to="/catalog"
              className="rounded-full border-2 border-white/30 px-8 py-4 text-base font-semibold text-white transition-all hover:border-white/60 hover:bg-white/10 backdrop-blur-sm"
            >
              Намоиши китобҳо
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-1">
                {books.length}+
              </p>
              <p className="text-sm text-slate-400">Китобҳо</p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-1">
                52K+
              </p>
              <p className="text-sm text-slate-400">Хонандагон</p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-1">
                3
              </p>
              <p className="text-sm text-slate-400">Забонҳо</p>
            </div>
          </div>
        </div>

        {/* Right Section - Китобҳои нав */}
        <div className="relative flex items-center">
          <div className="w-full rounded-3xl border border-white/20 bg-gradient-to-br from-slate-900/90 via-purple-900/20 to-slate-800/80 p-6 md:p-8 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
            {/* Animated Gradient Border */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 opacity-50 blur-xl animate-pulse" />
            
            {/* Purple Accent Line */}
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-purple-500 via-pink-500 to-purple-700 shadow-lg shadow-purple-500/50 rounded-l-3xl"></div>
            
            {/* Content */}
            <div className="relative z-10">
              {/* Header */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <SparklesIcon className="h-5 w-5 text-orange-400 animate-pulse" />
                    <p className="text-orange-400 font-semibold text-xs uppercase tracking-wider">КИТОБҲОИ НАВ</p>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-1 bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                    Китобҳои махсус
                  </h2>
                  <p className="text-sm text-slate-400">Беҳтарин китобҳои мо барои шумо</p>
                </div>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="rounded-2xl bg-white/5 p-4 border border-white/10 backdrop-blur-sm animate-pulse">
                      <div className="flex gap-4">
                        <div className="w-20 h-28 bg-white/10 rounded-xl"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-white/10 rounded w-3/4"></div>
                          <div className="h-3 bg-white/10 rounded w-1/2"></div>
                          <div className="h-5 bg-white/10 rounded w-1/4"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : displayBooks.length > 0 ? (
                <div className="space-y-3 mb-6 max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/50 scrollbar-track-transparent">
                  {displayBooks.map((book, index) => (
                    <Link
                      key={book.id}
                      to={`/book/${book.id}`}
                      className="group block rounded-2xl bg-gradient-to-r from-white/5 to-white/0 p-4 border border-white/10 backdrop-blur-sm hover:border-purple-500/50 hover:from-white/10 hover:to-purple-500/10 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="flex gap-4">
                        {/* Book Cover */}
                        <div className="flex-shrink-0 relative">
                          <div className="relative overflow-hidden rounded-xl shadow-xl">
                            <img
                              src={book.coverUrl}
                              alt={book.title}
                              className="w-20 h-28 md:w-24 md:h-32 object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                            {/* New Badge */}
                            {isNewBook(book) && (
                              <div className="absolute top-1 right-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold uppercase shadow-lg animate-pulse">
                                Нав
                              </div>
                            )}
                            {/* Featured Badge */}
                            {book.isFeatured && (
                              <div className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] font-bold uppercase shadow-lg">
                                <StarIcon className="h-3 w-3 inline" />
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Book Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base md:text-lg font-bold text-white mb-1 line-clamp-2 group-hover:text-purple-300 transition-colors">
                            {book.title}
                          </h3>
                          <p className="text-xs md:text-sm text-slate-400 mb-2 line-clamp-1">{book.author}</p>
                          
                          {/* Rating & Readers */}
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-1">
                              <StarIcon className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-xs text-slate-300 font-medium">{book.rating.toFixed(1)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <UserGroupIcon className="h-4 w-4 text-blue-400" />
                              <span className="text-xs text-slate-400">{book.readers.toLocaleString()}</span>
                            </div>
                          </div>
                          
                          {/* Price & Format */}
                          <div className="flex items-center justify-between mt-3">
                            <div>
                              <p className="text-lg md:text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                ${book.price.toFixed(2)}
                              </p>
                              {book.discountText && (
                                <p className="text-xs text-green-400 font-medium">{book.discountText}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {book.hasAudio && (
                                <span className="px-2 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-[10px] font-medium border border-blue-500/30">
                                  Audio
                                </span>
                              )}
                              <span className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-300 text-[10px] font-medium border border-purple-500/30">
                                {book.format.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          
                          {/* Arrow Icon */}
                          <div className="mt-2 flex items-center text-purple-400 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            Хониш
                            <svg className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-white/5 p-8 border border-white/10 backdrop-blur-sm text-center">
                  <BookOpenIcon className="h-12 w-12 text-slate-500 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">Китобҳо ҳанӯз мавҷуд нестанд</p>
                </div>
              )}

              {/* View All Link */}
              <Link
                to="/catalog"
                className="group inline-flex items-center justify-center w-full gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-purple-300 font-semibold text-sm hover:from-purple-600/30 hover:to-pink-600/30 hover:border-purple-500/50 transition-all hover:scale-105"
              >
                <span>Намоиши пурраи китобҳо</span>
                <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};


