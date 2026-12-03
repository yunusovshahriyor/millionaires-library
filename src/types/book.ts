export type BookFormat = 'pdf' | 'audio' | 'epub';

export interface AudioChapter {
  id: string;
  bookId: string;
  title: string;
  subTitle?: string;
  audioUrl: string;
  duration: number; // дар сонияҳо
  fileSize: number; // дар байтҳо
  order: number;
  isFreePreview?: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  demoUrl: string;
  fullUrl: string;
  category: string;
  description: string;
  tags: string[];
  rating: number;
  readers: number;
  downloads: number;
  liked?: number; // Шумораи писанддидаҳо
  price: number;
  isFree?: boolean;
  discountText?: string;
  language: string;
  hasAudio: boolean;
  format: BookFormat;
  updatedAt: string;
  sellerId?: string; // ID-и фурушанда
  // Маълумоти иловагӣ аз структураи нав
  pageCount?: number;
  publisher?: string;
  isbn?: string;
  yearPublished?: number;
  createdAt?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  audioChapters?: AudioChapter[];
}

export interface PaymentMethod {
  numCard?: string;
  phone?: string;
}

export interface ContactInfo {
  telegram?: string;
  instagram?: string;
  whatsapp?: string;
}

export interface Seller {
  id: string;
  displayName?: string;
  companyName?: string;
  email?: string;
  companyEmail?: string;
  companyPhone?: string;
  companyWebsite?: string;
  companyLogoUrl?: string;
  companyDescription?: string;
  companyAddress?: string;
  totalBooks?: number;
  totalSales?: number;
  status?: string;
  userType?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  paymentMethods?: {
    dushanbeCity?: PaymentMethod;
    alifBank?: PaymentMethod;
    tBank?: PaymentMethod;
    sberbank?: PaymentMethod;
  };
  contactInfo?: ContactInfo;
}

export interface Highlight {
  id: string;
  title: string;
  stat: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  nameEn?: string;
  nameRu?: string;
  description: string;
  icon: string;
  count: number;
  accent: string;
  isActive?: boolean;
  order?: number;
  color?: string;
}

export interface Review {
  id: string;
  bookId: string;
  userId: string | string[];
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  createdAt: string;
  isVerified?: boolean;
  likes?: number;
  dislikes?: number;
  likedBy?: string[];
  dislikedBy?: string[];
}

export interface Notification {
  id: string;
  userId: string | string[]; // Метавонад як userId ё массив бошад
  type: 'new_book' | 'discount' | 'review' | 'order_completed' | 'premium_expired';
  title: string;
  message: string;
  bookId?: string;
  categoryId?: string;
  reviewId?: string;
  isRead: boolean;
  createdAt: string;
  imageUrl?: string;
}

export interface Order {
  id: string;
  userId: string;
  books: Array<{
    bookId: string;
    price: number;
    discount: number;
  }>;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentMethod: string;
  createdAt: string;
  completedAt?: string;
}

export interface UserReadingProgress {
  currentPage: number;
  totalPages: number;
  lastReadAt: string;
  bookmarks: number[];
  highlights: any[];
}

export interface AppSettings {
  app: {
    version: string;
    maintenanceMode: boolean;
    minAppVersion: string;
    supportedLanguages: string[];
    defaultLanguage: string;
    currency: string;
    currencySymbol: string;
  };
  features: {
    audioBooks: boolean;
    pdfViewer: boolean;
    offlineReading: boolean;
    socialSharing: boolean;
    reviews: boolean;
    premium: boolean;
  };
  pricing: {
    premiumMonthly: number;
    premiumYearly: number;
    discountPercentage: number;
    freeBooksLimit: number;
  };
  content: {
    maxBookSize: number;
    allowedFormats: string[];
    maxCoverSize: number;
    allowedCoverFormats: string[];
  };
}


