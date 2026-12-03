# Интегратсияи Рекламаи Яндекс - Феҳрист

Ин файл феҳристи пурраи файлҳоро барои пайваст кардани рекламаи Яндекс нишон медиҳад.

## Файлҳо

### 1. Документатсия

- **`YANDEX_ADS_QUICK_START.md`** - Роҳнамои суръатӣ барои оғози кор (барои оғоз инро хонед)
- **`YANDEX_ADS_SETUP.md`** - Роҳнамои пурраи таъсиси реклама (қадам ба қадам)
- **`YANDEX_ADS_USAGE.md`** - Намунаҳои пурраи истифода дар React

### 2. Компонентҳо

- **`src/components/common/YandexAds.tsx`** - Компоненти асосии рендер кардани реклама
- **`src/components/common/YandexAdsPlaceholder.tsx`** - Компоненти placeholder барои истифодаи осон

### 3. Конфигуратсия

- **`public/ads.txt`** - Файли ads.txt барои таъмини шаффофият (бояд ID-ро иваз кунед)
- **`index.html`** - Скрипти Яндекс илова карда шудааст

---

## Сарлавҳаи Кор

### Барои оғози кор:

1. **`YANDEX_ADS_QUICK_START.md`**-ро хонед - роҳнамои суръатӣ
2. **`YANDEX_ADS_SETUP.md`**-ро хонед - таъсиси пурра
3. **`YANDEX_ADS_USAGE.md`**-ро хонед - намунаҳои истифода

### Барои таъсис:

1. Ба панели Яндекс.Директ ворид шавед
2. Сайтро илова кунед ва блокҳои рекламаро эҷод кунед
3. ID-ҳои блокҳоро гиред
4. ID-ҳоро дар код таъмин кунед

### Барои истифода:

1. Компоненти `YandexAdsPlaceholder`-ро импорт кунед
2. Дар саҳифаҳои мувофиқ ҷойгир кунед
3. ID-и блокро таъмин кунед

---

## Структураи Файлҳо

```
web/
├── YANDEX_ADS_QUICK_START.md      # Роҳнамои суръатӣ ⭐
├── YANDEX_ADS_SETUP.md            # Таъсиси пурра
├── YANDEX_ADS_USAGE.md            # Намунаҳои истифода
├── README_YANDEX_ADS.md           # Ин файл
├── index.html                     # Скрипти Яндекс илова шудааст
├── public/
│   └── ads.txt                    # Файли ads.txt (ID-ро иваз кунед)
└── src/
    └── components/
        └── common/
            ├── YandexAds.tsx                    # Компоненти асосӣ
            └── YandexAdsPlaceholder.tsx         # Компоненти placeholder
```

---

## Пайвандҳои Муфид

- [Рекламная сеть Яндекса](https://partner.yandex.ru/)
- [Документация Яндекс](https://yandex.ru/support/partner/ru/web/adplatform)
- [Управление сайтами](https://yandex.ru/support/partner/ru/web/adplatform#adplatform-new)
- [Рекламные блоки](https://yandex.ru/support/partner/ru/web/adplatform/blocks)

---

## Санҷиш

Пас аз таъсис:

1. ✅ Скрипти Яндекс дар `index.html` мавҷуд аст
2. ✅ Компонентҳо тайёр карда шудаанд
3. ✅ Файли `ads.txt` мавҷуд аст (ID-ро иваз кунед)
4. ✅ Документатсия тайёр аст

Барои оғози кор, файли **`YANDEX_ADS_QUICK_START.md`**-ро хонед!


