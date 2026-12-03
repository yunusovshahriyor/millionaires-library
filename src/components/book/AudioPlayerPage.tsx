import { useState, useRef, useEffect } from 'react';
import {
  PlayIcon,
  PauseIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  BackwardIcon,
  ForwardIcon,
  XMarkIcon
} from '@heroicons/react/24/solid';
import { MusicalNoteIcon } from '@heroicons/react/24/outline';
import type { AudioChapter } from '../../types/book';
import { useAudioPlayer } from '../../contexts/AudioPlayerContext';
import { trackBookView } from '../../services/books';
import { useUserStore } from '../../store/useUserStore';
import classNames from 'classnames';
import toast from 'react-hot-toast';

interface AudioPlayerPageProps {
  chapter: AudioChapter;
  bookTitle: string;
  bookAuthor: string;
  bookCoverUrl: string;
  chapters?: AudioChapter[];
  currentChapterIndex?: number;
  onClose: () => void;
  onChapterChange?: (chapter: AudioChapter) => void;
  isPurchased?: boolean;
}

export const AudioPlayerPage = ({
  chapter,
  bookTitle,
  bookAuthor,
  bookCoverUrl,
  chapters = [],
  currentChapterIndex = 0,
  onClose,
  onChapterChange,
  isPurchased = false
}: AudioPlayerPageProps) => {
  const { user } = useUserStore();
  const { setIsAudioPlayerOpen, setIsAudioPlayerMinimized, currentAudioRef, pauseCurrentAudio, setCurrentChapter } = useAudioPlayer();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isRepeated, setIsRepeated] = useState(false);
  const [isMinimizedMobile, setIsMinimizedMobile] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mobilePlayerRef = useRef<HTMLDivElement>(null);

  // Set current audio ref in context and pause previous audio
  useEffect(() => {
    // Pause previous audio if it's different from current
    if (currentAudioRef.current && currentAudioRef.current !== audioRef.current) {
      pauseCurrentAudio();
    }
    
    // Set new audio ref
    currentAudioRef.current = audioRef.current;
    setCurrentChapter(chapter);

    return () => {
      if (currentAudioRef.current === audioRef.current) {
        currentAudioRef.current = null;
        setCurrentChapter(null);
      }
    };
  }, [chapter.id, currentAudioRef, setCurrentChapter, pauseCurrentAudio]);

  // Зиёд кардани шумораи хонандагон ҳангоми оғози боби аудио
  useEffect(() => {
    if (chapter.bookId) {
      trackBookView(user?.id || null, chapter.bookId);
    }
  }, [chapter.bookId, user?.id]);

  useEffect(() => {
    setIsAudioPlayerOpen(true);
    return () => {
      setIsAudioPlayerOpen(false);
      setIsAudioPlayerMinimized(false);
    };
  }, [setIsAudioPlayerOpen, setIsAudioPlayerMinimized]);

  useEffect(() => {
    setIsAudioPlayerMinimized(isMinimizedMobile);
    console.log('AudioPlayerPage - isMinimizedMobile changed:', isMinimizedMobile);
  }, [isMinimizedMobile, setIsAudioPlayerMinimized]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    // Пахш кардани аудио дарҳол ҳангоми кушода шудани саҳифа
    const playAudio = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error('Error playing audio:', error);
      }
    };

    const handleLoadedMetadata = () => {
      updateDuration();
      // Пахш кардани аудио пас аз бор шудани metadata
      playAudio();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    // Агар metadata аллакай бор шуда бошад, дарҳол пахш кардан
    if (audio.readyState >= 2) {
      updateDuration();
      playAudio();
    }

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [chapter.audioUrl]);

  // Reset time when chapter changes
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(false);
  }, [chapter.id]);

  const minimizeMobilePlayer = () => setIsMinimizedMobile(true);
  const expandMobilePlayer = () => setIsMinimizedMobile(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = parseFloat(e.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMuted) {
      const restoredVolume = volume || 0.5;
      audio.volume = restoredVolume;
      setIsMuted(false);
    } else {
      setVolume(audio.volume);
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const skipBackward = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  };

  const skipForward = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(duration, audio.currentTime + 30);
  };

  const handlePreviousChapter = () => {
    if (chapters.length === 0 || currentChapterIndex <= 0) return;
    const previousChapter = chapters[currentChapterIndex - 1];
    
    // Санҷидани дастрасӣ: агар китоб харида нашуда бошад ва боб locked бошад, нагузаред
    if (!isPurchased && previousChapter.isFreePreview === false) {
      toast.error('Ин боб пас аз харидани китоб дастрас мегардад', {
        duration: 4000,
        icon: '🔒',
      });
      return;
    }
    
    if (onChapterChange) {
      onChapterChange(previousChapter);
    }
  };

  const handleNextChapter = () => {
    if (chapters.length === 0 || currentChapterIndex >= chapters.length - 1) return;
    const nextChapter = chapters[currentChapterIndex + 1];
    
    // Санҷидани дастрасӣ: агар китоб харида нашуда бошад ва боб locked бошад, нагузаред
    if (!isPurchased && nextChapter.isFreePreview === false) {
      toast.error('Ин боб пас аз харидани китоб дастрас мегардад', {
        duration: 4000,
        icon: '🔒',
      });
      return;
    }
    
    if (onChapterChange) {
      onChapterChange(nextChapter);
    }
  };

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds)) return '0:00:00';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };


  return (
    <>
      <audio ref={audioRef} src={chapter.audioUrl} preload="metadata" className="hidden" />
      {/* Mobile: Full Screen or Minimized */}
      {isMinimizedMobile ? (
        /* Minimized Mobile Player */
        <div
          className="md:hidden fixed bottom-[60px] left-0 right-0 z-[60] bg-slate-900/95 backdrop-blur-xl border-t border-white/10 shadow-2xl cursor-pointer"
          onClick={expandMobilePlayer}
        >
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Left: Play Icon + Title */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-500 flex items-center justify-center">
                  {isPlaying ? (
                    <PauseIcon className="h-5 w-5 text-white" />
                  ) : (
                    <PlayIcon className="h-5 w-5 text-white ml-0.5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-white truncate">{chapter.title}</h4>
                </div>
              </div>

              {/* Right: Controls */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
                >
                  {isPlaying ? (
                    <PauseIcon className="h-5 w-5" />
                  ) : (
                    <PlayIcon className="h-5 w-5 ml-0.5" />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/10 rounded transition-colors"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
            {/* Progress Bar */}
            <div className="mt-2">
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="h-1 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-500"
                style={{
                  background: `linear-gradient(to right, rgb(6, 182, 212) 0%, rgb(6, 182, 212) ${(currentTime / (duration || 1)) * 100}%, rgb(51, 65, 85) ${(currentTime / (duration || 1)) * 100}%, rgb(51, 65, 85) 100%)`
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Full Screen Mobile Player */
        <div 
          ref={mobilePlayerRef}
          className="md:hidden fixed inset-0 z-50"
        >
          <div 
            className="h-full w-full bg-slate-950 text-white flex flex-col min-h-0"
          >
          
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 flex-shrink-0">
            <button
              onClick={minimizeMobilePlayer}
              className="p-2 rounded-full hover:bg-white/10 transition"
            >
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div className="flex items-center gap-2 ml-auto">
              {/* Playback Speed */}
              <div className="flex items-center gap-1">
                <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <select
                  value={playbackRate}
                  onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                  className="text-xs bg-slate-800 text-white border border-white/10 rounded px-2 py-1 focus:outline-none focus:border-cyan-500"
                >
                  {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                    <option key={rate} value={rate}>
                      {rate}x
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Content - Centered and Responsive */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0 justify-center items-center px-4 md:px-6">
            {/* Book Cover */}
            <div className="flex justify-center mb-4 md:mb-6 flex-shrink-0">
              <div className="w-48 h-64 sm:w-56 sm:h-72 md:w-64 md:h-80 rounded-xl md:rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={bookCoverUrl}
                  alt={bookTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Chapter Info */}
            <div className="w-full max-w-md mb-4 md:mb-6 flex-shrink-0 text-center">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-1 md:mb-2">{chapter.title}</h3>
              {chapter.subTitle && (
                <p className="text-sm md:text-base text-slate-300 leading-relaxed line-clamp-2 md:line-clamp-none">
                  {chapter.subTitle}
                </p>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-md mb-4 md:mb-6 flex-shrink-0">
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="h-1.5 md:h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-500"
                style={{
                  background: `linear-gradient(to right, rgb(6, 182, 212) 0%, rgb(6, 182, 212) ${(currentTime / (duration || 1)) * 100}%, rgb(51, 65, 85) ${(currentTime / (duration || 1)) * 100}%, rgb(51, 65, 85) 100%)`
                }}
              />
              <div className="mt-1 md:mt-2 flex justify-between text-sm md:text-base text-slate-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Main Controls */}
            <div className="w-full max-w-md mb-4 md:mb-6 flex-shrink-0">
              <div className="flex items-center justify-between">
                {/* Previous Chapter - Mobile */}
                {chapters.length > 0 && (() => {
                  const previousChapter = currentChapterIndex > 0 ? chapters[currentChapterIndex - 1] : null;
                  const isPreviousDisabled = currentChapterIndex <= 0 || (!isPurchased && previousChapter?.isFreePreview === false);
                  return (
                  <button
                    onClick={handlePreviousChapter}
                    disabled={isPreviousDisabled}
                    className={classNames(
                      'p-2 sm:p-2.5 md:p-3 rounded-full transition',
                      isPreviousDisabled
                        ? 'text-slate-600 opacity-50 cursor-not-allowed'
                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <svg className="h-5 w-5 sm:h-6 sm:w-6 md:h-6 md:w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18 6v12h-2V6z" />
                      <path d="M16 6L7.5 12 16 18V6z" />
                    </svg>
                  </button>
                  );
                })()}

                <button
                  onClick={skipBackward}
                  className="p-2 sm:p-2.5 md:p-3 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <BackwardIcon className="h-6 w-6 sm:h-7 sm:w-7 md:h-7 md:w-7" />
                </button>

                <button
                  onClick={togglePlay}
                  className="flex h-14 w-14 sm:h-16 sm:w-16 md:h-20 md:w-20 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-cyan-500/50 transition hover:shadow-xl"
                >
                  {isPlaying ? (
                    <PauseIcon className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10" />
                  ) : (
                    <PlayIcon className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 ml-0.5" />
                  )}
                </button>

                <button
                  onClick={skipForward}
                  className="p-2 sm:p-2.5 md:p-3 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <ForwardIcon className="h-6 w-6 sm:h-7 sm:w-7 md:h-7 md:w-7" />
                </button>

                {/* Next Chapter - Mobile */}
                {chapters.length > 0 && (() => {
                  const nextChapter = currentChapterIndex < chapters.length - 1 ? chapters[currentChapterIndex + 1] : null;
                  const isNextDisabled = currentChapterIndex >= chapters.length - 1 || (!isPurchased && nextChapter?.isFreePreview === false);
                  return (
                  <button
                    onClick={handleNextChapter}
                    disabled={isNextDisabled}
                    className={classNames(
                      'p-2 sm:p-2.5 md:p-3 rounded-full transition',
                      isNextDisabled
                        ? 'text-slate-600 opacity-50 cursor-not-allowed'
                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <svg className="h-5 w-5 sm:h-6 sm:w-6 md:h-6 md:w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 6h2v12H6z" />
                      <path d="M8 6l8.5 6L8 18V6z" />
                    </svg>
                  </button>
                  );
                })()}
              </div>
            </div>

          </div>
        </div>
        </div>
      )}

      {/* Desktop: Full Page Media Player */}
      {isMinimized ? (
        /* Minimized Player - Compact Design */
        <div className="hidden md:flex fixed bottom-0 right-0 z-50 bg-slate-900/95 backdrop-blur-xl border-t border-l border-white/10 shadow-2xl">
          <div className="w-full max-w-md px-4 py-3">
            {/* Title Bar */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-orange-500 flex items-center justify-center">
                  <PlayIcon className="h-4 w-4 text-white ml-0.5" />
                </div>
                <span className="text-sm font-semibold text-white">Медиа</span>
              </div>
              <button
                onClick={onClose}
                className="w-6 h-6 flex items-center justify-center text-white hover:bg-white/10 rounded transition-colors"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
            
            {/* Controls Row */}
            <div className="flex items-center justify-between">
              {/* Left: Chapter Title */}
              <div className="flex-1 min-w-0 mr-4">
                <h4 className="text-sm font-semibold text-white truncate">{chapter.title}</h4>
              </div>

              {/* Center: Playback Controls */}
              <div className="flex items-center gap-4">
                {/* Previous Track */}
                {(() => {
                  const previousChapter = currentChapterIndex > 0 ? chapters[currentChapterIndex - 1] : null;
                  const isPreviousDisabled = chapters.length === 0 || currentChapterIndex <= 0 || (!isPurchased && previousChapter?.isFreePreview === false);
                  return (
                  <button
                    onClick={handlePreviousChapter}
                    disabled={isPreviousDisabled}
                    className={classNames(
                      "w-8 h-8 flex items-center justify-center text-white transition-opacity",
                      isPreviousDisabled ? "opacity-40 cursor-not-allowed" : "opacity-100 hover:opacity-80"
                    )}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18 6v12h-2V6z" />
                      <path d="M16 6L7.5 12 16 18V6z" />
                    </svg>
                  </button>
                  );
                })()}

                {/* Play/Pause */}
                <button
                  onClick={togglePlay}
                  className="relative w-12 h-12 rounded-full flex items-center justify-center border-2 border-transparent bg-gradient-to-tr from-orange-500 to-purple-500 transition-transform hover:scale-105"
                >
                  <div className="absolute inset-0 rounded-full border-2 border-transparent bg-gradient-to-tr from-orange-500 to-purple-500 opacity-60" />
                  {isPlaying ? (
                    <PauseIcon className="h-6 w-6 text-white relative z-10" />
                  ) : (
                    <PlayIcon className="h-6 w-6 text-white ml-0.5 relative z-10" />
                  )}
                </button>

                {/* Next Track */}
                {(() => {
                  const nextChapter = currentChapterIndex < chapters.length - 1 ? chapters[currentChapterIndex + 1] : null;
                  const isNextDisabled = chapters.length === 0 || currentChapterIndex >= chapters.length - 1 || (!isPurchased && nextChapter?.isFreePreview === false);
                  return (
                  <button
                    onClick={handleNextChapter}
                    disabled={isNextDisabled}
                    className={classNames(
                      "w-8 h-8 flex items-center justify-center text-white transition-opacity",
                      isNextDisabled ? "opacity-40 cursor-not-allowed" : "opacity-100 hover:opacity-80"
                    )}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 6h2v12H6z" />
                      <path d="M8 6l8.5 6L8 18V6z" />
                    </svg>
                  </button>
                  );
                })()}
              </div>

              {/* Right: Repeat/Shuffle */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setIsRepeated(!isRepeated)}
                  className={classNames(
                    "w-8 h-8 flex items-center justify-center text-white transition-opacity",
                    isRepeated ? "opacity-100" : "opacity-60 hover:opacity-80"
                  )}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex fixed inset-0 z-50 flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-cyan-900/20 animate-pulse" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_70%)]" />
          
          {/* Title bar */}
          <div className="relative flex items-center justify-between px-6 h-12 bg-gradient-to-r from-slate-900/80 via-slate-800/60 to-slate-900/80 backdrop-blur-xl border-b border-white/10 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 animate-pulse" />
              <span className="text-sm font-bold tracking-wide bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Медиаплеер
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setIsMinimized(true)}
                className="h-8 w-8 flex items-center justify-center hover:bg-white/10 rounded-md transition-all hover:scale-110 text-slate-300 hover:text-white"
              >
                <span className="text-sm">−</span>
              </button>
              <button
                onClick={onClose}
                className="h-8 w-8 flex items-center justify-center hover:bg-red-500/20 rounded-md transition-all hover:scale-110 text-slate-300 hover:text-red-400"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

        {/* Empty stage with animated gradient - Hidden when minimized */}
        {!isMinimized && (
          <div className="relative flex-1 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.15),transparent_70%)] animate-pulse" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.1),transparent_60%)]" />
          </div>
        )}

        {/* Bottom control area with glassmorphism */}
        <div className={classNames(
          "relative border-t border-white/10 bg-gradient-to-t from-slate-950/95 via-slate-900/90 to-slate-950/95 backdrop-blur-2xl shadow-2xl transition-all duration-300",
          isMinimized ? "px-6 py-3" : "px-10 py-8"
        )}>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5" />
          <div className={classNames(
            "relative max-w-7xl mx-auto flex flex-col transition-all duration-300",
            isMinimized ? "gap-3" : "gap-8"
          )}>
            <div className={classNames(
              "flex items-center transition-all duration-300",
              isMinimized ? "gap-4" : "gap-8"
            )}>
              {/* Book Cover with enhanced styling */}
              <div className="relative group">
                <div className={classNames(
                  "absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300",
                  isMinimized ? "hidden" : ""
                )} />
                <div className={classNames(
                  "relative rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center shadow-2xl border border-white/10 overflow-hidden transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-purple-500/50",
                  isMinimized ? "w-16 h-16" : "w-36 h-36"
                )}>
                  {bookCoverUrl ? (
                    <img src={bookCoverUrl} alt={bookTitle} className="w-full h-full object-cover" />
                  ) : (
                    <MusicalNoteIcon className={classNames(
                      isMinimized ? "h-8 w-8" : "h-16 w-16",
                      "text-slate-400"
                    )} />
                  )}
                </div>
              </div>
              
              {/* Chapter Info with gradient text */}
              <div className="flex-1 min-w-0">
                <h3 className={classNames(
                  "font-bold text-white bg-gradient-to-r from-white via-purple-100 to-cyan-100 bg-clip-text text-transparent",
                  isMinimized ? "text-base mb-0" : "text-3xl mb-2"
                )}>
                  {chapter.title}
                </h3>
                {!isMinimized && (
                  <p className="text-base text-slate-300 leading-relaxed">
                    {chapter.subTitle ?? `${bookAuthor || ''}`}
                  </p>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {!isMinimized && (
              <div className="relative">
                <div className="flex items-center justify-between text-sm font-mono text-white mb-2">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={handleSeek}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800"
                  style={{
                    background: `linear-gradient(to right, 
                      rgb(168, 85, 247) 0%, 
                      rgb(168, 85, 247) ${(currentTime / (duration || 1)) * 100}%, 
                      rgba(51, 65, 85, 0.5) ${(currentTime / (duration || 1)) * 100}%, 
                      rgba(51, 65, 85, 0.5) 100%)`
                  }}
                />
              </div>
            )}

            {/* Minimized Progress Bar */}
            {isMinimized && (
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={handleSeek}
                  className="h-1 w-full cursor-pointer appearance-none rounded-full bg-slate-800"
                  style={{
                    background: `linear-gradient(to right, 
                      rgb(168, 85, 247) 0%, 
                      rgb(168, 85, 247) ${(currentTime / (duration || 1)) * 100}%, 
                      rgba(51, 65, 85, 0.5) ${(currentTime / (duration || 1)) * 100}%, 
                      rgba(51, 65, 85, 0.5) 100%)`
                  }}
                />
              </div>
            )}

            {/* Main Controls with modern design */}
            <div className={classNames(
              "flex items-center transition-all duration-300",
              isMinimized ? "justify-start gap-3" : "justify-center gap-6"
            )}>
                {/* Volume Button */}
                {!isMinimized && (
                  <button
                    onClick={toggleMute}
                    className="h-12 w-12 rounded-xl flex items-center justify-center border border-white/10 bg-white/5 backdrop-blur-sm text-slate-300 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all duration-300 transform hover:scale-110"
                  >
                    {isMuted ? <SpeakerXMarkIcon className="h-5 w-5" /> : <SpeakerWaveIcon className="h-5 w-5" />}
                  </button>
                )}

                {/* Previous Chapter */}
                {chapters.length > 0 && !isMinimized && (() => {
                  const previousChapter = currentChapterIndex > 0 ? chapters[currentChapterIndex - 1] : null;
                  const isPreviousDisabled = currentChapterIndex <= 0 || (!isPurchased && previousChapter?.isFreePreview === false);
                  return (
                  <button
                    onClick={handlePreviousChapter}
                    disabled={isPreviousDisabled}
                    className={classNames(
                      'h-12 w-12 rounded-xl flex items-center justify-center border backdrop-blur-sm transition-all duration-300 transform hover:scale-110',
                      isPreviousDisabled
                        ? 'border-white/5 bg-white/2 text-slate-600 cursor-not-allowed'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20 hover:text-white'
                    )}
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18 6v12h-2V6z" />
                      <path d="M16 6L7.5 12 16 18V6z" />
                    </svg>
                  </button>
                  );
                })()}

                {/* Skip Backward */}
                {!isMinimized && (
                  <button
                    onClick={skipBackward}
                    className="h-12 px-5 rounded-xl flex items-center gap-2 border border-white/10 bg-white/5 backdrop-blur-sm text-slate-200 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all duration-300 transform hover:scale-110"
                  >
                    <BackwardIcon className="h-5 w-5" />
                    <span className="text-xs font-bold">10</span>
                  </button>
                )}

                {/* Main Play/Pause Button */}
                <button
                  onClick={togglePlay}
                  className={classNames(
                    "relative flex items-center justify-center rounded-full transition-all duration-300 transform hover:scale-110 active:scale-95",
                    isMinimized ? "h-10 w-10" : "h-20 w-20"
                  )}
                >
                  {/* Outer glow */}
                  {!isMinimized && (
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500 via-purple-400 to-cyan-500 opacity-80 blur-xl animate-pulse" />
                  )}
                  
                  {/* Middle ring */}
                  {!isMinimized && (
                    <div className="absolute inset-0 rounded-full border-4 border-transparent bg-gradient-to-tr from-purple-500 to-cyan-500 opacity-60" />
                  )}
                  
                  {/* Inner circle */}
                  <div className={classNames(
                    "absolute rounded-full bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl",
                    isMinimized ? "inset-1" : "inset-2"
                  )} />
                  
                  {/* Icon */}
                  {isPlaying ? (
                    <PauseIcon className={classNames(
                      "relative z-10 text-white",
                      isMinimized ? "h-4 w-4" : "h-8 w-8"
                    )} />
                  ) : (
                    <PlayIcon className={classNames(
                      "relative z-10 text-white",
                      isMinimized ? "h-4 w-4 ml-0.5" : "h-8 w-8 ml-1"
                    )} />
                  )}
                </button>

                {/* Skip Forward */}
                {!isMinimized && (
                  <button
                    onClick={skipForward}
                    className="h-12 px-5 rounded-xl flex items-center gap-2 border border-white/10 bg-white/5 backdrop-blur-sm text-slate-200 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all duration-300 transform hover:scale-110"
                  >
                    <span className="text-xs font-bold">30</span>
                    <ForwardIcon className="h-5 w-5" />
                  </button>
                )}

                {/* Next Chapter */}
                {chapters.length > 0 && !isMinimized && (() => {
                  const nextChapter = currentChapterIndex < chapters.length - 1 ? chapters[currentChapterIndex + 1] : null;
                  const isNextDisabled = currentChapterIndex >= chapters.length - 1 || (!isPurchased && nextChapter?.isFreePreview === false);
                  return (
                  <button
                    onClick={handleNextChapter}
                    disabled={isNextDisabled}
                    className={classNames(
                      'h-12 w-12 rounded-xl flex items-center justify-center border backdrop-blur-sm transition-all duration-300 transform hover:scale-110',
                      isNextDisabled
                        ? 'border-white/5 bg-white/2 text-slate-600 cursor-not-allowed'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20 hover:text-white'
                    )}
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 6h2v12H6z" />
                      <path d="M8 6l8.5 6L8 18V6z" />
                    </svg>
                  </button>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

