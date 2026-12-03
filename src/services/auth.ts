import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  updateEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
  onAuthStateChanged,
  type User,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { ref, set, get, update } from 'firebase/database';
import { auth, realtimeDb, firebaseReady } from '../lib/firebase';
import { getTelegramUser } from './telegramAuth';
import type { UserProfile } from '../store/useUserStore';

export interface AuthError {
  code: string;
  message: string;
}

// Табдил додани хатогиҳои Firebase ба формати мо
const getAuthErrorMessage = (error: any): string => {
  const code = error.code || '';
  
  const errorMessages: Record<string, string> = {
    'auth/email-already-in-use': 'Ин email аллакай истифода мешавад',
    'auth/invalid-email': 'Email нодуруст аст',
    'auth/operation-not-allowed': 'Амалият иҷозат дода нашуд',
    'auth/weak-password': 'Парол хеле заиф аст. Ақалан 6 аломат бошад',
    'auth/user-disabled': 'Ин корбар ғайрифаъол карда шудааст',
    'auth/user-not-found': 'Корбар ёфт нашуд',
    'auth/wrong-password': 'Парол нодуруст аст',
    'auth/too-many-requests': 'Теъдоди зиёди талош. Лутфан каме интизор шавед',
    'auth/network-request-failed': 'Хатогии шабака. Лутфан пайвандро санҷед'
  };

  return errorMessages[code] || error.message || 'Хатогие рух дод';
};

// Бақайдгирӣ
export const register = async (
  email: string,
  password: string,
  displayName: string,
  phoneNumber?: string
): Promise<{ user: User; profile: UserProfile }> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Эҷоди корбар дар Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Навсозии профил
    await updateProfile(user, {
      displayName: displayName
    });

    // Эҷоди маълумот дар Realtime Database
    if (realtimeDb) {
      const userProfile: UserProfile = {
        id: user.uid,
        name: displayName,
        email: email,
        avatar: user.photoURL || '',
        plan: 'free',
        savedBooks: [],
        favoriteBooks: [],
        progress: {}
      };

      await set(ref(realtimeDb, `Users/${user.uid}`), {
        id: user.uid,
        email: email,
        displayName: displayName,
        photoURL: user.photoURL || '',
        phoneNumber: phoneNumber || '',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        isActive: true,
        isPremium: false,
        savedBooks: [],
        favoriteBooks: [],
        purchasedBooks: [],
        readingProgress: {},
        preferences: {
          language: 'tg',
          theme: 'dark',
          notifications: true
        },
        statistics: {
          totalBooksRead: 0,
          totalPagesRead: 0,
          totalTimeSpent: 0
        }
      });

      return { user, profile: userProfile };
    }

    // Агар Realtime Database мавҷуд набошад
    return {
      user,
      profile: {
        id: user.uid,
        name: displayName,
        email: email,
        avatar: user.photoURL || '',
        plan: 'free',
        savedBooks: [],
        favoriteBooks: [],
        progress: {}
      }
    };
  } catch (error: any) {
    throw {
      code: error.code || 'unknown',
      message: getAuthErrorMessage(error)
    } as AuthError;
  }
};

// Воридшавӣ
export const login = async (
  email: string,
  password: string,
  rememberMe: boolean = false
): Promise<{ user: User; profile: UserProfile }> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Таъин кардани persistence барои "Дар хотир доштан"
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Гирифтани маълумоти корбар аз Realtime Database
    let profile: UserProfile | null = null;

    if (realtimeDb) {
      const snapshot = await get(ref(realtimeDb, `Users/${user.uid}`));
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        
        // Навсозии lastLoginAt
        await update(ref(realtimeDb, `Users/${user.uid}`), {
          lastLoginAt: new Date().toISOString()
        });

        profile = {
          id: user.uid,
          name: data.displayName || user.displayName || 'Корбар',
          email: data.email || user.email || '',
          avatar: data.photoURL || user.photoURL || '',
          plan: data.isPremium ? 'premium' : 'free',
          savedBooks: data.savedBooks || [],
          favoriteBooks: data.favoriteBooks || [],
          purchasedBooks: data.purchasedBooks || [],
          progress: Object.keys(data.readingProgress || {}).reduce((acc, bookId) => {
            const progress = data.readingProgress[bookId];
            acc[bookId] = progress.totalPages > 0 
              ? Math.round((progress.currentPage / progress.totalPages) * 100)
              : 0;
            return acc;
          }, {} as Record<string, number>)
        };
      }
    }

    // Агар маълумот дар база мавҷуд набошад
    if (!profile) {
      profile = {
        id: user.uid,
        name: user.displayName || 'Корбар',
        email: user.email || '',
        avatar: user.photoURL || '',
        plan: 'free',
        savedBooks: [],
        favoriteBooks: [],
        purchasedBooks: [],
        progress: {}
      };
    }

    return { user, profile };
  } catch (error: any) {
    throw {
      code: error.code || 'unknown',
      message: getAuthErrorMessage(error)
    } as AuthError;
  }
};

// Баромадан
export const logout = async (): Promise<void> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    await signOut(auth);
  } catch (error: any) {
    throw {
      code: error.code || 'unknown',
      message: getAuthErrorMessage(error)
    } as AuthError;
  }
};

// Фаромӯши парол
export const resetPassword = async (email: string): Promise<void> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    throw {
      code: error.code || 'unknown',
      message: getAuthErrorMessage(error)
    } as AuthError;
  }
};

// Гузаронидани ҳолати авторизатсия
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  if (!auth || !firebaseReady) {
    return () => {};
  }

  return onAuthStateChanged(auth, callback);
};

// Гирифтани маълумоти корбар аз база
export const fetchUserProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!realtimeDb || !firebaseReady) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, `Users/${userId}`));
    
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val();
    
    return {
      id: userId,
      name: data.displayName || 'Корбар',
      email: data.email || '',
      avatar: data.photoURL || '',
      plan: data.isPremium ? 'premium' : 'free',
      savedBooks: data.savedBooks || [],
      favoriteBooks: data.favoriteBooks || [],
      purchasedBooks: data.purchasedBooks || [],
      progress: Object.keys(data.readingProgress || {}).reduce((acc, bookId) => {
        const progress = data.readingProgress[bookId];
        acc[bookId] = progress.totalPages > 0 
          ? Math.round((progress.currentPage / progress.totalPages) * 100)
          : 0;
        return acc;
      }, {} as Record<string, number>)
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

// Гирифтани маълумоти пурраи корбар аз база (бо phoneNumber)
export const fetchFullUserData = async (userId: string): Promise<{
  phoneNumber?: string;
} | null> => {
  if (!realtimeDb || !firebaseReady) {
    return null;
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser;
    
    let snapshot;
    
    if (isTelegramUser) {
      // Корбар бо Telegram ворид шудааст - маълумотҳоро аз Users/TelegramUsers мегирем
      const telegramId = telegramUser.id.toString();
      snapshot = await get(ref(realtimeDb, `Users/TelegramUsers/${telegramId}`));
    } else {
      // Корбар бо email/password ворид шудааст - маълумотҳоро аз Users мегирем
      snapshot = await get(ref(realtimeDb, `Users/${userId}`));
    }
    
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val();
    
    return {
      phoneNumber: data.phoneNumber || undefined
    };
  } catch (error) {
    console.error('Error fetching full user data:', error);
    return null;
  }
};

// Навсозии маълумоти корбар
export const updateUserProfile = async (
  userId: string,
  updates: {
    displayName?: string;
    phoneNumber?: string;
    photoURL?: string;
  }
): Promise<void> => {
  if (!realtimeDb || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    // Агар userId бо telegramId мувофиқат кунад, корбар бо Telegram ворид шудааст
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    let targetPath: string;
    let updateData: Record<string, unknown> = {};
    
    if (isTelegramUser) {
      // Корбар бо Telegram ворид шудааст - маълумотҳоро дар Users/TelegramUsers навсозӣ мекунем
      const telegramId = telegramUser.id.toString();
      targetPath = `Users/TelegramUsers/${telegramId}`;
      
      if (updates.displayName !== undefined) {
        // Тақсим кардани ном ба firstName ва lastName
        const nameParts = updates.displayName.trim().split(' ');
        updateData.firstName = nameParts[0] || '';
        updateData.lastName = nameParts.slice(1).join(' ') || '';
      }
      
      if (updates.phoneNumber !== undefined) {
        updateData.phoneNumber = updates.phoneNumber;
      }
      
      if (updates.photoURL !== undefined) {
        updateData.photoUrl = updates.photoURL;
      }
      
      updateData.updatedAt = new Date().toISOString();
    } else {
      // Корбар бо email/password ворид шудааст - маълумотҳоро дар Users навсозӣ мекунем
      targetPath = `Users/${userId}`;
      
      if (updates.displayName !== undefined) {
        updateData.displayName = updates.displayName;
        // Навсозии дар Firebase Auth
        if (auth?.currentUser) {
          await updateProfile(auth.currentUser, {
            displayName: updates.displayName
          });
        }
      }
      
      if (updates.phoneNumber !== undefined) {
        updateData.phoneNumber = updates.phoneNumber;
      }
      
      if (updates.photoURL !== undefined) {
        updateData.photoURL = updates.photoURL;
        // Навсозии дар Firebase Auth
        if (auth?.currentUser) {
          await updateProfile(auth.currentUser, {
            photoURL: updates.photoURL
          });
        }
      }
    }

    if (Object.keys(updateData).length > 0) {
      await update(ref(realtimeDb, targetPath), updateData);
    }
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    throw {
      code: error.code || 'unknown',
      message: error.message || getAuthErrorMessage(error) || 'Хатогӣ дар навсозии маълумот'
    } as AuthError;
  }
};

// Иваз кардани почтаи электронӣ
export const changeEmail = async (
  newEmail: string,
  currentPassword: string
): Promise<void> => {
  if (!auth || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Корбар ворид нашудааст');
  }

  try {
    // Санҷидани рамзи кунунӣ
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);

    // Иваз кардани почта
    await updateEmail(user, newEmail);

    // Навсозии дар базаи маълумот
    if (realtimeDb) {
      await update(ref(realtimeDb, `Users/${user.uid}`), {
        email: newEmail
      });
    }
  } catch (error: any) {
    throw {
      code: error.code || 'unknown',
      message: getAuthErrorMessage(error)
    } as AuthError;
  }
};


