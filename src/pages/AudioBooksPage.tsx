import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchBooks } from '../services/books';
import { BookCard } from '../components/common/BookCard';
import { SpeakerWaveIcon } from '@heroicons/react/24/outline';
import { SpeakerWaveIcon as SpeakerWaveSolidIcon } from '@heroicons/react/24/solid';

export const AudioBooksPage = () => {

  const {
    data: allBooks = [],
    isLoading
  } = useQuery({
    queryKey: ['books'],
    queryFn: fetchBooks
  });

  // Филтр кардани китобҳои аудио
  const audioBooks = useMemo(() => {
    return allBooks.filter((book) => {
      // Агар format === 'audio' бошад ё hasAudio === true бошад
      return book.format === 'audio' || book.hasAudio === true;
    });
  }, [allBooks]);

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {/* Desktop Version */}
      <div className="hidden md:block">
        <div className="flex-1 overflow-y-auto bg-slate-950 px-8 py-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <SpeakerWaveSolidIcon className="h-8 w-8 text-purple-500" />
              <h1 className="text-3xl font-bold text-white">Аудио китобҳо</h1>
            </div>
            <p className="text-slate-400">
              {audioBooks.length > 0 
                ? `${audioBooks.length} Аудио китобдар барнома`
                : 'Ҳанӯз китоби аудио нест'}
            </p>
          </div>

          {/* Books Grid */}
          {isLoading ? (
            <div className="grid grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : audioBooks.length > 0 ? (
            <div className="grid grid-cols-6 gap-4">
              {audioBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <SpeakerWaveIcon className="h-24 w-24 text-slate-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Китобҳои аудио нестанд</h2>
              <p className="text-slate-400 mb-6">
                Китобҳои аудио дар ин ҷо намоиш дода мешаванд
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Version */}
      <div className="md:hidden min-h-screen bg-slate-950 text-white pb-20">
        {/* Header */}
        <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg">
          <div className="pl-4 py-4">
            <div className="flex items-center gap-3 mb-2">
              <SpeakerWaveSolidIcon className="h-6 w-6 text-purple-500" />
              <h1 className="text-xl font-bold text-white">Китобҳои аудио</h1>
            </div>
            <p className="text-sm text-slate-400">
              {audioBooks.length > 0 
                ? `${audioBooks.length} китоб`
                : 'Ҳанӯз китоб нест'}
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
          ) : audioBooks.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 pl-4">
              {audioBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 pl-4">
              <SpeakerWaveIcon className="h-20 w-20 text-slate-600 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">Китобҳои аудио нестанд</h2>
              <p className="text-sm text-slate-400 mb-6">
                Китобҳои аудио дар ин ҷо намоиш дода мешаванд
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

