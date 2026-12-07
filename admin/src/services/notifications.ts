import { ref, get, set, push, update, remove } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';

export interface Notification {
  id: string;
  userId: string | string[]; // Метавонад як userId ё массив бошад
  type: 'new_book' | 'discount' | 'review' | 'order_completed' | 'premium_expired';
  title: string;
  message: string;
  bookId?: string;
  categoryId?: string;
  reviewId?: string;
  isRead: boolean;
  createdAt: string;
  imageUrl?: string;
}

const NOTIFICATIONS_PATH = 'Notifications';

export const getAllNotifications = async (): Promise<Notification[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const snapshot = await get(ref(realtimeDb, NOTIFICATIONS_PATH));
    if (!snapshot.exists()) {
      return [];
    }

    const value = snapshot.val() as Record<string, Record<string, unknown>>;
    const notifications = Object.entries(value)
      .map(([key, data]) => {
        // Санҷидани userId: агар массив бошад, онро истифода мекунем, агар не - string
        let userId: string | string[];
        if (Array.isArray(data.userId)) {
          userId = data.userId as string[];
        } else if (data.userId) {
          userId = data.userId as string;
        } else {
          userId = '';
        }

        return {
          id: (data.id as string) || key,
          userId: userId,
          type: (data.type as Notification['type']) || 'new_book',
          title: (data.title as string) || '',
          message: (data.message as string) || '',
          bookId: (data.bookId as string) || undefined,
          categoryId: (data.categoryId as string) || undefined,
          reviewId: (data.reviewId as string) || undefined,
          isRead: data.isRead !== undefined ? Boolean(data.isRead) : false,
          createdAt: (data.createdAt as string) || new Date().toISOString(),
          imageUrl: (data.imageUrl as string) || undefined
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return notifications;
  } catch (error: any) {
    throw new Error(`Хатогие дар гирифтани огоҳиномаҳо: ${error.message}`);
  }
};

export const getNotification = async (notificationId: string): Promise<Notification | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, `${NOTIFICATIONS_PATH}/${notificationId}`));
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val() as Record<string, unknown>;
    
    // Санҷидани userId: агар массив бошад, онро истифода мекунем, агар не - string
    let userId: string | string[];
    if (Array.isArray(data.userId)) {
      userId = data.userId as string[];
    } else if (data.userId) {
      userId = data.userId as string;
    } else {
      userId = '';
    }

    return {
      id: (data.id as string) || notificationId,
      userId: userId,
      type: (data.type as Notification['type']) || 'new_book',
      title: (data.title as string) || '',
      message: (data.message as string) || '',
      bookId: (data.bookId as string) || undefined,
      categoryId: (data.categoryId as string) || undefined,
      reviewId: (data.reviewId as string) || undefined,
      isRead: data.isRead !== undefined ? Boolean(data.isRead) : false,
      createdAt: (data.createdAt as string) || new Date().toISOString(),
      imageUrl: (data.imageUrl as string) || undefined
    };
  } catch (error: any) {
    throw new Error(`Хатогие дар гирифтани огоҳинома: ${error.message}`);
  }
};

export const createNotification = async (notificationData: Omit<Notification, 'id' | 'createdAt'>): Promise<string> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const notificationsRef = ref(realtimeDb, NOTIFICATIONS_PATH);
    const newNotificationRef = push(notificationsRef);
    const notificationId = newNotificationRef.key!;

    const notification: Record<string, any> = {
      id: notificationId,
      userId: notificationData.userId,
      type: notificationData.type,
      title: notificationData.title,
      message: notificationData.message,
      isRead: notificationData.isRead || false,
      createdAt: new Date().toISOString(),
    };

    if (notificationData.bookId) {
      notification.bookId = notificationData.bookId;
    }
    if (notificationData.categoryId) {
      notification.categoryId = notificationData.categoryId;
    }
    if (notificationData.reviewId) {
      notification.reviewId = notificationData.reviewId;
    }
    if (notificationData.imageUrl) {
      notification.imageUrl = notificationData.imageUrl;
    }

    await set(newNotificationRef, notification);
    return notificationId;
  } catch (error: any) {
    throw new Error(`Хатогие дар эҷоди огоҳинома: ${error.message}`);
  }
};

export const updateNotification = async (notificationId: string, notificationData: Partial<Notification>): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const notificationRef = ref(realtimeDb, `${NOTIFICATIONS_PATH}/${notificationId}`);
    
    const updateData: Record<string, any> = {};

    if (notificationData.userId !== undefined) {
      updateData.userId = notificationData.userId;
    }
    if (notificationData.type !== undefined) {
      updateData.type = notificationData.type;
    }
    if (notificationData.title !== undefined) {
      updateData.title = notificationData.title;
    }
    if (notificationData.message !== undefined) {
      updateData.message = notificationData.message;
    }
    if (notificationData.bookId !== undefined) {
      updateData.bookId = notificationData.bookId || null;
    }
    if (notificationData.categoryId !== undefined) {
      updateData.categoryId = notificationData.categoryId || null;
    }
    if (notificationData.reviewId !== undefined) {
      updateData.reviewId = notificationData.reviewId || null;
    }
    if (notificationData.isRead !== undefined) {
      updateData.isRead = notificationData.isRead;
    }
    if (notificationData.imageUrl !== undefined) {
      updateData.imageUrl = notificationData.imageUrl || null;
    }

    await update(notificationRef, updateData);
  } catch (error: any) {
    throw new Error(`Хатогие дар навсозии огоҳинома: ${error.message}`);
  }
};

export const deleteNotification = async (notificationId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const notificationRef = ref(realtimeDb, `${NOTIFICATIONS_PATH}/${notificationId}`);
    await remove(notificationRef);
  } catch (error: any) {
    throw new Error(`Хатогие дар нест кардани огоҳинома: ${error.message}`);
  }
};

