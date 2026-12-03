import { ref, get, set, push, query, orderByChild, equalTo, limitToLast, update, remove, get as getDb } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import type { Review } from '../types/book';

// Барои шарҳҳои китобҳо
const REVIEWS_BOOKS_PATH = 'Reviews/reviewsBooks';

const parseNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number') {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const mapReviewEntry = (key: string, data: Record<string, unknown>): Review => {
  const rawUserId = data.userId;
  let userId: string | string[] = '';
  if (Array.isArray(rawUserId)) {
    userId = (rawUserId as string[]).filter(Boolean);
  } else if (typeof rawUserId === 'string') {
    userId = rawUserId;
  }

  return {
    id: (data.id as string) || key,
    bookId: (data.bookId as string) || '',
    userId,
    userName: (data.userName as string) || 'Корбари номаълум',
    userAvatar: (data.userAvatar as string) || '',
    rating: parseNumber(data.rating, 5),
    comment: (data.comment as string) || '',
    createdAt: (data.createdAt as string) || new Date().toISOString(),
    isVerified: data.isVerified !== undefined ? Boolean(data.isVerified) : false,
    likes: parseNumber(data.likes, 0),
    dislikes: parseNumber(data.dislikes, 0),
    likedBy: (data.likedBy as string[]) || [],
    dislikedBy: (data.dislikedBy as string[]) || []
  };
};

export const fetchReviewsByBookId = async (bookId: string, limit = 10): Promise<Review[]> => {
  if (!firebaseReady || !realtimeDb) {
    console.log('Firebase not ready');
    return [];
  }

  try {
    console.log('Fetching reviews for bookId:', bookId);
    
    // Аввал кӯшиш мекунем бо query
    try {
      const reviewsRef = ref(realtimeDb, REVIEWS_BOOKS_PATH);
      const reviewsQuery = query(
        reviewsRef,
        orderByChild('bookId'),
        equalTo(bookId),
        limitToLast(limit)
      );

      const snapshot = await get(reviewsQuery);
      console.log('Snapshot exists:', snapshot.exists());
      
      if (snapshot.exists()) {
        const value = snapshot.val() as Record<string, Record<string, unknown>>;
        console.log('Raw reviews data:', value);
        
        const reviews = Object.entries(value)
          .map(([key, data]) => {
            console.log('Mapping review:', key, data);
            return mapReviewEntry(key, data);
          })
          .filter(review => review.bookId === bookId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        console.log('Mapped reviews:', reviews);
        return reviews;
      }
    } catch (queryError) {
      console.log('Query failed, trying fallback method:', queryError);
    }

    // Агар query кор накунад, ҳамаи шарҳҳоро гирифта, filter мекунем
    console.log('Using fallback method: fetching all reviews');
    const reviewsRef = ref(realtimeDb, REVIEWS_BOOKS_PATH);
    const snapshot = await get(reviewsRef);
    
    if (!snapshot.exists()) {
      console.log('No reviews found in database');
      return [];
    }

    const value = snapshot.val() as Record<string, Record<string, unknown>>;
    console.log('All reviews data:', value);
    
    const reviews = Object.entries(value)
      .map(([key, data]) => mapReviewEntry(key, data))
      .filter(review => review.bookId === bookId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);

    console.log('Filtered reviews for bookId:', bookId, reviews);
    return reviews;
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
};

export const fetchAllReviews = async (): Promise<Review[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    // Гирифтани ҳамаи шарҳҳои китобҳо
    const snapshot = await get(ref(realtimeDb, REVIEWS_BOOKS_PATH));
    if (!snapshot.exists()) {
      return [];
    }

    const value = snapshot.val() as Record<string, Record<string, unknown>>;
    return Object.entries(value).map(([key, data]) => mapReviewEntry(key, data));
  } catch (error) {
    console.error('Error fetching all reviews:', error);
    return [];
  }
};

export const addReview = async (
  bookId: string,
  userId: string,
  userName: string,
  userAvatar: string,
  rating: number,
  comment: string
): Promise<Review> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase is not ready');
  }

  try {
    // Шарҳҳои китобҳо дар Reviews/reviewsBooks навишта мешаванд
    const reviewsRef = ref(realtimeDb, REVIEWS_BOOKS_PATH);
    const newReviewRef = push(reviewsRef);
    const reviewId = newReviewRef.key || '';

    const reviewData: Omit<Review, 'id'> = {
      bookId,
      userId,
      userName,
      userAvatar,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      isVerified: false,
      likes: 0,
      dislikes: 0,
      likedBy: [],
      dislikedBy: []
    };

    await set(newReviewRef, {
      id: reviewId,
      ...reviewData
    });

    return {
      id: reviewId,
      ...reviewData
    };
  } catch (error) {
    console.error('Error adding review:', error);
    throw error;
  }
};

export const toggleReviewLike = async (reviewId: string, userId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase is not ready');
  }

  try {
    const reviewRef = ref(realtimeDb, `${REVIEWS_BOOKS_PATH}/${reviewId}`);
    const snapshot = await getDb(reviewRef);
    
    if (!snapshot.exists()) {
      throw new Error('Review not found');
    }

    const reviewData = snapshot.val() as Review;
    const likedBy = (reviewData.likedBy as string[]) || [];
    const dislikedBy = (reviewData.dislikedBy as string[]) || [];
    const currentLikes = parseNumber(reviewData.likes, 0);
    const currentDislikes = parseNumber(reviewData.dislikes, 0);

    let newLikedBy = [...likedBy];
    let newDislikedBy = [...dislikedBy];
    let newLikes = currentLikes;
    let newDislikes = currentDislikes;

    // Агар корбар аллакай лайк карда бошад, лайкро бармедорад
    if (likedBy.includes(userId)) {
      newLikedBy = likedBy.filter(id => id !== userId);
      newLikes = Math.max(0, currentLikes - 1);
    } else {
      // Агар корбар дизлайк карда бошад, дизлайкро бармедорад ва лайкро илова мекунад
      if (dislikedBy.includes(userId)) {
        newDislikedBy = dislikedBy.filter(id => id !== userId);
        newDislikes = Math.max(0, currentDislikes - 1);
      }
      newLikedBy = [...newLikedBy, userId];
      newLikes = currentLikes + 1;
    }

    await update(reviewRef, {
      likes: newLikes,
      dislikes: newDislikes,
      likedBy: newLikedBy,
      dislikedBy: newDislikedBy
    });
  } catch (error) {
    console.error('Error toggling review like:', error);
    throw error;
  }
};

export const toggleReviewDislike = async (reviewId: string, userId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase is not ready');
  }

  try {
    const reviewRef = ref(realtimeDb, `${REVIEWS_BOOKS_PATH}/${reviewId}`);
    const snapshot = await getDb(reviewRef);
    
    if (!snapshot.exists()) {
      throw new Error('Review not found');
    }

    const reviewData = snapshot.val() as Review;
    const likedBy = (reviewData.likedBy as string[]) || [];
    const dislikedBy = (reviewData.dislikedBy as string[]) || [];
    const currentLikes = parseNumber(reviewData.likes, 0);
    const currentDislikes = parseNumber(reviewData.dislikes, 0);

    let newLikedBy = [...likedBy];
    let newDislikedBy = [...dislikedBy];
    let newLikes = currentLikes;
    let newDislikes = currentDislikes;

    // Агар корбар аллакай дизлайк карда бошад, дизлайкро бармедорад
    if (dislikedBy.includes(userId)) {
      newDislikedBy = dislikedBy.filter(id => id !== userId);
      newDislikes = Math.max(0, currentDislikes - 1);
    } else {
      // Агар корбар лайк карда бошад, лайкро бармедорад ва дизлайкро илова мекунад
      if (likedBy.includes(userId)) {
        newLikedBy = likedBy.filter(id => id !== userId);
        newLikes = Math.max(0, currentLikes - 1);
      }
      newDislikedBy = [...newDislikedBy, userId];
      newDislikes = currentDislikes + 1;
    }

    await update(reviewRef, {
      likes: newLikes,
      dislikes: newDislikes,
      likedBy: newLikedBy,
      dislikedBy: newDislikedBy
    });
  } catch (error) {
    console.error('Error toggling review dislike:', error);
    throw error;
  }
};

const isOwner = (reviewData: Review, userId: string) => {
  if (Array.isArray(reviewData.userId)) {
    return reviewData.userId.includes(userId);
  }
  return reviewData.userId === userId;
};

export const updateReview = async (
  reviewId: string,
  userId: string,
  updates: { comment?: string; rating?: number }
): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase is not ready');
  }

  try {
    const reviewRef = ref(realtimeDb, `${REVIEWS_BOOKS_PATH}/${reviewId}`);
    const snapshot = await getDb(reviewRef);

    if (!snapshot.exists()) {
      throw new Error('Review not found');
    }

    const reviewData = snapshot.val() as Review;
    if (!isOwner(reviewData, userId)) {
      throw new Error('You can only edit your own review');
    }

    const payload: Partial<Review> = {};
    if (typeof updates.comment === 'string') {
      payload.comment = updates.comment;
    }
    if (typeof updates.rating === 'number') {
      payload.rating = updates.rating;
    }

    await update(reviewRef, payload);
  } catch (error) {
    console.error('Error updating review:', error);
    throw error;
  }
};

export const deleteReview = async (reviewId: string, userId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase is not ready');
  }

  try {
    const reviewRef = ref(realtimeDb, `${REVIEWS_BOOKS_PATH}/${reviewId}`);
    const snapshot = await getDb(reviewRef);

    if (!snapshot.exists()) {
      throw new Error('Review not found');
    }

    const reviewData = snapshot.val() as Review;
    if (!isOwner(reviewData, userId)) {
      throw new Error('You can only delete your own review');
    }

    await remove(reviewRef);
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};


