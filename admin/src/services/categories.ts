import { ref, get, set, remove, push } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import type { Category } from '../types/book';

const CATEGORIES_PATH = 'Categories';

export const getCategories = async (): Promise<Category[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const categoriesRef = ref(realtimeDb, CATEGORIES_PATH);
    const snapshot = await get(categoriesRef);
    if (!snapshot.exists()) {
      return [];
    }
    const categories = snapshot.val() as Record<string, Category>;
    return Object.values(categories).filter((cat) => cat.isActive !== false);
  } catch (error: any) {
    console.error('Хатогие дар гирифтани категорияҳо:', error);
    return [];
  }
};

export const getAllCategories = async (userId?: string): Promise<Category[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const categoriesRef = ref(realtimeDb, CATEGORIES_PATH);
    const snapshot = await get(categoriesRef);
    if (!snapshot.exists()) {
      return [];
    }
    const categories = snapshot.val() as Record<string, Category>;
    let allCategories = Object.values(categories);
    
    // Агар userId дода шуда бошад, танҳо категорияҳои он корбарро filter мекунем
    if (userId) {
      allCategories = allCategories.filter((category) => category.userId === userId);
    }
    
    return allCategories;
  } catch (error: any) {
    console.error('Хатогие дар гирифтани категорияҳо:', error);
    return [];
  }
};

export const getCategory = async (categoryId: string): Promise<Category | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const categoryRef = ref(realtimeDb, `${CATEGORIES_PATH}/${categoryId}`);
    const snapshot = await get(categoryRef);
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.val() as Category;
  } catch (error: any) {
    console.error('Хатогие дар гирифтани категория:', error);
    return null;
  }
};

export const createCategory = async (categoryData: Omit<Category, 'id'>): Promise<string> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const categoriesRef = ref(realtimeDb, CATEGORIES_PATH);
    const newCategoryRef = push(categoriesRef);
    const categoryId = newCategoryRef.key;

    if (!categoryId) {
      throw new Error('Хатогие дар эҷоди ID-и категория');
    }

    const category: any = {
      id: categoryId,
      ...categoryData,
    };

    // Нест кардани майдонҳои undefined
    Object.keys(category).forEach((key) => {
      if (category[key] === undefined) {
        delete category[key];
      }
    });

    await set(newCategoryRef, category);
    return categoryId;
  } catch (error: any) {
    console.error('Хатогие дар эҷоди категория:', error);
    throw new Error(`Хатогие дар эҷоди категория: ${error.message}`);
  }
};

export const updateCategory = async (categoryId: string, categoryData: Partial<Category>): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const categoryRef = ref(realtimeDb, `${CATEGORIES_PATH}/${categoryId}`);
    
    // Гирифтани маълумоти қадимаи категория
    const currentCategory = await getCategory(categoryId);
    if (!currentCategory) {
      throw new Error('Категория ёфт нашуд');
    }
    
    const updateData: any = {
      ...categoryData,
      // Нигоҳ доштани id ва userId
      id: currentCategory.id,
      userId: currentCategory.userId,
      updatedAt: new Date().toISOString(),
    };

    // Нест кардани майдонҳои undefined
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    await set(categoryRef, updateData);
  } catch (error: any) {
    console.error('Хатогие дар навсозии категория:', error);
    throw new Error(`Хатогие дар навсозии категория: ${error.message}`);
  }
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const categoryRef = ref(realtimeDb, `${CATEGORIES_PATH}/${categoryId}`);
    await remove(categoryRef);
  } catch (error: any) {
    console.error('Хатогие дар нест кардани категория:', error);
    throw new Error(`Хатогие дар нест кардани категория: ${error.message}`);
  }
};


