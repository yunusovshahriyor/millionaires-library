// Тугмаи «Насб кардани барнома» барои саҳифаи профил.
import { createElement as h, useEffect, useState } from 'react';
import { canInstall, installApp, onInstallStateChange } from './installPrompt.js';

const LABEL = {
  tj: { title: 'Насб кардани барнома', sub: 'Ба экрани асосии телефон' },
  ru: { title: 'Установить приложение', sub: 'На главный экран телефона' },
};

export function InstallAppRow() {
  const [available, setAvailable] = useState(canInstall());
  useEffect(() => onInstallStateChange(() => setAvailable(canInstall())), []);
  if (!available) return null;

  const t = LABEL[localStorage.getItem('app_language') === 'tj' ? 'tj' : 'ru'];
  return h(
    'button',
    {
      type: 'button',
      onClick: () => installApp(),
      className:
        'w-full flex items-center gap-4 rounded-xl bg-gradient-to-r from-purple-600/25 to-indigo-600/25 border border-purple-400/30 p-4 hover:from-purple-600/35 hover:to-indigo-600/35 transition text-left',
    },
    h('img', { src: '/icons/logo-round@2x.png', alt: '', className: 'h-7 w-7 rounded-full' }),
    h(
      'span',
      { className: 'flex-1 min-w-0' },
      h('span', { className: 'block text-white font-medium' }, t.title),
      h('span', { className: 'block text-xs text-purple-300' }, t.sub),
    ),
    h(
      'svg',
      { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'h-5 w-5 text-purple-300' },
      h('path', { d: 'M12 4v11m0 0-4-4m4 4 4-4' }),
      h('path', { d: 'M5 19h14' }),
    ),
  );
}
