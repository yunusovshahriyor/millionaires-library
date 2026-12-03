// Автомати авторизатсия бо маълумоти Telegram WebApp
import { ref, set, get, update } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { useUserStore } from '../store/useUserStore';
import type { UserProfile } from '../store/useUserStore';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
  phone_number?: string;
}

/**
 * Гирифтани рақами телефон аз Telegram WebApp
 * Telegram рақами телефонро дар initDataUnsafe пинҳон мекунад,
 * аммо мо метавонем онро аз initData бигирем (агар мавҷуд бошад)
 */
const getPhoneNumberFromInitData = (): string | null => {
  try {
    if (!window.Telegram?.WebApp?.initData) {
      return null;
    }

    // Парси кардани initData (формати query string)
    const params = new URLSearchParams(window.Telegram.WebApp.initData);
    
    // Кӯшиш кардани гирифтани рақами телефон аз параметрҳо
    // Агар дар initData мавҷуд бошад
    const userParam = params.get('user');
    if (userParam) {
      try {
        const userData = JSON.parse(decodeURIComponent(userParam));
        if (userData.phone_number) {
          return userData.phone_number;
        }
      } catch (e) {
        // Игнори кардани хатогӣ
      }
    }
    
    // Кӯшиш кардани гирифтани рақами телефон аз дигар параметрҳо
    const phoneParam = params.get('phone_number');
    if (phoneParam) {
      return decodeURIComponent(phoneParam);
    }
    
    return null;
  } catch (error) {
    console.warn('⚠️ Хатогӣ дар гирифтани рақами телефон:', error);
    return null;
  }
};

/**
 * Гирифтани маълумоти корбар аз Telegram WebApp
 */
export const getTelegramUser = (): TelegramUser | null => {
  if (!window.Telegram?.WebApp?.initDataUnsafe?.user) {
    return null;
  }

  const user = window.Telegram.WebApp.initDataUnsafe.user;
  
  // Кӯшиш кардани гирифтани рақами телефон
  const phoneNumber = getPhoneNumberFromInitData();
  
  return {
    ...user,
    phone_number: phoneNumber || undefined
  };
};

/**
 * Автомати авторизатсия бо маълумоти Telegram
 * Маълумотҳоро ба Firebase фиристад ва корбарро ба саҳифаи профил мебарад
 */
export const authenticateWithTelegram = async (): Promise<{
  success: boolean;
  userProfile?: UserProfile;
  isNewUser?: boolean;
}> => {
  console.log('🔐 authenticateWithTelegram: Оғоз');
  console.log('🔥 Firebase Ready:', firebaseReady);
  console.log('💾 Realtime DB:', !!realtimeDb);

  if (!firebaseReady || !realtimeDb) {
    const errorMsg = `Firebase омода нест. Ready: ${firebaseReady}, DB: ${!!realtimeDb}`;
    console.error('❌', errorMsg);
    throw new Error(errorMsg);
  }

  const telegramUser = getTelegramUser();
  console.log('👤 Telegram User:', telegramUser);

  if (!telegramUser) {
    const errorMsg = 'Маълумоти Telegram мавҷуд нест. Лутфан дар Telegram Mini App кушоед.';
    console.error('❌', errorMsg);
    throw new Error(errorMsg);
  }

  try {
    const telegramId = telegramUser.id.toString();
    const fullName = `${telegramUser.first_name}${telegramUser.last_name ? ' ' + telegramUser.last_name : ''}`;
    const username = telegramUser.username || '';
    const photoUrl = telegramUser.photo_url || '';
    const languageCode = telegramUser.language_code || 'tg';
    
    // Кӯшиш кардани гирифтани рақами телефон
    let phoneNumber = telegramUser.phone_number || '';
    
    // Агар рақами телефон мавҷуд набошад, кӯшиш мекунем, ки онро аз initData бигирем
    if (!phoneNumber) {
      phoneNumber = getPhoneNumberFromInitData() || '';
    }
    
    // Агар ҳанӯз мавҷуд набошад, кӯшиш мекунем, ки онро аз дигар ҷойҳо бигирем
    // (масалан, агар дар initDataUnsafe мавҷуд бошад)
    if (!phoneNumber && window.Telegram?.WebApp?.initDataUnsafe && (window.Telegram.WebApp.initDataUnsafe as any)?.phone_number) {
      phoneNumber = (window.Telegram.WebApp.initDataUnsafe as any).phone_number;
    }

    console.log('📝 Маълумоти корбар:', {
      telegramId,
      fullName,
      username,
      photoUrl,
      languageCode,
      phoneNumber: phoneNumber || '(мавҷуд нест)'
    });

    // Санҷидани мавҷудияти корбар дар база (бо Telegram ID)
    // Маълумотҳо дар Users/TelegramUsers сабт мешаванд
    const userRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}`);
    console.log('🔍 Санҷидани мавҷудияти корбар дар база:', `Users/TelegramUsers/${telegramId}`);
    
    const snapshot = await get(userRef);
    console.log('📊 Натиҷаи санҷиш:', snapshot.exists() ? 'Корбар мавҷуд аст' : 'Корбари нав');

    let isNewUser = false;
    let userId: string;

    if (snapshot.exists()) {
      // Корбар мавҷуд аст - навсозӣ мекунем
      const existingData = snapshot.val();
      userId = existingData.firebaseUserId || telegramId;

      console.log('🔄 Навсозии маълумоти корбари қадим...');
      
      // Гирифтани маълумотҳои мавҷуда (барои нигоҳ доштани savedBooks, favoriteBooks, purchasedBooks)
      const existingSavedBooks = existingData.savedBooks || [];
      const existingFavoriteBooks = existingData.favoriteBooks || [];
      const existingPurchasedBooks = existingData.purchasedBooks || [];
      
      const updateData: Record<string, unknown> = {
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name || '',
        username: username,
        photoUrl: photoUrl,
        languageCode: languageCode,
        isPremium: telegramUser.is_premium || false,
        savedBooks: existingSavedBooks,
        favoriteBooks: existingFavoriteBooks,
        purchasedBooks: existingPurchasedBooks,
        lastLoginAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Илова кардани рақами телефон, агар мавҷуд бошад
      if (phoneNumber) {
        updateData.phoneNumber = phoneNumber;
      }
      
      await update(userRef, updateData);
      console.log('✅ Маълумот дар Users/TelegramUsers навсозӣ шуд');

      // Агар корбар қаблан бо email/password ворид шуда бошад ва баъд Telegram-ро пайванд карда бошад,
      // маълумотҳоро дар Users/${firebaseUserId} низ навсозӣ мекунем
      if (existingData.firebaseUserId) {
        const firebaseUserRef = ref(realtimeDb, `Users/${existingData.firebaseUserId}`);
        const firebaseUserSnapshot = await get(firebaseUserRef);
        
        if (firebaseUserSnapshot.exists()) {
          await update(firebaseUserRef, {
            displayName: fullName,
            photoURL: photoUrl,
            telegramId: telegramId,
            telegramUsername: username,
            lastLoginAt: new Date().toISOString()
          });
          console.log('✅ Маълумот дар Users/${firebaseUserId} низ навсозӣ шуд (барои мувофиқияти бо системаи пардохт)');
        }
      }
    } else {
      // Корбари нав - эҷод мекунем
      console.log('✨ Эҷоди корбари нав...');
      isNewUser = true;
      userId = telegramId;

      const userData: Record<string, unknown> = {
        telegramId: telegramId,
        firebaseUserId: null, // Агар корбар баъдтар email/password бошад
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name || '',
        username: username,
        photoUrl: photoUrl,
        languageCode: languageCode,
        isPremium: telegramUser.is_premium || false,
        savedBooks: [],
        favoriteBooks: [],
        purchasedBooks: [],
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Илова кардани рақами телефон, агар мавҷуд бошад
      if (phoneNumber) {
        userData.phoneNumber = phoneNumber;
      }

      console.log('💾 Маълумоте, ки ба Firebase фиристода мешаванд:', userData);
      await set(userRef, userData);
      console.log('✅ Корбари нав дар Users/TelegramUsers эҷод шуд');
    }

    // Гирифтани маълумотҳо аз Users/TelegramUsers
    let savedBooks: string[] = [];
    let favoriteBooks: string[] = [];
    let purchasedBooks: string[] = [];
    let progress: Record<string, number> = {};
    
    // Маълумотҳо дар Users/TelegramUsers сабт мешаванд
    const telegramUsersRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}`);
    const telegramUsersSnapshot = await get(telegramUsersRef);
    
    if (telegramUsersSnapshot.exists()) {
      const telegramUserData = telegramUsersSnapshot.val();
      savedBooks = telegramUserData.savedBooks || [];
      favoriteBooks = telegramUserData.favoriteBooks || [];
      purchasedBooks = telegramUserData.purchasedBooks || [];
      
      // Табдил додани readingProgress ба progress (агар мавҷуд бошад)
      if (telegramUserData.readingProgress) {
        progress = Object.keys(telegramUserData.readingProgress).reduce((acc, bookId) => {
          const progressData = telegramUserData.readingProgress[bookId];
          acc[bookId] = progressData.totalPages > 0 
            ? Math.round((progressData.currentPage / progressData.totalPages) * 100)
            : 0;
          return acc;
        }, {} as Record<string, number>);
      }
      console.log('✅ Маълумотҳо аз Users/TelegramUsers гирифта шуданд');
    }

    // Корбарҳое, ки бо Telegram ворид мешаванд, танҳо дар Users/TelegramUsers сабт мешаванд
    // Маълумотҳо дар Users/${userId} сабт намешаванд, чунки ин барои корбарҳое, ки бо email/password ворид мешаванд

    // Эҷоди профил барои store
    const userProfile: UserProfile = {
      id: userId,
      name: fullName,
      email: '', // Email набошад, чунки бо Telegram ворид шудааст
      avatar: photoUrl,
      plan: telegramUser.is_premium ? 'premium' : 'free',
      savedBooks: savedBooks,
      favoriteBooks: favoriteBooks,
      purchasedBooks: purchasedBooks,
      progress: progress
    };

    // Навсозии store
    useUserStore.getState().setUser(userProfile);

    return {
      success: true,
      userProfile,
      isNewUser
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Хатогӣ дар авторизатсия бо Telegram:', error);
    console.error('📋 Детали хатогӣ:', {
      message: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    });
    // Баргардонидани хатогӣ, то дар компонент нишон дода шавад
    throw error;
  }
};

/**
 * Пайванд кардани аккаунти Telegram бо Firebase Auth (агар корбар email/password дошта бошад)
 */
export const linkTelegramToFirebase = async (firebaseUserId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  const telegramUser = getTelegramUser();
  if (!telegramUser) {
    throw new Error('Маълумоти Telegram мавҷуд нест');
  }

  try {
    const telegramId = telegramUser.id.toString();

    // Пайванд кардани Telegram бо Firebase User
    // Маълумотҳо дар Users/TelegramUsers сабт мешаванд
    await set(ref(realtimeDb, `Users/TelegramUsers/${telegramId}`), {
      telegramId: telegramId,
      firebaseUserId: firebaseUserId,
      firstName: telegramUser.first_name,
      lastName: telegramUser.last_name || '',
      username: telegramUser.username || '',
      photoUrl: telegramUser.photo_url || '',
      languageCode: telegramUser.language_code || 'tg',
      isPremium: telegramUser.is_premium || false,
      linkedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Навсозии маълумот дар Users
    await update(ref(realtimeDb, `Users/${firebaseUserId}`), {
      telegramId: telegramId,
      telegramUsername: telegramUser.username || '',
      photoURL: telegramUser.photo_url || ''
    });
  } catch (error) {
    console.error('Хатогӣ дар пайванд кардани Telegram:', error);
    throw error;
  }
};

