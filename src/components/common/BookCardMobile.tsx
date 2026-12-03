import { HeartIcon, SpeakerWaveIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { Book } from '../../types/book';
import { useUserStore } from '../../store/useUserStore';
import classNames from 'classnames';

interface BookCardMobileProps {
  book: Book;
}

export const BookCardMobile = ({ book }: BookCardMobileProps) => {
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

  // Муайян кардани форматҳо
  const formats = [];
  if (book.format === 'pdf' || book.format === 'epub') {
    formats.push('PDF');
  }
  if (book.hasAudio) {
    formats.push('A');
  }
  const formatText = formats.length > 0 ? formats.join(' +') : '';

  return (
    <Link
      to={`/book/${book.id}`}
      className="group relative flex gap-3 rounded-xl border border-white/10 bg-slate-800/50 p-3 hover:bg-slate-800/70 transition"
    >
      {/* Cover Image */}
      <div className="relative w-24 h-32 flex-shrink-0 rounded-lg overflow-hidden">
        <img
          src={book.coverUrl}
          alt={book.title}
          className="h-full w-full object-cover"
        />
        
        {/* Rating Badge */}
        <div className="absolute top-1 left-1 flex items-center gap-0.5 rounded-full bg-yellow-400/95 backdrop-blur-sm px-1 py-0.5 border border-yellow-300/50 shadow-lg">
          <StarSolidIcon className="h-2.5 w-2.5 text-yellow-600" />
          <span className="text-[9px] font-bold text-yellow-900">{book.rating.toFixed(1)}</span>
        </div>

        {/* Audio Badge */}
        {book.hasAudio && (
          <div className="absolute top-1 right-1 flex items-center justify-center w-5 h-5 rounded-full bg-purple-500/95 backdrop-blur-sm border border-purple-300/50 shadow-lg">
            <SpeakerWaveIcon className="h-2.5 w-2.5 text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          {/* Title */}
          <h3 className="text-sm font-bold text-white mb-1 line-clamp-2 group-hover:text-purple-400 transition-colors">
            {book.title}
          </h3>
          
          {/* Author */}
          <p className="text-xs text-slate-400 mb-2 line-clamp-1">
            Автор: {book.author}
          </p>

          {/* Formats and Tags */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            {formatText && (
              <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-[10px] font-medium text-purple-300 border border-purple-500/30">
                {formatText}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-full bg-slate-700/50 text-[10px] font-medium text-slate-300 border border-slate-600/50 flex items-center gap-1">
              <EyeIcon className="h-3 w-3" />
              <span>{book.readers > 999 ? `${(book.readers / 1000).toFixed(1)}k` : book.readers}</span>
            </span>
            {book.category && (
              <span className="px-2 py-0.5 rounded-full bg-slate-700/50 text-[10px] font-medium text-slate-300 border border-slate-600/50 line-clamp-1">
                {book.category}
              </span>
            )}
          </div>
        </div>

        {/* Price and Favorite */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex-1">
            {isFree ? (
              <p className="text-sm font-bold text-green-400">Ройгон</p>
            ) : isPurchased ? (
              <p className="text-sm font-bold text-green-400">Харидшуда</p>
            ) : book.discountText ? (
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-red-500 line-through">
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
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-[10px] font-medium text-purple-300 border border-purple-500/30">
                  {book.discountText}
                </span>
              </div>
            ) : (
              <p className="text-sm font-bold text-white">{book.price.toFixed()} смн</p>
            )}
          </div>
          
          {/* Favorite Button */}
          <button
            onClick={handleFavorite}
            onTouchStart={(e) => {
              e.stopPropagation();
            }}
            className={classNames(
              'ml-2 p-2 rounded-full backdrop-blur-sm shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 touch-manipulation flex-shrink-0',
              isFavorite
                ? 'bg-red-500/90 text-white border border-red-400/50'
                : 'bg-slate-700/50 text-slate-300 border border-white/20 hover:bg-slate-600/50 hover:text-white'
            )}
            aria-label={isFavorite ? 'Аз писанддидаҳо хориҷ кардан' : 'Ба писанддидаҳо илова кардан'}
            style={{ touchAction: 'manipulation' }}
          >
            {isFavorite ? (
              <HeartSolidIcon className="h-5 w-5" />
            ) : (
              <HeartIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
};

