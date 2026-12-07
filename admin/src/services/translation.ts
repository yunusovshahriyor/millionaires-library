/**
 * Функсияи тарҷумаи автоматикӣ бо истифода аз Google Translate API
 */

/**
 * Тарҷума кардани матн ба забони дигар
 * @param text - Матне, ки бояд тарҷума шавад
 * @param targetLang - Забони мақсад (ru, en, tg)
 * @param sourceLang - Забони манбаъ (tg, ru, en)
 * @returns Матни тарҷумашуда
 */
export const translateText = async (
  text: string,
  targetLang: 'ru' | 'en' | 'tg' = 'en',
  sourceLang: 'tg' | 'ru' | 'en' = 'tg'
): Promise<string> => {
  if (!text || text.trim() === '') {
    return '';
  }

  // Агар забони манбаъ ва мақсад якхела бошанд, матнро бармегардонем
  if (sourceLang === targetLang) {
    return text;
  }

  try {
    // Истифодаи Google Translate API (ройгон, бе API key)
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Структураи ҷавоб: [[["translated text", ...], ...], ...]
    // Мо бояд ҳамаи қисмҳоро гирем ва якҷо кунем
    if (Array.isArray(data) && Array.isArray(data[0])) {
      let translatedText = '';
      
      // Гузаштан аз ҳамаи қисмҳои тарҷумашуда
      for (const sentence of data[0]) {
        if (Array.isArray(sentence) && sentence[0] && typeof sentence[0] === 'string') {
          translatedText += sentence[0];
        }
      }
      
      // Агар тарҷума ёфт шуд, онро бармегардонем
      if (translatedText && translatedText.trim() !== '') {
        return translatedText.trim();
      }
    }

    // Агар тарҷума ёфт нашуд, матни аслӣ бармегардонем
    return text;
  } catch (error) {
    console.error('Хатогие дар тарҷума:', error);
    // Агар тарҷума муваффақ нашавад, матни аслӣ бармегардонем
    return text;
  }
};

/**
 * Тарҷума кардани матн ба забонҳои русӣ ва англисӣ
 * @param text - Матне, ки бояд тарҷума шавад (тоҷикӣ)
 * @returns Объект бо матнҳои тарҷумашуда
 */
export const translateToRuAndEn = async (text: string): Promise<{
  nameRu: string;
  nameEn: string;
}> => {
  if (!text || text.trim() === '') {
    return { nameRu: '', nameEn: '' };
  }

  try {
    // Тарҷума кардани матн ба забонҳои русӣ ва англисӣ ба таври параллелӣ
    const [nameRu, nameEn] = await Promise.all([
      translateText(text, 'ru', 'tg'),
      translateText(text, 'en', 'tg'),
    ]);

    return { nameRu, nameEn };
  } catch (error) {
    console.error('Хатогие дар тарҷума:', error);
    return { nameRu: '', nameEn: '' };
  }
};

/**
 * Тарҷума кардани ном ва тавсифи категория ба забонҳои русӣ ва англисӣ
 * @param name - Номи категория (тоҷикӣ)
 * @param description - Тавсифи категория (тоҷикӣ)
 * @returns Объект бо номҳо ва тавсифҳои тарҷумашуда
 */
export const translateCategory = async (
  name: string,
  description: string
): Promise<{
  nameRu: string;
  nameEn: string;
  descriptionRu: string;
  descriptionEn: string;
}> => {
  try {
    // Тарҷума кардани ном ва тавсиф ба забонҳои русӣ ва англисӣ ба таври параллелӣ
    const [nameRu, nameEn, descriptionRu, descriptionEn] = await Promise.all([
      name ? translateText(name, 'ru', 'tg') : Promise.resolve(''),
      name ? translateText(name, 'en', 'tg') : Promise.resolve(''),
      description ? translateText(description, 'ru', 'tg') : Promise.resolve(''),
      description ? translateText(description, 'en', 'tg') : Promise.resolve(''),
    ]);

    return {
      nameRu: nameRu || '',
      nameEn: nameEn || '',
      descriptionRu: descriptionRu || '',
      descriptionEn: descriptionEn || '',
    };
  } catch (error) {
    console.error('Хатогие дар тарҷумаи категория:', error);
    return {
      nameRu: '',
      nameEn: '',
      descriptionRu: '',
      descriptionEn: '',
    };
  }
};

