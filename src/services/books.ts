import { ref, get, update, set } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { sampleBooks } from '../data/sampleBooks';
import type { Book, AudioChapter } from '../types/book';
import { getTelegramUser } from './telegramAuth';

const BOOKS_PATH = 'Books';

const parseNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number') {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const mapAudioChapter = (data: Record<string, unknown>, bookId: string): AudioChapter => {
  return {
    id: (data.id as string) || '',
    bookId,
    title: (data.title as string) || '',
    subTitle: (data.subTitle as string) || undefined,
    audioUrl: (data.audioUrl as string) || '',
    duration: parseNumber(data.duration, 0),
    fileSize: parseNumber(data.fileSize, 0),
    order: parseNumber(data.order, 0),
    isFreePreview: Boolean(data.isFreePreview)
  };
};

const mapRealtimeEntry = (key: string, data: Record<string, unknown>): Book => {
  const price = parseNumber(data.price, 0);
  const isFree = Boolean(data.isFree) || price === 0;
  const tags = (data.tags as string[]) || [];
  const bookId = (data.id as string) || key;

  // Ташхис кардани формат: танҳо аз майдон 'format'
  const formatField = (data.format as string) || '';
  const formatLower = formatField.toLowerCase().trim();
  
  let format: 'pdf' | 'epub' | 'audio' = 'pdf';
  if (formatLower === 'epub' || formatLower === 'pdf' || formatLower === 'audio') {
    format = formatLower as 'pdf' | 'epub' | 'audio';
  }
  
  // Тафтиш кардани мавҷуд будани Audio
  const hasAudioChapters = !!(data.audioChapters && Array.isArray(data.audioChapters) && data.audioChapters.length > 0);

  // Маппинги audioChapters
  let audioChapters: AudioChapter[] | undefined;
  if (data.audioChapters && Array.isArray(data.audioChapters)) {
    audioChapters = data.audioChapters
      .map((chapter: unknown) => {
        if (typeof chapter === 'object' && chapter !== null) {
          return mapAudioChapter(chapter as Record<string, unknown>, bookId);
        }
        return null;
      })
      .filter((chapter): chapter is AudioChapter => chapter !== null)
      .sort((a, b) => a.order - b.order);
  }

  // Гирифтани URL аз urlFile (ё fallback ба майдонҳои кӯҳна барои мувофиқат)
  const urlFile = (data.urlFile as string) || '';
  const demoUrl = urlFile || (data.demoPdfUrl as string) || (data.demoEpubUrl as string) || '';
  const fullUrl = urlFile || (data.fullPdfUrl as string) || (data.fullEpubUrl as string) || '';

  return {
    id: bookId,
    title: (data.bookName as string) || 'Китоби беном',
    author: (data.authorName as string) || 'Муаллифи номаълум',
    coverUrl: (data.bookImage as string) || '',
    demoUrl,
    fullUrl,
    category: (data.categoryName as string) || 'Дигар',
    description: (data.description as string) || '',
    tags: tags.length > 0 ? tags : [
      (data.categoryName as string) || null,
      (data.language as string) || null,
      format
    ].filter(Boolean) as string[],
    rating: parseNumber(data.rating, 4.8),
    readers: parseNumber(data.readers ?? data.numSale, 0),
    downloads: parseNumber(data.downloads, 0),
    liked: parseNumber(data.liked, 0),
    price,
    isFree,
    discountText: (data.textDiscount as string) || undefined,
    language: ((data.language as string) || 'tg').toLowerCase(),
    hasAudio: hasAudioChapters || Boolean(data.hasAudio),
    format,
    updatedAt: (data.updatedAt as string) || new Date().toISOString(),
    // Маълумоти иловагӣ
    pageCount: parseNumber(data.pageCount, undefined),
    publisher: (data.publisher as string) || undefined,
    isbn: (data.isbn as string) || undefined,
    yearPublished: parseNumber(data.yearPublished, undefined),
    createdAt: (data.createdAt as string) || undefined,
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    isFeatured: Boolean(data.isFeatured),
    sellerId: (data.sellerId as string) || (data.userId as string) || undefined,
    audioChapters
  };
};

export const fetchBooks = async (): Promise<Book[]> => {
  if (!firebaseReady || !realtimeDb) {
    return sampleBooks;
  }

  const snapshot = await get(ref(realtimeDb, BOOKS_PATH));

  if (!snapshot.exists()) {
    return sampleBooks;
  }

  const value = snapshot.val() as Record<string, Record<string, unknown>>;

  // Филтр кардани китобҳои фаъол
  const books = Object.entries(value)
    .map(([key, data]) => mapRealtimeEntry(key, data))
    .filter((book) => book.isActive !== false);

  return books;
};

export const fetchBookById = async (id: string): Promise<Book | null> => {
  if (!firebaseReady || !realtimeDb) {
    const found = sampleBooks.find((b) => b.id === id);
    return found || null;
  }

  const snapshot = await get(ref(realtimeDb, `${BOOKS_PATH}/${id}`));

  if (!snapshot.exists()) {
    const found = sampleBooks.find((b) => b.id === id);
    return found || null;
  }

  const data = snapshot.val() as Record<string, unknown>;
  return mapRealtimeEntry(id, data);
};

// Гирифтани шумораи корбарон аз Statistics ё Users
export const fetchUsersCount = async (): Promise<number> => {
  if (!firebaseReady || !realtimeDb) {
    return 52000; // Fallback value
  }

  try {
    // Аввал кӯшиш мекунем аз Statistics гирем
    const statsSnapshot = await get(ref(realtimeDb, 'Statistics/global/totalUsers'));
    if (statsSnapshot.exists()) {
      const count = statsSnapshot.val() as number;
      if (typeof count === 'number' && count > 0) {
        return count;
      }
    }

    // Агар Statistics мавҷуд набошад, аз Users мегирем
    const usersSnapshot = await get(ref(realtimeDb, 'Users'));
    if (!usersSnapshot.exists()) {
      return 52000;
    }
    const users = usersSnapshot.val() as Record<string, unknown>;
    return Object.keys(users).length;
  } catch (error) {
    console.error('Error fetching users count:', error);
    return 52000;
  }
};

// Гирифтани шумораи китобҳо аз Statistics ё Books
export const fetchBooksCount = async (): Promise<number> => {
  if (!firebaseReady || !realtimeDb) {
    return sampleBooks.length;
  }

  try {
    // Аввал кӯшиш мекунем аз Statistics гирем
    const statsSnapshot = await get(ref(realtimeDb, 'Statistics/global/totalBooks'));
    if (statsSnapshot.exists()) {
      const count = statsSnapshot.val() as number;
      if (typeof count === 'number' && count > 0) {
        return count;
      }
    }

    // Агар Statistics мавҷуд набошад, аз Books мегирем
    const booksSnapshot = await get(ref(realtimeDb, BOOKS_PATH));
    if (!booksSnapshot.exists()) {
      return sampleBooks.length;
    }
    const books = booksSnapshot.val() as Record<string, Record<string, unknown>>;
    // Филтр кардани китобҳои фаъол
    const activeBooks = Object.values(books).filter(
      (book) => book.isActive !== false
    );
    return activeBooks.length;
  } catch (error) {
    console.error('Error fetching books count:', error);
    return sampleBooks.length;
  }
};

// Гирифтани омор аз Statistics
export const fetchStatistics = async () => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, 'Statistics'));
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.val();
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return null;
  }
};

// Санҷидани дида шудани китоб аз ҷониби корбар
export const hasUserViewedBook = async (userId: string, bookId: string): Promise<boolean> => {
  if (!firebaseReady || !realtimeDb || !userId) {
    return false;
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    let viewedRef;
    if (isTelegramUser && telegramUser) {
      // Барои корбарҳои Telegram маълумотҳоро аз Users/TelegramUsers мегирем
      const telegramId = telegramUser.id.toString();
      viewedRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/viewedBooks/${bookId}`);
    } else {
      // Барои корбарҳои email/password маълумотҳоро аз Users мегирем
      viewedRef = ref(realtimeDb, `Users/${userId}/viewedBooks/${bookId}`);
    }
    
    const snapshot = await get(viewedRef);
    return snapshot.exists();
  } catch (error) {
    console.error('Error checking if user viewed book:', error);
    return false;
  }
};

// Сабт кардани дида шудани китоб
export const markBookAsViewed = async (userId: string, bookId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb || !userId) {
    return;
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    let viewedRef;
    if (isTelegramUser && telegramUser) {
      // Барои корбарҳои Telegram маълумотҳоро дар Users/TelegramUsers сабт мекунем
      const telegramId = telegramUser.id.toString();
      viewedRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/viewedBooks/${bookId}`);
    } else {
      // Барои корбарҳои email/password маълумотҳоро дар Users сабт мекунем
      viewedRef = ref(realtimeDb, `Users/${userId}/viewedBooks/${bookId}`);
    }
    
    await set(viewedRef, {
      viewedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error marking book as viewed:', error);
  }
};

// Зиёд кардани шумораи хонандагон
export const incrementBookReaders = async (bookId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    return;
  }

  try {
    const bookRef = ref(realtimeDb, `${BOOKS_PATH}/${bookId}`);
    const snapshot = await get(bookRef);
    
    if (!snapshot.exists()) {
      console.warn(`Book ${bookId} not found`);
      return;
    }

    const bookData = snapshot.val() as Record<string, unknown>;
    const currentReaders = typeof bookData.readers === 'number' 
      ? bookData.readers 
      : (typeof bookData.numSale === 'number' ? bookData.numSale : 0);
    
    const newReaders = currentReaders + 1;
    
    // Зиёд кардани readers (ё numSale агар readers мавҷуд набошад)
    const updates: Record<string, unknown> = {};
    if (bookData.readers !== undefined) {
      updates[`${BOOKS_PATH}/${bookId}/readers`] = newReaders;
    } else {
      updates[`${BOOKS_PATH}/${bookId}/numSale`] = newReaders;
    }
    
    await update(ref(realtimeDb, '/'), updates);
  } catch (error) {
    console.error('Error incrementing book readers:', error);
  }
};

// Функсияи якҷоя: санҷидани дида шудани китоб ва зиёд кардани шумора
export const trackBookView = async (userId: string | null, bookId: string): Promise<void> => {
  if (!bookId) {
    return;
  }

  try {
    // Агар корбар ворид шуда бошад, санҷидани дида шудани китоб
    if (userId) {
      const hasViewed = await hasUserViewedBook(userId, bookId);
      if (!hasViewed) {
        // Сабт кардани дида шудани китоб
        await markBookAsViewed(userId, bookId);
        // Зиёд кардани шумораи хонандагон
        await incrementBookReaders(bookId);
      }
    } else {
      // Агар корбар ворид нашуда бошад, танҳо зиёд кардани шумора
      // (ин имкони зиёд кардани дубораро дорад, аммо барои корбарони ворид нашуда ин мумкин аст)
      await incrementBookReaders(bookId);
    }
  } catch (error) {
    console.error('Error tracking book view:', error);
  }
};

// Зиёд кардани шумораи liked дар китоб
export const incrementBookLiked = async (bookId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb || !bookId) {
    console.warn('Cannot increment liked: firebase not ready or bookId missing', { firebaseReady, realtimeDb: !!realtimeDb, bookId });
    return;
  }

  try {
    const bookRef = ref(realtimeDb, `${BOOKS_PATH}/${bookId}`);
    const snapshot = await get(bookRef);
    
    if (!snapshot.exists()) {
      console.warn(`Book ${bookId} not found`);
      return;
    }

    const bookData = snapshot.val() as Record<string, unknown>;
    const currentLiked = typeof bookData.liked === 'number' ? bookData.liked : 0;
    const newLiked = currentLiked + 1;
    
    console.log(`Incrementing liked for book ${bookId}: ${currentLiked} -> ${newLiked}`);
    
    await update(ref(realtimeDb, `${BOOKS_PATH}/${bookId}`), {
      liked: newLiked
    });
    
    console.log(`Successfully incremented liked for book ${bookId}`);
  } catch (error) {
    console.error('Error incrementing book liked:', error);
    throw error;
  }
};

// Кам кардани шумораи liked дар китоб
export const decrementBookLiked = async (bookId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb || !bookId) {
    console.warn('Cannot decrement liked: firebase not ready or bookId missing', { firebaseReady, realtimeDb: !!realtimeDb, bookId });
    return;
  }

  try {
    const bookRef = ref(realtimeDb, `${BOOKS_PATH}/${bookId}`);
    const snapshot = await get(bookRef);
    
    if (!snapshot.exists()) {
      console.warn(`Book ${bookId} not found`);
      return;
    }

    const bookData = snapshot.val() as Record<string, unknown>;
    const currentLiked = typeof bookData.liked === 'number' ? bookData.liked : 0;
    const newLiked = Math.max(0, currentLiked - 1); // Ҳеҷ гоҳ аз 0 кам намешавад
    
    console.log(`Decrementing liked for book ${bookId}: ${currentLiked} -> ${newLiked}`);
    
    await update(ref(realtimeDb, `${BOOKS_PATH}/${bookId}`), {
      liked: newLiked
    });
    
    console.log(`Successfully decremented liked for book ${bookId}`);
  } catch (error) {
    console.error('Error decrementing book liked:', error);
    throw error;
  }
};

