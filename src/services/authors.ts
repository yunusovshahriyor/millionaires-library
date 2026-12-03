import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';

export interface Author {
  id: string;
  name: string;
  nameEn?: string;
  nameRu?: string;
  bio?: string;
  bioEn?: string;
  bioRu?: string;
  photo?: string;
  createdAt?: string;
  updatedAt?: string;
  isActive?: boolean;
}

const AUTHORS_PATH = 'Authors';

export const fetchAuthorByName = async (authorName: string): Promise<Author | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, AUTHORS_PATH));
    
    if (!snapshot.exists()) {
      return null;
    }

    const authors = snapshot.val() as Record<string, Record<string, unknown>>;
    
    // Ҷустуҷӯи нависанда бо номи мувофиқ
    for (const [id, data] of Object.entries(authors)) {
      const name = (data.name as string) || '';
      const nameEn = (data.nameEn as string) || '';
      const nameRu = (data.nameRu as string) || '';
      
      // Муқоисаи номҳо (case-insensitive)
      if (
        name.toLowerCase() === authorName.toLowerCase() ||
        nameEn.toLowerCase() === authorName.toLowerCase() ||
        nameRu.toLowerCase() === authorName.toLowerCase()
      ) {
        return {
          id,
          name: name || authorName,
          nameEn,
          nameRu,
          bio: (data.bio as string) || undefined,
          bioEn: (data.bioEn as string) || undefined,
          bioRu: (data.bioRu as string) || undefined,
          photo: (data.photo as string) || undefined,
          createdAt: (data.createdAt as string) || undefined,
          updatedAt: (data.updatedAt as string) || undefined,
          isActive: data.isActive !== undefined ? Boolean(data.isActive) : true
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching author:', error);
    return null;
  }
};

export const fetchAuthorById = async (authorId: string): Promise<Author | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, `${AUTHORS_PATH}/${authorId}`));
    
    if (!snapshot.exists()) {
      return null;
    }

    const data = snapshot.val() as Record<string, unknown>;
    
    return {
      id: authorId,
      name: (data.name as string) || '',
      nameEn: (data.nameEn as string) || undefined,
      nameRu: (data.nameRu as string) || undefined,
      bio: (data.bio as string) || undefined,
      bioEn: (data.bioEn as string) || undefined,
      bioRu: (data.bioRu as string) || undefined,
      photo: (data.photo as string) || undefined,
      createdAt: (data.createdAt as string) || undefined,
      updatedAt: (data.updatedAt as string) || undefined,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true
    };
  } catch (error) {
    console.error('Error fetching author by ID:', error);
    return null;
  }
};

export const fetchAllAuthors = async (): Promise<Author[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const snapshot = await get(ref(realtimeDb, AUTHORS_PATH));
    
    if (!snapshot.exists()) {
      return [];
    }

    const authors = snapshot.val() as Record<string, Record<string, unknown>>;
    
    return Object.entries(authors)
      .map(([id, data]) => ({
        id,
        name: (data.name as string) || '',
        nameEn: (data.nameEn as string) || undefined,
        nameRu: (data.nameRu as string) || undefined,
        bio: (data.bio as string) || undefined,
        bioEn: (data.bioEn as string) || undefined,
        bioRu: (data.bioRu as string) || undefined,
        photo: (data.photo as string) || undefined,
        createdAt: (data.createdAt as string) || undefined,
        updatedAt: (data.updatedAt as string) || undefined,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true
      }))
      .filter((author) => author.isActive !== false);
  } catch (error) {
    console.error('Error fetching all authors:', error);
    return [];
  }
};

