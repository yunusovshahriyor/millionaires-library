import { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  ArrowsPointingOutIcon,
  MoonIcon,
  SunIcon,
  BookmarkIcon,
  ListBulletIcon,
  Cog6ToothIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import {
  BookmarkIcon as BookmarkSolidIcon,
} from '@heroicons/react/24/solid';
// @ts-ignore
import ePub from 'epubjs';
import { PurchasePromptModal } from './PurchasePromptModal';
import { trackBookView } from '../../services/books';
import { useUserStore } from '../../store/useUserStore';

interface EPUBViewerProps {
  url: string;
  onClose: () => void;
  title?: string;
  author?: string;
  isPurchased?: boolean;
  bookId?: string;
  bookPrice?: number;
  onPurchaseRequest?: () => void;
}

export const EPUBViewer = ({ 
  url, 
  onClose, 
  title = '', 
  author = '',
  isPurchased = false,
  bookId,
  bookPrice = 0,
  onPurchaseRequest
}: EPUBViewerProps) => {
  const { user } = useUserStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(100); // Percentage
  const [isNightMode, setIsNightMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTOC, setShowTOC] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toc, setToc] = useState<any[]>([]);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const [bookmarkedPages, setBookmarkedPages] = useState<Set<string>>(new Set());
  const [isMobile, setIsMobile] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  const [showPurchasePrompt, setShowPurchasePrompt] = useState(false);
  const [hasShownPrompt, setHasShownPrompt] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<any>(null);
  const renditionRef = useRef<any>(null);
  const lastNavigationTimeRef = useRef<number>(0);
  const navigationCooldown = 300; // milliseconds

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Зиёд кардани шумораи хонандагон ҳангоми кушодани EPUB
  useEffect(() => {
    if (bookId) {
      trackBookView(user?.id || null, bookId);
    }
  }, [bookId, user?.id]);

  // Prepare URL for Firebase Storage
  const preparedUrl = url && url.includes('firebasestorage.googleapis.com')
    ? (url.includes('alt=media') ? url : (url.includes('?') ? `${url}&alt=media` : `${url}?alt=media`))
    : url;

  // Prevent download, screenshot, copy, print
  useEffect(() => {
    const preventDownload = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'p')) {
        e.preventDefault();
        return false;
      }
      if (e.key === 'F12') {
        e.preventDefault();
        return false;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        return false;
      }
    };

    const preventRightClick = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    const preventCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      return false;
    };

    const preventDragStart = (e: DragEvent) => {
      e.preventDefault();
      return false;
    };

    const preventSelectStart = (e: Event) => {
      e.preventDefault();
      return false;
    };

    const preventPrintScreen = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || (e.ctrlKey && e.shiftKey && e.key === 'S')) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('selectstart', preventSelectStart);
    document.addEventListener('contextmenu', preventRightClick);
    document.addEventListener('copy', preventCopy);
    document.addEventListener('cut', preventCopy);
    document.addEventListener('dragstart', preventDragStart);
    document.addEventListener('keydown', preventDownload);
    document.addEventListener('keydown', preventPrintScreen);

    return () => {
      document.removeEventListener('selectstart', preventSelectStart);
      document.removeEventListener('contextmenu', preventRightClick);
      document.removeEventListener('copy', preventCopy);
      document.removeEventListener('cut', preventCopy);
      document.removeEventListener('dragstart', preventDragStart);
      document.removeEventListener('keydown', preventDownload);
      document.removeEventListener('keydown', preventPrintScreen);
    };
  }, []);

  // Load EPUB
  useEffect(() => {
    if (!preparedUrl || !containerRef.current) {
      return;
    }

    let book: any = null;
    let rendition: any = null;

    const loadBook = async () => {
      try {
        setLoading(true);
        setError(null);

        // Create book instance with options
        book = ePub(preparedUrl, {
          openAs: 'epub',
        });
        bookRef.current = book;

        // Wait for book to be ready
        await book.ready;
        
        // Verify book is loaded
        if (!book || !book.package) {
          throw new Error('Китоб дуруст бор нашуд');
        }
        
        console.log('EPUB book loaded successfully', book);

        // Get table of contents
        const navigation = book.navigation;
        if (navigation && navigation.toc) {
          setToc(navigation.toc);
        }

        // Get saved location
        const savedLocation = title ? localStorage.getItem(`epub-location-${title}`) : null;
        
        // Get saved settings
        if (title) {
          const savedFontSize = localStorage.getItem(`epub-fontSize-${title}`);
          if (savedFontSize) {
            setFontSize(parseInt(savedFontSize));
          }
          const savedNightMode = localStorage.getItem(`epub-nightMode-${title}`);
          if (savedNightMode === 'true') {
            setIsNightMode(true);
          }
          const savedBookmarks = localStorage.getItem(`epub-bookmarks-${title}`);
          if (savedBookmarks) {
            try {
              setBookmarkedPages(new Set(JSON.parse(savedBookmarks)));
            } catch (e) {
              console.error('Error loading bookmarks:', e);
            }
          }
        }

        // Create rendition
        if (containerRef.current) {
          rendition = book.renderTo(containerRef.current, {
            width: '100%',
            height: '100%',
            flow: 'paginated',
            manager: 'default',
            allowScriptedContent: true,
            allowPopups: false,
          });

          renditionRef.current = rendition;

          // Wait a bit for container to be fully ready
          await new Promise(resolve => setTimeout(resolve, 200));

          // Navigate to saved location or start
          try {
            if (savedLocation) {
              await rendition.display(savedLocation);
            } else {
              await rendition.display();
            }
            console.log('EPUB rendition displayed');
          } catch (displayError: any) {
            console.error('Error displaying EPUB:', displayError);
            // Try to display from beginning
            try {
              await rendition.display();
              console.log('EPUB rendition displayed (fallback)');
            } catch (fallbackError: any) {
              throw new Error(`Хатогӣ дар намоиш додани EPUB: ${fallbackError.message || 'Хатогии номаълум'}`);
            }
          }

          // Гирифтани шумораи умумии саҳифаҳо
          if (book.spine && book.spine.items) {
            setTotalPages(book.spine.items.length);
          }

          // Track location changes
          rendition.on('relocated', async (location: any) => {
            const cfi = location.start.cfi;
            setCurrentLocation(cfi);
            if (title) {
              localStorage.setItem(`epub-location-${title}`, cfi);
            }
            console.log('EPUB location changed:', cfi);

            // Ҳисоб кардани фоизи пешрафт ва индекс-и ҷорӣ
            let currentProgress = 0;
            let currentIndex = 0;
            
            try {
              // Аввал кӯшиш мекунем, ки бо spine индекс-и ҷорӣ-ро пайдо кунем
              if (book.spine && book.spine.items) {
                const spineItems = book.spine.items;
                const currentHref = location.start?.href;
                
                if (currentHref && spineItems.length > 0) {
                  // Ёфтани индекс-и ҷорӣ дар spine
                  currentIndex = spineItems.findIndex((item: any) => {
                    const itemHref = item.href || item.url || '';
                    return itemHref === currentHref || itemHref.includes(currentHref) || currentHref.includes(itemHref);
                  });
                  
                  if (currentIndex === -1) {
                    // Агар бо href пайдо накард, бо CFI кӯшиш мекунем
                    try {
                      if (book.locations && book.locations.percentageFromCfi) {
                        const percentage = await book.locations.percentageFromCfi(cfi);
                        if (percentage >= 0 && percentage <= 1 && spineItems.length > 0) {
                          currentIndex = Math.floor(percentage * spineItems.length);
                        }
                      }
                    } catch (e) {
                      console.warn('Error getting location index from CFI:', e);
                    }
                  }
                  
                  if (currentIndex >= 0 && spineItems.length > 0) {
                    currentProgress = (currentIndex + 1) / spineItems.length;
                    setCurrentPageIndex(currentIndex + 1);
                    setTotalPages(spineItems.length);
                  }
                }
              }
              
              // Агар бо spine кор накард, бо locations кӯшиш мекунем
              if (currentProgress === 0 && book.locations) {
                try {
                  currentProgress = await book.locations.percentageFromCfi(cfi);
                  console.log('EPUB progress percentage from locations:', currentProgress);
                  
                  // Ҳисоб кардани индекс-и ҷорӣ аз фоизи пешрафт
                  if (book.spine && book.spine.items && book.spine.items.length > 0) {
                    currentIndex = Math.floor(currentProgress * book.spine.items.length);
                    setCurrentPageIndex(currentIndex + 1);
                    setTotalPages(book.spine.items.length);
                  }
                } catch (e) {
                  console.warn('Error getting percentage from CFI:', e);
                }
              }
              
              // Навсозии progress
              setProgressPercentage(currentProgress * 100);
              
              console.log('EPUB progress:', { 
                currentIndex: currentIndex + 1, 
                totalPages, 
                currentProgress, 
                percentage: currentProgress * 100 
              });
            } catch (err) {
              console.error('Error calculating EPUB progress:', err);
            }

            // Санҷидани расидани ба 10% китоб
            if (!isPurchased && onPurchaseRequest && !hasShownPrompt) {
              console.log('EPUB progress check:', { 
                currentProgress, 
                isPurchased, 
                hasShownPrompt,
                shouldShow: currentProgress >= 0.1 && !isPurchased && !hasShownPrompt
              });
              
              // Санҷидани расидани ба 10%
              if (currentProgress >= 0.1) {
                console.log('10% reached, showing purchase prompt');
                setShowPurchasePrompt(true);
                setHasShownPrompt(true);
              }
            }
          });
          
          // Apply initial font size
          if (fontSize !== 100) {
            rendition.themes.fontSize(`${fontSize}%`);
          }
          
          // Apply initial night mode
          if (isNightMode) {
            rendition.themes.default({
              body: {
                background: '#1e293b !important',
                color: '#e2e8f0 !important',
              },
            });
          }

          // Listen for rendered event
          rendition.on('rendered', (section: any) => {
            console.log('EPUB section rendered:', section);
            setLoading(false);
          });

          // Keyboard navigation
          rendition.on('keyup', (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') {
              rendition.next();
            } else if (e.key === 'ArrowLeft') {
              rendition.prev();
            }
          });

          // Set loading to false after a short delay if rendered event doesn't fire
          setTimeout(() => {
            setLoading(false);
          }, 1000);
        }
      } catch (err: any) {
        console.error('Error loading EPUB:', err);
        setError(`Хатогӣ дар боркунии EPUB: ${err.message || 'Хатогии номаълум'}`);
        setLoading(false);
      }
    };

    loadBook();

    return () => {
      if (rendition) {
        rendition.destroy();
      }
      if (book) {
        book.destroy();
      }
    };
  }, [preparedUrl, title]);

  const goToPrevPage = () => {
    if (isLocked) return;
    const now = Date.now();
    if (now - lastNavigationTimeRef.current < navigationCooldown) {
      return; // Prevent multiple navigations in short time
    }
    lastNavigationTimeRef.current = now;
    if (renditionRef.current) {
      renditionRef.current.prev();
    }
  };

  const goToNextPage = () => {
    if (isLocked) return;
    const now = Date.now();
    if (now - lastNavigationTimeRef.current < navigationCooldown) {
      return; // Prevent multiple navigations in short time
    }
    lastNavigationTimeRef.current = now;
    if (renditionRef.current) {
      renditionRef.current.next();
    }
  };

  const handleZoomIn = () => {
    const newSize = Math.min(fontSize + 10, 200);
    setFontSize(newSize);
    if (renditionRef.current) {
      renditionRef.current.themes.fontSize(`${newSize}%`);
    }
    if (title) {
      localStorage.setItem(`epub-fontSize-${title}`, newSize.toString());
    }
  };

  const handleZoomOut = () => {
    const newSize = Math.max(fontSize - 10, 50);
    setFontSize(newSize);
    if (renditionRef.current) {
      renditionRef.current.themes.fontSize(`${newSize}%`);
    }
    if (title) {
      localStorage.setItem(`epub-fontSize-${title}`, newSize.toString());
    }
  };

  const toggleNightMode = () => {
    const newMode = !isNightMode;
    setIsNightMode(newMode);
    if (renditionRef.current) {
      if (newMode) {
        renditionRef.current.themes.default({
          body: {
            background: '#1e293b !important',
            color: '#e2e8f0 !important',
          },
        });
      } else {
        renditionRef.current.themes.default({
          body: {
            background: '#ffffff !important',
            color: '#000000 !important',
          },
        });
      }
    }
    if (title) {
      localStorage.setItem(`epub-nightMode-${title}`, newMode.toString());
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleBookmark = () => {
    if (!currentLocation || !title) return;
    const newBookmarks = new Set(bookmarkedPages);
    if (newBookmarks.has(currentLocation)) {
      newBookmarks.delete(currentLocation);
    } else {
      newBookmarks.add(currentLocation);
    }
    setBookmarkedPages(newBookmarks);
    localStorage.setItem(`epub-bookmarks-${title}`, JSON.stringify(Array.from(newBookmarks)));
  };

  const goToTOCItem = (href: string) => {
    if (renditionRef.current && bookRef.current) {
      bookRef.current.ready.then(() => {
        renditionRef.current.display(href);
        setShowTOC(false);
      });
    }
  };


  return (
    <div
      className="fixed inset-0 z-50 bg-white flex flex-col"
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
      }}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Header */}
      <div 
        className={`flex flex-col md:flex-row md:items-center gap-2 border-b px-2 md:px-6 py-2 md:py-3 flex-shrink-0 bg-slate-50 transition-transform duration-200 ${
          showToolbar ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="flex items-center gap-1 md:gap-2 flex-wrap">
          <button
            onClick={onClose}
            className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
            title="Бозгашт"
          >
            <ArrowLeftIcon className="h-4 w-4 md:h-5 md:w-5" />
          </button>

          {/* Toolbar Buttons - Ordered from left to right */}
          <div className="flex items-center gap-0.5 md:gap-2 flex-wrap">
            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 md:gap-1">
              <button
                onClick={handleZoomOut}
                disabled={fontSize <= 50}
                className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                title="Хурд кардан"
              >
                <MagnifyingGlassMinusIcon className="h-4 w-4 md:h-5 md:w-5" />
              </button>
              
              <span className="text-[10px] md:text-xs px-1 md:px-2 min-w-[2.5rem] md:min-w-[3rem] text-center text-slate-600">
                {fontSize}%
              </span>
              
              <button
                onClick={handleZoomIn}
                disabled={fontSize >= 200}
                className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                title="Калон кардан"
              >
                <MagnifyingGlassPlusIcon className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>

            {/* Bookmark */}
            <button
              onClick={toggleBookmark}
              className={`p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 ${
                bookmarkedPages.has(currentLocation) ? 'text-yellow-500' : 'text-slate-600'
              }`}
              title="Нишонгузор"
            >
              {bookmarkedPages.has(currentLocation) ? (
                <BookmarkSolidIcon className="h-4 w-4 md:h-5 md:w-5" />
              ) : (
                <BookmarkIcon className="h-4 w-4 md:h-5 md:w-5" />
              )}
            </button>

            {/* Night Mode */}
            <button
              onClick={toggleNightMode}
              className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
              title="Режими шаб"
            >
              {isNightMode ? (
                <SunIcon className="h-4 w-4 md:h-5 md:w-5 text-yellow-400" />
              ) : (
                <MoonIcon className="h-4 w-4 md:h-5 md:w-5" />
              )}
            </button>

            {/* TOC */}
            {toc.length > 0 && (
              <button
                onClick={() => setShowTOC(!showTOC)}
                className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
                title="Феҳристи мундариҷа"
              >
                <ListBulletIcon className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            )}

            {/* Settings & Fullscreen */}
            <div className="flex items-center gap-0.5 md:gap-1">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
                title="Танзимот"
              >
                <Cog6ToothIcon className="h-4 w-4 md:h-5 md:w-5" />
              </button>

              {/* Fullscreen - Next to Settings (Mobile & Desktop) */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 md:p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
                title="Экрани пурра"
              >
                <ArrowsPointingOutIcon className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>

            {/* Desktop: Navigation */}
            <div className="hidden md:flex items-center gap-1 border-l border-slate-300 pl-2 ml-1">
              <button
                onClick={goToPrevPage}
                className="p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
                title="Саҳифаи қаблӣ"
              >
                ←
              </button>
              <button
                onClick={goToNextPage}
                className="p-2 rounded-lg transition hover:bg-slate-100 text-slate-600"
                title="Саҳифаи баъдӣ"
              >
                →
              </button>
            </div>
          </div>

          {/* Title - Hidden on mobile, shown on desktop (keep at far right) */}
          <div className="hidden md:flex items-center gap-4 min-w-0 ml-auto">
            {title && author && (
              <div className="text-xs md:text-sm min-w-0 truncate text-slate-600">
                <span className="font-medium">{author}</span>
                {title && ` «${title}»`}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* EPUB Reader */}
      <div 
        ref={containerRef}
        className={`flex-1 overflow-hidden epub-container ${isMobile ? 'cursor-pointer' : ''}`}
        style={{ 
          position: 'relative',
          width: '100%',
          minHeight: '400px'
        }}
      >
        {loading && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-brand-600"></div>
              <p className="mt-4 text-sm text-slate-600">Боркунии EPUB...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center px-4">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
              >
                Бозкушоӣ
              </button>
            </div>
          </div>
        )}

        {/* Click Overlays - Left, Middle, and Right sides */}
        {!loading && !error && !showTOC && !showSettings && !showPurchasePrompt && (
          <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1000 }}>
            {/* Left side overlay - Previous page (Mobile only) */}
            {isMobile && (
              <div
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  goToPrevPage();
                }}
                onClick={(e) => {
                  // Only handle click if not from touch
                  if (!('ontouchstart' in window) || window.matchMedia('(pointer: coarse)').matches === false) {
                    e.preventDefault();
                    e.stopPropagation();
                    goToPrevPage();
                  }
                }}
                className="absolute left-0 top-0 bottom-0 w-[40%] cursor-pointer"
                style={{ 
                  touchAction: 'manipulation',
                  pointerEvents: 'auto'
                }}
              />
            )}
            {/* Middle overlay - Toggle toolbar (Mobile & Desktop/Fullscreen) */}
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Middle overlay touched - toggling toolbar');
                setShowToolbar(prev => {
                  console.log('Toolbar state changing from', prev, 'to', !prev);
                  return !prev;
                });
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Middle overlay clicked - toggling toolbar');
                setShowToolbar(prev => {
                  console.log('Toolbar state changing from', prev, 'to', !prev);
                  return !prev;
                });
              }}
              onDoubleClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className={`absolute left-[40%] right-[40%] top-0 bottom-0 cursor-pointer ${
                isMobile ? '' : 'left-[45%] right-[45%]'
              }`}
              style={{ 
                touchAction: 'manipulation',
                pointerEvents: 'auto',
                zIndex: 10000,
                backgroundColor: 'transparent'
              }}
            />
            {/* Right side overlay - Next page (Mobile only) */}
            {isMobile && (
              <div
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  goToNextPage();
                }}
                onClick={(e) => {
                  // Only handle click if not from touch
                  if (!('ontouchstart' in window) || window.matchMedia('(pointer: coarse)').matches === false) {
                    e.preventDefault();
                    e.stopPropagation();
                    goToNextPage();
                  }
                }}
                className="absolute right-0 top-0 bottom-0 w-[40%] cursor-pointer"
                style={{ 
                  touchAction: 'manipulation',
                  pointerEvents: 'auto'
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Table of Contents Sidebar */}
      {showTOC && (
        <div className="fixed inset-y-0 right-0 w-80 bg-white border-l border-slate-200 shadow-xl z-50 overflow-y-auto">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Феҳристи мундариҷа</h2>
            <button
              onClick={() => setShowTOC(false)}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="p-4">
            {toc.length > 0 ? (
              <ul className="space-y-2">
                {toc.map((item: any, index: number) => (
                  <li key={index}>
                    <button
                      onClick={() => goToTOCItem(item.href)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 transition text-sm"
                    >
                      {item.label}
                    </button>
                    {item.subitems && item.subitems.length > 0 && (
                      <ul className="ml-4 mt-1 space-y-1">
                        {item.subitems.map((subitem: any, subIndex: number) => (
                          <li key={subIndex}>
                            <button
                              onClick={() => goToTOCItem(subitem.href)}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600 transition text-xs"
                            >
                              {subitem.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Феҳристи мундариҷа мавҷуд нест</p>
            )}
          </div>
        </div>
      )}

      {/* Settings Sidebar */}
      {showSettings && (
        <div className="fixed inset-y-0 right-0 w-80 bg-white border-l border-slate-200 shadow-xl z-50 overflow-y-auto">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Танзимот</h2>
            <button
              onClick={() => setShowSettings(false)}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="p-4 space-y-6">
            {/* Font Size */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Андозаи ҳарф: {fontSize}%
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleZoomOut}
                  disabled={fontSize <= 50}
                  className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-30"
                >
                  <MagnifyingGlassMinusIcon className="h-5 w-5" />
                </button>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={fontSize}
                  onChange={(e) => {
                    const newSize = parseInt(e.target.value);
                    setFontSize(newSize);
                    if (renditionRef.current) {
                      renditionRef.current.themes.fontSize(`${newSize}%`);
                    }
                    if (title) {
                      localStorage.setItem(`epub-fontSize-${title}`, newSize.toString());
                    }
                  }}
                  className="flex-1"
                />
                <button
                  onClick={handleZoomIn}
                  disabled={fontSize >= 200}
                  className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-30"
                >
                  <MagnifyingGlassPlusIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Night Mode */}
            <div>
              <label className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Режими шаб</span>
                <button
                  onClick={toggleNightMode}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isNightMode ? 'bg-brand-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isNightMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            </div>

            {/* Bookmarks */}
            {bookmarkedPages.size > 0 && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">
                  Нишонгузорҳо ({bookmarkedPages.size})
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {Array.from(bookmarkedPages).map((bookmark, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        if (renditionRef.current) {
                          renditionRef.current.display(bookmark);
                          setShowSettings(false);
                        }
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 transition text-sm"
                    >
                      Нишонгузор #{index + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Overlay for sidebars */}
      {(showTOC || showSettings) && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => {
            setShowTOC(false);
            setShowSettings(false);
          }}
        />
      )}

      {/* Footer with Progress */}
      {!loading && !error && totalPages > 0 && (
        <div className={`border-t px-4 md:px-6 py-3 flex items-center justify-between flex-shrink-0 bg-slate-50 ${isNightMode ? 'bg-slate-800 border-slate-700' : ''}`}>
          <div className={`text-xs ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Саҳифа {currentPageIndex} аз {totalPages}
          </div>
          <div className="flex-1 mx-4">
            <div className={`w-full rounded-full h-1.5 ${isNightMode ? 'bg-slate-700' : 'bg-slate-200'}`}>
              <div
                className="bg-brand-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, progressPercentage))}%` }}
              />
            </div>
          </div>
          <div className={`text-xs ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {Math.round(progressPercentage)}%
          </div>
        </div>
      )}

      {/* Purchase Prompt Modal */}
      {onPurchaseRequest && (
        <PurchasePromptModal
          isOpen={showPurchasePrompt}
          onClose={() => {
            setIsLocked(true);
            setShowPurchasePrompt(false);
            onClose(); // Пинҳон кардани китоб
          }}
          onPurchase={onPurchaseRequest}
          bookTitle={title}
          bookPrice={bookPrice}
        />
      )}
    </div>
  );
};
