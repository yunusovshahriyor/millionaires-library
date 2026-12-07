import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App.tsx';
import { useUserStore } from './store/useUserStore';
import { AudioPlayerProvider } from './contexts/AudioPlayerContext';
import { ConfirmProvider } from './components/ConfirmDialog';
import './index.css';

const queryClient = new QueryClient();

// Инициализатсияи Telegram WebApp
const initTelegramWebApp = async () => {
  // Санҷидани мавҷудияти Telegram WebApp API
  if (window.Telegram && window.Telegram.WebApp) {
    const tg = window.Telegram.WebApp;
    
    // Кушодани Mini App дар тамоми экран
    tg.expand();
    
    // Танзимоти дигари зарурӣ
    tg.ready();
    
    // Ранги фони HomePage (slate-950)
    const backgroundColor = '#0f172a'; // slate-950 - ҳамон ранги фони HomePage
    
    // Функсия барои таъин кардани ранги header ва фон
    const setColors = () => {
      // Тағйир додани ранги панели навигатсия ва фон (ба ранги фони HomePage - slate-950)
      // Ин ранги header-и Telegram Mini App-ро ба ранги фони саҳифа мутобиқ мекунад
      tg.setHeaderColor(backgroundColor);
      tg.setBackgroundColor(backgroundColor);
      
      // Таъин кардани ранги фон дар body барои кафолат
      document.body.style.backgroundColor = backgroundColor;
      document.documentElement.style.backgroundColor = backgroundColor;
    };
    
    // Таъин кардани рангиҳо дарҳол
    setColors();
    
    // Таъин кардани рангиҳо пас аз загрузии пурра (барои кафолат)
    setTimeout(setColors, 100);
    
    // Таъин кардани рангиҳо ҳангоми тағйири viewport (барои кафолат)
    if (tg.onEvent) {
      tg.onEvent('viewportChanged', setColors);
    }
    
    // Тағйир додани ранги кнопкаҳо
    tg.setMainButtonColor('#7c3aed'); // purple-600
    
    // Илова кардани padding-top барои header-ҳо дар Telegram Mini App
    // Ин барои он аст, то матн дар зери status bar пинҳон нашавад
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        body.telegram-webapp {
          padding-top: env(safe-area-inset-top, 0px);
        }
        body.telegram-webapp .sticky.top-0,
        body.telegram-webapp [class*="sticky"][class*="top-0"] {
          padding-top: calc(env(safe-area-inset-top, 0px) + 0.5rem);
        }
      }
    `;
    document.head.appendChild(style);
    
    // Илова кардани class ба body
    document.body.classList.add('telegram-webapp');
    
    console.log('✅ Telegram WebApp инициализатсия шуд');
    // Авторизатсия дар TelegramAuthRedirect компонент иҷро мешавад
  }
};

// Иҷро кардани инициализатсия (async)
initTelegramWebApp().catch(console.error);

// Компоненти инициализатсияи авторизатсия
const AuthInitializer = () => {
  const initializeAuth = useUserStore((state) => state.initializeAuth);

  useEffect(() => {
    // Санҷидани он, ки оё корбар дар Telegram Mini App аст
    const isTelegramWebApp = !!window.Telegram?.WebApp?.initDataUnsafe?.user;
    
    if (isTelegramWebApp) {
      // Дар Telegram Mini App, авторизатсия дар TelegramAuthRedirect иҷро мешавад
      // Мо танҳо store-ро омода мекунем
      console.log('📱 Telegram Mini App детект карда шуд - авторизатсия дар TelegramAuthRedirect иҷро мешавад');
    } else {
      // Барои версияҳои дигар (браузер), Firebase Auth иҷро мешавад
      initializeAuth();
    }
  }, [initializeAuth]);

  return null;
};

// Манъ кардани копироват кардани матнҳо
const preventCopyPaste = () => {
  // Манъ кардани копироват кардан
  document.addEventListener('copy', (e) => {
    const target = e.target as HTMLElement;
    // Иҷозат додани копироват кардан танҳо барои input-ҳо ва textarea-ҳо
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return; // Иҷозат додани копироват кардан
    }
    e.preventDefault();
    return false;
  });

  // Манъ кардани paste
  document.addEventListener('paste', (e) => {
    const target = e.target as HTMLElement;
    // Иҷозат додани paste танҳо барои input-ҳо ва textarea-ҳо
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return; // Иҷозат додани paste
    }
    e.preventDefault();
    return false;
  });

  // Манъ кардани cut
  document.addEventListener('cut', (e) => {
    const target = e.target as HTMLElement;
    // Иҷозат додани cut танҳо барои input-ҳо ва textarea-ҳо
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return; // Иҷозат додани cut
    }
    e.preventDefault();
    return false;
  });

  // Манъ кардани контекстное меню (right click) дар мобил
  if (window.innerWidth <= 768) {
    document.addEventListener('contextmenu', (e) => {
      const target = e.target as HTMLElement;
      // Иҷозат додани контекстное меню танҳо барои input-ҳо ва textarea-ҳо
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      return false;
    });
  }

  // Манъ кардани drag ва drop
  document.addEventListener('dragstart', (e) => {
    e.preventDefault();
    return false;
  });

  document.addEventListener('selectstart', (e) => {
    const target = e.target as HTMLElement;
    // Иҷозат додани интихоб кардани матн танҳо барои input-ҳо ва textarea-ҳо
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable ||
      target.closest('input') ||
      target.closest('textarea')
    ) {
      return;
    }
    e.preventDefault();
    return false;
  });
};

// Иҷро кардани манъ кардани копироват кардан
preventCopyPaste();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AudioPlayerProvider>
          <AuthInitializer />
          <ConfirmProvider>
            <App />
          </ConfirmProvider>
          <Toaster position="top-right" />
        </AudioPlayerProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
