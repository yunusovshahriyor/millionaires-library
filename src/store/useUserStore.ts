import { create } from 'zustand';
import { onAuthStateChange, fetchUserProfile } from '../services/auth';
import { ref, update } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { incrementBookLiked, decrementBookLiked } from '../services/books';
import { getTelegramUser } from '../services/telegramAuth';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: 'free' | 'premium';
  savedBooks: string[];
  favoriteBooks?: string[];
  purchasedBooks?: string[];
  progress: Record<string, number>;
}

interface UserState {
  user: UserProfile | null;
  isLoading: boolean;
  setUser: (profile: UserProfile | null) => void;
  toggleSaved: (bookId: string) => void;
  toggleFavorite: (bookId: string) => void;
  updateProgress: (bookId: string, percent: number) => void;
  updatePurchasedBooks: (bookIds: string[]) => Promise<void>;
  initializeAuth: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  setUser: (profile) => set({ user: profile }),
  toggleSaved: async (bookId) => {
    const state = get();
    if (!state.user) {
      return;
    }
    
    const isSaved = state.user.savedBooks.includes(bookId);
    const newSavedBooks = isSaved
      ? state.user.savedBooks.filter((id) => id !== bookId)
      : [...state.user.savedBooks, bookId];

    // Навсозии дар база
    if (firebaseReady && realtimeDb) {
      try {
        // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
        const telegramUser = getTelegramUser();
        const isTelegramUser = !!telegramUser && telegramUser.id.toString() === state.user.id;
        
        if (isTelegramUser && telegramUser) {
          // Барои корбарҳои Telegram маълумотҳоро дар Users/TelegramUsers сабт мекунем
          const telegramId = telegramUser.id.toString();
          await update(ref(realtimeDb, `Users/TelegramUsers/${telegramId}`), {
            savedBooks: newSavedBooks
          });
        } else {
          // Барои корбарҳои email/password маълумотҳоро дар Users сабт мекунем
          await update(ref(realtimeDb, `Users/${state.user.id}`), {
            savedBooks: newSavedBooks
          });
        }
      } catch (error) {
        console.error('Error updating saved books:', error);
      }
    }

    set({
      user: {
        ...state.user,
        savedBooks: newSavedBooks
      }
    });
  },
  toggleFavorite: async (bookId) => {
    const state = get();
    if (!state.user) {
      console.warn('Cannot toggle favorite: user not logged in');
      return;
    }
    
    if (!bookId) {
      console.warn('Cannot toggle favorite: bookId is missing');
      return;
    }
    
    const favoriteBooks = state.user.favoriteBooks || [];
    const isFavorite = favoriteBooks.includes(bookId);
    const newFavoriteBooks = isFavorite
      ? favoriteBooks.filter((id) => id !== bookId)
      : [...favoriteBooks, bookId];

    console.log(`Toggling favorite for book ${bookId}: ${isFavorite ? 'removing' : 'adding'}`);

    // Навсозии дар база
    if (firebaseReady && realtimeDb) {
      try {
        // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
        const telegramUser = getTelegramUser();
        const isTelegramUser = !!telegramUser && telegramUser.id.toString() === state.user.id;
        
        // Аввал майдони favoriteBooks-ро навсозӣ мекунем
        if (isTelegramUser && telegramUser) {
          // Барои корбарҳои Telegram маълумотҳоро дар Users/TelegramUsers сабт мекунем
          const telegramId = telegramUser.id.toString();
          await update(ref(realtimeDb, `Users/TelegramUsers/${telegramId}`), {
            favoriteBooks: newFavoriteBooks
          });
        } else {
          // Барои корбарҳои email/password маълумотҳоро дар Users сабт мекунем
          await update(ref(realtimeDb, `Users/${state.user.id}`), {
            favoriteBooks: newFavoriteBooks
          });
        }
        console.log('Updated favoriteBooks in database');

        // Пас шумораи liked-ро дар китоб тағйир медиҳем
        try {
          if (isFavorite) {
            // Агар китобро аз писанддидаҳо хориҷ карда истода бошад, liked-ро кам кунед
            console.log(`Decrementing liked for book ${bookId}`);
            await decrementBookLiked(bookId);
          } else {
            // Агар китобро ба писанддидаҳо илова карда истода бошад, liked-ро зиёд кунед
            console.log(`Incrementing liked for book ${bookId}`);
            await incrementBookLiked(bookId);
          }
        } catch (likedError) {
          console.error('Error updating book liked count:', likedError);
          // Инро идома медиҳем, чунки favoriteBooks аллакай навсозӣ шудааст
        }
      } catch (error) {
        console.error('Error updating favorite books:', error);
        // Агар хатогӣ рух диҳад, state-ро навсозӣ намекунем
        return;
      }
    }

    set({
      user: {
        ...state.user,
        favoriteBooks: newFavoriteBooks
      }
    });
  },
  updateProgress: async (bookId, percent) => {
    const state = get();
    if (!state.user) {
      return;
    }

    // Навсозии дар база
    if (firebaseReady && realtimeDb) {
      try {
        // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
        const telegramUser = getTelegramUser();
        const isTelegramUser = !!telegramUser && telegramUser.id.toString() === state.user.id;
        
        const totalPages = 100; // Ин бояд аз китоб гирифта шавад
        const currentPage = Math.round((percent / 100) * totalPages);
        
        if (isTelegramUser && telegramUser) {
          // Барои корбарҳои Telegram маълумотҳоро дар Users/TelegramUsers сабт мекунем
          const telegramId = telegramUser.id.toString();
          await update(ref(realtimeDb, `Users/TelegramUsers/${telegramId}/readingProgress/${bookId}`), {
            currentPage,
            totalPages,
            lastReadAt: new Date().toISOString()
          });
        } else {
          // Барои корбарҳои email/password маълумотҳоро дар Users сабт мекунем
          await update(ref(realtimeDb, `Users/${state.user.id}/readingProgress/${bookId}`), {
            currentPage,
            totalPages,
            lastReadAt: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Error updating progress:', error);
      }
    }

    set({
      user: {
        ...state.user,
        progress: { ...state.user.progress, [bookId]: percent }
      }
    });
  },
  updatePurchasedBooks: async (bookIds) => {
    const state = get();
    if (!state.user) {
      return;
    }

    // Навсозии дар база
    if (firebaseReady && realtimeDb) {
      try {
        // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
        const telegramUser = getTelegramUser();
        const isTelegramUser = !!telegramUser && telegramUser.id.toString() === state.user.id;
        
        const currentPurchasedBooks = state.user.purchasedBooks || [];
        const newPurchasedBooks = [...new Set([...currentPurchasedBooks, ...bookIds])];
        
        if (isTelegramUser && telegramUser) {
          // Барои корбарҳои Telegram маълумотҳоро дар Users/TelegramUsers сабт мекунем
          const telegramId = telegramUser.id.toString();
          await update(ref(realtimeDb, `Users/TelegramUsers/${telegramId}`), {
            purchasedBooks: newPurchasedBooks
          });
        } else {
          // Барои корбарҳои email/password маълумотҳоро дар Users сабт мекунем
          await update(ref(realtimeDb, `Users/${state.user.id}`), {
            purchasedBooks: newPurchasedBooks
          });
        }

        set({
          user: {
            ...state.user,
            purchasedBooks: newPurchasedBooks
          }
        });
      } catch (error) {
        console.error('Error updating purchased books:', error);
        throw error;
      }
    }
  },
  initializeAuth: () => {
    set({ isLoading: true });
    
    onAuthStateChange(async (firebaseUser) => {
      if (firebaseUser) {
        // Корбар ворид шудааст
        const profile = await fetchUserProfile(firebaseUser.uid);
        if (profile) {
          set({ user: profile, isLoading: false });
        } else {
          set({ user: null, isLoading: false });
        }
      } else {
        // Корбар ворид нашудааст
        set({ user: null, isLoading: false });
      }
    });
  }
}));

