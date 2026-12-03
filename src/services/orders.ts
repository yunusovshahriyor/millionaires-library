import { ref, push, get, update, set } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { getTelegramUser } from './telegramAuth';

export interface OrderItem {
  bookId: string;
  price: number;
  discount?: number;
}

export interface Order {
  id: string;
  userId: string;
  sellerId?: string; // ID-и фурушанда
  books: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentMethod: 'card' | 'premium' | 'wallet' | 'dushanbe-city';
  createdAt: string;
  completedAt?: string;
}

// Эҷоди фармоиш
export const createOrder = async (
  userId: string,
  books: OrderItem[],
  paymentMethod: 'card' | 'premium' | 'wallet' | 'dushanbe-city' = 'card'
): Promise<Order> => {
  if (!realtimeDb || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Гирифтани sellerId аз китобҳо (агар ҳамаи китобҳо аз як фурушанда бошанд)
    let sellerId: string | undefined;
    if (books.length > 0 && realtimeDb) {
      const firstBookId = books[0].bookId;
      const firstBookRef = ref(realtimeDb, `Books/${firstBookId}`);
      const firstBookSnapshot = await get(firstBookRef);
      if (firstBookSnapshot.exists()) {
        const firstBookData = firstBookSnapshot.val();
        sellerId = firstBookData?.userId;
        
        // Санҷидани оё ҳамаи китобҳо аз як фурушандаанд
        if (books.length > 1) {
          const allSameSeller = await Promise.all(
            books.slice(1).map(async (book) => {
              if (!realtimeDb) return false;
              const bookRef = ref(realtimeDb, `Books/${book.bookId}`);
              const bookSnapshot = await get(bookRef);
              if (bookSnapshot.exists()) {
                return bookSnapshot.val()?.userId === sellerId;
              }
              return false;
            })
          );
          
          // Агар ҳамаи китобҳо аз як фурушанда набошанд, sellerId-ро нест мекунем
          if (!allSameSeller.every(same => same)) {
            sellerId = undefined;
          }
        }
      }
    }

    // Эҷоди фармоиш дар Orders/{sellerId}/{orderId}
    // Агар sellerId мавҷуд набошад, Order-ро сабт намекунем
    if (!sellerId || !realtimeDb) {
      throw new Error('sellerId мавҷуд нест. Фармоиш бояд дорои китобҳо бошад.');
    }

    // Барои ҳар як китоб як Order эҷод мекунем
    const orderPromises = books.map(async (bookItem) => {
      if (!realtimeDb) {
        throw new Error('Firebase омода нест');
      }
      const ordersRef = ref(realtimeDb, `Orders/${sellerId}`);
      const newOrderRef = push(ordersRef);
      const orderId = newOrderRef.key!;

      const order: any = {
        id: orderId,
        userId,
        bookId: bookItem.bookId,
        price: bookItem.price,
        totalAmount: bookItem.price,
        discountAmount: bookItem.discount || 0,
        finalAmount: bookItem.price - (bookItem.discount || 0),
        status: 'pending',
        paymentMethod,
        createdAt: new Date().toISOString()
      };

      await set(newOrderRef, order);

      return {
        id: orderId,
        ...order
      };
    });

    const createdOrders = await Promise.all(orderPromises);
    
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    // Агар корбар бо Telegram ворид шуда бошад, маълумотҳои Order-ро дар TelegramUsers низ сабт кунем
    if (isTelegramUser && telegramUser && realtimeDb) {
      const telegramId = telegramUser.id.toString();
      
      // Сабт кардани Order-ҳо дар Users/TelegramUsers
      for (const order of createdOrders) {
        const telegramOrderRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/orders/${order.id}`);
        await set(telegramOrderRef, order);
      }
      console.log('✅ Маълумоти Order-ҳо дар Users/TelegramUsers сабт шуданд');
    }
    
    // Бозгашти Order-и аввал (барои мувофиқияти бо интерфейси қадим)
    return createdOrders[0];
  } catch (error) {
    console.error('Error creating order:', error);
    throw new Error('Хатогӣ дар эҷоди фармоиш');
  }
};

// Анҷом додани фармоиш
export const completeOrder = async (
  orderId: string,
  userId: string,
  bookIds: string[]
): Promise<void> => {
  if (!realtimeDb || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Ҷустуҷӯи Order дар ҳамаи sellerId-ҳо
    const ordersRef = ref(realtimeDb, 'Orders');
    const ordersSnapshot = await get(ordersRef);
    
    if (!ordersSnapshot.exists()) {
      throw new Error('Фармоиш ёфт нашуд');
    }

    const allOrders = ordersSnapshot.val() as Record<string, Record<string, any>>;
    let foundOrder: any = null;
    let foundSellerId: string | null = null;

    // Ҷустуҷӯи Order дар ҳамаи sellerId-ҳо
    for (const [sellerId, orders] of Object.entries(allOrders)) {
      if (orders[orderId]) {
        foundOrder = orders[orderId];
        foundSellerId = sellerId;
        break;
      }
    }

    if (!foundOrder || !foundSellerId) {
      throw new Error('Фармоиш ёфт нашуд');
    }
    
    // Навсозии вазъияти фармоиш
    const orderRef = ref(realtimeDb, `Orders/${foundSellerId}/${orderId}`);
    await update(orderRef, {
      status: 'completed',
      completedAt: new Date().toISOString()
    });

    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    // Агар корбар бо Telegram ворид шуда бошад, маълумотҳои Order-ро дар Users/TelegramUsers низ навсозӣ кунем
    if (isTelegramUser && telegramUser && realtimeDb) {
      const telegramId = telegramUser.id.toString();
      const telegramOrderRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/orders/${orderId}`);
      const telegramOrderSnapshot = await get(telegramOrderRef);
      
      if (telegramOrderSnapshot.exists()) {
        await update(telegramOrderRef, {
          status: 'completed',
          completedAt: new Date().toISOString()
        });
        console.log('✅ Маълумоти Order дар Users/TelegramUsers навсозӣ шуд');
      }
    }

    // Агар корбар бо Telegram ворид шуда бошад, маълумотҳоро танҳо дар Users/TelegramUsers навсозӣ кунем
    if (isTelegramUser && telegramUser && realtimeDb) {
      const telegramId = telegramUser.id.toString();
      const telegramUserRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}`);
      const telegramUserSnapshot = await get(telegramUserRef);
      
      if (telegramUserSnapshot.exists()) {
        const telegramUserData = telegramUserSnapshot.val();
        const telegramCurrentPurchasedBooks = telegramUserData.purchasedBooks || [];
        const telegramNewPurchasedBooks = [...new Set([...telegramCurrentPurchasedBooks, ...bookIds])];
        
        await update(telegramUserRef, {
          purchasedBooks: telegramNewPurchasedBooks
        });
        console.log('✅ Маълумоти харид дар Users/TelegramUsers навсозӣ шуд');
      }
    } else {
      // Агар корбар бо email/password ворид шуда бошад, маълумотҳоро дар Users навсозӣ кунем
      const userRef = ref(realtimeDb, `Users/${userId}`);
      const userSnapshot = await get(userRef);
      
      if (userSnapshot.exists()) {
        const userData = userSnapshot.val();
        const currentPurchasedBooks = userData.purchasedBooks || [];
        const newPurchasedBooks = [...new Set([...currentPurchasedBooks, ...bookIds])];
        
        await update(userRef, {
          purchasedBooks: newPurchasedBooks
        });
      }
    }
  } catch (error) {
    console.error('Error completing order:', error);
    throw new Error('Хатогӣ дар анҷом додани фармоиш');
  }
};

// Гирифтани фармоишҳои корбар
export const getUserOrders = async (userId: string): Promise<Order[]> => {
  if (!realtimeDb || !firebaseReady) {
    return [];
  }

  try {
    const ordersRef = ref(realtimeDb, 'Orders');
    const snapshot = await get(ordersRef);
    
    if (!snapshot.exists()) {
      return [];
    }

    const allOrders = snapshot.val() as Record<string, Record<string, any>>;
    const userOrders: Order[] = [];

    // Ҷустуҷӯи Order-ҳо дар ҳамаи sellerId-ҳо
    for (const [sellerId, orders] of Object.entries(allOrders)) {
      for (const [orderId, orderData] of Object.entries(orders)) {
        if (orderData.userId === userId) {
          // Табдил додани структураи нав ба структураи қадим барои мувофиқият
          userOrders.push({
            id: orderId,
            userId: orderData.userId,
            sellerId: sellerId,
            books: [{
              bookId: orderData.bookId,
              price: orderData.price,
              discount: orderData.discountAmount || 0
            }],
            totalAmount: orderData.totalAmount,
            discountAmount: orderData.discountAmount || 0,
            finalAmount: orderData.finalAmount,
            status: orderData.status,
            paymentMethod: orderData.paymentMethod,
            createdAt: orderData.createdAt,
            completedAt: orderData.completedAt
          } as Order);
        }
      }
    }

    return userOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Error fetching user orders:', error);
    return [];
  }
};

// Санҷидани харида шудани китоб
export const isBookPurchased = async (userId: string, bookId: string): Promise<boolean> => {
  if (!realtimeDb || !firebaseReady) {
    return false;
  }

  try {
    const userRef = ref(realtimeDb, `Users/${userId}`);
    const snapshot = await get(userRef);
    
    if (!snapshot.exists()) {
      return false;
    }

    const userData = snapshot.val();
    const purchasedBooks = userData.purchasedBooks || [];
    return purchasedBooks.includes(bookId);
  } catch (error) {
    console.error('Error checking if book is purchased:', error);
    return false;
  }
};

// Интерфейси pending payment
export interface PendingPayment {
  bookId: string;
  bookTitle: string;
  amount: number;
  paymentMethod: string;
  createdAt: string;
}

// Сабт кардани pending payment
export const savePendingPayment = async (
  userId: string,
  bookId: string,
  bookTitle: string,
  amount: number,
  paymentMethod: string
): Promise<void> => {
  if (!realtimeDb || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    const pendingPaymentData = {
      bookId,
      bookTitle,
      amount,
      paymentMethod,
      createdAt: new Date().toISOString()
    };

    // Агар корбар бо Telegram ворид шуда бошад, маълумотҳоро танҳо дар Users/TelegramUsers сабт кунем
    if (isTelegramUser && telegramUser) {
      const telegramId = telegramUser.id.toString();
      const telegramPendingPaymentRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/pendingPayments/${bookId}`);
      await set(telegramPendingPaymentRef, pendingPaymentData);
      console.log('✅ Маълумоти пардохт дар Users/TelegramUsers сабт шуд');
    } else {
      // Агар корбар бо email/password ворид шуда бошад, маълумотҳоро дар Users сабт кунем
      const pendingPaymentRef = ref(realtimeDb, `Users/${userId}/pendingPayments/${bookId}`);
      await set(pendingPaymentRef, pendingPaymentData);
    }
  } catch (error) {
    console.error('Error saving pending payment:', error);
    throw new Error('Хатогӣ дар сабт кардани пардохти интизорӣ');
  }
};

// Гирифтани pending payment
export const getPendingPayment = async (
  userId: string,
  bookId: string
): Promise<PendingPayment | null> => {
  if (!realtimeDb || !firebaseReady) {
    return null;
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    // Агар корбар бо Telegram ворид шуда бошад, маълумотҳоро танҳо аз Users/TelegramUsers бигирем
    if (isTelegramUser && telegramUser) {
      const telegramId = telegramUser.id.toString();
      const telegramPendingPaymentRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/pendingPayments/${bookId}`);
      const telegramSnapshot = await get(telegramPendingPaymentRef);
      
      if (telegramSnapshot.exists()) {
        return telegramSnapshot.val() as PendingPayment;
      }
      return null;
    }
    
    // Агар корбар бо email/password ворид шуда бошад, маълумотҳоро аз Users бигирем
    const pendingPaymentRef = ref(realtimeDb, `Users/${userId}/pendingPayments/${bookId}`);
    const snapshot = await get(pendingPaymentRef);
    
    if (!snapshot.exists()) {
      return null;
    }

    return snapshot.val() as PendingPayment;
  } catch (error) {
    console.error('Error getting pending payment:', error);
    return null;
  }
};

// Нест кардани pending payment
export const removePendingPayment = async (
  userId: string,
  bookId: string
): Promise<void> => {
  if (!realtimeDb || !firebaseReady) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
    const telegramUser = getTelegramUser();
    const isTelegramUser = !!telegramUser && telegramUser.id.toString() === userId;
    
    // Агар корбар бо Telegram ворид шуда бошад, маълумотҳоро танҳо аз Users/TelegramUsers нест кунем
    if (isTelegramUser && telegramUser) {
      const telegramId = telegramUser.id.toString();
      const telegramPendingPaymentRef = ref(realtimeDb, `Users/TelegramUsers/${telegramId}/pendingPayments/${bookId}`);
      await set(telegramPendingPaymentRef, null);
      console.log('✅ Маълумоти пардохт аз Users/TelegramUsers нест карда шуд');
    } else {
      // Агар корбар бо email/password ворид шуда бошад, маълумотҳоро аз Users нест кунем
      const pendingPaymentRef = ref(realtimeDb, `Users/${userId}/pendingPayments/${bookId}`);
      await set(pendingPaymentRef, null);
    }
  } catch (error) {
    console.error('Error removing pending payment:', error);
    throw new Error('Хатогӣ дар нест кардани пардохти интизорӣ');
  }
};

