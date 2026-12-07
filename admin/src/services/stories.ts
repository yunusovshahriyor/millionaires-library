import { ref, get, set, push, update, remove } from 'firebase/database';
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

export const getAllStories = async (): Promise<Story[]> => {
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
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return stories;
  } catch (error: any) {
    throw new Error(`Хатогие дар гирифтани историяҳо: ${error.message}`);
  }
};

export const getStory = async (storyId: string): Promise<Story | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, `${STORIES_PATH}/${storyId}`));
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val() as Record<string, unknown>;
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
    }

    return {
      id: storyId,
      title: (data.title as string) || '',
      slides,
      createdAt: (data.createdAt as string) || '',
      updatedAt: (data.updatedAt as string) || '',
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      order: data.order !== undefined ? Number(data.order) : 0
    };
  } catch (error: any) {
    throw new Error(`Хатогие дар гирифтани история: ${error.message}`);
  }
};

export const createStory = async (storyData: Omit<Story, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const storiesRef = ref(realtimeDb, STORIES_PATH);
    const newStoryRef = push(storiesRef);
    const storyId = newStoryRef.key!;

    // Табдил додани slides ба формати Firebase
    const slidesData: Record<string, any> = {};
    storyData.slides.forEach((slide, index) => {
      const slideId = slide.id || `slide_${index}`;
      slidesData[slideId] = {
        imageUrl: slide.imageUrl,
        title: slide.title || null,
        description: slide.description || null,
        bookId: slide.bookId || null,
        linkUrl: slide.linkUrl || null,
        duration: slide.duration || 5
      };
    });

    const story: Record<string, any> = {
      title: storyData.title,
      slides: slidesData,
      isActive: storyData.isActive,
      order: storyData.order || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await set(newStoryRef, story);
    return storyId;
  } catch (error: any) {
    throw new Error(`Хатогие дар эҷоди история: ${error.message}`);
  }
};

export const updateStory = async (storyId: string, storyData: Partial<Story>): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const storyRef = ref(realtimeDb, `${STORIES_PATH}/${storyId}`);
    
    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString()
    };

    if (storyData.title !== undefined) {
      updateData.title = storyData.title;
    }

    if (storyData.slides !== undefined) {
      const slidesData: Record<string, any> = {};
      storyData.slides.forEach((slide, index) => {
        const slideId = slide.id || `slide_${index}`;
        slidesData[slideId] = {
          imageUrl: slide.imageUrl,
          title: slide.title || null,
          description: slide.description || null,
          bookId: slide.bookId || null,
          linkUrl: slide.linkUrl || null,
          duration: slide.duration || 5
        };
      });
      updateData.slides = slidesData;
    }

    if (storyData.isActive !== undefined) {
      updateData.isActive = storyData.isActive;
    }

    if (storyData.order !== undefined) {
      updateData.order = storyData.order;
    }

    await update(storyRef, updateData);
  } catch (error: any) {
    throw new Error(`Хатогие дар навсозии история: ${error.message}`);
  }
};

export const deleteStory = async (storyId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const storyRef = ref(realtimeDb, `${STORIES_PATH}/${storyId}`);
    await remove(storyRef);
  } catch (error: any) {
    throw new Error(`Хатогие дар нест кардани история: ${error.message}`);
  }
};


