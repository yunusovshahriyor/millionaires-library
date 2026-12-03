import { useEffect, useRef } from 'react';

interface YandexAdsProps {
  /** ID-и блоки реклама аз Яндекс.Директ (формат: R-A-XXXXXXX-X) */
  blockId: string;
  /** ID-и унсури DOM барои рендер кардани реклама */
  renderTo?: string;
  /** Ширинаи реклама (пиксел) */
  width?: number;
  /** Баландии реклама (пиксел) */
  height?: number;
  /** Класси CSS барои унсури реклама */
  className?: string;
  /** Идоракунии рендер (true = рендер кардан, false = пинҳон кардан) */
  enabled?: boolean;
}

/**
 * Компоненти рендер кардани рекламаи Яндекс.Директ
 * 
 * Ин компонент коди расмии Яндексро барои рендер кардани реклама истифода мебарад.
 * 
 * @example
 * ```tsx
 * <YandexAds 
 *   blockId="R-A-123456-7" 
 *   className="my-4" 
 *   width={728} 
 *   height={90} 
 * />
 * ```
 * 
 * @see https://yandex.ru/support/partner/ru/web/adplatform
 */
export const YandexAds = ({
  blockId,
  renderTo,
  width,
  height,
  className = '',
  enabled = true,
}: YandexAdsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);
  const renderToId = renderTo || `yandex_rtb_${blockId.replace(/[^a-zA-Z0-9]/g, '_')}`;

  useEffect(() => {
    // Агар реклама ғайрифаъол бошад, чизе рендер накунед
    if (!enabled) {
      return;
    }

    // Санҷидани мавҷудияти блок ID
    if (!blockId || blockId.trim() === '' || !blockId.match(/^R-A-\d+-\d+$/)) {
      console.warn('YandexAds: Неверный формат blockId. Ожидается формат: R-A-XXXXXXX-X');
      return;
    }

    if (!containerRef.current) {
      return;
    }

    // Таъмин кардани скрипти Яндекс
    const ensureYandexScript = (): Promise<void> => {
      return new Promise((resolve, reject) => {
        // Санҷидани мавҷудияти скрипти Яндекс
        if (window.yaContextCb && typeof window.yaContextCb.push === 'function') {
          resolve();
          return;
        }

        // Санҷидани мавҷудияти скрипти дар DOM
        const existingScript = document.querySelector('script[src*="yandex.ru/ads/system/context.js"]');
        
        if (existingScript) {
          // Скрипт мавҷуд аст, интизор монем то бор шавад
          const checkInterval = setInterval(() => {
            if (window.yaContextCb && typeof window.yaContextCb.push === 'function') {
              clearInterval(checkInterval);
              resolve();
            }
          }, 100);

          setTimeout(() => {
            clearInterval(checkInterval);
            if (!window.yaContextCb) {
              reject(new Error('Yandex Ads script timeout'));
            }
          }, 5000);
        } else {
          // Илова кардани скрипти Яндекс
          const script = document.createElement('script');
          script.src = 'https://yandex.ru/ads/system/context.js';
          script.async = true;
          script.onload = () => {
            // Интизор монем, то window.yaContextCb таъмин шавад
            setTimeout(() => {
              if (window.yaContextCb && typeof window.yaContextCb.push === 'function') {
                resolve();
              } else {
                reject(new Error('Yandex Ads script loaded but yaContextCb not initialized'));
              }
            }, 100);
          };
          script.onerror = () => reject(new Error('Failed to load Yandex Ads script'));
          document.head.appendChild(script);
        }
      });
    };

    // Рендер кардани реклама
    const renderAd = async () => {
      if (renderedRef.current) {
        return;
      }

      try {
        await ensureYandexScript();

        // Таъмин кардани мавҷудияти yaContextCb
        if (!window.yaContextCb) {
          (window as any).yaContextCb = [];
        }

        // Рендер кардани реклама бо коди расмии Яндекс
        if (!window.yaContextCb) {
          console.error('YandexAds: yaContextCb не инициализирован');
          if (containerRef.current) {
            containerRef.current.style.display = 'none';
          }
          return;
        }

        window.yaContextCb.push(() => {
          try {
            const Ya = (window as any).Ya;
            if (!Ya || !Ya.Context || !Ya.Context.AdvManager) {
              console.error('YandexAds: Ya.Context.AdvManager не найден');
              if (containerRef.current) {
                containerRef.current.style.display = 'none';
              }
              return;
            }

            Ya.Context.AdvManager.render({
              blockId: blockId,
              renderTo: renderToId,
              async: true,
              onRender: () => {
                renderedRef.current = true;
              },
              onError: (error: any) => {
                console.warn('Yandex Ads render error:', error);
                // Пинҳон кардани контейнер, агар реклама рендер нашуд
                if (containerRef.current) {
                  containerRef.current.style.display = 'none';
                }
              },
            });
          } catch (error) {
            console.error('Yandex Ads render exception:', error);
            if (containerRef.current) {
              containerRef.current.style.display = 'none';
            }
          }
        });
      } catch (error) {
        console.error('Failed to load Yandex Ads:', error);
        if (containerRef.current) {
          containerRef.current.style.display = 'none';
        }
      }
    };

    renderAd();

    // Тоза кардани реклама дар вақти unmount
    return () => {
      if (containerRef.current && containerRef.current.innerHTML) {
        containerRef.current.innerHTML = '';
        renderedRef.current = false;
      }
    };
  }, [blockId, renderToId, enabled]);

  // Пинҳон кардани реклама, агар ID мавҷуд набошад ё реклама ғайрифаъол бошад
  if (!enabled || !blockId || blockId.trim() === '' || !blockId.match(/^R-A-\d+-\d+$/)) {
    return null;
  }

  const containerStyle: React.CSSProperties = {
    width: width ? `${width}px` : '100%',
    height: height ? `${height}px` : 'auto',
    minHeight: height ? `${height}px` : undefined,
    margin: '0 auto',
  };

  return (
    <div
      ref={containerRef}
      id={renderToId}
      className={`yandex-ads-container ${className}`}
      style={containerStyle}
      data-block-id={blockId}
    />
  );
};

// TypeScript типҳо барои window объект
declare global {
  interface Window {
    yaContextCb?: Array<() => void>;
    Ya?: {
      Context: {
        AdvManager: {
          render: (config: {
            blockId: string;
            renderTo: string;
            async?: boolean;
            onRender?: () => void;
            onError?: (error: any) => void;
          }) => void;
        };
      };
    };
  }
}


