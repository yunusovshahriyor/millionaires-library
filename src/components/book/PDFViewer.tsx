import { useState, useEffect, useRef, useMemo } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import { PurchasePromptModal } from './PurchasePromptModal';
import { trackBookView } from '../../services/books';
import { useUserStore } from '../../store/useUserStore';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowLeftIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  ArrowsPointingOutIcon,
  MoonIcon,
  SunIcon
} from '@heroicons/react/24/outline';

// Set up PDF.js worker - use the same version as pdfjs itself
const pdfjsVersion = (pdfjs as any).version || '4.8.69';

const workerSources = [
  `https://unpkg.com/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.mjs`,
  `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.mjs`,
  `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.mjs`,
  `https://unpkg.com/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.js`,
  `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.js`,
];

let workerSet = false;
for (const src of workerSources) {
  try {
    pdfjs.GlobalWorkerOptions.workerSrc = src;
    workerSet = true;
    break;
  } catch (error) {
    console.warn('Failed to set PDF worker from', src, error);
  }
}

if (!workerSet) {
  console.error('Failed to set any PDF worker source. PDF files may not load correctly.');
}

interface PDFViewerProps {
  url: string;
  onClose: () => void;
  title?: string;
  isPurchased?: boolean;
  bookId?: string;
  bookPrice?: number;
  onPurchaseRequest?: () => void;
}

export const PDFViewer = ({ 
  url, 
  onClose, 
  title = '', 
  isPurchased = false,
  bookId,
  bookPrice = 0,
  onPurchaseRequest
}: PDFViewerProps) => {
  const { user } = useUserStore();
  const nightBackground = '#000000';
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [pageWidth, setPageWidth] = useState<number>(600);
  const [scale, setScale] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isNightMode, setIsNightMode] = useState(false);
  const [showTwoPages, setShowTwoPages] = useState<boolean>(true);
  const [showPurchasePrompt, setShowPurchasePrompt] = useState(false);
  const [hasShownPrompt, setHasShownPrompt] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  
  // Prepare URL for Firebase Storage
  const preparedUrl = url && url.includes('firebasestorage.googleapis.com') 
    ? (url.includes('alt=media') ? url : (url.includes('?') ? `${url}&alt=media` : `${url}?alt=media`))
    : url;

  // Download PDF as blob to avoid CORS issues
  useEffect(() => {
    if (!preparedUrl || !preparedUrl.includes('firebasestorage.googleapis.com')) {
      setPdfData(null);
      return;
    }

    const downloadPdf = async () => {
      try {
        setLoading(true);
        console.log('Downloading PDF from:', preparedUrl);
        
        const response = await fetch(preparedUrl, {
          method: 'GET',
          mode: 'cors',
          credentials: 'omit',
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        setPdfData(new Uint8Array(arrayBuffer));
        console.log('PDF downloaded successfully, data stored in memory');
        setLoading(false);
      } catch (error: any) {
        console.error('Error downloading PDF:', error);
        setError(`Хатогӣ дар боркунии PDF: ${error.message}`);
        setLoading(false);
        setPdfData(null);
      }
    };

    downloadPdf();

    return () => {
      // Cleanup will happen when component unmounts or URL changes
    };
  }, [preparedUrl]);

  // Зиёд кардани шумораи хонандагон ҳангоми кушодани PDF
  useEffect(() => {
    if (bookId) {
      trackBookView(user?.id || null, bookId);
    }
  }, [bookId, user?.id]);

  // Cleanup blob data on unmount (handled automatically by GC)

  // Prevent download, screenshot, copy, print
  useEffect(() => {
    const preventDownload = (e: KeyboardEvent) => {
      // Prevent Ctrl+S, Ctrl+P
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'p')) {
        e.preventDefault();
        return false;
      }
      // Prevent F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault();
        return false;
      }
      // Prevent Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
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

    // Prevent screenshot attempts
    const preventPrintScreen = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || (e.ctrlKey && e.shiftKey && e.key === 'S')) {
        e.preventDefault();
        return false;
      }
    };

    // Disable text selection
    document.addEventListener('selectstart', preventSelectStart);
    document.addEventListener('contextmenu', preventRightClick);
    document.addEventListener('copy', preventCopy);
    document.addEventListener('cut', preventCopy);
    document.addEventListener('dragstart', preventDragStart);
    document.addEventListener('keydown', preventDownload);
    document.addEventListener('keydown', preventPrintScreen);

    // Disable print
    window.addEventListener('beforeprint', (e) => {
      e.preventDefault();
      return false;
    });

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

  // Prevent download via iframe
  useEffect(() => {
    if (useFallback) {
      const iframe = document.querySelector('iframe');
      if (iframe) {
        iframe.addEventListener('load', () => {
          try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (iframeDoc) {
              iframeDoc.addEventListener('contextmenu', (e) => e.preventDefault());
              iframeDoc.addEventListener('selectstart', (e) => e.preventDefault());
              iframeDoc.addEventListener('copy', (e) => e.preventDefault());
            }
          } catch (e) {
            // Cross-origin restriction
          }
        });
      }
    }
  }, [useFallback]);

  useEffect(() => {
    // Reset state when URL changes
    setNumPages(0);
    setPageNumber(1);
    setError(null);
    setScale(1);
    setUseFallback(false);
    setLoading(true);
    
    // Log URL for debugging
    console.log('PDFViewer URL:', url);
    console.log('PDFViewer Prepared URL:', preparedUrl);
  }, [url, preparedUrl]);

  useEffect(() => {
    const updateLayout = () => {
      const screenWidth = window.innerWidth;
      const mobile = screenWidth <= 768;
      const twoPages = screenWidth >= 1024;

      setShowTwoPages(twoPages);

      let newWidth: number;
      if (mobile) {
        newWidth = Math.max(240, screenWidth - 32);
      } else if (twoPages) {
        const availableWidth = screenWidth - 240;
        newWidth = Math.max(320, Math.min(640, availableWidth / 2));
      } else {
        newWidth = Math.max(360, Math.min(900, screenWidth - 320));
      }

      setPageWidth(newWidth);
    };

    updateLayout();
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
    setError(null);
    setUseFallback(false);
  };

  // Санҷидани расидани ба 10% китоб
  useEffect(() => {
    if (!isPurchased && numPages > 0 && pageNumber > 0 && onPurchaseRequest && !hasShownPrompt) {
      const tenPercentPage = Math.ceil(numPages * 0.1);
      if (pageNumber >= tenPercentPage) {
        setShowPurchasePrompt(true);
        setHasShownPrompt(true);
      }
    }
  }, [pageNumber, numPages, isPurchased, onPurchaseRequest, hasShownPrompt]);

  const onDocumentLoadError = (error: Error) => {
    console.error('PDF load error:', error);
    console.error('PDF URL:', preparedUrl);
    setError(`Хатогӣ дар боркунии PDF: ${error.message}. Лутфан саҳифаро refresh кунед ё CORS-ро санҷед.`);
    setLoading(false);
  };

  const goToPrevPage = () => {
    if (isLocked) return;
    setPageNumber((prev) => Math.max(1, prev - 1));
  };

  const goToNextPage = () => {
    if (isLocked) return;
    setPageNumber((prev) => Math.min(numPages, prev + 1));
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setScale(1);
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

  const toggleNightMode = () => {
    setIsNightMode((prev) => !prev);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevPage();
      } else if (e.key === 'ArrowRight') {
        goToNextPage();
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-') {
        handleZoomOut();
      } else if (e.key === '0') {
        handleResetZoom();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'n' || e.key === 'N') {
        toggleNightMode();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [pageNumber, numPages]);

  const progress = numPages > 0 ? (pageNumber / numPages) * 100 : 0;

  const documentFile = useMemo(() => {
    if (pdfData) {
      return { data: pdfData.slice() }; // create fresh copy to avoid ArrayBuffer detachment issues
    }
    return preparedUrl;
  }, [pdfData, preparedUrl]);

  const documentOptions = useMemo(() => ({
    cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsVersion}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsVersion}/standard_fonts/`,
    verbosity: 1,
  }), [pdfjsVersion]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col pdf-viewer-container"
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
        backgroundColor: isNightMode ? nightBackground : '#f8fafc',
      }}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Header */}
      <div className={`flex items-center border-b px-4 md:px-6 py-3 flex-shrink-0 ${isNightMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50'}`}>
        <button
          onClick={onClose}
          className={`p-2 rounded-lg transition ${isNightMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <button
            onClick={toggleNightMode}
            className={`p-2 rounded-lg transition ${isNightMode ? 'hover:bg-slate-700 text-yellow-400' : 'hover:bg-slate-100 text-slate-600'}`}
            title={isNightMode ? 'Режими рӯз' : 'Режими шаб'}
          >
            {isNightMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          </button>
          <button
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            className={`p-2 rounded-lg transition ${isNightMode ? 'hover:bg-slate-700 text-slate-300 disabled:opacity-30' : 'hover:bg-slate-100 text-slate-600 disabled:opacity-30'}`}
            title="Хурд кардан"
          >
            <MagnifyingGlassMinusIcon className="h-5 w-5" />
          </button>
          <span className={`text-xs min-w-[3rem] text-center ${isNightMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={scale >= 3}
            className={`p-2 rounded-lg transition ${isNightMode ? 'hover:bg-slate-700 text-slate-300 disabled:opacity-30' : 'hover:bg-slate-100 text-slate-600 disabled:opacity-30'}`}
            title="Калон кардан"
          >
            <MagnifyingGlassPlusIcon className="h-5 w-5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className={`p-2 rounded-lg transition ${isNightMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}
            title="Экрани пурра"
          >
            <ArrowsPointingOutIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* PDF Content */}
      <div
        ref={viewerRef}
        className="flex-1 overflow-hidden relative"
        style={{
          userSelect: 'none',
          WebkitUserSelect: 'none',
          backgroundColor: isNightMode ? nightBackground : '#f1f5f9',
        }}
      >
        {/* Navigation Buttons */}
        {!loading && !error && !useFallback && numPages > 0 && (
          <>
            <button
              onClick={goToPrevPage}
              disabled={pageNumber <= 1}
              className={`absolute left-4 top-1/2 -translate-y-1/2 z-10 rounded-full shadow-lg border p-3 transition disabled:opacity-30 disabled:cursor-not-allowed ${
                isNightMode
                  ? 'bg-slate-800/90 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-white/90 border-slate-200 text-slate-600 hover:bg-white'
              }`}
            >
              <ChevronLeftIcon className="h-6 w-6" />
            </button>
            <button
              onClick={goToNextPage}
              disabled={pageNumber >= numPages}
              className={`absolute right-4 top-1/2 -translate-y-1/2 z-10 rounded-full shadow-lg border p-3 transition disabled:opacity-30 disabled:cursor-not-allowed ${
                isNightMode
                  ? 'bg-slate-800/90 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-white/90 border-slate-200 text-slate-600 hover:bg-white'
              }`}
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          </>
        )}

        <div className="h-full overflow-auto">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-brand-600"></div>
                <p className={`mt-4 text-sm ${isNightMode ? 'text-slate-400' : 'text-slate-600'}`}>Боркунии PDF...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center px-4">
                <p className="text-red-600 mb-4">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && (pdfData || preparedUrl) && !useFallback && (
            <div
              className="flex items-start justify-center gap-8 py-8 px-12 min-h-full"
              style={{ backgroundColor: isNightMode ? nightBackground : '#f8fafc' }}
            >
              <Document
                file={documentFile}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-brand-600"></div>
                    <p className={`mt-4 text-sm ${isNightMode ? 'text-slate-400' : 'text-slate-600'}`}>Боркунии PDF...</p>
                  </div>
                }
                className="flex gap-8"
                options={documentOptions}
              >
                {numPages > 0 && pageNumber > 0 && pageNumber <= numPages && (
                  <div className={`flex ${showTwoPages ? 'gap-8 justify-center' : 'justify-center'} flex-wrap`}>
                    <div
                      className="shadow-lg rounded-sm max-w-full"
                      style={{ backgroundColor: isNightMode ? nightBackground : '#ffffff' }}
                    >
                      <Page
                        pageNumber={pageNumber}
                        width={pageWidth || 500}
                        scale={scale}
                        renderTextLayer={true}
                        renderAnnotationLayer={true}
                        key={`page-${pageNumber}`}
                        className={`${isNightMode ? 'pdf-page-night' : ''} max-w-full`}
                      />
                    </div>
                    {showTwoPages && pageNumber < numPages && (
                      <div
                        className="shadow-lg rounded-sm max-w-full"
                        style={{ backgroundColor: isNightMode ? nightBackground : '#ffffff' }}
                      >
                        <Page
                          pageNumber={pageNumber + 1}
                          width={pageWidth || 500}
                          scale={scale}
                          renderTextLayer={true}
                          renderAnnotationLayer={true}
                          key={`page-${pageNumber + 1}`}
                          className={`${isNightMode ? 'pdf-page-night' : ''} max-w-full`}
                        />
                      </div>
                    )}
                  </div>
                )}
              </Document>
            </div>
          )}

        </div>
      </div>

      {/* Footer with Progress */}
      {!loading && !error && !useFallback && numPages > 0 && (
        <div className={`border-t px-4 md:px-6 py-3 flex items-center justify-between flex-shrink-0 ${isNightMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50'}`}>
          <div className={`text-xs ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Саҳифа {pageNumber} аз {numPages}
          </div>
          <div className="flex-1 mx-4">
            <div className={`w-full rounded-full h-1.5 ${isNightMode ? 'bg-slate-700' : 'bg-slate-200'}`}>
              <div
                className="bg-brand-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className={`text-xs ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {Math.round(progress)}%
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
