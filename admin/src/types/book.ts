export interface AudioChapter {
  id: string; // ID-и боб (масалан "chapter_001")
  audioUrl: string; // URL-и файли аудио
  bookId: string; // ID-и китоб
  duration: number; // Муддат ба сония
  fileSize: number; // Ҳаҷми файл ба байт
  isFreePreview: boolean; // Оё боб ройгон аст?
  order: number; // Тартиби боб
  subTitle?: string; // Унвон
  title: string; // Номи боб
}

export interface Book {
  id: string;
  userId: string; // ID-и корбаре, ки китобро эҷод кардааст
  bookName: string;
  authorName: string;
  bookImage: string;
  demoPdfUrl?: string;
  fullPdfUrl?: string;
  audioUrl?: string; // Барои мутаобиқат бо китобҳои қадим
  audioUrls?: string[]; // Барои мутаобиқат бо китобҳои қадим
  audioChapters?: AudioChapter[]; // Массиви бобҳои аудио
  categoryName: string;
  type: 'PDF' | 'Audio' | 'EPUB' | 'PDF+Audio'; // Имкони ҳам PDF ва ҳам Audio
  hasPDF?: boolean; // Оё китоб PDF дорад?
  hasAudio?: boolean; // Оё китоб Audio дорад?
  description: string;
  language: 'tg' | 'ru' | 'en';
  price: number;
  textDiscount?: string;
  rating: number;
  readers: number;
  numSale: number;
  downloads: number;
  updatedAt: string;
  createdAt: string;
  isActive: boolean;
  isFeatured: boolean;
  isFree?: boolean; // Оё китоб ройгон аст?
  tags: string[];
  pageCount?: number;
  publisher?: string;
  isbn?: string;
  yearPublished?: number;
}

export interface Category {
  id: string;
  userId?: string; // ID-и корбаре, ки категорияро эҷод кардааст
  name: string;
  nameEn?: string;
  nameRu?: string;
  description: string;
  descriptionRu?: string;
  descriptionEn?: string;
  icon: string;
  count: number;
  isActive: boolean;
  order: number;
  color?: string;
}

export interface Author {
  id: string;
  userId?: string; // ID-и корбаре, ки нависандаро эҷод кардааст
  name: string;
  nameEn?: string;
  nameRu?: string;
  bio: string;
  bioRu?: string;
  bioEn?: string;
  photo?: string;
  website?: string;
  email?: string;
  birthDate?: string;
  nationality?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}


