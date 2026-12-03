# Роҳнамои Суръатӣ: Пайваст кардани Рекламаи Яндекс

Ин роҳнамо барои пайваст кардани рекламаи Яндекс дар ҷониши мураккаб нест.

## Қадамҳои Асосӣ

### Қадам 1: Таъсис дар Панели Яндекс

1. Ба [https://partner.yandex.ru/](https://partner.yandex.ru/) ворид шавед
2. Сайтро илова кунед: `millionaires-library.ru`
3. Блокҳои рекламаро эҷод кунед ва ID-ҳоро гиред (формат: `R-A-XXXXXXX-X`)

**Манбаи пурра:** `YANDEX_ADS_SETUP.md` - Қадамҳои 1-8

---

### Қадам 2: Истифода дар React

#### Намунаи Содда:

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

export const MyPage = () => {
  return (
    <div>
      {/* Контент */}
      <h1>Сарлавҳа</h1>
      <p>Матн...</p>
      
      {/* Реклама */}
      <YandexAdsPlaceholder 
        type="banner"
        blockId="R-A-123456-7" // ID-и блоки реклама
      />
    </div>
  );
};
```

---

### Қадам 3: Ҷойгиркунӣ дар Саҳифаҳо

#### Саҳифаи Асосӣ (HomePage.tsx)

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

// Баъд аз қисми Featured Books:
<YandexAdsPlaceholder 
  type="banner"
  blockId="R-A-123456-7"
  className="my-8"
/>
```

#### Саҳифаи Каталог (CatalogPage.tsx)

```tsx
import { YandexAdsPlaceholder } from '../components/common/YandexAdsPlaceholder';

// Дар поёни рӯйхати китобҳо:
<YandexAdsPlaceholder 
  type="footer"
  blockId="R-A-123456-8"
  className="mt-12"
/>
```

---

### Қадам 4: Таъмини ads.txt

Файли `public/ads.txt` аллакай тайёр карда шудааст. Барои фаъол кардани он:

1. Файли `public/ads.txt`-ро кушоед
2. `PUBLISHER_ID_HERE`-ро бо ID-и воқеии publisher-и шумо иваз кунед
3. Файлро захира кунед

---

### Қадам 5: Тест

1. Сайтро бистард
2. Консоли браузерро боз кунед (F12)
3. Санҷед, ки реклама рендер мешавад

---

## Намудҳои Реклама

### Banner (728x90)
```tsx
<YandexAdsPlaceholder type="banner" blockId="R-A-XXXXXXX-X" />
```

### Sidebar (300x250)
```tsx
<YandexAdsPlaceholder type="sidebar" blockId="R-A-XXXXXXX-X" />
```

### Infeed (Адаптивӣ)
```tsx
<YandexAdsPlaceholder type="infeed" blockId="R-A-XXXXXXX-X" />
```

### Footer (728x90)
```tsx
<YandexAdsPlaceholder type="footer" blockId="R-A-XXXXXXX-X" />
```

---

## Намунаҳои Иловагӣ

### Пинҳон кардани реклама дар мобайл:
```tsx
<YandexAdsPlaceholder 
  type="banner"
  blockId="R-A-XXXXXXX-X"
  hideOnMobile={true}
/>
```

### Идоракунии рендер:
```tsx
const [showAds, setShowAds] = useState(true);

<YandexAdsPlaceholder 
  type="banner"
  blockId="R-A-XXXXXXX-X"
  enabled={showAds}
/>
```

---

## ⚠️ Эзоҳот

1. **Рекламаро дар саҳифаҳои хондани китоб ҷойгир накунед** (PDFViewer, EPUBViewer, AudioPlayer)
2. **Рекламаро дар саҳифаҳои авторизатсия ҷойгир накунед** (LoginPage, RegisterPage)
3. **Блок ID бояд формати дуруст дошта бошад:** `R-A-XXXXXXX-X`

---

## Пайвандҳо

- **Роҳнамои пурра:** `YANDEX_ADS_SETUP.md`
- **Намунаҳои истифода:** `YANDEX_ADS_USAGE.md`
- **Документатсияи Яндекс:** [https://yandex.ru/support/partner/ru/web/adplatform](https://yandex.ru/support/partner/ru/web/adplatform)

---

**Муҳтавои пурра:** Барои маълумоти пурра, файлҳои `YANDEX_ADS_SETUP.md` ва `YANDEX_ADS_USAGE.md`-ро хонед.


