# Панели Админ - Китобхонаи Миллионер

Панели админ барои идораи китобҳо дар системаи Китобхонаи Миллионер.

## Хусусиятҳо

- ✅ Ворид кардани китобҳо (PDF, Audio, EPUB)
- ✅ Upload кардани файлҳо (суратҳо, PDF, аудио)
- ✅ Таҳрири китобҳо
- ✅ Нест кардани китобҳо
- ✅ Рӯйхати китобҳо бо филтр ва ҷустуҷӯ
- ✅ Дашборд бо омор
- ✅ Идораи маълумоти пурраи китобҳо

## Оғози кор

### 1. Насб кардани пакетҳо

```bash
cd admin-panel
npm install
```

### 2. Танзими Firebase

Файли `.env`-ро эҷод кунед ва маълумоти Firebase-ро илова кунед:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_DATABASE_URL=your_database_url
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Оғози сервер

```bash
npm run dev
```

Панели админ дар `http://localhost:5174` дастрас мешавад.

## Структураи Лоиҳа

```
admin-panel/
├── src/
│   ├── components/      # Компонентҳо
│   │   └── Layout.tsx
│   ├── lib/             # Китобхонаҳо
│   │   └── firebase.ts
│   ├── pages/           # Саҳифаҳо
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── AddBookPage.tsx
│   │   ├── EditBookPage.tsx
│   │   └── BooksListPage.tsx
│   ├── services/        # Сервисҳо
│   │   ├── auth.ts
│   │   ├── books.ts
│   │   ├── categories.ts
│   │   └── storage.ts
│   ├── types/           # Намудҳо
│   │   └── book.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Истифода

### Ворид кардани китоби нав

1. Ба саҳифаи "Китоби нав" равед
2. Маълумоти китобро пур кунед:
   - Номи китоб
   - Номи нависанда
   - Категория
   - Намуди китоб (PDF, Audio, EPUB)
   - Тавсиф
   - Нарх
   - ва ғайра...
3. Файлҳоро бор кунед:
   - Сурати китоб (зарурӣ)
   - PDF-и пурра (барои PDF)
   - Файли аудио (барои Audio)
4. Китобро захира кунед

### Таҳрири китоб

1. Ба саҳифаи "Китобҳо" равед
2. Китоберо интихоб кунед ва "Таҳрир"-ро пахш кунед
3. Маълумотро тағйир диҳед
4. Файлҳои навро интихоб кунед (ихтиёрӣ)
5. Навсозиро захира кунед

### Нест кардани китоб

1. Ба саҳифаи "Китобҳо" равед
2. Китоберо интихоб кунед ва "Нест кардан" (🗑️)-ро пахш кунед
3. Тасдиқ кунед

## Амният

Барои истифодаи панели админ, шумо бояд:
- Аккаунти Firebase дошта бошед
- Ҳуқуқҳои админ дошта бошед (дар Firebase Realtime Database Security Rules)

## Технологияҳо

- React 18
- TypeScript
- Vite
- Firebase (Auth, Realtime Database, Storage)
- Tailwind CSS
- React Hook Form
- React Router
- React Hot Toast

