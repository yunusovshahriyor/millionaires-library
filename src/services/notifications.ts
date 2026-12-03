import { ref, get, query, orderByChild, equalTo, limitToLast, update } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import type { Notification } from '../types/book';

const NOTIFICATIONS_PATH = 'Notifications';

const mapNotificationEntry = (key: string, data: Record<string, unknown>): Notification => {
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
};

export const fetchNotificationsByUserId = async (userId: string, limit = 20): Promise<Notification[]> => {
  if (!firebaseReady || !realtimeDb) {
    console.log('Firebase not ready');
    return [];
  }

  try {
    console.log('Fetching notifications for userId:', userId);
    
    // Аввал кӯшиш мекунем бо query
    try {
      const notificationsRef = ref(realtimeDb, NOTIFICATIONS_PATH);
      const notificationsQuery = query(
        notificationsRef,
        orderByChild('userId'),
        equalTo(userId),
        limitToLast(limit)
      );

      const snapshot = await get(notificationsQuery);
      console.log('Query snapshot exists:', snapshot.exists());
      
      if (snapshot.exists()) {
        const value = snapshot.val() as Record<string, Record<string, unknown>>;
        console.log('Raw notifications data from query:', value);
        
        const notifications = Object.entries(value)
          .map(([key, data]) => {
            console.log('Mapping notification:', key, data);
            return mapNotificationEntry(key, data);
          })
          .filter(notification => {
            // Санҷидани userId: агар массив бошад, санҷем, ки оё userId-и корбар дар он мавҷуд аст
            let matches = false;
            
            if (Array.isArray(notification.userId)) {
              // Агар userId массив бошад, санҷем, ки оё userId-и корбар дар он мавҷуд аст
              matches = notification.userId.includes(userId);
            } else {
              // Агар userId string бошад
              const isAllUser = notification.userId === 'All_user' || notification.userId === 'all_user' || notification.userId === 'ALL_USER';
              const matchesUser = notification.userId === userId;
              matches = isAllUser || matchesUser;
            }
            
            console.log('Filtering notification (query):', {
              notificationId: notification.id,
              notificationUserId: notification.userId,
              notificationUserIdType: Array.isArray(notification.userId) ? 'array' : 'string',
              currentUserId: userId,
              matches: matches
            });
            return matches;
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        console.log('Mapped notifications from query:', notifications);
        return notifications;
      }
    } catch (queryError) {
      console.log('Query failed, trying fallback method:', queryError);
    }

    // Агар query кор накунад, ҳамаи огоҳиномаҳоро гирифта, filter мекунем
    console.log('Using fallback method: fetching all notifications');
    const notificationsRef = ref(realtimeDb, NOTIFICATIONS_PATH);
    const snapshot = await get(notificationsRef);
    
    console.log('Fallback snapshot exists:', snapshot.exists());
    
    if (!snapshot.exists()) {
      console.log('No notifications found in database');
      return [];
    }

    const value = snapshot.val() as Record<string, Record<string, unknown>>;
    console.log('All notifications data:', value);
    console.log('All notifications keys:', Object.keys(value));
    
    const notifications = Object.entries(value)
      .map(([key, data]) => {
        console.log('Mapping notification (fallback):', key, data);
        console.log('Raw data userId:', data.userId, 'Type:', typeof data.userId);
        const notification = mapNotificationEntry(key, data);
        console.log('Mapped notification userId:', notification.userId, 'Type:', typeof notification.userId, 'Looking for:', userId, 'Type:', typeof userId);
        return notification;
      })
      .filter(notification => {
        // Санҷидани userId: агар массив бошад, санҷем, ки оё userId-и корбар дар он мавҷуд аст
        let matches = false;
        
        if (Array.isArray(notification.userId)) {
          // Агар userId массив бошад, санҷем, ки оё userId-и корбар дар он мавҷуд аст
          matches = notification.userId.includes(userId);
        } else {
          // Агар userId string бошад
          const isAllUser = notification.userId === 'All_user' || notification.userId === 'all_user' || notification.userId === 'ALL_USER';
          const matchesUser = String(notification.userId) === String(userId);
          matches = isAllUser || matchesUser;
        }
        
        console.log('Filtering notification:', {
          notificationId: notification.id,
          notificationUserId: notification.userId,
          notificationUserIdType: Array.isArray(notification.userId) ? 'array' : typeof notification.userId,
          currentUserId: userId,
          matches: matches
        });
        return matches;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);

    console.log('Filtered notifications for userId:', userId, notifications);
    console.log('Total notifications found:', notifications.length);
    return notifications;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
};

export const fetchUnreadNotificationsCount = async (userId: string): Promise<number> => {
  if (!firebaseReady || !realtimeDb) {
    return 0;
  }

  try {
    const notifications = await fetchNotificationsByUserId(userId, 1000);
    return notifications.filter((n) => !n.isRead).length;
  } catch (error) {
    console.error('Error fetching unread notifications count:', error);
    return 0;
  }
};

export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase is not ready');
  }

  try {
    const notificationRef = ref(realtimeDb, `${NOTIFICATIONS_PATH}/${notificationId}`);
    await update(notificationRef, {
      isRead: true
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};


