# Барқарорсозии лоиҳа (millionaires-library.ru)

Ин папка аз файлҳои deploy-шудаи сайт гирифта шудааст (source map нест).

- `dist/` — нусхаи айнан deploy-шудаи сайт (index.html, assets, logo, manifest...). Метавонед онро ҳамон тавр ба Firebase Hosting дубора deploy кунед.
- `app-code.pretty.js` — қисми аппи шумо (бе китобхонаҳо) аз bundle, ки хондашаванда (prettier) шудааст. Номи тағйирёбандаҳо ҳамоно кӯтоҳ аст (minified); аз ин ҳамчун маълумотнома барои барқарорсозии `src/` истифода мешавад.
