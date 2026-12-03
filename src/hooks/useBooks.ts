import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchBooks } from '../services/books';
import { useFiltersStore } from '../store/useFiltersStore';
import type { Book } from '../types/book';

const filterBooks = (books: Book[], filters: ReturnType<typeof useFiltersStore.getState>) => {
  return books
    .filter((book) => {
      const searchMatch =
        filters.search.trim().length === 0 ||
        book.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        book.author.toLowerCase().includes(filters.search.toLowerCase());
      const categoryMatch = filters.category === 'all' || book.category === filters.category;
      const languageMatch = filters.language === 'all' || book.language === filters.language;
      const formatMatch = filters.format === 'all' || book.format === filters.format;
      return searchMatch && categoryMatch && languageMatch && formatMatch;
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case 'popular':
          return b.readers - a.readers;
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'latest':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });
};

export const useBooks = () => {
  return useQuery({
    queryKey: ['books'],
    queryFn: fetchBooks,
    staleTime: 1000 * 60 * 10
  });
};

export const useFilteredBooks = () => {
  const { data, isLoading } = useBooks();
  const filters = useFiltersStore();

  const filtered = useMemo(() => {
    if (!data) {
      return [];
    }
    return filterBooks(data, filters);
  }, [data, filters]);

  return {
    books: filtered,
    isLoading
  };
};


