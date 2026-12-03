# Структураи Базаи Додаҳои Firebase Realtime Database

Ин файл структураи пурраи базаи додаҳоро барои барномаи "Millionaires Library" тавсиф мекунад.

## Структураи Умумии База

```
Firebase Realtime Database
├── Books          # Китобҳо
├── Users          # Корбарон
├── Categories     # Категорияҳо
├── Orders         # Фармоишҳо
├── Reviews        # Шарҳҳо
├── Notifications  # Огоҳиномаҳо
├── Settings       # Танзимотҳо
└── Statistics     # Омор
```

## 1. Books (Китобҳо)

### Структураи Китоб

```json
{
  "bookId": {
    "id": "string",                    // ID-и китоб
    "bookName": "string",               // Номи китоб
    "authorName": "string",             // Номи нависанда
    "bookImage": "string",              // URL-и сурати китоб
    "demoPdfUrl": "string",             // URL-и PDF-и демо
    "fullPdfUrl": "string",             // URL-и PDF-и пурра
    "categoryName": "string",           // Номи категория
    "type": "string",                   // Намуди китоб (PDF, Audio, EPUB)
    "description": "string",             // Тавсифи китоб
    "language": "string",               // Забон (tg, ru, en)
    "price": "number",                  // Нарх
    "textDiscount": "string",           // Матни тахфиф (опционалӣ)
    "rating": "number",                 // Рейтинг (0-5)
    "readers": "number",                // Шумораи хонандагон
    "numSale": "number",                // Шумораи фурӯш (алтернативаи readers)
    "downloads": "number",              // Шумораи боргириҳо
    "updatedAt": "string",              // Санаи навсозӣ (ISO 8601)
    "createdAt": "string",              // Санаи эҷод (ISO 8601)
    "isActive": "boolean",              // Фаъол/ғайрифаъол
    "isFeatured": "boolean",            // Китоби махсус
    "tags": ["string"],                 // Тегҳо
    "pageCount": "number",              // Шумораи саҳифаҳо
    "publisher": "string",              // Нашриёт
    "isbn": "string",                   // ISBN
    "yearPublished": "number"          // Соли нашр
  }
}
```

### Намунаҳои Категорияҳо

- Молиявӣ
- Рушди шахсӣ
- Бизнес
- Адабиёт
- Бачагона

## 2. Users (Корбарон)

### Структураи Корбар

```json
{
  "userId": {
    "id": "string",                     // ID-и корбар
    "email": "string",                  // Email
    "displayName": "string",            // Номи намоишӣ
    "photoURL": "string",               // URL-и сурати корбар
    "phoneNumber": "string",            // Рақами телефон
    "createdAt": "string",              // Санаи эҷод
    "lastLoginAt": "string",            // Санаи охирин воридшавӣ
    "isActive": "boolean",               // Фаъол/ғайрифаъол
    "isPremium": "boolean",             // Обунаи премиум
    "savedBooks": ["string"],           // Рӯйхати китобҳои сабтшуда
    "purchasedBooks": ["string"],       // Рӯйхати китобҳои харидашуда
    "readingProgress": {                // Пешрафти хониш
      "bookId": {
        "currentPage": "number",
        "totalPages": "number",
        "lastReadAt": "string",
        "bookmarks": ["number"],
        "highlights": []
      }
    },
    "preferences": {                    // Танзимотҳо
      "language": "string",
      "theme": "string",
      "notifications": "boolean"
    },
    "statistics": {                     // Омор
      "totalBooksRead": "number",
      "totalPagesRead": "number",
      "totalTimeSpent": "number"
    }
  }
}
```

## 3. Categories (Категорияҳо)

### Структураи Категория

```json
{
  "categoryId": {
    "id": "string",                     // ID-и категория
    "name": "string",                   // Номи категория (тоҷикӣ)
    "nameEn": "string",                 // Номи категория (англисӣ)
    "nameRu": "string",                 // Номи категория (русӣ)
    "description": "string",             // Тавсифи категория
    "icon": "string",                   // Икон (emoji)
    "count": "number",                  // Шумораи китобҳо
    "isActive": "boolean",              // Фаъол/ғайрифаъол
    "order": "number",                  // Тартиби намоиш
    "color": "string"                   // Ранги категория (Tailwind classes)
  }
}
```

## 4. Orders (Фармоишҳо)

### Структураи Фармоиш

```json
{
  "orderId": {
    "id": "string",                     // ID-и фармоиш
    "userId": "string",                 // ID-и корбар
    "books": [                          // Рӯйхати китобҳо
      {
        "bookId": "string",
        "price": "number",
        "discount": "number"
      }
    ],
    "totalAmount": "number",            // Маблағи умумӣ
    "discountAmount": "number",         // Маблағи тахфиф
    "finalAmount": "number",            // Маблағи ниҳоӣ
    "status": "string",                 // Вазъият (pending, completed, cancelled)
    "paymentMethod": "string",          // Усули пардохт (card, premium, etc.)
    "createdAt": "string",             // Санаи эҷод
    "completedAt": "string"             // Санаи анҷом (опционалӣ)
  }
}
```

## 5. Reviews (Шарҳҳо)

### Структураи Шарҳ

```json
{
  "reviewId": {
    "id": "string",                     // ID-и шарҳ
    "bookId": "string",                 // ID-и китоб
    "userId": "string",                 // ID-и корбар
    "userName": "string",               // Номи корбар
    "userAvatar": "string",            // Сурати корбар
    "rating": "number",                 // Рейтинг (1-5)
    "comment": "string",                // Матни шарҳ
    "createdAt": "string",             // Санаи эҷод
    "isVerified": "boolean",            // Тасдиқшуда/нетасдиқшуда
    "likes": "number",                 // Шумораи лайкҳо
    "dislikes": "number"               // Шумораи дизлайкҳо
  }
}
```

## 6. Notifications (Огоҳиномаҳо)

### Структураи Огоҳинома

```json
{
  "notificationId": {
    "id": "string",                     // ID-и огоҳинома
    "userId": "string",                 // ID-и корбар
    "type": "string",                   // Намуди огоҳинома (new_book, discount, review, etc.)
    "title": "string",                  // Сарлавҳа
    "message": "string",                // Паём
    "bookId": "string",                 // ID-и китоб (опционалӣ)
    "categoryId": "string",            // ID-и категория (опционалӣ)
    "reviewId": "string",               // ID-и шарҳ (опционалӣ)
    "isRead": "boolean",                // Хондашуда/нахондашуда
    "createdAt": "string"              // Санаи эҷод
  }
}
```

### Намудаҳои Огоҳиномаҳо

- `new_book` - Китоби нав
- `discount` - Тахфиф
- `review` - Шарҳи нав
- `order_completed` - Фармоиш анҷом шуд
- `premium_expired` - Обунаи премиум ба охир расид

## 7. Settings (Танзимотҳо)

### Структураи Танзимот

```json
{
  "app": {
    "version": "string",                // Версияи барнома
    "maintenanceMode": "boolean",       // Ҳолати таъмирот
    "minAppVersion": "string",          // Ҳадди ақали версия
    "supportedLanguages": ["string"],   // Забонҳои дастгиршаванда
    "defaultLanguage": "string",        // Забони пешфарз
    "currency": "string",               // Асъор
    "currencySymbol": "string"          // Аломати асъор
  },
  "features": {
    "audioBooks": "boolean",            // Китобҳои аудио
    "pdfViewer": "boolean",             // Намоишгари PDF
    "offlineReading": "boolean",        // Хониши офлайн
    "socialSharing": "boolean",         // Мубодилаи иҷтимоӣ
    "reviews": "boolean",               // Шарҳҳо
    "premium": "boolean"                // Обунаи премиум
  },
  "pricing": {
    "premiumMonthly": "number",         // Нархи обунаи моҳона
    "premiumYearly": "number",          // Нархи обунаи солона
    "discountPercentage": "number",    // Фоизи тахфиф
    "freeBooksLimit": "number"         // Ҳадди китобҳои ройгон
  },
  "content": {
    "maxBookSize": "number",           // Ҳаҷми максималии китоб (байт)
    "allowedFormats": ["string"],      // Форматҳои иҷозатдодашуда
    "maxCoverSize": "number",          // Ҳаҷми максималии сурат (байт)
    "allowedCoverFormats": ["string"]  // Форматҳои иҷозатдодашудаи сурат
  }
}
```

## 8. Statistics (Омор)

### Структураи Омор

```json
{
  "global": {
    "totalUsers": "number",             // Шумораи умумии корбарон
    "totalBooks": "number",            // Шумораи умумии китобҳо
    "totalOrders": "number",           // Шумораи умумии фармоишҳо
    "totalRevenue": "number",           // Даромади умумӣ
    "averageRating": "number",          // Рейтинги миёна
    "totalReviews": "number",          // Шумораи умумии шарҳҳо
    "lastUpdated": "string"            // Санаи охирин навсозӣ
  },
  "books": {
    "byCategory": {                    // Китобҳо ба категория
      "categoryName": "number"
    },
    "byLanguage": {                    // Китобҳо ба забон
      "language": "number"
    },
    "mostPopular": [                   // Беҳтарин китобҳо
      {
        "bookId": "string",
        "title": "string",
        "readers": "number"
      }
    ]
  },
  "users": {
    "byLanguage": {                    // Корбарон ба забон
      "language": "number"
    },
    "premiumUsers": "number",          // Корбарони премиум
    "activeUsers": "number",           // Корбарони фаъол
    "newUsersLastMonth": "number"      // Корбарони нави моҳи гузашта
  }
}
```

## Истифодаи Структура

Барои ворид кардани ин структура ба Firebase Realtime Database:

1. Файли `database-structure.json`-ро кушоед
2. Дар Firebase Console ба Realtime Database равед
3. Маълумоти файлро ба база ворид кунед (Import JSON)

Ё бо истифода аз Firebase CLI:

```bash
firebase database:set / database-structure.json --project your-project-id
```

## Эзоҳҳо

- Ҳамаи санаҳо бо формати ISO 8601 нигоҳ дошта мешаванд
- ID-ҳо бояд ягона ва тағйирнопазир бошанд
- URL-ҳои суратҳо бояд ба Firebase Storage иртибот дошта бошанд
- Барои беҳтарин амният, қоидаҳои Security Rules-ро танзим кунед

## Security Rules (Намуна)

```json
{
  "rules": {
    "Books": {
      ".read": true,
      ".write": "auth != null && root.child('Users').child(auth.uid).child('isAdmin').val() === true"
    },
    "Users": {
      "$uid": {
        ".read": "$uid === auth.uid || root.child('Users').child(auth.uid).child('isAdmin').val() === true",
        ".write": "$uid === auth.uid || root.child('Users').child(auth.uid).child('isAdmin').val() === true"
      }
    },
    "Orders": {
      ".read": "auth != null",
      "$orderId": {
        ".write": "auth != null && (!data.exists() || data.child('userId').val() === auth.uid)"
      }
    },
    "Reviews": {
      ".read": true,
      ".write": "auth != null"
    },
    "Notifications": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "Settings": {
      ".read": true,
      ".write": "auth != null && root.child('Users').child(auth.uid).child('isAdmin').val() === true"
    },
    "Statistics": {
      ".read": true,
      ".write": "auth != null && root.child('Users').child(auth.uid).child('isAdmin').val() === true"
    }
  }
}
```

