import { HeartIcon, SpeakerWaveIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { Book } from '../../types/book';
import { useUserStore } from '../../store/useUserStore';
import classNames from 'classnames';

interface BookCardProps {
  book: Book;
}

export const BookCard = ({ book }: BookCardProps) => {
  const { user, toggleFavorite } = useUserStore();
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
      to={`/book/${book.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl md:rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm shadow-xl transition-all duration-300 hover:-translate-y-2 hover:border-purple-500/70 hover:shadow-2xl hover:shadow-purple-500/20 w-full md:max-w-[220px] flex-shrink-0"
    >
      {/* Cover Image */}
      <div className="relative h-32 md:h-52 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent z-10" />
        <img
          src={book.coverUrl}
          alt={book.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Badges */}
        {book.hasAudio && (
          <div className="absolute top-1 left-1 md:top-2 md:left-2 z-20 flex items-center gap-0.5 md:gap-1 rounded-full bg-gradient-to-r from-purple-600 to-purple-700 backdrop-blur-md px-1.5 py-0.5 md:px-2 md:py-1 text-[10px] md:text-xs font-semibold text-white shadow-lg border border-purple-400/30">
            <SpeakerWaveIcon className="h-2.5 w-2.5 md:h-3 md:w-3" />
            <span className="hidden md:inline">Audio</span>
          </div>
        )}

        {/* Favorite Button */}
        <button
          onClick={handleFavorite}
          onTouchStart={(e) => {
            // Барои мобилӣ: пешгирӣ аз клик кардани Link
            e.stopPropagation();
          }}
          className={classNames(
            'absolute top-1 right-1 md:top-2 md:right-2 z-30 rounded-full p-1 md:p-2 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 touch-manipulation',
            isFavorite
              ? 'bg-red-500/90 text-white border border-red-400/50'
              : 'bg-slate-900/90 text-slate-300 border border-white/20 hover:bg-slate-800/90 hover:text-white'
          )}
          aria-label={isFavorite ? 'Аз писанддидаҳо хориҷ кардан' : 'Ба писанддидаҳо илова кардан'}
          style={{ touchAction: 'manipulation' }}
        >
          {isFavorite ? (
            <HeartSolidIcon className="h-3 w-3 md:h-4 md:w-4" />
          ) : (
            <HeartIcon className="h-3 w-3 md:h-4 md:w-4" />
          )}
        </button>

        {/* Rating Overlay */}
        <div className="absolute bottom-1 left-1 md:bottom-2 md:left-2 z-20 flex items-center gap-0.5 md:gap-1 rounded-full bg-slate-900/95 backdrop-blur-md px-1.5 py-0.5 md:px-2 md:py-1 border border-white/10 shadow-lg">
          <StarSolidIcon className="h-2.5 w-2.5 md:h-3.5 md:w-3.5 text-yellow-400" />
          <span className="text-[10px] md:text-xs font-semibold text-white">{book.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-2 md:p-4">
        {/* Author */}
        <p className="text-[10px] md:text-xs font-medium tracking-wider text-slate-400 mb-0.5 line-clamp-1">{book.author}</p>
        
        {/* Title */}
        <h3 className="line-clamp-2 text-xs md:text-base font-bold text-white transition-colors group-hover:text-purple-400 mb-1 md:mb-3">
          {book.title}
        </h3>

        {/* Stats */}
        <div className="flex items-center justify-between text-[9px] md:text-xs text-slate-400 mb-1 md:mb-2 pt-1 md:pt-3">
          <div className="flex items-center gap-0.5 md:gap-1">
            <EyeIcon className="h-3 w-3 md:h-4 md:w-4" />
            <span className="hidden md:inline">{book.readers.toLocaleString()}</span>
            <span className="md:hidden">{book.readers > 999 ? `${(book.readers / 1000).toFixed(1)}k` : book.readers}</span>
          </div>
          {book.discountText && (
            <div className="text-[9px] md:text-xs font-semibold text-purple-400">
              {book.discountText}
      </div>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto pt-1 md:pt-3 border-t border-slate-700/50">
          {isFree ? (
            <p className="text-sm md:text-xl font-bold text-green-400">Ройгон</p>
          ) : isPurchased ? (
            <p className="text-sm md:text-xl font-bold text-green-400">Харидшуда</p>
          ) : book.discountText ? (
            <div className="flex items-center justify-between gap-1 md:gap-2">
              <p className="text-xs md:text-xl font-bold text-red-500 line-through">
                {book.price.toFixed()} смн
              </p>
              <p className="text-sm md:text-xl font-bold text-white">
                {(() => {
                  // Гирифтани фоиз аз discountText (масалан "-20%" -> 20)
                  const discountMatch = book.discountText.match(/-?(\d+)%/);
                  if (discountMatch) {
                    const discountPercent = parseInt(discountMatch[1], 10);
                    const discountedPrice = book.price * (1 - discountPercent / 100);
                    return discountedPrice.toFixed() + ' смн';
                  }
                  return book.price.toFixed() + ' смн';
                })()}
              </p>
          </div>
          ) : (
            <p className="text-sm md:text-xl font-bold text-white">{book.price.toFixed()} смн</p>
          )}
        </div>
      </div>
    </Link>
  );
};

