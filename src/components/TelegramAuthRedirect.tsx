import { useEffect, useRef } from 'react';
import { authenticateWithTelegram } from '../services/telegramAuth';
import { useUserStore } from '../store/useUserStore';

/**
 * Компоненти автомати авторизатсия бо маълумоти Telegram
 * Ҳар вақт, ки корбар аз Mini App истифода мекунад, авторизатсия иҷро мешавад
 * Маълумотҳо ба Firebase фиристода мешаванд ва дар store нигоҳ дошта мешаванд
 * 
 * Агар корбар аз саҳифаи профил баромада бошад, авторизатсия боз иҷро мешавад,
 * чунки маълумотҳо дар store нигоҳ дошта мешаванд ва корбар "воридшуда" мешавад
 */
export const TelegramAuthRedirect = () => {
  const { user, setUser } = useUserStore();
  const hasAuthenticated = useRef(false);
  const lastTelegramId = useRef<string | null>(null);

  useEffect(() => {
    // Танҳо агар дар Telegram WebApp бошем
    if (!window.Telegram?.WebApp?.initDataUnsafe?.user) {
      return;
    }

    const telegramUser = window.Telegram.WebApp.initDataUnsafe.user;
    const currentTelegramId = telegramUser.id.toString();

    // Агар Telegram ID тағйир ёфта бошад, боз авторизатсия мекунем
    if (lastTelegramId.current !== currentTelegramId) {
      hasAuthenticated.current = false;
      lastTelegramId.current = currentTelegramId;
    }

    // Агар аллакай авторизатсия карда бошем ва корбар дар store мавҷуд бошад ва ID-ҳо мувофиқат кунанд, боз кардан лозим нест
    if (hasAuthenticated.current && user && user.id === currentTelegramId) {
      console.log('✅ Корбар аллакай авторизатсия кардааст');
      return;
    }

    // Автомати авторизатсия
    const handleTelegramAuth = async () => {
      try {
        console.log('🔄 Авторизатсия бо Telegram (аз TelegramAuthRedirect)...');
        
        const result = await authenticateWithTelegram();
        
        if (result.success && result.userProfile) {
          hasAuthenticated.current = true;
          // Ҳамеша store-ро навсозӣ кунем, то корбар ба таври автомати ворид шавад
          setUser(result.userProfile);
          console.log('✅ Авторизатсия бомуваффақият анҷом шуд ва корбар дар store нигоҳ дошта шуд', result.isNewUser ? '(корбари нав)' : '(корбари қадим)');
          
          // Корбар дар саҳифаи асосӣ мемонад, ба профил бурда намешавад
        } else {
          const errorMessage = result.success === false ? 'Авторизатсия номуваффақ шуд' : 'Маълумоти корбар гирифта нашуд';
          console.warn('⚠️ Авторизатсия номуваффақ шуд:', errorMessage);
          hasAuthenticated.current = false;
        }
      } catch (error: any) {
        const errorMessage = error?.message || 'Хатогии номаълум';
        console.error('❌ Хатогӣ дар авторизатсия бо Telegram:', error);
        console.error('📋 Детали хатогӣ:', {
          message: errorMessage,
          stack: error?.stack
        });
        hasAuthenticated.current = false;
      }
    };

    // Кӯтоҳ интизорӣ, то React компонентҳо омода шаванд
    const timer = setTimeout(() => {
      handleTelegramAuth();
    }, 300);

    return () => clearTimeout(timer);
  }, [user, setUser]); // Ҳар вақт, ки user тағйир ёбад, боз санҷед

  return null;
};

