import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';

export interface StorySlide {
  id: string;
  imageUrl: string;
  title?: string;
  description?: string;
  bookId?: string;
  linkUrl?: string;
  duration?: number; // дар сонияҳо (default: 5)
}

export interface Story {
  id: string;
  title: string;
  slides: StorySlide[];
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  order?: number;
}

const STORIES_PATH = 'Stories';

export const fetchStories = async (): Promise<Story[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const snapshot = await get(ref(realtimeDb, STORIES_PATH));
    if (!snapshot.exists()) {
      return [];
    }

    const value = snapshot.val() as Record<string, Record<string, unknown>>;
    const stories = Object.entries(value)
      .map(([key, data]) => {
        // Пайдо кардани слайдҳо
        const slidesData = data.slides as Record<string, Record<string, unknown>> | undefined;
        let slides: StorySlide[] = [];
        
        if (slidesData && typeof slidesData === 'object') {
          slides = Object.entries(slidesData).map(([slideKey, slideData]) => ({
            id: slideKey,
            imageUrl: (slideData.imageUrl as string) || '',
            title: (slideData.title as string) || undefined,
            description: (slideData.description as string) || undefined,
            bookId: (slideData.bookId as string) || undefined,
            linkUrl: (slideData.linkUrl as string) || undefined,
            duration: slideData.duration !== undefined ? Number(slideData.duration) : 5
          }));
        } else {
          // Агар слайдҳо нестанд, як слайд бо маълумоти асосӣ эҷод мекунем (backward compatibility)
          slides = [{
            id: 'default',
            imageUrl: (data.imageUrl as string) || '',
            title: (data.title as string) || undefined,
            description: (data.description as string) || undefined,
            bookId: (data.bookId as string) || undefined,
            linkUrl: (data.linkUrl as string) || undefined,
            duration: 5
          }];
        }

        return {
          id: key,
          title: (data.title as string) || '',
          slides,
          createdAt: (data.createdAt as string) || '',
          updatedAt: (data.updatedAt as string) || '',
          isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
          order: data.order !== undefined ? Number(data.order) : 0
        };
      })
      .filter((story) => story.isActive && story.slides.length > 0)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return stories;
  } catch (error) {
    console.error('Error fetching stories:', error);
    return [];
  }
};

