import { ref, set, get, push, update, remove } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { deleteBookFolder } from './storage';
import type { Book } from '../types/book';

const BOOKS_PATH = 'Books';

export const createBook = async (bookData: Omit<Book, 'id'>): Promise<string> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const booksRef = ref(realtimeDb, BOOKS_PATH);
    const newBookRef = push(booksRef);
    const bookId = newBookRef.key!;

    const book: Book = {
      id: bookId,
      ...bookData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await set(newBookRef, book);
    return bookId;
  } catch (error: any) {
    throw new Error(`Хатогие дар эҷоди китоб: ${error.message}`);
  }
};

export const updateBook = async (bookId: string, bookData: Partial<Book>): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    const bookRef = ref(realtimeDb, `${BOOKS_PATH}/${bookId}`);
    await update(bookRef, {
      ...bookData,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    throw new Error(`Хатогие дар навсозии китоб: ${error.message}`);
  }
};

export const deleteBook = async (bookId: string): Promise<void> => {
  if (!firebaseReady || !realtimeDb) {
    throw new Error('Firebase омода нест');
  }

  try {
    // Гирифтани маълумоти китоб пеш аз нест кардан, то номи китобро гирем
    const book = await getBook(bookId);
    
    // Нест кардани китоб аз базаи маълумот
    const bookRef = ref(realtimeDb, `${BOOKS_PATH}/${bookId}`);
    await remove(bookRef);
    
    // Нест кардани файлҳои китоб аз Storage
    if (book && book.bookName) {
      try {
        await deleteBookFolder(book.bookName);
      } catch (error: any) {
        // Агар хатогӣ дар нест кардани файлҳо рух диҳад, онро сабт мекунем, вале амали нест кардани китобро идома медиҳем
        console.warn(`Хатогӣ дар нест кардани файлҳои китоб: ${error.message}`);
      }
    }
  } catch (error: any) {
    throw new Error(`Хатогие дар нест кардани китоб: ${error.message}`);
  }
};

export const getBook = async (bookId: string): Promise<Book | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const bookRef = ref(realtimeDb, `${BOOKS_PATH}/${bookId}`);
    const snapshot = await get(bookRef);
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.val() as Book;
  } catch (error: any) {
    throw new Error(`Хатогие дар гирифтани китоб: ${error.message}`);
  }
};

export const getAllBooks = async (userId?: string): Promise<Book[]> => {
  if (!firebaseReady || !realtimeDb) {
    console.error('Firebase не готов. firebaseReady:', firebaseReady, 'realtimeDb:', realtimeDb);
    throw new Error('Firebase омода нест. Лутфан саҳифаро навсозӣ кунед.');
  }

  try {
    const booksRef = ref(realtimeDb, BOOKS_PATH);
    const snapshot = await get(booksRef);
    
    if (!snapshot.exists()) {
      console.warn('Китобҳо дар базаи маълумот ёфт нашуд');
      return [];
    }
    
    const books = snapshot.val() as Record<string, Book>;
    let allBooks = Object.values(books);
    
    console.log('Total books from database:', allBooks.length);
    
    // Агар userId дода шуда бошад, танҳо китобҳои он корбарро filter мекунем
    if (userId) {
      const beforeFilter = allBooks.length;
      allBooks = allBooks.filter((book) => {
        const matches = book.userId === userId;
        if (!matches && book.userId) {
          console.log('Book filtered out:', book.id, 'book.userId:', book.userId, 'requested userId:', userId);
        }
        return matches;
      });
      console.log('Books after filtering by userId:', allBooks.length, 'out of', beforeFilter);
      
      if (allBooks.length === 0 && beforeFilter > 0) {
        console.warn('Китобҳо ёфт шуданд, вале ҳеҷ кадоме барои корбари', userId, 'нест');
      }
    }
    
    return allBooks;
  } catch (error: any) {
    console.error('Ошибка при загрузке книг:', error);
    throw new Error(`Хатогие дар гирифтани китобҳо: ${error.message}`);
  }
};


