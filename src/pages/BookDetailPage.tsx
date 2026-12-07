import { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchBookById, fetchBooks, trackBookView } from '../services/books';
import { fetchAuthorByName } from '../services/authors';
import { fetchCategories } from '../services/categories';
import { fetchSellerById } from '../services/sellers';
import { getPendingPayment, removePendingPayment } from '../services/orders';
import { fetchReviewsByBookId, addReview, toggleReviewLike, toggleReviewDislike, updateReview, deleteReview } from '../services/reviews';
import { PDFViewer } from '../components/book/PDFViewer';
import { EPUBViewer } from '../components/book/EPUBViewer';
import { AudioPlayerPage } from '../components/book/AudioPlayerPage';
import { PurchaseModal } from '../components/book/PurchaseModal';
import { useUserStore } from '../store/useUserStore';
import type { AudioChapter, Review } from '../types/book';
import { XMarkIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import telegramIcon from '../assets/telegram.webp';
import whatsappIcon from '../assets/whatsapp_icon.png';
import instagramIcon from '../assets/Instagram_icon.png';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  BookmarkIcon,
  SpeakerWaveIcon,
  DocumentArrowDownIcon,
  ShareIcon,
  HeartIcon,
  EyeIcon,
  ChevronRightIcon,
  LockClosedIcon,
  PlayIcon,
  EllipsisVerticalIcon,
  HandThumbUpIcon,
  HandThumbDownIcon
} from '@heroicons/react/24/outline';
import {
  BookmarkIcon as BookmarkSolidIcon
} from '@heroicons/react/24/solid';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { useConfirm } from '../components/ConfirmDialog';

export const BookDetailPage = () => {
  const confirm = useConfirm();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, toggleSaved } = useUserStore();
  const [showPDF, setShowPDF] = useState(false);
  const [showEPUB, setShowEPUB] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState<'audio' | 'info'>('audio');
  const [selectedChapter, setSelectedChapter] = useState<AudioChapter | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showFullAuthorDescription, setShowFullAuthorDescription] = useState(false);
  const [showPaymentConfirmationModal, setShowPaymentConfirmationModal] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<any>(null);
  const [showContactMethods, setShowContactMethods] = useState(false);
  const [showFullBookDescription, setShowFullBookDescription] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState('');
  const [editingRating, setEditingRating] = useState(5);
  const [isUpdatingReview, setIsUpdatingReview] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set());

  const {
    data: book,
    isLoading,
    error
  } = useQuery({
    queryKey: ['book', id],
    queryFn: () => fetchBookById(id!),
    enabled: !!id
  });

  const {
    data: allBooks = []
  } = useQuery({
    queryKey: ['books'],
    queryFn: fetchBooks
  });

  // Гирифтани маълумоти нависанда
  const {
    data: author
  } = useQuery({
    queryKey: ['author', book?.author],
    queryFn: () => fetchAuthorByName(book!.author),
    enabled: !!book?.author
  });

  // Гирифтани категорияҳо
  const {
    data: categories = []
  } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories
  });

  // Гирифтани маълумоти фурушанда (userId бо id дар Sellers муқоиса мешавад)
  // sellerId бояд дар қабл аз query муайян карда шавад, то hooks дар ҳамин тартиб иҷро шаванд
  const sellerId = useMemo(() => {
    return book?.sellerId || (book as any)?.userId;
  }, [book?.sellerId, (book as any)?.userId]);

  const {
    data: seller
  } = useQuery({
    queryKey: ['seller', sellerId],
    queryFn: () => fetchSellerById(sellerId!),
    enabled: !!sellerId
  });

  // Ҳисоб кардани шумораи китобҳои фурушанда
  const sellerBooksCount = useMemo(() => {
    if (!sellerId || !allBooks.length) return 0;
    return allBooks.filter(b => {
      const bookSellerId = b.sellerId || (b as any).userId;
      return bookSellerId === sellerId;
    }).length;
  }, [sellerId, allBooks]);

  // Китобҳои фурушанда (бояд пас аз query-и seller бошад)
  const sellerBooks = useMemo(() => {
    if (!sellerId || !allBooks.length) return [];
    return allBooks
      .filter(b => {
        const bookSellerId = b.sellerId || (b as any).userId;
        return bookSellerId === sellerId && b.id !== book?.id;
      })
      .slice(0, 10);
  }, [sellerId, allBooks, book?.id]);

  // Гирифтани шарҳҳо
  const {
    data: reviews = [],
    refetch: refetchReviews
  } = useQuery({
    queryKey: ['reviews', book?.id],
    queryFn: () => {
      console.log('Fetching reviews for bookId:', book!.id);
      return fetchReviewsByBookId(book!.id, 50);
    },
    enabled: !!book?.id
  });

  // Debug: санҷидани шарҳҳо
  useEffect(() => {
    if (book?.id) {
      console.log('Book ID:', book.id);
      console.log('Reviews:', reviews);
      console.log('Reviews count:', reviews.length);
    }
  }, [book?.id, reviews]);

  // Санҷидани харида шудани китоб ё ройгон будани он
  const isFreeBook = book?.isFree || book?.price === 0;
  const isPurchased = user?.purchasedBooks?.includes(book?.id || '') || false;
  // Дастрас: харида шуда ё ройгон (нарх 0)
  const hasAccess = Boolean(isPurchased || isFreeBook);

  // Санҷидани забони китоб
  const isRussianBook = book?.language?.toLowerCase() === 'ru' || book?.language?.toLowerCase() === 'русский';

  // Тарҷумаҳои забони русӣ
  const translations = {
    author: isRussianBook ? 'Автор:' : 'Нависанда:',
    description: isRussianBook ? 'Описание' : 'Тавсиф',
    additionalInfo: isRussianBook ? 'Дополнительная информация' : 'Маълумоти иловагӣ',
    language: isRussianBook ? 'Язык:' : 'Забон:',
    pages: isRussianBook ? 'Страницы:' : 'Саҳифаҳо:',
    yearPublished: isRussianBook ? 'Год издания:' : 'Соли нашр:',
    readers: isRussianBook ? 'Читатели:' : 'Хонандагон:',
    downloads: isRussianBook ? 'Загрузки:' : 'Боргириҳо:',
    updated: isRussianBook ? 'Обновлено:' : 'Навсозӣ:',
    publisher: isRussianBook ? 'Издательство:' : 'Нашриёт:',
    tags: isRussianBook ? 'Теги' : 'Тегҳо',
    otherBooks: isRussianBook ? 'ДРУГИЕ КНИГИ АВТОРА:' : 'ДИГАР КИТОБҲОИ НАВИСАНДА:',
    seller: isRussianBook ? 'Продавец:' : 'Фурӯшанда:',
    buy: isRussianBook ? 'Купить' : 'Харидан',
    read: isRussianBook ? 'Читать книгу' : 'Хониши китоб',
    save: isRussianBook ? 'Сохранить' : 'Нигоҳ доштан',
    share: isRussianBook ? 'Поделиться' : 'Мубодила',
    audio: isRussianBook ? 'Аудио' : 'Аудио',
    info: isRussianBook ? 'Информация' : 'Маълумот',
    audioChapters: isRussianBook ? 'Аудио главы' : 'Бобҳои аудио',
    liked: isRussianBook ? 'Нравится' : 'Писанд',
    category: isRussianBook ? 'Категория' : 'Категория',
    price: isRussianBook ? 'Цена' : 'Нарх',
    readBook: isRussianBook ? 'Читать' : 'Хондан',
    more: isRussianBook ? 'Больше...' : 'Бештар...',
    less: isRussianBook ? 'Меньше...' : 'Камтар...',
    fullAuthorInfo: isRussianBook ? 'Полная информация об авторе' : 'Маълумоти пурраи нависанда',
    viewAll: isRussianBook ? 'Посмотреть все' : 'Ҳама...',
    otherBooksTitle: isRussianBook ? 'Другие книги' : 'Дигар китобҳои нависанда',
    formatNotAvailable: isRussianBook ? 'Формат недоступен' : 'Формат дастрас нест',
    loading: isRussianBook ? 'Загрузка книги...' : 'Боркунии китоб...',
    bookNotFound: isRussianBook ? 'Книга не найдена' : 'Китоб ёфт нашуд',
    backToCatalog: isRussianBook ? 'Вернуться в каталог' : 'Бозгашт ба каталог',
    paymentConfirmation: isRussianBook ? 'Подтверждение оплаты' : 'Санҷидани пардохт',
    didYouPay: isRussianBook ? 'Вы оплатили стоимость книги?' : 'Оё шумо маблағи китобро пардохт кардед?',
    ifPaidMessage: isRussianBook ? 'Если вы оплатили стоимость книги, но книга не стала доступной, обязательно напишите нам, и мы предоставим вам доступ к полной версии книги при первой возможности.' : 'Агар маблағи китобро пардохт кардед вале китоб дастрас нагардид ҳатман ба мо нависед мо дар аввалин фурсат ба Шумо дар қисми пурраи китоб дастрасӣ медиҳем.',
    notPaid: isRussianBook ? 'Не оплатил' : 'Пардохт накардам',
    paid: isRussianBook ? 'Оплатил' : 'Пардохт кардам',
    checkingPayment: isRussianBook ? 'Проверка оплаты' : 'Санҷидани пардохт',
    pendingPaymentRemoved: isRussianBook ? 'Ожидающий платеж удален' : 'Пардохти интизорӣ нест карда шуд',
    errorRemovingPayment: isRussianBook ? 'Ошибка при удалении ожидающего платежа' : 'Хатогӣ дар нест кардани пардохти интизорӣ',
    chapterLocked: isRussianBook ? 'Эта глава станет доступной после покупки книги' : 'Ин боб пас аз харидани китоб дастрас мегардад',
    pleaseLogin: isRussianBook ? 'Пожалуйста, сначала войдите' : 'Лутфан аввал ворид шавед',
    removedFromList: isRussianBook ? 'Удалено из списка' : 'Аз рӯйхат хориҷ шуд',
    addedToList: isRussianBook ? 'Добавлено в список' : 'Ба рӯйхати ман илова шуд',
    shared: isRussianBook ? 'Успешно поделились' : 'Бо муваффақият мубодила карда шуд',
    linkCopied: isRussianBook ? 'Ссылка скопирована' : 'Пайванд нусхабардорӣ шуд',
    purchased: isRussianBook ? 'Куплено' : 'Харидшуда',
    editReview: isRussianBook ? 'Редактировать' : 'Таҳрир',
    deleteReview: isRussianBook ? 'Удалить' : 'Нест кардан',
    saveChanges: isRussianBook ? 'Сохранить' : 'Захира кардан',
    cancelEdit: isRussianBook ? 'Отменить' : 'Бекор кардан',
    deleteConfirm: isRussianBook ? 'Удалить этот отзыв?' : 'Ин шарҳро нест мекунед?',
    reviews: isRussianBook ? 'Отзывы' : 'Шарҳҳо',
    writeReview: isRussianBook ? 'Написать отзыв' : 'Навиштани шарҳ',
    yourRating: isRussianBook ? 'Ваша оценка' : 'Баҳои шумо',
    yourComment: isRussianBook ? 'Ваш комментарий' : 'Шарҳи шумо',
    submitReview: isRussianBook ? 'Отправить отзыв' : 'Фиристодани шарҳ',
    cancel: isRussianBook ? 'Отмена' : 'Бекор кардан',
    noReviews: isRussianBook ? 'Пока нет отзывов' : 'Ҳанӯз шарҳ нест',
    verified: isRussianBook ? 'Проверено' : 'Таъйидшуда',
    helpful: isRussianBook ? 'Полезно' : 'Муфид'
  };

  // Маълумоти нависанда бо забони мувофиқ
  const authorName = isRussianBook && author?.nameRu ? author.nameRu : (author?.name || book?.author || '');
  const authorBio = isRussianBook && author?.bioRu ? author.bioRu : (author?.bio || '');

  // Номи категория бо забони мувофиқ
  const categoryName = (() => {
    if (!book?.category) return '';
    const category = categories.find(cat => 
      cat.name === book.category || 
      cat.nameEn === book.category || 
      cat.nameRu === book.category
    );
    if (category) {
      if (isRussianBook && category.nameRu) {
        return category.nameRu;
      }
      return category.name || book.category;
    }
    return book.category;
  })();

  useEffect(() => {
    if (user && book) {
      setIsLiked(user.savedBooks.includes(book.id));
    }
  }, [user, book]);

  // Санҷидани pending payment
  useEffect(() => {
    const checkPendingPayment = async () => {
      if (user && book && !isPurchased) {
        try {
          const payment = await getPendingPayment(user.id, book.id);
          if (payment) {
            setPendingPayment(payment);
            setShowPaymentConfirmationModal(true);
          }
        } catch (error) {
          console.error('Error checking pending payment:', error);
        }
      }
    };
    
    checkPendingPayment();
  }, [user, book, isPurchased]);

  // Зиёд кардани шумораи хонандагон ҳангоми кушодани саҳифа
  useEffect(() => {
    if (book?.id) {
      trackBookView(user?.id || null, book.id);
    }
  }, [book?.id, user?.id]);

  const handleSave = () => {
    if (!book) return;
    toggleSaved(book.id);
    toast.success(isLiked ? translations.removedFromList : translations.addedToList);
    setIsLiked(!isLiked);
  };

  const handleShare = async () => {
    if (!book) return;
    const url = window.location.href;
    try {
      await navigator.share({
        title: book.title,
        text: book.description,
        url
      });
      toast.success(translations.shared);
    } catch (err) {
      navigator.clipboard.writeText(url);
      toast.success(translations.linkCopied);
    }
  };

  const handlePaymentConfirmed = async () => {
    if (!user || !book || !pendingPayment) return;
    
    // Кушодани блоки "Фиристодани чек ба:"
    setShowContactMethods(true);
  };

  const handlePaymentNotConfirmed = async () => {
    if (!user || !book) return;
    
    try {
      await removePendingPayment(user.id, book.id);
      setPendingPayment(null);
      setShowPaymentConfirmationModal(false);
      toast.success(translations.pendingPaymentRemoved);
    } catch (error) {
      console.error('Error removing pending payment:', error);
      toast.error(translations.errorRemovingPayment);
    }
  };

  const handleSubmitReview = async () => {
    if (!user || !book) {
      toast.error(translations.pleaseLogin);
      navigate('/profile');
      return;
    }

    if (!reviewComment.trim()) {
      toast.error(isRussianBook ? 'Пожалуйста, введите комментарий' : 'Лутфан шарҳро ворид кунед');
      return;
    }

    setIsSubmittingReview(true);
    try {
      await addReview(
        book.id,
        user.id,
        user.name || 'Корбари номаълум',
        user.avatar || '',
        reviewRating,
        reviewComment.trim()
      );
      toast.success(isRussianBook ? 'Отзыв успешно добавлен' : 'Шарҳ бо муваффақият илова шуд');
      setReviewComment('');
      setReviewRating(5);
      setShowReviewForm(false);
      refetchReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error(isRussianBook ? 'Ошибка при добавлении отзыва' : 'Хатогӣ дар илова кардани шарҳ');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleStartEditReview = (review: Review) => {
    setEditingReviewId(review.id);
    setEditingComment(review.comment);
    setEditingRating(review.rating);
  };

  const handleCancelEditReview = () => {
    setEditingReviewId(null);
    setEditingComment('');
    setEditingRating(5);
  };

  const handleUpdateReviewSubmit = async () => {
    if (!user) {
      toast.error(translations.pleaseLogin);
      navigate('/profile');
      return;
    }

    if (!editingReviewId || !editingComment.trim()) {
      toast.error(isRussianBook ? 'Пожалуйста, введите комментарий' : 'Лутфан шарҳро ворид кунед');
      return;
    }

    setIsUpdatingReview(true);
    try {
      await updateReview(editingReviewId, user.id, {
        comment: editingComment.trim(),
        rating: editingRating
      });
      toast.success(isRussianBook ? 'Отзыв обновлен' : 'Шарҳ навсозӣ шуд');
      handleCancelEditReview();
      refetchReviews();
    } catch (error: any) {
      console.error('Error updating review:', error);
      toast.error(error?.message || (isRussianBook ? 'Ошибка при обновлении отзыва' : 'Хатогӣ дар навсозии шарҳ'));
    } finally {
      setIsUpdatingReview(false);
    }
  };

  const handleDeleteReviewClick = async (reviewId: string) => {
    if (!user) {
      toast.error(translations.pleaseLogin);
      navigate('/profile');
      return;
    }

    const confirmed = await confirm({
      title: isRussianBook ? 'Удаление отзыва' : 'Нест кардани шарҳ',
      message: translations.deleteConfirm,
      confirmText: isRussianBook ? 'Удалить' : 'Нест кардан',
      cancelText: isRussianBook ? 'Отмена' : 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await deleteReview(reviewId, user.id);
      if (editingReviewId === reviewId) {
        handleCancelEditReview();
      }
      toast.success(isRussianBook ? 'Отзыв удален' : 'Шарҳ нест карда шуд');
      refetchReviews();
    } catch (error: any) {
      console.error('Error deleting review:', error);
      toast.error(error?.message || (isRussianBook ? 'Ошибка при удалении отзыва' : 'Хатогӣ дар нест кардани шарҳ'));
    }
  };



  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-brand-600"></div>
          <p className="mt-4 text-slate-600">{translations.loading}</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900">{translations.bookNotFound}</p>
          <button
            onClick={() => navigate('/catalog')}
            className="mt-4 rounded-lg bg-brand-600 px-6 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
          >
            {translations.backToCatalog}
          </button>
        </div>
      </div>
    );
  }

  // Гирифтани URL: агар харида шуда бошад ё ройгон бошад, fullUrl, агар не - demoUrl (10%)
  const fileUrl = hasAccess ? (book.fullUrl || book.demoUrl) : (book.demoUrl || book.fullUrl);
  const pdfUrl = book.format === 'pdf' && fileUrl ? fileUrl : null;
  const epubUrl = book.format === 'epub' && fileUrl ? fileUrl : null;
  const hasAudioContent = Boolean(book.hasAudio && book.audioChapters && book.audioChapters.length > 0);

  // Debugging
  console.log('Book format:', book.format);
  console.log('File URL:', fileUrl);
  console.log('PDF URL:', pdfUrl);
  console.log('EPUB URL:', epubUrl);

  // Китобҳои нависанда
  const authorBooks = allBooks
    .filter((b) => b.id !== book?.id && b.author === book?.author)
    .slice(0, 10);

  // Китобҳои категория
  const categoryBooks = allBooks
    .filter((b) => b.id !== book?.id && b.category === book?.category)
    .slice(0, 10);

  // Формат кардани вақт (HH:MM:SS / MM:SS)
  const formatDuration = (seconds: number): string => {
    const totalSeconds = Math.max(0, Math.floor(seconds || 0));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const pad = (value: number) => value.toString().padStart(2, '0');

    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
    }

    return `${pad(minutes)}:${pad(secs)}`;
  };

  // Формат кардани ҳаҷм
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} Б`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {showPDF && pdfUrl && (
        <PDFViewer 
          url={pdfUrl} 
          onClose={() => setShowPDF(false)}
          title={book.title}
          isPurchased={hasAccess}
          bookId={book.id}
          bookPrice={book.price}
          onPurchaseRequest={() => setShowPurchaseModal(true)}
        />
      )}

      {showEPUB && epubUrl && (
        <EPUBViewer 
          url={epubUrl} 
          onClose={() => setShowEPUB(false)}
          title={book.title}
          author={book.author}
          isPurchased={hasAccess}
          bookId={book.id}
          bookPrice={book.price}
          onPurchaseRequest={() => setShowPurchaseModal(true)}
        />
      )}

      {selectedChapter && book.audioChapters && (
        <AudioPlayerPage
          chapter={selectedChapter}
          bookTitle={book.title}
          bookAuthor={book.author}
          bookCoverUrl={book.coverUrl}
          chapters={book.audioChapters}
          currentChapterIndex={book.audioChapters.findIndex(ch => ch.id === selectedChapter.id)}
          onClose={() => setSelectedChapter(null)}
          onChapterChange={(newChapter) => {
            setSelectedChapter(newChapter);
          }}
          isPurchased={hasAccess}
        />
      )}

      {book && (
        <PurchaseModal
          isOpen={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          bookId={book.id}
          bookTitle={book.title}
          bookPrice={book.price}
          bookAuthor={book.author}
          discountText={book.discountText}
          seller={seller}
        />
      )}

      {/* Модали санҷидани пардохт */}
      {showPaymentConfirmationModal && pendingPayment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full ml-4 mr-0 overflow-hidden border border-white/10">
            {/* Header */}
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">{translations.checkingPayment}</h2>
              <button
                onClick={() => setShowPaymentConfirmationModal(false)}
                className="p-1 rounded-full hover:bg-white/20 transition"
              >
                <XMarkIcon className="h-6 w-6 text-white" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 bg-slate-950 max-h-[70vh] overflow-y-auto payment-methods-content" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <style>{`
                .payment-methods-content::-webkit-scrollbar {
                  display: none !important;
                }
                .payment-methods-content {
                  scrollbar-width: none !important;
                  -ms-overflow-style: none !important;
                }
              `}</style>
              {!showContactMethods ? (
                <>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-white mb-2">
                      {translations.didYouPay}
                    </p>
                    <p className="text-sm text-slate-400">
                      <span className="text-white font-medium">{translations.ifPaidMessage}</span>
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handlePaymentNotConfirmed}
                      className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 transition"
                    >
                      {translations.notPaid}
                    </button>
                    <button
                      onClick={handlePaymentConfirmed}
                      className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold shadow-lg shadow-green-500/50 hover:shadow-xl transition flex items-center justify-center gap-2"
                    >
                      <ChatBubbleLeftRightIcon className="h-5 w-5" />
                      {translations.paid}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Усулҳои фиристодани чек */}
                  {(seller?.contactInfo?.telegram || seller?.contactInfo?.whatsapp || seller?.contactInfo?.instagram) && (
                    <div className="space-y-3">
                      <h3 className="text-base font-semibold text-white">Фиристодани чек ба:</h3>
                      
                      <div className="space-y-2">
                        {seller?.contactInfo?.telegram && (
                          <div 
                            onClick={() => {
                              if (!seller?.contactInfo?.telegram) return;
                              const message = `Салом! Ман "${user?.name || 'Истифодабаранда'}" маблағи китоби "${book.title}"-ро бо "${pendingPayment.paymentMethod}" пардохт кардам ва мехоҳам дастраси ба онро пайдо кунам. Лутфан дастрасиро фаъол кунед.`;
                              const telegramUrl = `https://t.me/${seller.contactInfo.telegram.replace('@', '')}?text=${encodeURIComponent(message)}`;
                              window.open(telegramUrl, '_blank');
                            }}
                            className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-white mb-1">Телеграм</p>
                                <p className="text-xs text-slate-400">{seller.contactInfo.telegram}</p>
                              </div>
                              <div className="p-2 rounded-lg bg-blue-600 flex items-center justify-center">
                                <img src={telegramIcon} alt="Telegram" className="h-5 w-5" />
                              </div>
                            </div>
                          </div>
                        )}

                        {seller?.contactInfo?.whatsapp && (
                          <div 
                            onClick={() => {
                              if (!seller?.contactInfo?.whatsapp) return;
                              const message = `Салом! Ман "${user?.name || 'Истифодабаранда'}" маблағи китоби "${book.title}"-ро бо "${pendingPayment.paymentMethod}" пардохт кардам ва мехоҳам дастраси ба онро пайдо кунам. Лутфан дастрасиро фаъол кунед.`;
                              const whatsappUrl = `https://wa.me/${seller.contactInfo.whatsapp.replace('+', '').replace(/\s/g, '')}?text=${encodeURIComponent(message)}`;
                              window.open(whatsappUrl, '_blank');
                            }}
                            className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-white mb-1">WhatsApp</p>
                                <p className="text-xs text-slate-400">{seller.contactInfo.whatsapp}</p>
                              </div>
                              <div className="p-2 rounded-lg bg-green-600 flex items-center justify-center">
                                <img src={whatsappIcon} alt="WhatsApp" className="h-5 w-5" />
                              </div>
                            </div>
                          </div>
                        )}

                        {seller?.contactInfo?.instagram && (
                          <div 
                            onClick={() => {
                              if (!seller?.contactInfo?.instagram) return;
                              window.open(`https://instagram.com/${seller.contactInfo.instagram.replace('@', '')}`, '_blank');
                            }}
                            className="p-4 bg-slate-800/50 border border-white/10 rounded-xl cursor-pointer hover:bg-slate-800/70 transition"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-white mb-1">Инстаграм</p>
                                <p className="text-xs text-slate-400">{seller.contactInfo.instagram}</p>
                              </div>
                              <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                                <img src={instagramIcon} alt="Instagram" className="h-5 w-5" />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => {
                        setShowContactMethods(false);
                        setShowPaymentConfirmationModal(false);
                      }}
                      className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 transition"
                    >
                      Фаҳмидам
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg">
        <div className="flex items-center justify-between pl-4 pr-0 py-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-white/10 transition"
          >
            <ArrowLeftIcon className="h-5 w-5 text-white" />
          </button>
          <h1 className="text-base font-semibold text-white line-clamp-1 flex-1 text-center pl-4 pr-0">
            {book.title}
          </h1>
          <div className="relative">
          <button
              onClick={() => setShowContextMenu(!showContextMenu)}
            className="p-2 rounded-full hover:bg-white/10 transition"
          >
              <EllipsisVerticalIcon className="h-5 w-5 text-white" />
            </button>
            
            {/* Context Menu */}
            {showContextMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowContextMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-slate-800 border border-white/10 shadow-2xl z-50 overflow-hidden">
                  <button
                    onClick={() => {
                      handleShare();
                      setShowContextMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-white hover:bg-slate-700/50 transition"
                  >
                    <ShareIcon className="h-5 w-5 text-slate-300" />
                    <span className="text-sm font-medium">{translations.share}</span>
                  </button>
                  <button
                    onClick={() => {
                      handleSave();
                      setShowContextMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-white hover:bg-slate-700/50 transition"
                  >
                    {isLiked ? (
                      <BookmarkSolidIcon className="h-5 w-5 text-purple-400" />
                    ) : (
                      <BookmarkIcon className="h-5 w-5 text-slate-300" />
                    )}
                    <span className="text-sm font-medium">{translations.save}</span>
          </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:block border-b border-white/10 bg-slate-950/80 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            <ArrowLeftIcon className="h-5 w-5" />
              
          </button>
              {book && (
                <span className="text-lg font-semibold text-white">
                  {book.title}
                </span>
              )}
            </div>
            {/* Tab Navigation - Only for PDF + Audio books */}
            {hasAudioContent && (
              <div className="flex">
                <button
                  onClick={() => setActiveTab('audio')}
                  className={classNames(
                    'px-8 py-3 text-base font-semibold transition',
                    activeTab === 'audio'
                      ? 'text-white border-b-2 border-purple-500'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  {translations.audio}
                </button>
                <button
                  onClick={() => setActiveTab('info')}
                  className={classNames(
                    'px-8 py-3 text-base font-semibold transition',
                    activeTab === 'info'
                      ? 'text-white border-b-2 border-purple-500'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  {translations.info}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Mobile Version */}
        <div className="md:hidden space-y-6">
          {/* Book Overview Section */}
          <div className="space-y-4">
            {/* Book Cover - Smaller */}
            <div className="flex justify-center">
              <div className="relative">
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="h-48 w-32 object-cover rounded-xl shadow-2xl"
                />
                {book.hasAudio && (
                  <div className="absolute -top-2 -right-2 flex items-center gap-1 rounded-full bg-purple-600 px-2 py-1">
                    <SpeakerWaveIcon className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Title and Author */}
            <div className="text-center">
              <h1 className="text-xl font-bold text-white mb-2">{book.title}</h1>
              <p className="text-base text-cyan-400 mb-4">{book.author}</p>
            </div>

            {/* Category and Price */}
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-800/50 border border-white/10">
              <div>
                <p className="text-xs text-slate-400 mb-1">{translations.category}</p>
                <p className="text-sm font-semibold text-cyan-400">{categoryName}</p>
              </div>
              <div className="text-right">
                {isFreeBook ? (
                  <>
                    <p className="text-xs text-slate-400 mb-1">{translations.price}</p>
                    <p className="text-lg font-bold text-green-400">Ройгон</p>
                  </>
                ) : book.price > 0 ? (
                  <>
                  {isPurchased ? (
                    <>
                      <p className="text-xs text-slate-400 mb-1">{translations.price}</p>
                      <p className="text-lg font-bold text-green-400">{translations.purchased}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-slate-400 mb-1">{translations.price}</p>
                <p className="text-lg font-bold text-white">{book.price.toFixed(0)} смн</p>
                    </>
                  )}
                  </>
                ) : null}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {isPurchased && fileUrl && (book.format === 'pdf' || book.format === 'epub') && (
                  <button
                  onClick={() => {
                    if (book.format === 'epub') {
                      setShowEPUB(true);
                    } else if (book.format === 'pdf') {
                      setShowPDF(true);
                    }
                  }}
                  className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition"
                >
                  {translations.readBook}
                  </button>
              )}
              {book.price > 0 && !isPurchased && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      if (!user) {
                        toast.error(translations.pleaseLogin);
                        navigate('/profile');
                        return;
                      }
                      setShowPurchaseModal(true);
                    }}
                    className="rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 py-3 text-sm font-semibold text-white shadow-lg shadow-yellow-500/50 hover:shadow-xl transition"
                  >
                    {translations.buy}
                  </button>
                        {fileUrl && (book.format === 'pdf' || book.format === 'epub') && (
                          <button
                            onClick={() => {
                              if (book.format === 'epub') {
                                setShowEPUB(true);
                              } else if (book.format === 'pdf') {
                                setShowPDF(true);
                              }
                            }}
                            className="rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition"
                          >
                      {translations.readBook}
                          </button>
                        )}
              </div>
              )}
            </div>
          </div>

          {/* Tab Navigation - Only when audio content exists */}
          {hasAudioContent && (
            <div className="sticky top-16 z-20 bg-slate-950/95 backdrop-blur-lg border-b border-white/10">
              <div className="flex">
                <button
                  onClick={() => setActiveTab('audio')}
                  className={classNames(
                    'flex-1 py-3 text-sm font-semibold transition',
                    activeTab === 'audio'
                      ? 'text-white border-b-2 border-purple-500'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  {translations.audio}
                </button>
                <button
                  onClick={() => setActiveTab('info')}
                  className={classNames(
                    'flex-1 py-3 text-sm font-semibold transition',
                    activeTab === 'info'
                      ? 'text-white border-b-2 border-purple-500'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  {translations.info}
                </button>
              </div>
            </div>
          )}

          {/* Audio Tab Content */}
          {hasAudioContent && activeTab === 'audio' && (
            <div className="space-y-4">
              {book.audioChapters && book.audioChapters.length > 0 && (
                <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/40 border border-purple-500/20 p-4 shadow-lg shadow-purple-500/10">
                  <div className="flex items-center gap-2 mb-4">
                    {/* <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30">
                      <SpeakerWaveIcon className="h-5 w-5 text-purple-400" />
                    </div> */}
                    {/* <h2 className="text-base font-bold text-white">Бобҳои аудио</h2> */}
                  </div>
                  <div className="space-y-3">
                    {book.audioChapters.map((chapter) => {
                      const isChapterAccessible = hasAccess || chapter.isFreePreview !== false;
                      return (
                      <div
                        key={chapter.id}
                        onClick={async () => {
                          if (isChapterAccessible) {
                            // Pause current audio if playing
                            const currentAudio = document.querySelector('audio');
                            if (currentAudio && !currentAudio.paused) {
                              currentAudio.pause();
                            }
                            setSelectedChapter(chapter);
                          } else {
                            toast.error(translations.chapterLocked, {
                              duration: 4000,
                              icon: '🔒',
                            });
                          }
                        }}
                        className={classNames(
                          'rounded-xl bg-gradient-to-br from-slate-900/90 to-slate-800/70 border p-4 transition-all cursor-pointer active:scale-[0.98] relative overflow-hidden',
                          isChapterAccessible
                            ? 'border-white/10 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20'
                            : 'border-yellow-500/30 hover:border-yellow-500/50 hover:shadow-lg hover:shadow-yellow-500/20 opacity-80'
                        )}
                      >
                        {/* Play Icon for free chapters, Lock Icon for locked chapters */}
                        {isPurchased ? (
                          <div className="absolute top-3 right-3 p-1.5 rounded-full bg-green-500/20 border border-green-500/30">
                            <PlayIcon className="h-4 w-4 text-green-400" />
                          </div>
                        ) : chapter.isFreePreview === true ? (
                          <div className="absolute top-3 right-3 p-1.5 rounded-full bg-green-500/20 border border-green-500/30">
                            <PlayIcon className="h-4 w-4 text-green-400" />
                          </div>
                        ) : chapter.isFreePreview === false ? (
                          <div className="absolute top-3 right-3 p-1.5 rounded-full bg-yellow-500/20 border border-yellow-500/30">
                            <LockClosedIcon className="h-4 w-4 text-yellow-400" />
                          </div>
                        ) : null}
                        
                        <div className="flex items-start justify-between mb-3 pr-8">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base font-bold text-white mb-1.5 leading-tight line-clamp-2">
                              {chapter.title}
                            </h3>
                            {chapter.subTitle && (
                              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                                {chapter.subTitle}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-300 mt-3 pt-3 border-t border-white/10">
                          <div className="flex items-center gap-1.5">
                            <svg className="h-4 w-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">{formatDuration(chapter.duration)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <svg className="h-4 w-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                            </svg>
                            <span className="font-medium">{formatFileSize(chapter.fileSize)}</span>
                          </div>
                        </div>
                      </div>
                    );
                    })}
                  </div>
                </div>
              )}

              {/* Author Section */}
              <div>
                <h2 className="text-sm font-bold text-white uppercase mb-3">{translations.author}</h2>
                {author ? (
                  <div className="rounded-xl bg-slate-800/50 p-3">
                    <div className="flex items-center gap-3 mb-3">
                      {author.photo ? (
                        <img
                          src={author.photo}
                          alt={authorName}
                          className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-lg">
                            {authorName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-semibold text-cyan-400">{authorName}</p>
                      </div>
                    </div>
                    {authorBio && (
                      <div className="mt-3">
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                          {authorBio}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={`/catalog?author=${encodeURIComponent(book.author)}`}
                    className="flex items-center gap-3 rounded-xl bg-slate-800/50 p-3 hover:bg-slate-800/70 transition"
                  >
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {book.author.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold text-cyan-400">{book.author}</p>
                      <p className="text-xs text-slate-400 line-clamp-1">{translations.fullAuthorInfo}</p>
                    </div>
                    <ChevronRightIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
                  </Link>
                )}
              </div>

              {/* Other Books by Author */}
              {authorBooks.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold text-white uppercase mb-3">{translations.otherBooks}</h2>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {authorBooks.map((authorBook) => (
                      <Link
                        key={authorBook.id}
                        to={`/book/${authorBook.id}`}
                        className="flex-shrink-0 w-12"
                      >
                        <div className="relative">
                          <img
                            src={authorBook.coverUrl}
                            alt={authorBook.title}
                            className="h-36 w-24 object-cover rounded-lg shadow-xl mb-2"
                          />
                          <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <div
                                key={i}
                                className={`h-2.5 w-2.5 rounded-full ${
                                  i < Math.round(authorBook.rating) ? 'bg-yellow-400' : 'bg-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <h3 className="text-xs font-semibold text-white mb-0.5 line-clamp-2 leading-tight">{authorBook.title}</h3>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Info Tab Content */}
          {(!hasAudioContent || activeTab === 'info') && (
            <div className="space-y-8">
              {/* Description Section */}
              {book.description && (
                <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
                  <h2 className="text-base font-semibold text-white mb-3">{translations.description}</h2>
                  <div className="relative">
                    {!showFullBookDescription ? (
                      <>
                        <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                          {book.description}
                        </p>
                        <div className="absolute bottom-0 right-0 bg-slate-800/50 pl-2">
                          <button
                            onClick={() => setShowFullBookDescription(true)}
                            className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                          >
                            {translations.more}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {book.description}
                        </p>
                        <button
                          onClick={() => setShowFullBookDescription(false)}
                          className="mt-2 text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                        >
                          {translations.less}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Additional Info */}
              {(book.language || book.pageCount || book.yearPublished || book.readers || book.downloads || book.liked) && (
                <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
                  <h2 className="text-base font-semibold text-white mb-3">{translations.additionalInfo}</h2>
                  
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="flex flex-col items-center gap-2 rounded-xl bg-slate-800/50 border border-white/10 p-3">
                      <HeartIcon className="h-6 w-6 text-pink-400" />
                      <span className="text-xs text-slate-400">{translations.liked}</span>
                      <span className="text-sm font-semibold text-white">{book.liked || 0}</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 rounded-xl bg-slate-800/50 border border-white/10 p-3">
                      <DocumentArrowDownIcon className="h-6 w-6 text-purple-400" />
                      <span className="text-xs text-slate-400">{translations.downloads}</span>
                      <span className="text-sm font-semibold text-white">{book.downloads}</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 rounded-xl bg-slate-800/50 border border-white/10 p-3">
                      <EyeIcon className="h-6 w-6 text-cyan-400" />
                      <span className="text-xs text-slate-400">{translations.readers}</span>
                      <span className="text-sm font-semibold text-white">{book.readers}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    {book.language && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">{translations.language}</span>
                        <span className="text-white font-medium">{book.language.toUpperCase()}</span>
                      </div>
                    )}
                    {book.pageCount && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">{translations.pages}</span>
                        <span className="text-white font-medium">{book.pageCount}</span>
                      </div>
                    )}
                    {book.yearPublished && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">{translations.yearPublished}</span>
                        <span className="text-white font-medium">{book.yearPublished}</span>
                      </div>
                    )}
                    {book.updatedAt && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">{translations.updated}</span>
                        <span className="text-white font-medium">{dayjs(book.updatedAt).format('DD MMM YYYY')}</span>
                      </div>
                    )}
                  </div>
                </div>
          )}

          {/* Author Section */}
          <div>
                <h2 className="text-sm font-bold text-white uppercase mb-3">{translations.author}</h2>
                {author ? (
                  <div className="rounded-xl bg-slate-800/50 p-3">
                    <div className="flex items-center gap-3 mb-3">
                      {author.photo ? (
                        <img
                          src={author.photo}
                          alt={authorName}
                          className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-lg">
                            {authorName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-semibold text-cyan-400">{authorName}</p>
                      </div>
                    </div>
                    {authorBio && (
                      <div className="mt-3">
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                          {authorBio}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
            <Link
              to={`/catalog?author=${encodeURIComponent(book.author)}`}
              className="flex items-center gap-3 rounded-xl bg-slate-800/50 p-3 hover:bg-slate-800/70 transition"
            >
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-lg">
                  {book.author.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-cyan-400">{book.author}</p>
                      <p className="text-xs text-slate-400 line-clamp-1">{translations.fullAuthorInfo}</p>
              </div>
              <ChevronRightIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
            </Link>
                )}
          </div>

          {/* Other Books by Author */}
          {authorBooks.length > 0 && (
            <div>
                  <h2 className="text-sm font-bold text-white uppercase mb-3">{translations.otherBooks}</h2>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {authorBooks.map((authorBook) => (
                  <Link
                    key={authorBook.id}
                    to={`/book/${authorBook.id}`}
                    className="flex-shrink-0 w-24"
                  >
                    <div className="relative">
                      <img
                        src={authorBook.coverUrl}
                        alt={authorBook.title}
                        className="h-36 w-24 object-cover rounded-lg shadow-xl mb-2"
                      />
                      <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-2.5 w-2.5 rounded-full ${
                              i < Math.round(authorBook.rating) ? 'bg-yellow-400' : 'bg-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="text-xs font-semibold text-white mb-0.5 line-clamp-2 leading-tight">{authorBook.title}</h3>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Seller Section - Mobile */}
          {seller && (
            <div className="mt-6">
              <h2 className="text-sm font-bold text-white uppercase mb-3">{translations.seller}</h2>
              <div className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
                <div className="flex items-center gap-3 mb-3">
                  {seller.companyLogoUrl ? (
                    <img
                      src={seller.companyLogoUrl}
                      alt={seller.companyName || seller.displayName || 'Фурушанда'}
                      className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {(seller.companyName || seller.displayName || 'Ф').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-cyan-400">
                      {seller.companyName || seller.displayName || 'Фурушанда'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {sellerBooksCount} {isRussianBook ? 'книг' : 'китоб'}
                    </p>
                  </div>
                </div>
                {seller.companyDescription && (
                  <div className="mt-3">
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {seller.companyDescription}
                    </p>
                  </div>
                )}
                {seller.companyWebsite && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <span className="text-slate-400">Вебсайт:</span>
                      <a
                        href={seller.companyWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 transition"
                      >
                        {seller.companyWebsite}
                      </a>
                    </div>
                  </div>
                )}
                {seller.companyAddress && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <p className="text-xs text-slate-400">
                      {isRussianBook ? 'Адрес:' : 'Адрес:'} <span className="text-white">{seller.companyAddress}</span>
                    </p>
                  </div>
                )}
                {/* Китобҳои фурушанда - Mobile */}
                {sellerBooks.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <h3 className="text-sm font-bold text-white uppercase mb-3">
                      {isRussianBook ? 'Книги продавца' : 'Китобҳои фурушанда'}
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                      {sellerBooks.map((sellerBook) => (
                        <Link
                          key={sellerBook.id}
                          to={`/book/${sellerBook.id}`}
                          className="flex-shrink-0 w-24"
                        >
                          <div className="relative">
                            <img
                              src={sellerBook.coverUrl}
                              alt={sellerBook.title}
                              className="h-36 w-24 object-cover rounded-lg shadow-xl mb-2"
                            />
                            <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <div
                                  key={i}
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    i < Math.round(sellerBook.rating) ? 'bg-yellow-400' : 'bg-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <h3 className="text-xs font-semibold text-white mb-0.5 line-clamp-2 leading-tight">{sellerBook.title}</h3>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Other Books by Category */}
          {categoryBooks.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-bold text-white uppercase mb-3">
                {isRussianBook ? 'Другие книги этой категории' : 'Дигар китобҳои ин категория'}
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {categoryBooks.map((categoryBook) => (
                  <Link
                    key={categoryBook.id}
                    to={`/book/${categoryBook.id}`}
                    className="flex-shrink-0 w-24"
                  >
                    <div className="relative">
                      <img
                        src={categoryBook.coverUrl}
                        alt={categoryBook.title}
                        className="h-36 w-24 object-cover rounded-lg shadow-xl mb-2"
                      />
                      <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-2.5 w-2.5 rounded-full ${
                              i < Math.round(categoryBook.rating) ? 'bg-yellow-400' : 'bg-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="text-xs font-semibold text-white mb-0.5 line-clamp-2 leading-tight">{categoryBook.title}</h3>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white uppercase">{translations.reviews} ({reviews.length})</h2>
              {user && (
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                >
                  {showReviewForm ? translations.cancel : translations.writeReview}
                </button>
              )}
            </div>

            {/* Review Form */}
            {showReviewForm && user && (
              <div className="mb-6 rounded-xl bg-slate-800/50 border border-white/10 p-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">{translations.yourRating}</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setReviewRating(rating)}
                        className={classNames(
                          'text-2xl transition',
                          rating <= reviewRating ? 'text-yellow-400' : 'text-slate-500'
                        )}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">{translations.yourComment}</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={isRussianBook ? 'Напишите ваш отзыв...' : 'Шарҳи худро нависед...'}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-white/10 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none transition resize-none"
                    rows={4}
                  />
                </div>
                <button
                  onClick={handleSubmitReview}
                  disabled={isSubmittingReview}
                  className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmittingReview ? (isRussianBook ? 'Отправка...' : 'Фиристода истодааст...') : translations.submitReview}
                </button>
              </div>
            )}

            {/* Reviews List */}
            {reviews.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-400">{translations.noReviews}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => {
                  const isOwnReview = Boolean(
                    user?.id &&
                    (Array.isArray(review.userId) ? review.userId.includes(user.id) : review.userId === user.id)
                  );
                  const isEditing = editingReviewId === review.id;

                  return (
                    <div key={review.id} className="rounded-xl bg-slate-800/50 border border-white/10 p-4">
                      <div className="flex items-start gap-3 mb-3">
                        {review.userAvatar ? (
                          <img
                            src={review.userAvatar}
                            alt={review.userName}
                            className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {review.userName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold text-white">{review.userName}</p>
                            {review.isVerified && (
                              <span className="text-xs text-green-400 font-medium">{translations.verified}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((rating) => (
                                <span
                                  key={rating}
                                  className={classNames(
                                    'text-sm',
                                    rating <= review.rating ? 'text-yellow-400' : 'text-slate-500'
                                  )}
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                            <span className="text-xs text-slate-400">
                              {dayjs(review.createdAt).format('DD MMM YYYY')}
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="space-y-3 mt-2">
                              <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((rating) => (
                                  <button
                                    key={rating}
                                    onClick={() => setEditingRating(rating)}
                                    className={classNames(
                                      'text-lg transition',
                                      rating <= editingRating ? 'text-yellow-400' : 'text-slate-500'
                                    )}
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>
                              <textarea
                                value={editingComment}
                                onChange={(e) => setEditingComment(e.target.value)}
                                className="w-full rounded-xl bg-slate-900/50 border border-white/10 text-sm text-white px-3 py-2 focus:border-purple-500 focus:outline-none"
                                rows={3}
                              />
                              <div className="flex gap-3">
                                <button
                                  onClick={handleUpdateReviewSubmit}
                                  disabled={isUpdatingReview}
                                  className="flex-1 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/40 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {isUpdatingReview
                                    ? isRussianBook ? 'Сохраняется...' : 'Захира шуда истодааст...'
                                    : translations.saveChanges}
                                </button>
                                <button
                                  onClick={handleCancelEditReview}
                                  className="flex-1 rounded-xl border border-white/20 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 transition"
                                >
                                  {translations.cancelEdit}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="relative">
                                {!expandedReviews.has(review.id) ? (
                                  <>
                                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">{review.comment}</p>
                                    {review.comment.length > 100 && (
                                      <div className="absolute bottom-0 right-0 bg-slate-800/50 pl-2">
                                        <button
                                          onClick={() => setExpandedReviews(prev => new Set(prev).add(review.id))}
                                          className="text-xs font-medium text-purple-400 hover:text-purple-300 transition"
                                        >
                                          {translations.more}
                                        </button>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <p className="text-sm text-slate-300 leading-relaxed">{review.comment}</p>
                                    <button
                                      onClick={() => {
                                        const newSet = new Set(expandedReviews);
                                        newSet.delete(review.id);
                                        setExpandedReviews(newSet);
                                      }}
                                      className="mt-2 text-xs font-medium text-purple-400 hover:text-purple-300 transition"
                                    >
                                      {translations.less}
                                    </button>
                                  </>
                                )}
                              </div>
                              {isOwnReview && (
                                <div className="flex items-center gap-4 mt-2 text-xs font-medium">
                                  <button
                                    onClick={() => handleStartEditReview(review)}
                                    className="text-purple-400 hover:text-purple-300 transition"
                                  >
                                    {translations.editReview}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteReviewClick(review.id)}
                                    className="text-red-400 hover:text-red-300 transition"
                                  >
                                    {translations.deleteReview}
                                  </button>
                                </div>
                              )}
                            </>
                          )}

                          {user && !isEditing && (
                            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/10">
                              <button
                                onClick={async () => {
                                  if (!user) {
                                    toast.error(translations.pleaseLogin);
                                    navigate('/profile');
                                    return;
                                  }
                                  try {
                                    await toggleReviewLike(review.id, user.id);
                                    refetchReviews();
                                  } catch (error) {
                                    console.error('Error toggling like:', error);
                                    toast.error(isRussianBook ? 'Ошибка при лайке' : 'Хатогӣ дар лайк кардан');
                                  }
                                }}
                                className={classNames(
                                  'flex items-center gap-1.5 text-xs transition',
                                  review.likedBy?.includes(user.id)
                                    ? 'text-green-400'
                                    : 'text-slate-400 hover:text-green-400'
                                )}
                              >
                                <HandThumbUpIcon className="h-4 w-4" />
                                <span>{review.likes || 0}</span>
                              </button>
                              <button
                                onClick={async () => {
                                  if (!user) {
                                    toast.error(translations.pleaseLogin);
                                    navigate('/profile');
                                    return;
                                  }
                                  try {
                                    await toggleReviewDislike(review.id, user.id);
                                    refetchReviews();
                                  } catch (error) {
                                    console.error('Error toggling dislike:', error);
                                    toast.error(isRussianBook ? 'Ошибка при дизлайке' : 'Хатогӣ дар дизлайк кардан');
                                  }
                                }}
                                className={classNames(
                                  'flex items-center gap-1.5 text-xs transition',
                                  review.dislikedBy?.includes(user.id)
                                    ? 'text-red-400'
                                    : 'text-slate-400 hover:text-red-400'
                                )}
                              >
                                <HandThumbDownIcon className="h-4 w-4" />
                                <span>{review.dislikes || 0}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
            </div>
          )}
        </div>

        {/* Desktop Version */}
        <div className="hidden md:block">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Cover & Actions */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-slate-900/50 backdrop-blur-sm shadow-xl">
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="h-80 w-52 object-cover"
                      />
                      <div className="absolute left-3 top-3 rounded-full bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 text-xs font-medium text-white shadow-lg">
                        {categoryName}
                      </div>
                      {book.hasAudio && (
                        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-purple-600/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white shadow-lg">
                          <SpeakerWaveIcon className="h-3.5 w-3.5" />
                          Audio
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 space-y-3">
                  {book.price > 0 && !isPurchased && (
                    <button
                      onClick={() => {
                        if (!user) {
                          toast.error(translations.pleaseLogin);
                          navigate('/profile');
                          return;
                        }
                        setShowPurchaseModal(true);
                      }}
                      className="w-full rounded-2xl bg-gradient-to-r from-yellow-500 to-orange-500 py-4 text-sm font-semibold text-white shadow-lg shadow-yellow-500/50 transition hover:shadow-xl hover:shadow-yellow-500/60"
                    >
                      {translations.buy}
                    </button>
                  )}

                {fileUrl && (book.format === 'pdf' || book.format === 'epub') ? (
                    <button
                      onClick={() => {
                        if (book.format === 'epub') {
                          setShowEPUB(true);
                        } else if (book.format === 'pdf') {
                          setShowPDF(true);
                        }
                      }}
                      className="w-full rounded-2xl bg-white py-4 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40"
                    >
                      {translations.read}
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full rounded-2xl bg-slate-800 py-4 text-sm font-semibold text-slate-500 cursor-not-allowed"
                    >
                      {translations.formatNotAvailable}
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleSave}
                      className={classNames(
                        'flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-semibold transition',
                        isLiked
                          ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                          : 'border-white/20 bg-slate-900/50 text-slate-300 hover:bg-white/10 hover:text-white backdrop-blur-sm'
                      )}
                    >
                      {isLiked ? (
                        <BookmarkSolidIcon className="h-5 w-5" />
                      ) : (
                        <BookmarkIcon className="h-5 w-5" />
                      )}
                      {translations.save}
                    </button>

                    <button
                      onClick={handleShare}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-slate-900/50 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white backdrop-blur-sm"
                    >
                      <ShareIcon className="h-5 w-5" />
                      {translations.share}
                    </button>
                  </div>
                </div>

                {/* Price */}
                {book.price > 0 && !isPurchased && (
                <div className="mt-6 rounded-2xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-6">
                    <div className="text-center space-y-2">
                      {book.discountText ? (
                        <>
                          <p className="text-2xl font-bold text-white line-through text-red-500">
                            {book.price.toFixed()} сомонӣ
                          </p>
                          <p className="text-3xl font-bold text-white">
                            {(() => {
                              const discountMatch = book.discountText.match(/-?(\d+)%/);
                              if (discountMatch) {
                                const discountPercent = parseInt(discountMatch[1], 10);
                                const discountedPrice = book.price * (1 - discountPercent / 100);
                                return discountedPrice.toFixed() + ' сомонӣ';
                              }
                              return book.price.toFixed() + ' сомонӣ';
                            })()}
                          </p>
                          <p className="text-sm text-purple-400">{book.discountText}</p>
                        </>
                      ) : (
                        <p className="text-3xl font-bold text-white">{book.price.toFixed()} сомонӣ</p>
                    )}
                    </div>
                  </div>
                )}

                {/* Seller Section */}
                {seller && (
                  <div className="mt-8">
                  <h2 className="text-2x1 font-bold text-white mb-3">{translations.seller}</h2>
                    <div className="rounded-2xl border border-white/20 bg-slate-900/50 backdrop-blur-sm p-6">
                      <div className="flex items-center gap-4 mb-4">
                        {seller.companyLogoUrl ? (
                          <img
                            src={seller.companyLogoUrl}
                            alt={seller.companyName || seller.displayName || 'Фурушанда'}
                            className="h-24 w-24 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-2xl">
                              {(seller.companyName || seller.displayName || 'Ф').charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-1">
                            {seller.companyName || seller.displayName || 'Фурушанда'}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {sellerBooksCount} {isRussianBook ? 'книг' : 'китоб'}
                          </p>
                        </div>
                      </div>
                      {seller.companyDescription && (
                        <div className="mt-4">
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {seller.companyDescription}
                          </p>
                        </div>
                      )}
                      {/* Китобҳои фурушанда */}
                      {sellerBooks.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-white/10">
                          <h3 className="text-lg font-bold text-white mb-4">
                            {isRussianBook ? 'Книги продавца' : 'Китобҳои фурушанда'}
                          </h3>
                          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                            {sellerBooks.map((sellerBook) => (
                              <Link
                                key={sellerBook.id}
                                to={`/book/${sellerBook.id}`}
                                className="flex-shrink-0 w-32 group"
                              >
                                <div className="relative mb-2">
                                  <div className="w-32 aspect-[3/4] rounded-lg shadow-xl group-hover:shadow-2xl transition-shadow overflow-hidden bg-slate-800">
                                    <img
                                      src={sellerBook.coverUrl}
                                      alt={sellerBook.title}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="absolute top-2 right-2 flex gap-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <svg
                                        key={i}
                                        className={`h-3 w-3 ${
                                          i < Math.round(sellerBook.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'
                                        }`}
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                      >
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                      </svg>
                                    ))}
                                  </div>
                                </div>
                                <h3 className="text-xs font-semibold text-white mb-1 line-clamp-2 group-hover:text-purple-400 transition">
                                  {sellerBook.title}
                                </h3>
                                <div className="flex items-center gap-1">
                                  <svg className="h-3 w-3 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                  <span className="text-xs text-slate-400">({sellerBook.readers})</span>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                    )}
                  </div>
                </div>
                )}

                {/* About The Author */}
                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-white mb-6">{translations.author}</h2>
                  {author ? (
                    <>
                      <div className="flex items-center gap-4">
                        {author.photo ? (
                          <img
                            src={author.photo}
                            alt={authorName}
                            className="h-24 w-24 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-2xl">
                              {authorName.charAt(0).toUpperCase()}
                            </span>
              </div>
                        )}
                        <h3 className="text-xl font-bold text-white">{authorName}</h3>
            </div>
                      {authorBio && (
                        <div className="mt-4 relative">
                          {!showFullAuthorDescription && authorBio.length > 200 ? (
                            <>
                              <p className="text-sm text-slate-300 leading-relaxed text-left line-clamp-5">
                                {authorBio}
                              </p>
                              <div className="absolute bottom-0 right-0 bg-slate-950/90 pl-2">
                      <button
                                  onClick={() => setShowFullAuthorDescription(true)}
                                  className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                                >
                                  {translations.more}
                      </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-sm text-slate-300 leading-relaxed text-left">
                                {authorBio}
                              </p>
                              {authorBio.length > 200 && (
                      <button
                                  onClick={() => setShowFullAuthorDescription(false)}
                                  className="mt-2 text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                                >
                                  {translations.less}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-4">
                        <div className="h-24 w-24 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-2xl">
                            {book.author.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white">{book.author}</h3>
                      </div>
                      <div className="mt-4 relative">
                        {!showFullAuthorDescription && (book.description && book.description.length > 200) ? (
                          <>
                            <p className="text-sm text-slate-300 leading-relaxed text-left line-clamp-5">
                              {book.description}
                            </p>
                            <div className="absolute bottom-0 right-0 bg-slate-950/90 pl-2">
                              <button
                                onClick={() => setShowFullAuthorDescription(true)}
                                className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                              >
                                {translations.more}
                      </button>
                    </div>
                          </>
                        ) : (
                          <>
                            <p className="text-sm text-slate-300 leading-relaxed text-left">
                              {book.description || (isRussianBook ? 'Полная информация об авторе будет отображаться здесь.' : 'Маълумоти пурраи нависанда дар ин ҷо намоиш дода мешавад.')}
                            </p>
                            {(book.description && book.description.length > 200) && (
                              <button
                                onClick={() => setShowFullAuthorDescription(false)}
                                className="mt-2 text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                              >
                                {translations.less}
                              </button>
                            )}
                          </>
                        )}
                  </div>
                    </>
                  )}
                </div>

                {/* Other Books */}
                {authorBooks.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-5">
                      <h6 className="text-xl font-semibold text-white">{translations.otherBooksTitle}</h6>
                      <Link
                        to={`/catalog?author=${encodeURIComponent(book.author)}`}
                        className="text-sm font-medium text-white hover:text-purple-400 transition"
                      >
                        {translations.viewAll}
                      </Link>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      {authorBooks.slice(0, 4).map((authorBook) => (
                        <Link
                          key={authorBook.id}
                          to={`/book/${authorBook.id}`}
                          className="group"
                        >
                          <div className="relative mb-2">
                            <img
                              src={authorBook.coverUrl}
                              alt={authorBook.title}
                              className="w-full rounded-lg shadow-xl group-hover:shadow-2xl transition-shadow"
                            />
                            <div className="absolute top-2 right-2 flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <svg
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < Math.round(authorBook.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'
                                  }`}
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                          </div>
                          <h3 className="text-xs font-semibold text-white mb-1 line-clamp-2 group-hover:text-purple-400 transition">
                            {authorBook.title}
                          </h3>
                          <div className="flex items-center gap-1">
                            <svg className="h-3 w-3 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            <span className="text-xs text-slate-400">({authorBook.readers})</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Details */}
            <div className="lg:col-span-2">
              <div>
                {/* Audio Tab Content */}
                {hasAudioContent && activeTab === 'audio' && (
                  <div className="mt-0">
                    {book.audioChapters && book.audioChapters.length > 0 && (
                      <div className="rounded-2xl bg-gradient-to-br from-slate-900/60 to-slate-800/40 border border-purple-500/20 p-6 shadow-xl shadow-purple-500/10">
                        <div className="flex items-center gap-3 mb-6">
                          {/* <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30">
                            <SpeakerWaveIcon className="h-6 w-6 text-purple-400" />
                          </div> */}
                          {/* <h2 className="text-2xl font-bold text-white">Бобҳои аудио</h2> */}
                        </div>
                        <div className="space-y-4">
                          {book.audioChapters.map((chapter) => {
                            const isChapterAccessible = hasAccess || chapter.isFreePreview !== false;
                            return (
                            <div
                              key={chapter.id}
                              onClick={() => {
                                if (isChapterAccessible) {
                                  setSelectedChapter(chapter);
                                } else {
                                  toast.error(translations.chapterLocked, {
                                    duration: 4000,
                                    icon: '🔒',
                                  });
                                }
                              }}
                              className={classNames(
                                'rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/70 border p-6 transition-all cursor-pointer active:scale-[0.98] relative overflow-hidden',
                                isChapterAccessible
                                  ? 'border-white/20 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/30'
                                  : 'border-yellow-500/30 hover:border-yellow-500/50 hover:shadow-xl hover:shadow-yellow-500/30 opacity-80'
                              )}
                            >
                              {/* Play Icon for free chapters, Lock Icon for locked chapters */}
                              {isPurchased ? (
                                <div className="absolute top-4 right-4 p-2 rounded-full bg-green-500/20 border border-green-500/30">
                                  <PlayIcon className="h-5 w-5 text-green-400" />
                                </div>
                              ) : chapter.isFreePreview === true ? (
                                <div className="absolute top-4 right-4 p-2 rounded-full bg-green-500/20 border border-green-500/30">
                                  <PlayIcon className="h-5 w-5 text-green-400" />
                                </div>
                              ) : chapter.isFreePreview === false ? (
                                <div className="absolute top-4 right-4 p-2 rounded-full bg-yellow-500/20 border border-yellow-500/30">
                                  <LockClosedIcon className="h-5 w-5 text-yellow-400" />
                                </div>
                              ) : null}
                              
                              <div className="flex items-start justify-between mb-4 pr-12">
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-xl font-bold text-white mb-2 leading-tight line-clamp-2">
                                    {chapter.title}
                                  </h3>
                                  {chapter.subTitle && (
                                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                                      {chapter.subTitle}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-6 text-sm text-slate-300 mt-4 pt-4 border-t border-white/10">
                                <div className="flex items-center gap-2">
                                  <svg className="h-5 w-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  <span className="font-semibold">{formatDuration(chapter.duration)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <svg className="h-5 w-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                  </svg>
                                  <span className="font-semibold">{formatFileSize(chapter.fileSize)}</span>
                                </div>
                              </div>
                            </div>
                          );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Info Tab Content */}
                {(!hasAudioContent || activeTab === 'info') && (
                  <div className="space-y-8">
                    {/* Stats */}
                    <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300">
                      <div>
                        <span className="font-semibold text-white">{translations.readers}</span> {book.readers.toLocaleString()}
                      </div>
                      <div>
                        <span className="font-semibold text-white">{translations.downloads}</span> {book.downloads.toLocaleString()}
                      </div>
                      <div>
                        <span className="font-semibold text-white">{translations.language}</span> {book.language.toUpperCase()}
                      </div>
                      {book.pageCount && (
                        <div>
                          <span className="font-semibold text-white">{translations.pages}</span> {book.pageCount}
                        </div>
                      )}
                      {book.yearPublished && (
                        <div>
                          <span className="font-semibold text-white">{translations.yearPublished}</span> {book.yearPublished}
                        </div>
                      )}
                      <div>
                        <span className="font-semibold text-white">{translations.updated}</span> {dayjs(book.updatedAt).format('DD MMM YYYY')}
                      </div>
                    </div>

                    {/* Additional Info */}
                    {(book.publisher || book.isbn) && (
                      <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300">
                        {book.publisher && (
                          <div>
                            <span className="font-semibold text-white">{translations.publisher}</span> {book.publisher}
                          </div>
                        )}
                        {book.isbn && (
                          <div>
                            <span className="font-semibold text-white">ISBN:</span> {book.isbn}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    <div className="mt-8">
                      <h2 className="text-2xl font-bold text-white">{translations.description}</h2>
                      <div className="mt-4 relative">
                        {!showFullBookDescription ? (
                          <>
                            <p className="whitespace-pre-line text-slate-300 leading-relaxed line-clamp-5">
                              {book.description}
                            </p>
                            <div className="absolute bottom-0 right-0 bg-slate-950/90 pl-2">
                              <button
                                onClick={() => setShowFullBookDescription(true)}
                                className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                              >
                                {translations.more}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="whitespace-pre-line text-slate-300 leading-relaxed">
                              {book.description}
                            </p>
                            <button
                              onClick={() => setShowFullBookDescription(false)}
                              className="mt-2 text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                            >
                              {translations.less}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Tags */}
                    {book.tags.length > 0 && (
                      <div className="mt-8">
                        <h2 className="text-2xl font-bold text-white">{translations.tags}</h2>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {book.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-1 text-sm font-medium text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Other Books by Category */}
                    {categoryBooks.length > 0 && (
                      <div className="mt-8">
                        <h2 className="text-2xl font-bold text-white mb-6">
                          {isRussianBook ? 'Другие книги этой категории' : 'Дигар китобҳои ин категория'}
                        </h2>
                        <div className="grid grid-cols-6 gap-4">
                          {categoryBooks.slice(0, 4).map((categoryBook) => (
                            <Link
                              key={categoryBook.id}
                              to={`/book/${categoryBook.id}`}
                              className="group"
                            >
                              <div className="relative mb-2">
                                <div className="w-full aspect-[3/4] rounded-lg shadow-xl group-hover:shadow-2xl transition-shadow overflow-hidden bg-slate-800">
                                  <img
                                    src={categoryBook.coverUrl}
                                    alt={categoryBook.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="absolute top-2 right-2 flex gap-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <svg
                                      key={i}
                                      className={`h-3 w-3 ${
                                        i < Math.round(categoryBook.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'
                                      }`}
                                      viewBox="0 0 20 20"
                                      fill="currentColor"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  ))}
                                </div>
                              </div>
                              <h3 className="text-xs font-semibold text-white mb-1 line-clamp-2 group-hover:text-purple-400 transition">
                                {categoryBook.title}
                              </h3>
                              <div className="flex items-center gap-1">
                                <svg className="h-3 w-3 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                <span className="text-xs text-slate-400">({categoryBook.readers})</span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reviews Section */}
                    <div className="mt-12">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">{translations.reviews} ({reviews.length})</h2>
                        {user && (
                          <button
                            onClick={() => setShowReviewForm(!showReviewForm)}
                            className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                          >
                            {showReviewForm ? translations.cancel : translations.writeReview}
                          </button>
                        )}
                      </div>

                      {/* Review Form */}
                      {showReviewForm && user && (
                        <div className="mb-8 rounded-2xl bg-slate-800/50 border border-white/10 p-6">
                          <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-300 mb-3">{translations.yourRating}</label>
                            <div className="flex gap-2">
                              {[1, 2, 3, 4, 5].map((rating) => (
                                <button
                                  key={rating}
                                  onClick={() => setReviewRating(rating)}
                                  className={classNames(
                                    'text-3xl transition hover:scale-110',
                                    rating <= reviewRating ? 'text-yellow-400' : 'text-slate-500'
                                  )}
                                >
                                  ★
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-300 mb-3">{translations.yourComment}</label>
                            <textarea
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              placeholder={isRussianBook ? 'Напишите ваш отзыв...' : 'Шарҳи худро нависед...'}
                              className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-white/10 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none transition resize-none"
                              rows={5}
                            />
                          </div>
                          <button
                            onClick={handleSubmitReview}
                            disabled={isSubmittingReview}
                            className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isSubmittingReview ? (isRussianBook ? 'Отправка...' : 'Фиристода истодааст...') : translations.submitReview}
                          </button>
                        </div>
                      )}

                      {/* Reviews List */}
                      {reviews.length === 0 ? (
                        <div className="text-center py-12">
                          <p className="text-slate-400">{translations.noReviews}</p>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {reviews.map((review) => {
                            const isOwnReview = Boolean(
                              user?.id &&
                              (Array.isArray(review.userId) ? review.userId.includes(user.id) : review.userId === user.id)
                            );
                            const isEditing = editingReviewId === review.id;

                            return (
                              <div key={review.id} className="rounded-2xl bg-slate-800/50 border border-white/10 p-6">
                                <div className="flex items-start gap-4 mb-4">
                                  {review.userAvatar ? (
                                    <img
                                      src={review.userAvatar}
                                      alt={review.userName}
                                      className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                                    />
                                  ) : (
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                                      <span className="text-white font-bold text-lg">
                                        {review.userName.charAt(0).toUpperCase()}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                      <p className="text-base font-semibold text-white">{review.userName}</p>
                                      {review.isVerified && (
                                        <span className="text-xs text-green-400 font-medium bg-green-400/20 px-2 py-0.5 rounded-full">
                                          {translations.verified}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-3 mb-3">
                                      <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map((rating) => (
                                          <span
                                            key={rating}
                                            className={classNames(
                                              'text-base',
                                              rating <= review.rating ? 'text-yellow-400' : 'text-slate-500'
                                            )}
                                          >
                                            ★
                                          </span>
                                        ))}
                                      </div>
                                      <span className="text-sm text-slate-400">
                                        {dayjs(review.createdAt).format('DD MMM YYYY')}
                                      </span>
                                    </div>

                                    {isEditing ? (
                                      <div className="space-y-3 mt-2">
                                        <div className="flex gap-2">
                                          {[1, 2, 3, 4, 5].map((rating) => (
                                            <button
                                              key={rating}
                                              onClick={() => setEditingRating(rating)}
                                              className={classNames(
                                                'text-2xl transition',
                                                rating <= editingRating ? 'text-yellow-400' : 'text-slate-500'
                                              )}
                                            >
                                              ★
                                            </button>
                                          ))}
                                        </div>
                                        <textarea
                                          value={editingComment}
                                          onChange={(e) => setEditingComment(e.target.value)}
                                          className="w-full rounded-xl bg-slate-900/50 border border-white/10 text-sm text-white px-3 py-2 focus:border-purple-500 focus:outline-none"
                                          rows={4}
                                        />
                                        <div className="flex gap-3">
                                          <button
                                            onClick={handleUpdateReviewSubmit}
                                            disabled={isUpdatingReview}
                                            className="rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/40 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                                          >
                                            {isUpdatingReview
                                              ? isRussianBook ? 'Сохраняется...' : 'Захира шуда истодааст...'
                                              : translations.saveChanges}
                                          </button>
                                          <button
                                            onClick={handleCancelEditReview}
                                            className="rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 transition"
                                          >
                                            {translations.cancelEdit}
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="relative">
                                          {!expandedReviews.has(review.id) ? (
                                            <>
                                              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line line-clamp-5">{review.comment}</p>
                                              {review.comment.length > 200 && (
                                                <div className="absolute bottom-0 right-0 bg-slate-950/90 pl-2">
                                                  <button
                                                    onClick={() => setExpandedReviews(prev => new Set(prev).add(review.id))}
                                                    className="text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                                                  >
                                                    {translations.more}
                                                  </button>
                                                </div>
                                              )}
                                            </>
                                          ) : (
                                            <>
                                              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{review.comment}</p>
                                              <button
                                                onClick={() => {
                                                  const newSet = new Set(expandedReviews);
                                                  newSet.delete(review.id);
                                                  setExpandedReviews(newSet);
                                                }}
                                                className="mt-2 text-sm font-medium text-purple-400 hover:text-purple-300 transition"
                                              >
                                                {translations.less}
                                              </button>
                                            </>
                                          )}
                                        </div>
                                {isOwnReview && (
                                          <div className="flex items-center gap-4 mt-3 text-sm font-medium">
                                            <button
                                              onClick={() => handleStartEditReview(review)}
                                              className="text-purple-400 hover:text-purple-300 transition"
                                            >
                                              {translations.editReview}
                                            </button>
                                            <button
                                              onClick={() => handleDeleteReviewClick(review.id)}
                                              className="text-red-400 hover:text-red-300 transition"
                                            >
                                              {translations.deleteReview}
                                            </button>
                                          </div>
                                        )}
                                      </>
                                    )}
                                  </div>
                                </div>

                                {!isEditing && user && (
                                  <div className="flex items-center gap-6 mt-4 pt-4 border-t border-white/10">
                                    <button
                                      onClick={async () => {
                                        if (!user) {
                                          toast.error(translations.pleaseLogin);
                                          navigate('/profile');
                                          return;
                                        }
                                        try {
                                          await toggleReviewLike(review.id, user.id);
                                          refetchReviews();
                                        } catch (error) {
                                          console.error('Error toggling like:', error);
                                          toast.error(isRussianBook ? 'Ошибка при лайке' : 'Хатогӣ дар лайк кардан');
                                        }
                                      }}
                                      className={classNames(
                                        'flex items-center gap-2 text-sm transition',
                                        review.likedBy?.includes(user.id)
                                          ? 'text-green-400'
                                          : 'text-slate-400 hover:text-green-400'
                                      )}
                                    >
                                      <HandThumbUpIcon className="h-5 w-5" />
                                      <span>{review.likes || 0}</span>
                                    </button>
                                    <button
                                      onClick={async () => {
                                        if (!user) {
                                          toast.error(translations.pleaseLogin);
                                          navigate('/profile');
                                          return;
                                        }
                                        try {
                                          await toggleReviewDislike(review.id, user.id);
                                          refetchReviews();
                                        } catch (error) {
                                          console.error('Error toggling dislike:', error);
                                          toast.error(isRussianBook ? 'Ошибка при дизлайке' : 'Хатогӣ дар дизлайк кардан');
                                        }
                                      }}
                                      className={classNames(
                                        'flex items-center gap-2 text-sm transition',
                                        review.dislikedBy?.includes(user.id)
                                          ? 'text-red-400'
                                          : 'text-slate-400 hover:text-red-400'
                                      )}
                                    >
                                      <HandThumbDownIcon className="h-5 w-5" />
                                      <span>{review.dislikes || 0}</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetailPage;