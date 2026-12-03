import { create } from 'zustand';
import type { BookFormat } from '../types/book';

type SortOption = 'latest' | 'popular' | 'price-low' | 'price-high';

interface FiltersState {
  search: string;
  category: string;
  language: 'tg' | 'ru' | 'en' | 'all';
  format: BookFormat | 'all';
  sort: SortOption;
  setSearch: (value: string) => void;
  setCategory: (value: string) => void;
  setLanguage: (value: FiltersState['language']) => void;
  setFormat: (value: FiltersState['format']) => void;
  setSort: (value: SortOption) => void;
  reset: () => void;
}

const initialState: Omit<FiltersState, 'setSearch' | 'setCategory' | 'setLanguage' | 'setFormat' | 'setSort' | 'reset'> =
  {
    search: '',
    category: 'all',
    language: 'all',
    format: 'all',
    sort: 'latest'
  };

export const useFiltersStore = create<FiltersState>((set) => ({
  ...initialState,
  setSearch: (value) => set({ search: value }),
  setCategory: (value) => set({ category: value }),
  setLanguage: (value) => set({ language: value }),
  setFormat: (value) => set({ format: value }),
  setSort: (value) => set({ sort: value }),
  reset: () => set(initialState)
}));


