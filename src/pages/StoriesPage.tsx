import { useState, useEffect, useRef } from 'react';

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchStories } from '../services/stories';
import { Link } from 'react-router-dom';

export const StoriesPage = () => {
  const { storyId } = useParams<{ storyId: string }>();
  const navigate = useNavigate();
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const remainingTimeRef = useRef<number | null>(null);

  const { data: stories = [], isLoading } = useQuery({
    queryKey: ['stories'],
    queryFn: fetchStories
  });

  // Пинҳон кардани BottomNavigation
  useEffect(() => {
    const bottomNav = document.querySelector('nav[class*="fixed bottom-0"]');
    if (bottomNav) {
      (bottomNav as HTMLElement).style.display = 'none';
    }
    return () => {
      if (bottomNav) {
        (bottomNav as HTMLElement).style.display = '';
      }
    };
  }, []);

  // Пайдо кардани индекси сторис-и ҷори
  useEffect(() => {
    if (storyId && stories.length > 0) {
      const index = stories.findIndex(s => s.id === storyId);
      if (index !== -1) {
        setCurrentStoryIndex(index);
        setCurrentSlideIndex(0);
        setShowFullDescription(false);
      }
    }
  }, [storyId, stories]);

  // Сброс кардани showFullDescription ҳангоми тағйири слайд
  useEffect(() => {
    setShowFullDescription(false);
  }, [currentSlideIndex, currentStoryIndex]);

  // Автоматӣ гузаштан ба слайд-и нав ё сторис-и нав
  useEffect(() => {
    if (stories.length === 0 || isPaused) return;

    const currentStory = stories[currentStoryIndex];
    if (!currentStory || currentStory.slides.length === 0) return;

    const currentSlide = currentStory.slides[currentSlideIndex];
    const duration = remainingTimeRef.current || ((currentSlide.duration || 5) * 1000); // ба миллисекундҳо
    remainingTimeRef.current = null;

    // Сброс кардани прогресс
    setSlideProgress(0);

    // Нест кардани таймерҳои қаблӣ
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
    }

    // Аниматсияи прогресс
    const startTime = Date.now();
    const updateInterval = 50; // ҳар 50ms навсозӣ карда мешавад

    progressTimerRef.current = setInterval(() => {
      if (!isPaused) {
        const elapsed = Date.now() - startTime;
        const progress = Math.min((elapsed / duration) * 100, 100);
        setSlideProgress(progress);
      }
    }, updateInterval);

    timerRef.current = setTimeout(() => {
      if (!isPaused) {
        // Нест кардани таймер-и прогресс
        if (progressTimerRef.current) {
          clearInterval(progressTimerRef.current);
        }
        setSlideProgress(100);

        // Санҷидани оё слайд-и нав дар сторис-и ҷори мавҷуд аст
        if (currentSlideIndex < currentStory.slides.length - 1) {
          setCurrentSlideIndex(currentSlideIndex + 1);
        } else {
          // Агар охирин слайд бошад, ба сторис-и нав гузарем
          if (currentStoryIndex < stories.length - 1) {
            setCurrentStoryIndex(currentStoryIndex + 1);
            setCurrentSlideIndex(0);
          } else {
            // Агар охирин сторис бошад, ба саҳифаи асосӣ бармегардем
            navigate('/');
          }
        }
      }
    }, duration);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
    };
  }, [currentStoryIndex, currentSlideIndex, stories, navigate, isPaused]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
        <div className="text-white">Боркунии сторис...</div>
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
        <div className="text-center text-white">
          <p>Сторисҳо ёфт нашуд</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 bg-purple-500 rounded-lg"
          >
            Бозгашт
          </button>
        </div>
      </div>
    );
  }

  const currentStory = stories[currentStoryIndex];

  if (!currentStory || currentStory.slides.length === 0) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
        <div className="text-center text-white">
          <p>Сторис ёфт нашуд</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 bg-purple-500 rounded-lg"
          >
            Бозгашт
          </button>
        </div>
      </div>
    );
  }

  const currentSlide = currentStory.slides[currentSlideIndex];

  // Гузаштан ба слайди навбатӣ
  const handleNextSlide = () => {
    // Агар слайд-и нав дар сторис-и ҷори мавҷуд бошад
    if (currentSlideIndex < currentStory.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    } else if (currentStoryIndex < stories.length - 1) {
      // Ба сторис-и нав гузарем
      setCurrentStoryIndex(currentStoryIndex + 1);
      setCurrentSlideIndex(0);
    } else {
      navigate('/');
    }
  };

  // Гузаштан ба слайди қаблӣ
  const handlePreviousSlide = () => {
    // Агар слайд-и қаблӣ дар сторис-и ҷори мавҷуд бошад
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    } else if (currentStoryIndex > 0) {
      // Ба сторис-и қаблӣ гузарем
      const prevStory = stories[currentStoryIndex - 1];
      setCurrentStoryIndex(currentStoryIndex - 1);
      setCurrentSlideIndex(prevStory.slides.length - 1);
    } else {
      navigate('/');
    }
  };

  // Гузаштан ба сториси навбатӣ
  const handleNextStory = () => {
    if (currentStoryIndex < stories.length - 1) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentStoryIndex(currentStoryIndex + 1);
        setCurrentSlideIndex(0);
        setIsTransitioning(false);
      }, 300);
    } else {
      navigate('/');
    }
  };

  // Гузаштан ба сториси қаблӣ
  const handlePreviousStory = () => {
    if (currentStoryIndex > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        const prevStory = stories[currentStoryIndex - 1];
        setCurrentStoryIndex(currentStoryIndex - 1);
        setCurrentSlideIndex(prevStory.slides.length - 1);
        setIsTransitioning(false);
      }, 300);
    } else {
      navigate('/');
    }
  };

  // Клик кардани экран - барои гузаштан ба слайдҳо
  const handleScreenClick = (e: React.MouseEvent) => {
    const screenWidth = window.innerWidth;
    const clickX = e.clientX;
    // Агар клик дар тарафи рости 50% экран бошад
    if (clickX > screenWidth / 2) {
      handleNextSlide();
    } 
    // Агар клик дар тарафи чапи 50% экран бошад
    else if (clickX < screenWidth / 2) {
      handlePreviousSlide();
    }
  };

  // Свайп кардан - барои гузаштан ба сторисҳо
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - touchEndX;
    const diffY = touchStartY.current - touchEndY;

    // Санҷидани оё ин свайп аст ё скрол
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      // Свайп аз рост ба чап (ба сториси навбатӣ)
      if (diffX > 0) {
        handleNextStory();
      } 
      // Свайп аз чап ба рост (ба сториси қаблӣ)
      else {
        handlePreviousStory();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };


  return (
    <div 
      className="fixed inset-0 bg-black z-50"
      onClick={handleScreenClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress Bars - барои слайдҳои сторис-и ҷори */}
      <div className="absolute top-4 left-4 right-4 z-40 flex gap-0.5">
        {currentStory.slides.map((slide, slideIdx) => {
          const isViewed = slideIdx < currentSlideIndex;
          const isCurrent = slideIdx === currentSlideIndex;
          
          return (
            <div
              key={slide.id}
              className="h-0.5 flex-1 rounded-full bg-white/20 overflow-hidden relative"
              style={{
                boxShadow: '0 0 8px rgba(0, 0, 0, 0.7), 0 0 16px rgba(0, 0, 0, 0.5), 0 0 24px rgba(0, 0, 0, 0.3)'
              }}
            >
              {isViewed ? (
                <div 
                  className="h-full w-full bg-white"
                  style={{
                    boxShadow: '0 0 8px rgba(0, 0, 0, 0.7), 0 0 16px rgba(0, 0, 0, 0.5), 0 0 24px rgba(0, 0, 0, 0.3)'
                  }}
                />
              ) : isCurrent ? (
                <div 
                  className="h-full bg-white transition-all ease-linear"
                  style={{ 
                    width: `${slideProgress}%`,
                    transitionDuration: '50ms',
                    boxShadow: '0 0 8px rgba(0, 0, 0, 0.7), 0 0 16px rgba(0, 0, 0, 0.5), 0 0 24px rgba(0, 0, 0, 0.3)'
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Story Content */}
      <div className="h-full flex items-center justify-center">
        <div className={`relative w-full h-full transition-opacity duration-300 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}>
          <img
            src={currentSlide.imageUrl}
            alt={currentSlide.title || currentStory.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          
          {/* Story Info */}
          <div className="absolute bottom-0 left-0 right-0 p-6 z-40">
            {currentSlide.title && currentSlide.title.trim() && (
              <h2 className="text-2xl font-bold text-white mb-2">
                {currentSlide.title}
              </h2>
            )}
            {currentSlide.description && (
              <div className="mb-4">
                {showFullDescription ? (
                  <div className="relative">
                    <p className="text-white/90">
                      {currentSlide.description}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowFullDescription(false);
                        setIsPaused(false);
                        // Боз идома додани таймер
                        const currentStory = stories[currentStoryIndex];
                        const currentSlide = currentStory.slides[currentSlideIndex];
                        const duration = (currentSlide.duration || 5) * 1000;
                        const elapsed = (slideProgress / 100) * duration;
                        remainingTimeRef.current = duration - elapsed;
                      }}
                      className="absolute bottom-0 right-0 text-white/80 hover:text-white text-sm underline"
                    >
                      Камтар
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <p className="text-white/90 line-clamp-3">
                      {currentSlide.description}
                    </p>
                    {currentSlide.description.length > 100 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowFullDescription(true);
                          setIsPaused(true);
                          // Пауза кардани таймерҳо
                          if (timerRef.current) {
                            clearTimeout(timerRef.current);
                          }
                          if (progressTimerRef.current) {
                            clearInterval(progressTimerRef.current);
                          }
                          // Нигоҳ доштани вақти боқимонда
                          const currentStory = stories[currentStoryIndex];
                          const currentSlide = currentStory.slides[currentSlideIndex];
                          const duration = (currentSlide.duration || 5) * 1000;
                          const elapsed = (slideProgress / 100) * duration;
                          remainingTimeRef.current = duration - elapsed;
                        }}
                        className="absolute bottom-0 right-0 text-white/80 hover:text-white text-sm underline"
                      >
                        Бештар
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-center gap-3">
              {currentSlide.bookId && (
                <Link
                  to={`/book/${currentSlide.bookId}`}
                  className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition font-medium"
                  onClick={(e) => e.stopPropagation()}
                >
                  Хондани китоб
                </Link>
              )}
              {currentSlide.linkUrl && (
                <a
                  href={currentSlide.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition font-medium"
                  onClick={(e) => e.stopPropagation()}
                >
                  Кушодани пайванд
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

