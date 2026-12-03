import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import type { Category } from '../types/book';

const CATEGORIES_PATH = 'Categories';

const parseNumber = (value: unknown, fallback: number | undefined = 0): number | undefined => {
  if (value === undefined || value === null) {
    return fallback;
  }
  if (typeof value === 'number') {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const mapCategoryEntry = (key: string, data: Record<string, unknown>): Category => {
  return {
    id: (data.id as string) || key,
    name: (data.name as string) || 'Категория',
    nameEn: (data.nameEn as string) || undefined,
    nameRu: (data.nameRu as string) || undefined,
    description: (data.description as string) || '',
    icon: (data.icon as string) || '📚',
    count: parseNumber(data.count, 0) || 0,
    accent: (data.color as string) || 'from-slate-500 to-slate-700',
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    order: parseNumber(data.order, 0) || 0,
    color: (data.color as string) || undefined
  };
};

export const fetchCategories = async (): Promise<Category[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const snapshot = await get(ref(realtimeDb, CATEGORIES_PATH));
    if (!snapshot.exists()) {
      return [];
    }

    const value = snapshot.val() as Record<string, Record<string, unknown>>;
    const categories = Object.entries(value)
      .map(([key, data]) => mapCategoryEntry(key, data))
      .filter((cat) => cat.isActive !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return categories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

export const fetchCategoryById = async (id: string): Promise<Category | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, `${CATEGORIES_PATH}/${id}`));
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val() as Record<string, unknown>;
    return mapCategoryEntry(id, data);
  } catch (error) {
    console.error('Error fetching category:', error);
    return null;
  }
};

