// Pull-to-refresh-и дарунсохт барои версияи мобилӣ.
// Навсозии худи браузерро (overscroll-behavior дар app-shell.css) иваз мекунад:
// саҳифа аз нав бор намешавад — танҳо маълумот (React Query) аз база аз нав гирифта мешавад.

const THRESHOLD = 72; // px — аз ин зиёд кашед ва рах диҳед → навсозӣ
const MAX_PULL = 120;
const REST_POS = 64; // ҷои нишондиҳанда ҳангоми навсозӣ
const MOBILE_QUERY = '(max-width: 767px)';
const EXCLUDED_PATHS = [/^\/stories/];

let indicator;
let arcEl;
let startY = 0;
let startX = 0;
let pulling = false;
let decided = false;
let distance = 0;
let refreshing = false;
let wasReady = false;

const isMobile = () => window.matchMedia(MOBILE_QUERY).matches;
const pageScrollTop = () =>
  window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

function createIndicator() {
  const el = document.createElement('div');
  el.className = 'ml-ptr';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
      <circle class="ml-ptr__arc" cx="12" cy="12" r="8" stroke-dasharray="50.3" stroke-dashoffset="50.3" />
      <path class="ml-ptr__arrow" d="M12 8v6m0 0-2.5-2.5M12 14l2.5-2.5" />
    </svg>`;
  document.body.appendChild(el);
  arcEl = el.querySelector('.ml-ptr__arc');
  return el;
}

function render(dist, { animate = false } = {}) {
  if (!indicator) indicator = createIndicator();
  indicator.classList.toggle('ml-ptr--animate', animate);
  const progress = Math.min(dist / THRESHOLD, 1);
  indicator.style.opacity = String(Math.min(dist / 30, 1));
  indicator.style.transform = `translateY(${dist}px) scale(${0.6 + 0.4 * progress})`;
  if (!refreshing) {
    arcEl.style.strokeDashoffset = String(50.3 * (1 - progress * 0.8));
    arcEl.style.transform = `rotate(${dist * 2.5}deg)`;
  }
  indicator.classList.toggle('ml-ptr--ready', progress >= 1);
}

// Агар ангушт дар дохили блоки скроллшаванда бошад, ки ба боло нарасидааст — ба он халал намерасонем
function insideScrolledContainer(target) {
  for (let el = target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollTop > 0) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === 'auto' || oy === 'scroll') return true;
    }
  }
  return false;
}

function canStart(target) {
  if (refreshing || !isMobile()) return false;
  if (EXCLUDED_PATHS.some((re) => re.test(window.location.pathname))) return false;
  if (pageScrollTop() > 0) return false;
  // Ҳангоми кушода будани модал / хонанда (body қулф шудааст)
  if (document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden') return false;
  if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"], [data-no-ptr]')) return false;
  if (insideScrolledContainer(target)) return false;
  return true;
}

function onTouchStart(e) {
  if (e.touches.length !== 1 || !canStart(e.target)) {
    pulling = false;
    return;
  }
  startY = e.touches[0].clientY;
  startX = e.touches[0].clientX;
  pulling = true;
  decided = false;
  distance = 0;
  wasReady = false;
}

function onTouchMove(e) {
  if (!pulling) return;
  const dy = e.touches[0].clientY - startY;
  const dx = e.touches[0].clientX - startX;

  if (!decided) {
    if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
    // Скролли уфуқӣ (карусели китобҳо) ё ба боло — ин навсозӣ нест
    if (dy <= 0 || Math.abs(dx) > Math.abs(dy) || pageScrollTop() > 0) {
      pulling = false;
      return;
    }
    decided = true;
  }

  if (dy <= 0) {
    distance = 0;
    render(0);
    return;
  }

  if (e.cancelable) e.preventDefault(); // саҳифа ва браузер ҳаракат намекунанд
  // Муқовимат мисли барномаҳои мобилӣ
  distance = Math.min(MAX_PULL, dy * 0.55);
  render(distance);

  const ready = distance >= THRESHOLD;
  if (ready && !wasReady && navigator.vibrate) navigator.vibrate(8);
  wasReady = ready;
}

function onTouchEnd() {
  if (!pulling) return;
  pulling = false;
  if (!decided) return;
  if (distance >= THRESHOLD) refresh();
  else hide();
}

function hide() {
  distance = 0;
  render(0, { animate: true });
}

async function refresh() {
  refreshing = true;
  render(REST_POS, { animate: true });
  indicator.classList.add('ml-ptr--refreshing');
  arcEl.style.strokeDashoffset = String(50.3 * 0.3);
  arcEl.style.transform = '';

  const started = Date.now();
  try {
    const jobs = [];
    const qc = window.__mlQueryClient;
    if (qc) jobs.push(qc.refetchQueries({ type: 'active' }));
    // Компонентҳое, ки маълумотро бе React Query мегиранд, ба ин ҳодиса гӯш медиҳанд
    const ev = new CustomEvent('ml:refresh', { detail: { waitUntil: (p) => jobs.push(p) } });
    window.dispatchEvent(ev);
    await Promise.allSettled(jobs);
  } finally {
    // Анимация на камтар аз 600ms, то ки корбар навсозиро бинад
    const left = 600 - (Date.now() - started);
    if (left > 0) await new Promise((r) => setTimeout(r, left));
    indicator.classList.remove('ml-ptr--refreshing');
    indicator.classList.add('ml-ptr--done');
    indicator.style.transition = 'transform .25s ease, opacity .25s ease';
    indicator.style.transform = `translateY(${REST_POS}px) scale(0)`;
    indicator.style.opacity = '0';
    setTimeout(() => {
      indicator.classList.remove('ml-ptr--done');
      indicator.style.transition = '';
      refreshing = false;
      distance = 0;
      render(0);
    }, 260);
  }
}

export function initPullToRefresh() {
  if (typeof window === 'undefined' || !('ontouchstart' in window)) return;
  document.addEventListener('touchstart', onTouchStart, { passive: true });
  document.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('touchend', onTouchEnd, { passive: true });
  document.addEventListener('touchcancel', onTouchEnd, { passive: true });

  // Дар Telegram Mini App кашидан ба поён барномаро пӯшида намекунад
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg && typeof tg.disableVerticalSwipes === 'function') {
    try {
      tg.disableVerticalSwipes();
    } catch {
      /* версияи кӯҳнаи Telegram */
    }
  }
}
