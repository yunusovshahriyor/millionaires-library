# Дастури насб ва танзим

## 1. Насб кардани пакетҳо

```bash
cd admin-panel
npm install
```

## 2. Танзими Firebase

### Қадами 1: Гирифтани маълумоти Firebase

1. Ба [Firebase Console](https://console.firebase.google.com/) ворид шавед
2. Лоиҳаи худро интихоб кунед (ё лоиҳаи нав эҷод кунед)
3. Ба **Project Settings** (⚙️) равед
4. Дар қисми **Your apps**, барномаи веби худро интихоб кунед (ё илова кунед)
5. Маълумоти конфигуратсияро дида мебароед

### Қадами 2: Гирифтани Database URL

Агар шумо Firebase Realtime Database истифода мекунед:

1. Дар Firebase Console, ба **Realtime Database** равед
2. Дар болои саҳифа, URL-и базаи додаҳоро дида мебароед
3. Ин URL-ро нусхабардорӣ кунед

### Қадами 3: Ворид кардани маълумот ба .env

Файли `.env`-ро дар папкаи `admin-panel` кушоед ва маълумоти Firebase-ро иваз кунед:

```env
VITE_FIREBASE_API_KEY=AIzaSy...          # аз Firebase Console
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX  # ихтиёрӣ
```

### Намунаи маълумоти Firebase:

Дар Firebase Console, маълумоти конфигуратсия ба ин шакл намоиш дода мешавад:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
  measurementId: "G-XXXXXXXXXX"
};
```

Ин маълумотро ба файли `.env` ба таври зерин ворид кунед:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

## 3. Оғози кор

```bash
npm run dev
```

Панели админ дар `http://localhost:5174` дастрас мешавад.

## 4. Воридшавӣ

Барои воридшавӣ ба панели админ, шумо бояд:
- Email ва пароли корбари Firebase дошта бошед
- Ин корбар бояд дар Firebase Authentication сабт шуда бошад

Агар корбари админ надоред:
1. Ба Firebase Console равед
2. Ба **Authentication** равед
3. Корбари навро илова кунед (Email/Password)

## Амният

⚠️ **Муҳим**: Файли `.env`-ро дар Git сабт накунед! Ин файл дар `.gitignore` қайд шудааст.

