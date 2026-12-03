# Роҳнамои Истифодаи Рекламаи Яндекс

Ин роҳнамо намунаҳои истифодаи компонентҳои рекламаи Яндексро дар саҳифаҳои гуногуни сайти "Китобхонаи Миллионер" нишон медиҳад.

## Пеш аз оғоз

### 1. Ҳосил кардани блокҳои реклама

Пеш аз истифода, бояд блокҳои рекламаро дар панели Яндекс.Директ эҷод кунед:

1. Ба [панели Яндекс.Директ](https://partner.yandex.ru/) ворид шавед
2. Ба **Реклама на сайтах** → **Рекламные блоки** равед
3. Блокҳои рекламаро эҷод кунед:
   - Блок барои саҳифаи асосӣ (banner)
   - Блок барои саҳифаи каталог (banner)
   - Блок барои саҳифаи тафсилоти китоб (banner)
   - Блок барои footer (banner)

### 2. Гирифтани ID-ҳои блокҳо

Пас аз эҷод, ID-ҳои блокҳоро (формат: `R-A-XXXXXXX-X`) гиред ва онҳоро дар файли конфигуратсия таъмин кунед.

**Сарчашма:** `YANDEX_ADS_SETUP.md` - Қадам 8

---

## Намуна 1: Саҳифаи Асосӣ (HomePage)

### 1.1. Импорт кардани компонент

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';
```

### 1.2. Ҷойгиркунӣ дар саҳифа

Рекламаро баъд аз қисми "Featured Books" ва баъд аз категорияҳо ҷойгир кунед:

```tsx
// Баъд аз қисми Featured Books
<YandexAdsPlaceholder 
  type="banner"
  blockId="R-A-123456-7" // ID-и блоки реклама
  className="my-8"
/>

// Баъд аз қисми Categories
<YandexAdsPlaceholder 
  type="banner"
  blockId="R-A-123456-7"
  className="my-8"
/>
```

### 1.3. Намунаи пурра

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

export const HomePage = () => {
  return (
    <div className="space-y-8">
      {/* Featured Books Section */}
      <section>
        <h2>Китобҳои машҳур</h2>
        {/* ... рӯйхати китобҳо ... */}
      </section>
      
      {/* Реклама баъд аз Featured Books */}
      <YandexAdsPlaceholder 
        type="banner"
        blockId="R-A-123456-7"
        className="my-8"
      />
      
      {/* Categories Section */}
      <section>
        <h2>Категорияҳо</h2>
        {/* ... категорияҳо ... */}
      </section>
      
      {/* Реклама баъд аз Categories */}
      <YandexAdsPlaceholder 
        type="banner"
        blockId="R-A-123456-7"
        className="my-8"
      />
    </div>
  );
};
```

---

## Намуна 2: Саҳифаи Каталог (CatalogPage)

### 2.1. Ҷойгиркунӣ

Рекламаро баъд аз фильтрҳо ва дар поёни рӯйхати китобҳо ҷойгир кунед:

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

export const CatalogPage = () => {
  return (
    <div>
      {/* Filters */}
      <div className="filters">
        {/* ... фильтрҳо ... */}
      </div>
      
      {/* Реклама баъд аз фильтрҳо (танҳо дар десктоп) */}
      <YandexAdsPlaceholder 
        type="banner"
        blockId="R-A-123456-8"
        hideOnMobile={true}
        className="my-4"
      />
      
      {/* Books Grid */}
      <div className="books-grid">
        {/* ... рӯйхати китобҳо ... */}
      </div>
      
      {/* Реклама дар поёни рӯйхат */}
      <YandexAdsPlaceholder 
        type="footer"
        blockId="R-A-123456-9"
        className="mt-12"
      />
    </div>
  );
};
```

---

## Намуна 3: Саҳифаи Тафсилоти Китоб (BookDetailPage)

### 3.1. Ҷойгиркунӣ

Рекламаро дар қисми тавсифот ҷойгир кунед (поки хондани китоб набошад):

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

export const BookDetailPage = () => {
  return (
    <div>
      {/* Book Info */}
      <div className="book-info">
        {/* ... маълумоти китоб ... */}
      </div>
      
      {/* Description Section */}
      <div className="description">
        <h3>Тавсифот</h3>
        <p>Параграфи аввал...</p>
        
        {/* Реклама байни параграфҳо */}
        <YandexAdsPlaceholder 
          type="banner"
          blockId="R-A-123456-10"
          className="my-6"
        />
        
        <p>Параграфи дуюм...</p>
      </div>
      
      {/* ⚠️ ЭЗОҲ: Реклама НЕБОЯД дар саҳифаи хондани китоб (PDFViewer/EPUBViewer) */}
    </div>
  );
};
```

---

## Намуна 4: Саҳифаи Категорияҳо (CategoryPage)

### 4.1. Ҷойгиркунӣ

Рекламаро дар поёни рӯйхати китобҳои категория ҷойгир кунед:

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

export const CategoryPage = () => {
  return (
    <div>
      {/* Category Title */}
      <h1>Категорияи китобҳо</h1>
      
      {/* Books List */}
      <div className="books-list">
        {/* ... рӯйхати китобҳо ... */}
      </div>
      
      {/* Реклама дар поёни рӯйхат */}
      <YandexAdsPlaceholder 
        type="footer"
        blockId="R-A-123456-11"
        className="mt-12"
      />
    </div>
  );
};
```

---

## Намуна 5: Истифодаи YandexAds бо андозаҳои муайян

Агар мехоҳед андозаҳои муайянро таъин кунед:

```tsx
import { YandexAds } from '../components/common/YandexAds';

export const CustomAdExample = () => {
  return (
    <div>
      {/* Banner 728x90 */}
      <YandexAds 
        blockId="R-A-123456-7"
        width={728}
        height={90}
        className="my-4"
      />
      
      {/* Medium Rectangle 300x250 */}
      <YandexAds 
        blockId="R-A-123456-8"
        width={300}
        height={250}
        className="my-4"
      />
    </div>
  );
};
```

---

## Намуна 6: Идоракунии рендер

Агар мехоҳед рекламаро шарифтӣ идора кунед:

```tsx
import { useState } from 'react';
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

export const ConditionalAdExample = () => {
  const [showAds, setShowAds] = useState(true);
  
  return (
    <div>
      {/* Реклама танҳо агар showAds === true бошад */}
      <YandexAdsPlaceholder 
        type="banner"
        blockId="R-A-123456-7"
        enabled={showAds}
      />
      
      {/* Кнопка барои идоракунии рендер */}
      <button onClick={() => setShowAds(!showAds)}>
        {showAds ? 'Пинҳон кардани реклама' : 'Намоиш додани реклама'}
      </button>
    </div>
  );
};
```

---

## Эзоҳот Муҳим

### ✅ Саҳифаҳое, ки реклама мувофиқ аст:

1. **HomePage** - Саҳифаи асосӣ
2. **CatalogPage** - Саҳифаи каталог
3. **CategoryPage** - Саҳифаҳои категорияҳо
4. **BookDetailPage** - Саҳифаи тафсилоти китоб (танҳо дар қисми тавсифот)

### ❌ Саҳифаҳое, ки реклама манъ карда мешавад:

1. **PDFViewer** - Саҳифаи хондани PDF
2. **EPUBViewer** - Саҳифаи хондани EPUB
3. **AudioPlayer** - Саҳифаи гӯш кардани аудиокитоб
4. **ProfilePage** - Саҳифаи профил
5. **SettingsPage** - Саҳифаи танзимот
6. **LoginPage / RegisterPage** - Саҳифаҳои авторизатсия

### ⚠️ Огоҳӣ

- Рекламаро дар саҳифаҳои хондани китоб ҷойгир накунед, зеро ин таҷрибаи корбарро вайрон мекунад
- Рекламаро дар саҳифаҳои авторизатсия ва профил ҷойгир накунед

---

## Конфигуратсия бо Environment Variables

Барои таъмини ID-ҳои блокҳо бо environment variables:

### 1. Эҷод кардани файли `.env`

```env
VITE_YANDEX_ADS_BLOCK_BANNER=R-A-123456-7
VITE_YANDEX_ADS_BLOCK_SIDEBAR=R-A-123456-8
VITE_YANDEX_ADS_BLOCK_INFEED=R-A-123456-9
VITE_YANDEX_ADS_BLOCK_FOOTER=R-A-123456-10
```

### 2. Истифода дар код

```tsx
// Блок ID ба таври автоматӣ аз environment variable гирифта мешавад
<YandexAdsPlaceholder 
  type="banner"
  // blockId набояд таъмин карда шавад, зеро аз DEFAULT_BLOCK_IDS гирифта мешавад
/>
```

---

## Санҷиш ва Тест

### 1. Санҷиш дар Development

Дар development режим, агар блок ID таъмин нашуда бошад, placeholder намоиш дода мешавад.

### 2. Санҷиш дар Production

Дар production режим, агар блок ID таъмин нашуда бошад, реклама пинҳон карда мешавад.

### 3. Санҷиш дар браузер

1. Консоли браузерро боз кунед (F12)
2. Санҷед, ки скрипти Яндекс бор шудааст
3. Санҷед, ки блокҳои реклама рендер мешаванд
4. Санҷед, ки хатогиҳо нестанд

---

## Пайвандҳо

- [Роҳнамои Таъсис](YANDEX_ADS_SETUP.md) - Тавсифи пурраи таъсиси реклама
- [Документатсияи Яндекс](https://yandex.ru/support/partner/ru/web/adplatform)

---

**Датаи таҳрир:** $(date)
**Версия:** 1.0


