/**
 * Санҷидани он, ки оё корбар бо Telegram ворид шудааст
 */
export const isTelegramUser = (): boolean => {
  return !!window.Telegram?.WebApp?.initDataUnsafe?.user;
};

/**
 * Гирифтани Telegram user ID
 */
export const getTelegramUserId = (): string | null => {
  const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (telegramUser) {
    return telegramUser.id.toString();
  }
  return null;
};

