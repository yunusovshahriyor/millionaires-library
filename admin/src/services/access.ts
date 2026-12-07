import { ref, get, set, push } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { getCurrentUser, isAdmin } from './auth';

export interface PendingPayment {
  bookId: string;
  bookTitle: string;
  amount: number;
  paymentMethod: string;
  createdAt: string;
}

export interface UserWithPendingPayments {
  userId: string;
  userEmail: string;
  userDisplayName: string;
  pendingPayments: Record<string, PendingPayment>;
}

// Гирифтани ҳамаи корбарон бо пардохтҳои интизорӣ (аз Users ва TelegramUsers)
// sellerId истифода намешавад – ҳамаи дархостҳо ба ҳама намоиш дода мешаванд
export const getAllUsersWithPendingPayments = async (): Promise<UserWithPendingPayments[]> => {
  if (!firebaseReady || !realtimeDb) {
    console.error('Firebase не готов для getAllUsersWithPendingPayments');
    return [];
  }

  try {
    // Танҳо шохаҳои иҷозатдодашуда: Users ва TelegramUsers
    const usersRef = ref(realtimeDb, 'Users');
    const telegramUsersRef = ref(realtimeDb, 'TelegramUsers');

    const [usersSnapshot, telegramUsersSnapshot] = await Promise.all([
      get(usersRef),
      get(telegramUsersRef),
    ]);

    const usersWithPayments: UserWithPendingPayments[] = [];

    const processUserBranch = (branch: any) => {
      if (!branch || typeof branch !== 'object') return;

      for (const [userId, rawUserData] of Object.entries(branch as Record<string, any>)) {
        const userData = rawUserData as any;
        const pending = userData?.pendingPayments;
        if (!pending || typeof pending !== 'object' || Array.isArray(pending)) {
          continue;
        }

        const pendingPayments: Record<string, PendingPayment> = {};
        for (const [bookId, payment] of Object.entries(pending as Record<string, any>)) {
          if (payment && typeof payment === 'object') {
            pendingPayments[bookId] = payment as PendingPayment;
          }
        }

        if (Object.keys(pendingPayments).length === 0) continue;

        // Ном ва email вобаста ба манбаъ
        let displayName: string =
          userData.displayName ||
          userData.nameUser ||
          `${userData.firstName || ''} ${userData.lastName || ''}`.trim() ||
          userData.username ||
          'Номаълум';

        let email: string =
          userData.email || userData.userEmail || userData.username || '';

        usersWithPayments.push({
          userId,
          userEmail: email,
          userDisplayName: displayName,
          pendingPayments,
        });
      }
    };

    if (usersSnapshot.exists()) {
      processUserBranch(usersSnapshot.val());
    }

    if (telegramUsersSnapshot.exists()) {
      processUserBranch(telegramUsersSnapshot.val());
    }

    return usersWithPayments;
  } catch (error: any) {
    console.error('Ошибка при загрузке pending payments:', error);
    throw new Error(`Хатогие дар гирифтани пардохтҳои интизорӣ: ${error.message}`);
  }
};

// Гирифтани пардохтҳои интизорӣ барои китоби муайян
// Агар sellerId дода шавад, танҳо агар китоб ба соҳиби корбар тааллуқ дорад, пардохтҳоро намоиш медиҳад
export const getPendingPaymentsForBook = async (bookId: string, sellerId?: string): Promise<Array<{ userId: string; userEmail: string; userDisplayName: string; payment: PendingPayment }>> => {
  if (!firebaseReady || !realtimeDb) {
    console.error('Firebase не готов для getPendingPaymentsForBook');
    return [];
  }

  try {
    console.log('Getting pending payments for book:', bookId, 'Seller ID:', sellerId || 'admin (all)');
    
    // Агар sellerId дода шуда бошад, санҷем, ки китоб ба соҳиби корбар тааллуқ дорад
    if (sellerId) {
      const bookRef = ref(realtimeDb, `Books/${bookId}`);
      const bookSnapshot = await get(bookRef);
      if (!bookSnapshot.exists()) {
        console.warn('Book not found:', bookId);
        return [];
      }
      const bookData = bookSnapshot.val();
      if (bookData?.userId !== sellerId) {
        // Китоб ба соҳиби корбар тааллуқ надорад
        console.warn('Book does not belong to seller:', bookId, 'book userId:', bookData?.userId, 'sellerId:', sellerId);
        return [];
      }
    }

    // Гирифтани корбарон аз Users ва TelegramUsers
    const usersRef = ref(realtimeDb, 'Users');
    const telegramUsersRef = ref(realtimeDb, 'TelegramUsers');
    
    const [usersSnapshot, telegramUsersSnapshot] = await Promise.all([
      get(usersRef),
      get(telegramUsersRef)
    ]);
    
    const allUsers: Record<string, any> = {};
    
    // Илова кардани корбарон аз Users
    if (usersSnapshot.exists()) {
      const users = usersSnapshot.val() as Record<string, any>;
      Object.assign(allUsers, users);
      console.log('Loaded users from Users:', Object.keys(users).length);
    }
    
    // Илова кардани корбарон аз TelegramUsers
    if (telegramUsersSnapshot.exists()) {
      const telegramUsers = telegramUsersSnapshot.val() as Record<string, any>;
      Object.assign(allUsers, telegramUsers);
      console.log('Loaded users from TelegramUsers:', Object.keys(telegramUsers).length);
    }
    
    if (Object.keys(allUsers).length === 0) {
      console.warn('Users not found in database');
      return [];
    }

    const payments: Array<{ userId: string; userEmail: string; userDisplayName: string; payment: PendingPayment }> = [];

    console.log('Checking users for pending payments for book:', bookId);

    for (const [userId, userData] of Object.entries(allUsers)) {
      if (userData && typeof userData === 'object' && userData.pendingPayments) {
        const pendingPayments = userData.pendingPayments;
        
        // Санҷидани оё pendingPayments объект аст ва bookId дар он мавҷуд аст
        if (typeof pendingPayments === 'object' && pendingPayments !== null && !Array.isArray(pendingPayments)) {
          const payment = pendingPayments[bookId];
          
          if (payment && typeof payment === 'object') {
            console.log('Found pending payment for book:', bookId, 'user:', userId);
            
            // Гирифтани номи корбар ва email
            let displayName = userData.displayName || '';
            let email = userData.email || '';
            
            // Агар дар TelegramUsers бошад, номро аз firstName ва lastName гирем
            if (!displayName && (userData.firstName || userData.lastName)) {
              displayName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
            }
            
            // Агар email нест, username-ро истифода барем
            if (!email && userData.username) {
              email = userData.username;
            }
            
            payments.push({
              userId,
              userEmail: email,
              userDisplayName: displayName || 'Номаълум',
              payment: payment as PendingPayment,
            });
          }
        }
      }
    }

    console.log('Total pending payments found for book:', bookId, ':', payments.length);

    return payments.sort((a, b) => 
      new Date(b.payment.createdAt).getTime() - new Date(a.payment.createdAt).getTime()
    );
  } catch (error: any) {
    console.error('Ошибка при загрузке pending payments для книги:', error);
    throw new Error(`Хатогие дар гирифтани пардохтҳои интизорӣ: ${error.message}`);
  }
};

// Додани дастрасӣ ба китоб барои корбар
export const grantBookAccess = async (
  userId: string,
  bookId: string
): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Санҷидани корбари воридшуда
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Корбар ворид нашудааст');
    }

    // Санҷидани оё корбар админ аст
    const adminStatus = await isAdmin(currentUser.uid);
    
    // Санҷидани оё корбар муаллифи китоб аст
    const bookRef = ref(realtimeDb, `Books/${bookId}`);
    const bookSnapshot = await get(bookRef);
    const isBookOwner = bookSnapshot.exists() && bookSnapshot.val()?.userId === currentUser.uid;

    if (!adminStatus && !isBookOwner) {
      throw new Error('Шумо иҷозаи додани дастрасӣ надоред. Танҳо админҳо ва муаллифони китобҳо метавонанд дастрасӣ диҳанд.');
    }

    const userRef = ref(realtimeDb, `Users/${userId}`);
    const userSnapshot = await get(userRef);
    
    if (!userSnapshot.exists()) {
      throw new Error('Корбар ёфт нашуд');
    }

    const userData = userSnapshot.val();
    const currentPurchasedBooks = userData.purchasedBooks || [];
    
    // Гирифтани маълумоти пардохти интизорӣ
    const pendingPayment = userData.pendingPayments?.[bookId];
    
    // Гирифтани маълумоти китоб барои нарх ва sellerId
    const bookData = bookSnapshot.val();
    const originalPrice = bookData?.price || pendingPayment?.amount || 0;
    const sellerId = bookData?.userId; // ID-и фурушанда/муаллифи китоб
    
    // Ҳисоб кардани нархи тахфиф (агар тахфиф мавҷуд бошад)
    const calculateDiscountedPrice = (price: number, discountText?: string): number => {
      if (!discountText) return price;
      
      const discountMatch = discountText.match(/-?(\d+)%/);
      if (discountMatch) {
        const discountPercent = parseInt(discountMatch[1], 10);
        return price * (1 - discountPercent / 100);
      }
      return price;
    };
    
    const discountText = bookData?.textDiscount || bookData?.discountText;
    const finalPrice = calculateDiscountedPrice(originalPrice, discountText);
    const discountAmount = originalPrice - finalPrice;
    
    // Агар китоб аллакай дар рӯйхат набошад, илова мекунем
    if (!currentPurchasedBooks.includes(bookId)) {
      const newPurchasedBooks = [...currentPurchasedBooks, bookId];
      await set(ref(realtimeDb, `Users/${userId}/purchasedBooks`), newPurchasedBooks);
    }

    // Эҷоди фармоиш дар Orders/{sellerId}/{orderId}
    if (!sellerId) {
      throw new Error('sellerId мавҷуд нест');
    }
    
    const ordersRef = ref(realtimeDb, `Orders/${sellerId}`);
    const newOrderRef = push(ordersRef);
    const orderId = newOrderRef.key!;
    
    const now = new Date().toISOString();
    const order: any = {
      id: orderId,
      userId: userId,
      bookId: bookId,
      price: finalPrice, // Нархи тахфифшуда
      totalAmount: originalPrice,
      discountAmount: discountAmount,
      finalAmount: finalPrice,
      status: 'completed',
      paymentMethod: pendingPayment?.paymentMethod || 'card',
      createdAt: pendingPayment?.createdAt || now,
      completedAt: now
    };
    
    await set(newOrderRef, order);

    // Нест кардани пардохти интизорӣ
    const pendingPaymentRef = ref(realtimeDb, `Users/${userId}/pendingPayments/${bookId}`);
    await set(pendingPaymentRef, null);
  } catch (error: any) {
    throw new Error(`Хатогие дар додани дастрасӣ: ${error.message}`);
  }
};

// Нест кардани пардохти интизорӣ (агар пардохт дуруст набошад)
export const rejectPendingPayment = async (
  userId: string,
  bookId: string
): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Санҷидани корбари воридшуда
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Корбар ворид нашудааст');
    }

    // Санҷидани оё корбар админ аст
    const adminStatus = await isAdmin(currentUser.uid);
    
    // Санҷидани оё корбар муаллифи китоб аст
    const bookRef = ref(realtimeDb, `Books/${bookId}`);
    const bookSnapshot = await get(bookRef);
    const isBookOwner = bookSnapshot.exists() && bookSnapshot.val()?.userId === currentUser.uid;

    if (!adminStatus && !isBookOwner) {
      throw new Error('Шумо иҷозаи нест кардани пардохт надоред. Танҳо админҳо ва муаллифони китобҳо метавонанд пардохтро нест кунанд.');
    }

    const pendingPaymentRef = ref(realtimeDb, `Users/${userId}/pendingPayments/${bookId}`);
    await set(pendingPaymentRef, null);
  } catch (error: any) {
    throw new Error(`Хатогие дар нест кардани пардохт: ${error.message}`);
  }
};

