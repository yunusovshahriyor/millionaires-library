import { YandexAds } from './YandexAds';

/**
 * Компоненти placeholder барои рендер кардани рекламаи Яндекс дар ҷойҳои муайян
 * 
 * Ин компонент ҷойҳои пешниҳодшударо барои реклама таъмин мекунад ва метавонад
 * дар саҳифаҳои гуногун истифода шавад. Он андозаҳоро ба таври автоматӣ муайян мекунад
 * ва адаптивӣ аст барои мобайл ва десктоп.
 * 
 * @example
 * ```tsx
 * <YandexAdsPlaceholder 
 *   type="banner"
 *   blockId="R-A-123456-7"
 *   hideOnMobile={false}
 * />
 * ```
 */

interface YandexAdsPlaceholderProps {
  /** Намуди реклама */
  type?: 'banner' | 'sidebar' | 'infeed' | 'footer';
  /** ID-и блоки реклама (формат: R-A-XXXXXXX-X) */
  blockId?: string;
  /** Пинҳон кардани реклама дар мобайл */
  hideOnMobile?: boolean;
  /** Пинҳон кардани реклама дар десктоп */
  hideOnDesktop?: boolean;
  /** Класси CSS барои унсури реклама */
  className?: string;
  /** Идоракунии рендер (true = рендер кардан, false = пинҳон кардан) */
  enabled?: boolean;
}

/**
 * Массиви ID-ҳои блокҳои реклама барои намудҳои гуногун
 * 
 * Эзоҳ: Барои истифодаи воқеӣ, ин ID-ҳо бояд бо ID-ҳои воқеии блокҳои реклама
 * аз панели Яндекс.Директ иваз карда шаванд.
 * 
 * Барои таъмини ID-ҳо:
 * 1. Ба панели Яндекс.Директ ворид шавед
 * 2. Ба "Рекламные блоки" равед
 * 3. Блокҳои рекламаро эҷод кунед ва ID-ҳоро гиред
 * 4. Ин ID-ҳоро дар файли конфигуратсия ё environment variables таъмин кунед
 */
const DEFAULT_BLOCK_IDS: Record<string, string> = {
  banner: process.env.VITE_YANDEX_ADS_BLOCK_BANNER || '',
  sidebar: process.env.VITE_YANDEX_ADS_BLOCK_SIDEBAR || '',
  infeed: process.env.VITE_YANDEX_ADS_BLOCK_INFEED || '',
  footer: process.env.VITE_YANDEX_ADS_BLOCK_FOOTER || '',
};

export const YandexAdsPlaceholder = ({
  type = 'banner',
  blockId,
  hideOnMobile = false,
  hideOnDesktop = false,
  className = '',
  enabled = true,
}: YandexAdsPlaceholderProps) => {
  // Пинҳон кардани реклама дар мобайл ё десктоп
  const mobileHidden = hideOnMobile ? 'hidden md:block' : '';
  const desktopHidden = hideOnDesktop ? 'md:hidden' : '';

  // Интихоби блок ID ба асоси намуди реклама
  const effectiveBlockId = blockId || DEFAULT_BLOCK_IDS[type] || '';

  // Агар блок ID таъмин нашуда бошад, placeholder намоиш дода мешавад
  if (!effectiveBlockId || effectiveBlockId.trim() === '') {
    if (process.env.NODE_ENV === 'development' && enabled) {
      return (
        <div
          className={`yandex-ads-placeholder border-2 border-dashed border-slate-600 rounded-lg p-8 text-center text-slate-400 ${mobileHidden} ${desktopHidden} ${className}`}
        >
          <p className="text-sm">Рекламаи Яндекс ({type})</p>
          <p className="text-xs mt-2">Барои фаъол кардани реклама, блок ID-ро таъмин кунед</p>
          <p className="text-xs mt-1 text-slate-500">
            Дар панели Яндекс.Директ блоки рекламаро эҷод кунед ва ID-ро гиред
          </p>
        </div>
      );
    }
    // Дар production реклама намоиш дода намешавад
    return null;
  }

  // Интихоби андоза ба асоси намуди реклама
  const getAdDimensions = (): { width?: number; height?: number } => {
    switch (type) {
      case 'banner':
        // Leaderboard (728x90) - стандартӣ барои десктоп
        return { width: 728, height: 90 };
      case 'sidebar':
        // Medium Rectangle (300x250) - барои sidebar
        return { width: 300, height: 250 };
      case 'infeed':
        // Адаптивӣ - андозаҳоро Яндекс муайян мекунад
        return {};
      case 'footer':
        // Leaderboard (728x90) - барои footer
        return { width: 728, height: 90 };
      default:
        return {};
    }
  };

  const { width, height } = getAdDimensions();

  // Класси CSS барои намудҳои гуногун
  const getWrapperClassName = (): string => {
    const baseClasses = `yandex-ads-${type} ${mobileHidden} ${desktopHidden} ${className}`;
    
    switch (type) {
      case 'banner':
        return `${baseClasses} w-full max-w-4xl mx-auto my-4`;
      case 'sidebar':
        return `${baseClasses} w-full max-w-xs mx-auto my-4`;
      case 'infeed':
        return `${baseClasses} w-full my-6`;
      case 'footer':
        return `${baseClasses} w-full max-w-4xl mx-auto my-8`;
      default:
        return baseClasses;
    }
  };

  return (
    <div className={getWrapperClassName()}>
      <YandexAds
        blockId={effectiveBlockId}
        width={width}
        height={height}
        className="flex justify-center"
        enabled={enabled}
      />
    </div>
  );
};


