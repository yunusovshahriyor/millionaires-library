// Насби сайт ҳамчун барнома (PWA): service worker + тугмаи «Насб кардан».

const DISMISS_KEY = 'ml_install_dismissed_at';
const DISMISS_DAYS = 7;

const TEXT = {
  tj: {
    title: 'Китобхонаи Миллионер',
    sub: 'Барнома ба экрани телефон',
    install: 'Насб',
    iosSub: '{share} Мубодила → «Ба экрани хона» {add}',
    ok: 'Фаҳмо',
  },
  ru: {
    title: 'Библиотека Миллионера',
    sub: 'На главный экран телефона',
    install: 'Установить',
    iosSub: '{share} Поделиться → «На экран «Домой»» {add}',
    ok: 'Понятно',
  },
};

const SHARE_ICON =
  '<svg class="ml-install__inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const ADD_ICON =
  '<svg class="ml-install__inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>';

let deferredPrompt = null;
let banner = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

// Барои тугмаи профил: оё ҳоло насб кардан мумкин аст
export const canInstall = () =>
  !isStandalone() && !isTelegram() && !isCapacitor() && (!!deferredPrompt || isIOS());
export function onInstallStateChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const lang = () => (localStorage.getItem('app_language') === 'tj' ? 'tj' : 'ru');
const t = () => TEXT[lang()];

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isTelegram = () => !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);
const isCapacitor = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isIOSSafari = () => isIOS() && /safari/i.test(navigator.userAgent) && !/crios|fxios|edgios|opios/i.test(navigator.userAgent);

function recentlyDismissed() {
  const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
  return at && Date.now() - at < DISMISS_DAYS * 864e5;
}

function hideBanner(remember) {
  if (remember) localStorage.setItem(DISMISS_KEY, String(Date.now()));
  if (!banner) return;
  const el = banner;
  banner = null;
  el.classList.remove('ml-install--show');
  setTimeout(() => el.remove(), 300);
}

function showBanner({ ios = false, force = false } = {}) {
  if (force && banner) hideBanner(false);
  if (banner || isStandalone() || isTelegram() || isCapacitor()) return;
  const tx = t();
  banner = document.createElement('div');
  banner.className = ios ? 'ml-install ml-install--ios' : 'ml-install';
  banner.setAttribute('role', 'dialog');
  banner.innerHTML = `
    <img class="ml-install__icon" src="/icons/logo-round@2x.png" alt="" />
    <div class="ml-install__text">
      <div class="ml-install__title">${tx.title}</div>
      <div class="ml-install__sub">${ios ? tx.iosSub.replace('{share}', SHARE_ICON).replace('{add}', ADD_ICON) : tx.sub}</div>
    </div>
    <button type="button" class="ml-install__btn">${ios ? tx.ok : tx.install}</button>
    <button type="button" class="ml-install__close" aria-label="×">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>`;
  banner.querySelector('.ml-install__close').addEventListener('click', () => hideBanner(true));
  banner.querySelector('.ml-install__btn').addEventListener('click', ios ? () => hideBanner(true) : installApp);
  document.body.appendChild(banner);
  requestAnimationFrame(() => requestAnimationFrame(() => banner && banner.classList.add('ml-install--show')));
}

// Метавонад аз ҳар ҷои сайт (масалан аз саҳифаи профил) даъват шавад: window.mlInstallApp()
export async function installApp() {
  if (deferredPrompt) {
    const p = deferredPrompt;
    deferredPrompt = null;
    notify();
    p.prompt();
    const { outcome } = await p.userChoice.catch(() => ({ outcome: 'dismissed' }));
    hideBanner(outcome !== 'accepted');
    return outcome === 'accepted';
  }
  if (isIOS() && !isStandalone()) showBanner({ ios: true, force: true });
  return false;
}

export function initInstall() {
  if (typeof window === 'undefined') return;
  window.mlInstallApp = installApp;
  window.mlCanInstall = () => !!deferredPrompt || (isIOS() && !isStandalone());

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((e) => console.warn('SW:', e));
    });
  }

  if (isStandalone()) document.documentElement.classList.add('ml-standalone');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    notify();
    if (!recentlyDismissed()) setTimeout(() => showBanner(), 2500);
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    hideBanner(false);
    notify();
  });

  // iPhone/iPad: Safari тугмаи насб надорад — дастур нишон медиҳем
  if (isIOSSafari() && !isStandalone() && !recentlyDismissed()) {
    setTimeout(() => showBanner({ ios: true }), 4000);
  }
}
