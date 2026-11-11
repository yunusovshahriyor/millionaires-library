# Китобхонаи Миллионер (millionaires-library.ru)

Лоиҳа аз файлҳои deploy-шудаи сайт барқарор карда шудааст (source map набуд).

## Кор бо лоиҳа
```bash
npm install
npm run dev      # барои таҳия (http://localhost:5173)
npm run build    # build дар папкаи dist
npx firebase-tools deploy --only hosting   # deploy ба Firebase Hosting
```

## Сохтор
- `index.html`, `public/` — саҳифаи асосӣ ва файлҳои статикӣ (logo, manifest, robots, sitemap).
- `src/main.js` — нуқтаи вуруд.
- `src/legacy/app.js` — коди барқароршудаи барнома (номҳои тағйирёбандаҳо ҳанӯз minified ҳастанд; китобхонаҳо ба номи воқеии худ пайваст шудаанд). Қадам ба қадам ба модулҳои хондашаванда ҷудо карда мешавад.
- `src/legacy/index.css` — CSS-и аслии build-шуда (Tailwind).
- `src/assets/` — тасвирҳо.
- `recovered/` — нусхаи айнан deploy-шудаи сайт (`dist/`) ва коди хондашавандаи bundle барои маълумотнома.

Стек: React 18, react-router-dom 6, @tanstack/react-query 5, zustand, Firebase 12 (Auth, Realtime DB, Storage), react-hot-toast, heroicons, react-pdf/pdf.js ва epub.js (дар коди legacy ҳамроҳ карда шудаанд), Capacitor.
