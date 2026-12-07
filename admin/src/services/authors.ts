import { ref, get, set, remove, push } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { deleteFileByUrl } from './storage';
import type { Author } from '../types/book';

const AUTHORS_PATH = 'Authors';

export const getAuthors = async (): Promise<Author[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const authorsRef = ref(realtimeDb, AUTHORS_PATH);
    const snapshot = await get(authorsRef);
    if (!snapshot.exists()) {
      return [];
    }
    const authors = snapshot.val() as Record<string, Author>;
    return Object.values(authors).filter((author) => author.isActive !== false);
  } catch (error: any) {
    console.error('Хатогие дар гирифтани нависандаҳо:', error);
    return [];
  }
};

export const getAllAuthors = async (userId?: string): Promise<Author[]> => {
  if (!firebaseReady || !realtimeDb) {
    return [];
  }

  try {
    const authorsRef = ref(realtimeDb, AUTHORS_PATH);
    const snapshot = await get(authorsRef);
    if (!snapshot.exists()) {
      return [];
    }
    const authors = snapshot.val() as Record<string, Author>;
    let allAuthors = Object.values(authors);
    
    // Агар userId дода шуда бошад, танҳо нависандагони он корбарро filter мекунем
    if (userId) {
      allAuthors = allAuthors.filter((author) => author.userId === userId);
    }
    
    return allAuthors;
  } catch (error: any) {
    console.error('Хатогие дар гирифтани нависандаҳо:', error);
    return [];
  }
};

export const getAuthor = async (authorId: string): Promise<Author | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const authorRef = ref(realtimeDb, `${AUTHORS_PATH}/${authorId}`);
    const snapshot = await get(authorRef);
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.val() as Author;
  } catch (error: any) {
    console.error('Хатогие дар гирифтани нависанда:', error);
    return null;
  }
};

export const createAuthor = async (authorData: Omit<Author, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const authorsRef = ref(realtimeDb, AUTHORS_PATH);
    const newAuthorRef = push(authorsRef);
    const authorId = newAuthorRef.key;

    if (!authorId) {
      throw new Error('Хатогие дар эҷоди ID-и нависанда');
    }

    const now = new Date().toISOString();
    const author: Author = {
      id: authorId,
      ...authorData,
      createdAt: now,
      updatedAt: now,
    };

    await set(newAuthorRef, author);
    return authorId;
  } catch (error: any) {
    console.error('Хатогие дар эҷоди нависанда:', error);
    throw new Error(`Хатогие дар эҷоди нависанда: ${error.message}`);
  }
};

export const updateAuthor = async (authorId: string, authorData: Partial<Omit<Author, 'id' | 'createdAt'>>): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const authorRef = ref(realtimeDb, `${AUTHORS_PATH}/${authorId}`);
    
    // Гирифтани маълумоти мавҷуда барои нигоҳ доштани id ва userId
    const existingAuthorSnapshot = await get(authorRef);
    const existingAuthor = existingAuthorSnapshot.exists() ? existingAuthorSnapshot.val() as Author : null;
    
    const updateData: any = {
      ...authorData,
      updatedAt: new Date().toISOString(),
    };

    // Нигоҳ доштани id ва userId аз маълумоти мавҷуда
    if (existingAuthor) {
      if (existingAuthor.id) {
        updateData.id = existingAuthor.id;
      }
      if (existingAuthor.userId) {
        updateData.userId = existingAuthor.userId;
      }
      // Нигоҳ доштани createdAt
      if (existingAuthor.createdAt) {
        updateData.createdAt = existingAuthor.createdAt;
      }
    }

    // Нест кардани майдонҳои undefined
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    await set(authorRef, updateData);
  } catch (error: any) {
    console.error('Хатогие дар навсозии нависанда:', error);
    throw new Error(`Хатогие дар навсозии нависанда: ${error.message}`);
  }
};

export const deleteAuthor = async (authorId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Гирифтани маълумоти нависанда пеш аз нест кардан
    const authorRef = ref(realtimeDb, `${AUTHORS_PATH}/${authorId}`);
    const authorSnapshot = await get(authorRef);
    
    if (!authorSnapshot.exists()) {
      throw new Error('Нависанда ёфт нашуд');
    }
    
    const author = authorSnapshot.val() as Author;
    
    // Нест кардани расм аз Storage агар мавҷуд бошад
    if (author.photo && author.photo.trim()) {
      try {
        // Санҷидани, ки оё URL-и Firebase Storage аст
        if (author.photo.includes('firebasestorage.googleapis.com') || author.photo.includes('firebase')) {
          await deleteFileByUrl(author.photo);
          console.log('Расми нависанда аз Storage нест карда шуд');
        }
      } catch (deleteError: any) {
        // Агар нест кардани расм муваффақ нашуд, хатогӣ намедиҳем
        // чунки нависандаро бояд нест кунем
        console.warn('Хатогӣ дар нест кардани расм аз Storage:', deleteError);
      }
    }
    
    // Нест кардани нависанда аз база
    await remove(authorRef);
  } catch (error: any) {
    console.error('Хатогие дар нест кардани нависанда:', error);
    throw new Error(`Хатогие дар нест кардани нависанда: ${error.message}`);
  }
};



