import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { PlusCircleIcon } from '@heroicons/react/24/outline';
import { createBook, updateBook, getBook } from '../services/books';
import { getCurrentUser } from '../services/auth';
import { uploadBookCover, uploadBookPDF, uploadBookEPUB, uploadBookAudio } from '../services/storage';
import { getCategories } from '../services/categories';
import { getAllAuthors } from '../services/authors';
import type { AudioChapter } from '../types/book';
import type { Category } from '../types/book';
import type { Author } from '../types/book';

interface BookFormData {
  bookName: string;
  authorName: string;
  categoryName: string;
  hasPDF: boolean;
  hasAudio: boolean;
  description: string;
  language: 'tg' | 'ru' | 'en';
  price: number;
  textDiscount?: string;
  tags: string;
  pageCount?: number;
  publisher?: string;
  isbn?: string;
  yearPublished?: number;
  isActive: boolean;
}

export default function AddBookPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [currentStep, setCurrentStep] = useState(0); // 0: Интихоби забон | 1: Маълумотҳо, расм ва PDF | 2: Аудио файлҳо
  const [bookId, setBookId] = useState<string | null>(null); // ID-и китоби эҷодшуда дар қадами аввал
  const [selectedLanguage, setSelectedLanguage] = useState<'tg' | 'ru' | 'en' | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({
    current: 0,
    total: 0,
    message: '',
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [fullPdfFile, setFullPdfFile] = useState<File | null>(null);
  const [audioFiles, setAudioFiles] = useState<File[]>([]);
  const [audioChapters, setAudioChapters] = useState<Array<{
    file: File | null;
    title: string;
    subTitle: string;
    isFreePreview: boolean;
    order: number;
    duration: number;
    audioUrl?: string; // URL-и файли upload шуда
    uploading?: boolean; // Оё файл upload мешавад?
    uploadProgress?: number; // Progress-и upload (0-100)
  }>>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<BookFormData>({
    defaultValues: {
      hasPDF: true,
      hasAudio: false,
      language: 'tg',
      price: 0,
      isActive: true,
    },
  });

  const hasPDF = watch('hasPDF');
  const hasAudio = watch('hasAudio');
  const language = watch('language');
  const [isFree, setIsFree] = useState(false);
  const [authorSearch, setAuthorSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Функсия барои гирифтани ном бо забон
  const getAuthorDisplayName = (author: Author): string => {
    const lang = selectedLanguage || language;
    if (lang === 'ru' && author.nameRu) return author.nameRu;
    if (lang === 'en' && author.nameEn) return author.nameEn;
    return author.name;
  };

  const getCategoryDisplayName = (category: Category): string => {
    const lang = selectedLanguage || language;
    if (lang === 'ru' && category.nameRu) return category.nameRu;
    if (lang === 'en' && category.nameEn) return category.nameEn;
    return category.name;
  };

  // Объекти тарҷумаҳо
  const translations = {
    tg: {
      title: 'Иловаи китоби нав',
      subtitle1: 'Маълумоти китобро пур кунед ва файлҳоро бор кунед',
      subtitle2: 'Аудио файлҳоро илова кунед',
      step1: 'Маълумотҳои китоб...',
      step2: 'Аудио файлҳо',
      selectLanguage: 'Забони китобро интихоб кунед',
      continue: 'Идома додан',
      bookName: 'Номи китоб',
      bookNamePlaceholder: 'Номи китобро ворид кунед',
      authorName: 'Номи нависанда',
      authorPlaceholder: 'Нависанда...',
      category: 'Категория',
      categoryPlaceholder: 'Категория...',
      language: 'Забон',
      price: 'Нарх (Сомонӣ)',
      free: 'Ройгон',
      rating: 'Рейтинг (0-5)',
      readers: 'Шумораи хонандагон',
      pages: 'Шумораи саҳифаҳо',
      pagesPlaceholder: 'Масалан: 250',
      discount: 'Тахфиф',
      discountPlaceholder: 'Мисол: -30% барои обуначиён',
      publisher: 'Нашриёт',
      publisherPlaceholder: 'Масалан: Дониш',
      isbn: 'ISBN',
      isbnPlaceholder: 'Масалан: 978-0-123456-78-9',
      year: 'Соли нашр',
      yearPlaceholder: 'Масалан: 2024',
      description: 'Тавсиф',
      descriptionPlaceholder: 'Тавсифи китобро нависед',
      tags: 'Тегҳо',
      tagsPlaceholder: 'Мисол: таърих, адабиёт, илм',
      isActive: 'Фаъол',
      isFeatured: 'Китоби махсус',
        coverImage: 'Сурати китоб (JPG, PNG, WebP)',
        pdfFile: 'PDF ё EPUB файл',
        demoPdf: 'PDF-и намоиши пешаки (PDF)',
      demoPdfDesc: 'PDF-и намоиши пешаки (масалан 10-20 саҳифа) барои намоиш додани пеш аз харид',
      bookType: 'Намуди китоб',
      audioBook: 'Аудио китоб',
      previewText: 'Сурати китоб инҷо намоиш дода мешавад',
      authorNotFound: 'Нависанда ёфт нашуд',
      categoryNotFound: 'Категория ёфт нашуд',
      saveButton: 'Сабт кардан',
      loadingButton: 'Бор шуда истодааст...',
      addAudioFiles: 'Файлҳои аудио * (MP3, M4A)',
      chapterInfo: 'Маълумоти бобҳо',
      chapterName: 'Номи боб',
      chapterNamePlaceholder: 'Пешгуфтор...',
      chapterSubtitle: 'Тафсилот (ихтиёрӣ)',
      chapterSubtitlePlaceholder: 'Тафсилот дар бораи боби мазкур...',
      freePreview: 'Ройгон (Preview)',
      addChapter: 'Иловаи боб',
      deleteChapter: 'Нест кардани боб',
      order: 'Тартиб',
      back: 'Баргаштан',
      cancel: 'Бекор кардан',
      demoPdfFile: 'PDF-и намоиши пешаки (PDF)',
      uploading: 'Боркунии файл...',
      completed: 'анҷом ёфт',
      file: 'Файл',
      size: 'Ҳаҷм',
      duration: 'Муддат',
      uploaded: 'Илова шуд',
      audioFile: 'Файли аудио *',
      clickOrDrag: 'Клик кунед ё файлро кашида оред',
      clickToChange: 'Ба тағйир додани сурат клик кунед',
    },
    ru: {
      title: 'Добавление новой книги',
      subtitle1: 'Заполните информацию о книге и загрузите файлы',
      subtitle2: 'Добавьте аудио файлы',
      step1: 'Информация о книге...',
      step2: 'Аудио файлы',
      selectLanguage: 'Выберите язык книги',
      continue: 'Продолжить',
      bookName: 'Название книги',
      bookNamePlaceholder: 'Введите название книги',
      authorName: 'Имя автора',
      authorPlaceholder: 'Автор...',
      category: 'Категория',
      categoryPlaceholder: 'Категория...',
      language: 'Язык',
      price: 'Цена (Сомони)',
      free: 'Бесплатно',
      rating: 'Рейтинг (0-5)',
      readers: 'Количество читателей',
      pages: 'Количество страниц',
      pagesPlaceholder: 'Например: 250',
      discount: 'Скидка',
      discountPlaceholder: 'Пример: -30% для подписчиков',
      publisher: 'Издательство',
      publisherPlaceholder: 'Например: Знание',
      isbn: 'ISBN',
      isbnPlaceholder: 'Например: 978-0-123456-78-9',
      year: 'Год издания',
      yearPlaceholder: 'Например: 2024',
      description: 'Описание',
      descriptionPlaceholder: 'Напишите описание книги',
      tags: 'Теги',
      tagsPlaceholder: 'Пример: история, литература, наука',
      isActive: 'Активен',
      isFeatured: 'Особенная книга',
        coverImage: 'Обложка книги (JPG, PNG, WebP)',
        pdfFile: 'PDF или EPUB файл',
        demoPdf: 'PDF предпросмотра (PDF)',
      demoPdfDesc: 'PDF предпросмотра (например 10-20 страниц) для показа перед покупкой',
      bookType: 'Тип книги',
      audioBook: 'Аудио книга',
      previewText: 'Обложка книги будет показана здесь',
      authorNotFound: 'Автор не найден',
      categoryNotFound: 'Категория не найдена',
      saveButton: 'Сохранить',
      loadingButton: 'Загрузка...',
      addAudioFiles: 'Аудио файлы (MP3, M4A)',
      chapterInfo: 'Информация о главах',
      chapterName: 'Название главы',
      chapterNamePlaceholder: 'Предисловие...',
      chapterSubtitle: 'Детали (опционально)',
      chapterSubtitlePlaceholder: 'Детали об этой главе...',
      freePreview: 'Бесплатно (Preview)',
      addChapter: 'Добавить главу',
      deleteChapter: 'Удалить главу',
      order: 'Порядок',
      back: 'Назад',
      cancel: 'Отмена',
      demoPdfFile: 'PDF предпросмотра (PDF)',
      uploading: 'Загрузка файла...',
      completed: 'завершено',
      file: 'Файл',
      size: 'Размер',
      duration: 'Длительность',
      uploaded: 'Загружено',
      audioFile: 'Аудио файл *',
      clickOrDrag: 'Нажмите или перетащите файл',
      clickToChange: 'Нажмите, чтобы изменить изображение',
    },
    en: {
      title: 'Add New Book',
      subtitle1: 'Fill in book information and upload files',
      subtitle2: 'Add audio files',
      step1: 'Book information...',
      step2: 'Audio files',
      selectLanguage: 'Select book language',
      continue: 'Continue',
      bookName: 'Book Name',
      bookNamePlaceholder: 'Enter book name',
      authorName: 'Author Name',
      authorPlaceholder: 'Author...',
      category: 'Category',
      categoryPlaceholder: 'Category...',
      language: 'Language',
      price: 'Price (Somoni)',
      free: 'Free',
      rating: 'Rating (0-5)',
      readers: 'Number of readers',
      pages: 'Number of pages',
      pagesPlaceholder: 'Example: 250',
      discount: 'Discount',
      discountPlaceholder: 'Example: -30% for subscribers',
      publisher: 'Publisher',
      publisherPlaceholder: 'Example: Knowledge',
      isbn: 'ISBN',
      isbnPlaceholder: 'Example: 978-0-123456-78-9',
      year: 'Year Published',
      yearPlaceholder: 'Example: 2024',
      description: 'Description',
      descriptionPlaceholder: 'Write book description',
      tags: 'Tags',
      tagsPlaceholder: 'Example: history, literature, science',
      isActive: 'Active',
      isFeatured: 'Featured book',
        coverImage: 'Book Cover (JPG, PNG, WebP)',
        pdfFile: 'PDF or EPUB file',
        demoPdf: 'Preview PDF (PDF)',
      demoPdfDesc: 'Preview PDF (e.g. 10-20 pages) for display before purchase',
      bookType: 'Book Type',
      audioBook: 'Audio Book',
      previewText: 'Book cover will be displayed here',
      authorNotFound: 'Author not found',
      categoryNotFound: 'Category not found',
      saveButton: 'Save',
      loadingButton: 'Loading...',
      addAudioFiles: 'Audio files * (MP3, M4A)',
      chapterInfo: 'Chapter information',
      chapterName: 'Chapter name',
      chapterNamePlaceholder: 'Preface...',
      chapterSubtitle: 'Details (optional)',
      chapterSubtitlePlaceholder: 'Details about this chapter...',
      freePreview: 'Free (Preview)',
      addChapter: 'Add chapter',
      deleteChapter: 'Delete chapter',
      order: 'Order',
      back: 'Back',
      cancel: 'Cancel',
      demoPdfFile: 'Preview PDF (PDF)',
      uploading: 'Uploading file...',
      completed: 'completed',
      file: 'File',
      size: 'Size',
      duration: 'Duration',
      uploaded: 'Uploaded',
      audioFile: 'Audio file *',
      clickOrDrag: 'Click or drag file here',
      clickToChange: 'Click to change image',
    },
  };

  const t = (key: keyof typeof translations.tg) => {
    const lang = selectedLanguage || language;
    return translations[lang]?.[key] || translations.tg[key];
  };

  // Функсияи муайян кардани формати файл
  const detectFileFormat = (file: File): 'pdf' | 'epub' | null => {
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.pdf')) {
      return 'pdf';
    } else if (fileName.endsWith('.epub')) {
      return 'epub';
    }
    return null;
  };

  // Функсияи тағйир додани формат бо асоси файл
  const handleFileFormatChange = (file: File | null) => {
    if (!file) {
      setFullPdfFile(null);
      return;
    }
    
    const format = detectFileFormat(file);
    if (format === 'epub') {
      setValue('hasPDF', false);
      setFullPdfFile(file);
    } else if (format === 'pdf') {
      setValue('hasPDF', true);
      setFullPdfFile(file);
    } else {
      toast.error('Лутфан файли PDF ё EPUB-ро интихоб кунед');
      setFullPdfFile(null);
    }
  };

  // Функсияи гирифтани duration-и аудио файл
  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const audio = new Audio();
      const url = URL.createObjectURL(file);
      audio.src = url;
      audio.addEventListener('loadedmetadata', () => {
        URL.revokeObjectURL(url);
        resolve(Math.round(audio.duration));
      });
      audio.addEventListener('error', () => {
        URL.revokeObjectURL(url);
        resolve(0); // Агар хатогӣ пайдо шуд, 0 бармегардонад
      });
    });
  };

  // Илова кардани файлҳои аудио ва эҷоди бобҳо
  const handleAudioFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (!bookId) {
      toast.error('Лутфан аввал маълумотҳо, расм ва PDF файлҳоро захира кунед');
      return;
    }

    // Гирифтани маълумоти китоб барои номи китоб
    const book = await getBook(bookId);
    if (!book) {
      toast.error('Китоб ёфт нашуд');
      return;
    }
    const bookName = book.bookName;

    for (const file of files) {
      const duration = await getAudioDuration(file);
      let chapterIndex = 0;

      setAudioChapters(prev => {
        chapterIndex = prev.length;
        const hasPreview = prev.some(ch => ch.isFreePreview);
        const chapter = {
          file,
          title: ``,
          subTitle: '',
          isFreePreview: hasPreview ? false : prev.length === 0,
          order: chapterIndex + 1,
          duration,
          uploading: true,
          uploadProgress: 1,
        };
        return [...prev, chapter];
      });

      setAudioFiles(prev => [...prev, file]);

      try {
        const audioUrl = await uploadBookAudio(file, bookName, (progress) => {
          const percent = Math.max(1, Math.min(99, Math.floor(progress)));
          setAudioChapters(prev => {
            const updated = [...prev];
            if (updated[chapterIndex]) {
              updated[chapterIndex].uploadProgress = percent;
            }
            return updated;
          });
        });

        setAudioChapters(prev => {
          const updated = [...prev];
          if (updated[chapterIndex]) {
            updated[chapterIndex] = {
              ...updated[chapterIndex],
              audioUrl,
              uploading: false,
              uploadProgress: 100,
            };
          }
          return updated;
        });
      } catch (error: any) {
        toast.error(`Хатогӣ дар upload кардани файл ${file.name}: ${error.message}`);
        setAudioChapters(prev => {
          const updated = [...prev];
          if (updated[chapterIndex]) {
            updated[chapterIndex].uploading = false;
            updated[chapterIndex].uploadProgress = 0;
          }
          return updated;
        });
      }
    }
  };

  // Илова кардани боби нав (бе файл)
  const handleAddChapter = () => {
    const newChapter = {
      file: null as File | null,
      title: `Боб ${audioChapters.length + 1}`,
      subTitle: '',
      isFreePreview: false,
      order: audioChapters.length + 1,
      duration: 0,
    };
    setAudioChapters([...audioChapters, newChapter]);
  };

  // Илова кардани файл ба боби мавҷуд
  const handleChapterFileChange = async (index: number, file: File) => {
    if (!bookId) {
      toast.error('Лутфан аввал маълумотҳо, расм ва PDF файлҳоро захира кунед');
      return;
    }

    // Гирифтани маълумоти китоб барои номи китоб
    const book = await getBook(bookId);
    if (!book) {
      toast.error('Китоб ёфт нашуд');
      return;
    }
    const bookName = book.bookName;

    const duration = await getAudioDuration(file);
    const updated = [...audioChapters];
    updated[index] = {
      ...updated[index],
      file,
      duration,
      uploading: true,
      uploadProgress: 1,
    };
    setAudioChapters(updated);

    try {
      const audioUrl = await uploadBookAudio(file, bookName, (progress) => {
        const percent = Math.max(1, Math.min(99, Math.floor(progress)));
        setAudioChapters(prev => {
          const updatedChapters = [...prev];
          if (updatedChapters[index]) {
            updatedChapters[index].uploadProgress = percent;
          }
          return updatedChapters;
        });
      });

      setAudioChapters(prev => {
        const updatedChapters = [...prev];
        if (updatedChapters[index]) {
          updatedChapters[index] = {
            ...updatedChapters[index],
            audioUrl,
            uploading: false,
            uploadProgress: 100,
          };
        }
        return updatedChapters;
      });

      // Илова кардани файл ба audioFiles
      setAudioFiles(prev => {
        const updatedFiles = [...prev];
        if (updatedFiles[index]) {
          updatedFiles[index] = file;
        } else {
          updatedFiles.push(file);
        }
        return updatedFiles;
      });
    } catch (error: any) {
      toast.error(`Хатогӣ дар upload кардани файл: ${error.message}`);
      setAudioChapters(prev => {
        const updatedChapters = [...prev];
        if (updatedChapters[index]) {
          updatedChapters[index].uploading = false;
          updatedChapters[index].uploadProgress = 0;
        }
        return updatedChapters;
      });
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, auths] = await Promise.all([
          getCategories(),
          getAllAuthors(),
        ]);
        setCategories(cats);
        setAuthors(auths);
      } catch (error) {
        console.error('Хатогие дар гирифтани маълумот:', error);
      }
    };
    loadData();
  }, []);

  // Тағйир додани намоиш ҳангоми тағйир ёфтани забон
  useEffect(() => {
    const selectedAuthorName = watch('authorName');
    if (selectedAuthorName && authors.length > 0) {
      const author = authors.find(a => a.name === selectedAuthorName);
      if (author) {
        setAuthorSearch(getAuthorDisplayName(author));
      }
    }
    
    const selectedCategoryName = watch('categoryName');
    if (selectedCategoryName && categories.length > 0) {
      const category = categories.find(c => c.name === selectedCategoryName);
      if (category) {
        setCategorySearch(getCategoryDisplayName(category));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLanguage, language, authors, categories]);

  // Қадами аввал: Маълумотҳо, расм ва PDF файлҳо
  const onSubmitStep1 = async (data: BookFormData) => {
    if (!coverFile) {
      toast.error('Лутфан сурати китобро интихоб кунед');
      return;
    }

    // Санҷидани файл - ҳадди ақал яке аз ду (PDF/EPUB ё Audio) бояд интихоб карда шавад
    if (!fullPdfFile && !hasAudio) {
      toast.error('Лутфан файли PDF ё EPUB-ро интихоб кунед ё "Аудио китоб"-ро активирова кунед');
      return;
    }
    
    // Муайян кардани hasPDF ба таври худкор
    let fileFormat: 'pdf' | 'epub' | null = null;
    if (fullPdfFile) {
      fileFormat = detectFileFormat(fullPdfFile);
    if (fileFormat === 'pdf') {
      setValue('hasPDF', true);
    } else if (fileFormat === 'epub') {
      setValue('hasPDF', false);
      }
    }

    setUploading(true);
    
      // Ҳисоб кардани шумораи умумии файлҳо
      let totalFiles = 0;
      if (coverFile) totalFiles++;
      if (fullPdfFile) totalFiles++;
      totalFiles++; // Барои эҷоди китоб дар база
    
    setUploadProgress({ current: 0, total: totalFiles, message: 'Оғози боркунӣ...' });

    try {
      // Истифодаи номи китоб барои папка дар Storage
      const bookName = data.bookName;

      // Upload кардани сурат
      let bookImage = '';
      if (coverFile) {
        setUploadProgress(prev => ({ ...prev, message: 'Боркунии сурати китоб...' }));
        bookImage = await uploadBookCover(coverFile, bookName);
        setUploadProgress(prev => ({ ...prev, current: prev.current + 1, message: 'Сурат бор карда шуд' }));
      } else {
        throw new Error('Сурати китоб зарур аст');
      }

      // Upload кардани файлҳо
      let urlFile = '';

      if (fullPdfFile && fileFormat) {
        if (fileFormat === 'epub') {
          setUploadProgress(prev => ({ ...prev, message: 'Боркунии EPUB...' }));
          urlFile = await uploadBookEPUB(fullPdfFile, bookName, 'full');
          setUploadProgress(prev => ({ ...prev, current: prev.current + 1, message: 'EPUB бор карда шуд' }));
        } else if (fileFormat === 'pdf') {
          setUploadProgress(prev => ({ ...prev, message: 'Боркунии PDF...' }));
          urlFile = await uploadBookPDF(fullPdfFile, bookName, 'full');
          setUploadProgress(prev => ({ ...prev, current: prev.current + 1, message: 'PDF бор карда шуд' }));
        } else {
          throw new Error('Формати файл нодуруст аст. Лутфан файли PDF ё EPUB-ро интихоб кунед');
        }
      }

      // Таҳияи маълумоти китоб
      const tagsArray = data.tags
        ? data.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [];

      // Муайян кардани type
      let bookType: 'PDF' | 'Audio' | 'EPUB' | 'PDF+Audio' = 'PDF';
      if (hasAudio && fullPdfFile) {
        // Агар ҳам Audio ва ҳам PDF мавҷуд бошад
        if (fileFormat === 'epub') {
          bookType = 'EPUB';
        } else {
        bookType = 'PDF+Audio';
        }
      } else if (hasAudio) {
        // Агар танҳо Audio бошад
        bookType = 'Audio';
      } else if (fileFormat === 'epub') {
        bookType = 'EPUB';
      } else if (fileFormat === 'pdf') {
        bookType = 'PDF';
      }

      // Муайян кардани format барои web app
      // format бояд 'pdf', 'epub', ё 'audio' бошад
      let format: 'pdf' | 'epub' | 'audio' = 'pdf';
      if (bookType === 'Audio') {
        format = 'audio';
      } else if (fileFormat === 'epub') {
        format = 'epub';
      } else if (fileFormat === 'pdf') {
        format = 'pdf';
      }

      // Гирифтани корбари ҷорӣ
      const currentUser = getCurrentUser();
      if (!currentUser) {
        throw new Error('Корбар ворид нашудааст');
      }

      // Табдил додани коди забон ба номи пурра
      const languageMap: { [key: string]: string } = {
        'tg': 'Тоҷикӣ',
        'ru': 'Русӣ',
        'en': 'Англисӣ'
      };
      const languageName = languageMap[data.language] || data.language;

      // Эҷоди объекти китоб бо танҳо майдонҳои мавҷуд
      const bookData: any = {
        userId: currentUser.uid, // ID-и корбаре, ки китобро эҷод кардааст
        bookName: data.bookName,
        authorName: data.authorName,
        bookImage,
        categoryName: data.categoryName,
        type: bookType,
        format: format, // Майдони format барои web app
        hasPDF: fullPdfFile ? hasPDF : false,
        hasAudio: hasAudio,
        description: data.description,
        language: languageName,
        price: data.price,
        rating: 5,
        readers: 0,
        numSale: 0,
        downloads: 0,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        isActive: data.isActive,
        isFree: isFree,
        tags: tagsArray,
      };

      // Иловаи urlFile барои web app
      if (urlFile && (format === 'pdf' || format === 'epub')) {
        bookData.urlFile = urlFile;
      }
      
      // Илова кардани майдонҳои ихтиёрӣ танҳо агар пурранд
      if (data.textDiscount && data.textDiscount.trim()) {
        bookData.textDiscount = data.textDiscount.trim();
      }
      if (data.pageCount && data.pageCount > 0) {
        bookData.pageCount = data.pageCount;
      }
      if (data.publisher && data.publisher.trim()) {
        bookData.publisher = data.publisher.trim();
      }
      if (data.isbn && data.isbn.trim()) {
        bookData.isbn = data.isbn.trim();
      }
      if (data.yearPublished && data.yearPublished > 0) {
        bookData.yearPublished = data.yearPublished;
      }

      // Эҷоди китоб дар база
      setUploadProgress(prev => ({ ...prev, message: 'Эҷоди китоб дар база...' }));
      const newBookId = await createBook(bookData);
      setBookId(newBookId);
      setUploadProgress(prev => ({ ...prev, current: prev.current + 1, message: 'Китоб дар база эҷод шуд' }));

      // Агар китоб Audio ё PDF+Audio бошад, ба қадами дуюм гузарем
      if (hasAudio) {
        setUploadProgress({ current: 0, total: 0, message: '' });
        setCurrentStep(2);
        toast.success('Маълумотҳо, расм ва PDF файлҳо бо муваффақият захира шуданд. Лутфан аудио файлҳоро илова кунед.');
      } else {
        // Агар танҳо PDF бошад, анҷом
        setUploadProgress(prev => ({ ...prev, message: 'Анҷом ёфт!' }));
        toast.success('Китоб бо муваффақият илова шуд!');
        navigate('/books');
      }
    } catch (error: any) {
      setUploadProgress(prev => ({ ...prev, message: 'Хатогӣ рух дод' }));
      toast.error(error.message || 'Хатогие дар эҷоди китоб');
    } finally {
      setUploading(false);
      if (!hasAudio) {
        // Reset кардани progress пас аз 2 сония
        setTimeout(() => {
          setUploadProgress({ current: 0, total: 0, message: '' });
        }, 2000);
      }
    }
  };

  // Қадами дуюм: Аудио файлҳо
  const onSubmitStep2 = async () => {
    if (audioChapters.length === 0) {
      toast.error('Лутфан ҳадди ақал як бобро илова кунед');
      return;
    }

    // Санҷидани файлҳо - танҳо бобҳое, ки файл доранд ва аллакай upload нашудаанд
    const chaptersWithoutFiles = audioChapters.filter(ch => !ch.file && !ch.audioUrl);
    if (chaptersWithoutFiles.length > 0) {
      toast.error('Лутфан барои ҳамаи бобҳо файлҳои аудиоро интихоб кунед');
      return;
    }

    // Санҷидани бобҳое, ки аллакай upload мешаванд
    const chaptersUploading = audioChapters.filter(ch => ch.uploading);
    if (chaptersUploading.length > 0) {
      toast.error('Лутфан интизор шавед, то файлҳо upload шаванд');
      return;
    }

    if (!bookId) {
      toast.error('Хатогӣ: ID-и китоб ёфт нашуд');
      return;
    }

    setUploading(true);
    setUploadProgress({ current: 0, total: 1, message: 'Навсозии китоб бо бобҳо...' });

    try {
      // Таҳияи бобҳо аз файлҳои аллакай upload шуда
      const chapters: AudioChapter[] = [];
      
      for (let i = 0; i < audioChapters.length; i++) {
        const chapter = audioChapters[i];
        const order = i + 1; // Ба таври автомати муайян карда мешавад
        
        // Агар файл аллакай upload шуда бошад, URL-ро истифода мекунем
        if (chapter.audioUrl && chapter.file) {
          const audioChapter: AudioChapter = {
            id: `chapter_${String(i + 1).padStart(3, '0')}`,
            audioUrl: chapter.audioUrl,
            bookId: bookId,
            duration: chapter.duration,
            fileSize: chapter.file.size,
            isFreePreview: chapter.isFreePreview,
            order: order, // Ба таври автомати муайян карда мешавад
            title: chapter.title,
          };
          // Иловаи subTitle танҳо агар мавҷуд бошад
          if (chapter.subTitle && chapter.subTitle.trim()) {
            audioChapter.subTitle = chapter.subTitle.trim();
          }
          chapters.push(audioChapter);
        }
      }

      if (chapters.length === 0) {
        throw new Error('Ҳеҷ файли аудио upload нашудааст');
      }

      // Навсозии китоб бо бобҳои аудио
      const updateData: any = {
        audioChapters: chapters,
        updatedAt: new Date().toISOString(), // Навсозии вақти навсозӣ
      };
      // Барои мутаобиқат бо китобҳои қадим, агар танҳо як боб бошад
      if (chapters.length === 1) {
        updateData.audioUrl = chapters[0].audioUrl;
      }
      
      await updateBook(bookId, updateData);
      setUploadProgress(prev => ({ ...prev, current: 1, message: 'Китоб бо муваффақият навсозӣ шуд' }));

      setUploadProgress(prev => ({ ...prev, message: 'Анҷом ёфт!' }));
      toast.success('Китоб бо муваффақият илова шуд!');
      navigate('/books');
    } catch (error: any) {
      setUploadProgress(prev => ({ ...prev, message: 'Хатогӣ рух дод' }));
      toast.error(error.message || 'Хатогие дар навсозии китоб');
    } finally {
      setUploading(false);
      // Reset кардани progress пас аз 2 сония
      setTimeout(() => {
        setUploadProgress({ current: 0, total: 0, message: '' });
      }, 2000);
    }
  };

  // Функсия барои намоиш додани хатогиҳои validation дар toast
  const onError = (errors: any) => {
    Object.keys(errors).forEach((key) => {
      const error = errors[key];
      if (error?.message) {
        toast.error(error.message);
      }
    });
  };

  const onSubmit = currentStep === 1 ? onSubmitStep1 : onSubmitStep2;

  const handleLanguageSelect = (lang: 'tg' | 'ru' | 'en') => {
    setSelectedLanguage(lang);
    setValue('language', lang);
    setCurrentStep(1);
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          {selectedLanguage ? t('title') : 'Иловаи китоби нав'}
        </h1>
        <p className="text-lg text-slate-400">
          {currentStep === 0 
            ? (selectedLanguage ? t('selectLanguage') : 'Забони китобро интихоб кунед')
            : currentStep === 1 
            ? t('subtitle1')
            : t('subtitle2')}
        </p>
        
        {/* Намоиши қадамҳо */}
        {currentStep > 0 && (
        <div className="mt-4 flex items-center space-x-4">
          <div className={`flex items-center ${currentStep >= 1 ? 'text-purple-400' : 'text-slate-500'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
              1
            </div>
              <span className="ml-2 font-medium">{t('step1')}</span>
          </div>
          {hasAudio && (
            <>
              <div className="flex-1 h-0.5 bg-slate-700">
                <div className={`h-full transition-all ${currentStep >= 2 ? 'bg-purple-600' : 'bg-slate-700'}`} style={{ width: currentStep >= 2 ? '100%' : '0%' }}></div>
              </div>
              <div className={`flex items-center ${currentStep >= 2 ? 'text-purple-400' : 'text-slate-500'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  2
                </div>
                <span className="ml-2 font-medium">{t('step2')}</span>
              </div>
            </>
          )}
        </div>
        )}
      </div>

      {/* Қадами 0: Интихоби забон */}
      {currentStep === 0 && (
        <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-xl p-8 border border-white/10">
          <div className="max-w-md mx-auto">
          
            <div className="space-y-4">
              <button
                onClick={() => handleLanguageSelect('tg')}
                className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
              >
                Тоҷикӣ
              </button>
              <button
                onClick={() => handleLanguageSelect('ru')}
                className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
              >
                Русӣ
              </button>
              <button
                onClick={() => handleLanguageSelect('en')}
                className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
              >
                English
              </button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
        {/* Маълумотҳо танҳо дар қадами аввал намоиш дода мешаванд */}
        {currentStep === 1 && (
          <>
            <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-xl p-8 border border-white/10">
             

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('bookName')}
              </label>
              <input
                type="text"
                {...register('bookName', { required: `${t('bookName')} зарур аст` })}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
                placeholder={t('bookNamePlaceholder')}
              />
              {errors.bookName && (
                <p className="mt-1 text-sm text-red-400">{errors.bookName.message}</p>
              )}
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('authorName')}
              </label>
              <input
                type="text"
                value={authorSearch}
                onChange={(e) => {
                  const value = e.target.value;
                  setAuthorSearch(value);
                  setValue('authorName', value);
                  setShowAuthorDropdown(true);
                }}
                onFocus={() => setShowAuthorDropdown(true)}
                onBlur={() => setTimeout(() => setShowAuthorDropdown(false), 200)}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white"
                placeholder={t('authorPlaceholder')}
                required
              />
              <input
                type="hidden"
                {...register('authorName', { required: `${t('authorName')} зарур аст` })}
              />
              {showAuthorDropdown && authors.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-white/10 rounded-lg shadow-xl max-h-60 overflow-auto">
                  {authors
                    .filter((author) => {
                      const displayName = getAuthorDisplayName(author);
                      return displayName.toLowerCase().includes(authorSearch.toLowerCase());
                    })
                    .map((author) => {
                      const displayName = getAuthorDisplayName(author);
                      return (
                        <div
                          key={author.id}
                          onMouseDown={(e) => {
                            e.preventDefault(); // Пешгирӣ аз onBlur
                            setAuthorSearch(displayName);
                            setValue('authorName', author.name); // Ҳамеша номи аслӣ сабт мешавад
                            setShowAuthorDropdown(false);
                          }}
                          className="px-4 py-2 hover:bg-slate-700 cursor-pointer text-white border-b border-white/5 last:border-b-0"
                        >
                          {displayName}
                        </div>
                      );
                    })}
                  {authors.filter((author) => {
                    const displayName = getAuthorDisplayName(author);
                    return displayName.toLowerCase().includes(authorSearch.toLowerCase());
                  }).length === 0 && (
                    <div className="px-4 py-2 text-slate-400 text-sm">
                      {t('authorNotFound')}
                    </div>
                  )}
                </div>
              )}
              {errors.authorName && (
                <p className="mt-1 text-sm text-red-400">{errors.authorName.message}</p>
              )}
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('category')}
              </label>
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => {
                  const value = e.target.value;
                  setCategorySearch(value);
                  setValue('categoryName', value);
                  setShowCategoryDropdown(true);
                }}
                onFocus={() => setShowCategoryDropdown(true)}
                onBlur={() => setTimeout(() => setShowCategoryDropdown(false), 200)}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white"
                placeholder={t('categoryPlaceholder')}
                required
              />
              <input
                type="hidden"
                {...register('categoryName', { required: `${t('category')} зарур аст` })}
              />
              {showCategoryDropdown && categories.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-white/10 rounded-lg shadow-xl max-h-60 overflow-auto">
                  {categories
                    .filter((cat) => {
                      const displayName = getCategoryDisplayName(cat);
                      return displayName.toLowerCase().includes(categorySearch.toLowerCase());
                    })
                    .map((cat) => {
                      const displayName = getCategoryDisplayName(cat);
                      return (
                        <div
                          key={cat.id}
                          onMouseDown={(e) => {
                            e.preventDefault(); // Пешгирӣ аз onBlur
                            setCategorySearch(displayName);
                            setValue('categoryName', cat.name); // Ҳамеша номи аслӣ сабт мешавад
                            setShowCategoryDropdown(false);
                          }}
                          className="px-4 py-2 hover:bg-slate-700 cursor-pointer text-white border-b border-white/5 last:border-b-0"
                        >
                          {displayName}
                        </div>
                      );
                    })}
                  {categories.filter((cat) => {
                    const displayName = getCategoryDisplayName(cat);
                    return displayName.toLowerCase().includes(categorySearch.toLowerCase());
                  }).length === 0 && (
                    <div className="px-4 py-2 text-slate-400 text-sm">
                      {t('categoryNotFound')}
                    </div>
                  )}
                </div>
              )}
              {errors.categoryName && (
                <p className="mt-1 text-sm text-red-400">{errors.categoryName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('language')}
              </label>
              <select
                {...register('language', { required: true })}
                value={selectedLanguage || language}
                onChange={(e) => {
                  const lang = e.target.value as 'tg' | 'ru' | 'en';
                  setValue('language', lang);
                  setSelectedLanguage(lang);
                }}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white"
              >
                <option value="tg" className="bg-slate-800">Тоҷикӣ</option>
                <option value="ru" className="bg-slate-800">Русӣ</option>
                <option value="en" className="bg-slate-800">Англисӣ</option>
              </select>
            </div>

            <div>
              <div className="flex items-center mb-2">
                <label className="block text-sm font-medium text-slate-300">
                  {t('price')}
                </label>
                <label className="flex items-center ml-4">
                  <input
                    type="checkbox"
                    checked={isFree}
                    onChange={(e) => {
                      setIsFree(e.target.checked);
                     
                    }}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20 rounded bg-slate-700/50"
                  />
                  <span className="ml-2 text-sm text-slate-300">{t('free')}</span>
                </label>
              </div>
              <input
                type="number"
                step="0.01"
                disabled={isFree}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder={isFree ? t('free') : t('price')}
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-400">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Тахфиф
              </label>
              <input
                type="text"
                {...register('textDiscount')}
                placeholder="Мисол: -30% "
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('pages')}
              </label>
              <input
                type="number"
                {...register('pageCount', { min: 0 })}
                placeholder={t('pagesPlaceholder')}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('publisher')}
              </label>
              <input
                type="text"
                {...register('publisher')}
                placeholder={t('publisherPlaceholder')}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('isbn')}
              </label>
              <input
                type="text"
                {...register('isbn')}
                placeholder={t('isbnPlaceholder')}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('year')}
              </label>
              <input
                type="number"
                {...register('yearPublished', { min: 1000, max: new Date().getFullYear() })}
                placeholder={t('yearPlaceholder')}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('description')}
            </label>
            <textarea
              rows={4}
              {...register('description', { required: `${t('description')} зарур аст` })}
              placeholder={t('descriptionPlaceholder')}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400 resize-none"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
            )}
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {t('tags')}
            </label>
            <input
              type="text"
              {...register('tags')}
              placeholder={t('tagsPlaceholder')}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
            />
          </div>

          <div className="mt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                {...register('isActive')}
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20 rounded bg-slate-700/50"
              />
              <span className="ml-2 text-sm text-slate-300">{t('isActive')}</span>
            </label>
          </div>
        </div>

            <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-xl p-8 border border-white/10">
             

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Файлҳои PDF/EPUB */}
                <div className="flex flex-col items-center">
                  <label className="block text-sm font-medium text-slate-300 mb-3 w-full">
                    {t('pdfFile')}
                  </label>
                  <label
                    htmlFor="pdf-file-upload"
                    className="flex flex-col items-center justify-center w-64 h-64 border-2 border-dashed border-purple-500/50 rounded-xl cursor-pointer bg-slate-700/30 hover:bg-slate-700/50 hover:border-purple-500 transition-all duration-300 group"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <svg
                        className="w-10 h-10 mb-3 text-purple-400 group-hover:text-purple-300 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                      <p className="mb-2 text-sm text-slate-300 text-center px-2">
                        {t('clickOrDrag')}
                      </p>
                      <p className="text-xs text-slate-400">PDF, EPUB</p>
                    </div>
                  <input
                      id="pdf-file-upload"
                    type="file"
                      accept=".pdf,.epub"
                      onChange={(e) => handleFileFormatChange(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {fullPdfFile && (
                    <div className="mt-3 w-64 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
                      <p className="text-sm text-green-300 flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        {fullPdfFile.name}
                      </p>
                    </div>
                  )}
                </div>

                {/* Намоиши пешакии сурат */}
                <div className="flex flex-col items-center">
                  <label className="block text-sm font-medium text-slate-300 mb-3 w-full">
                    {t('coverImage')}
                  </label>
                  <label
                    htmlFor="cover-image-upload"
                    className="relative cursor-pointer group"
                  >
                    {coverPreview ? (
                      <div className="relative w-64 h-64">
                        <img
                          src={coverPreview}
                          alt="Сурати китоб"
                          className="w-full h-full rounded-xl shadow-2xl border-2 border-purple-500/30 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          style={{ objectFit: 'contain' }}
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl flex items-center justify-center">
                          <div className="text-white text-center">
                            <svg
                              className="mx-auto h-8 w-8 mb-2"
                              stroke="currentColor"
                              fill="none"
                              viewBox="0 0 48 48"
                            >
                              <path
                                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <p className="text-xs font-medium">{t('clickToChange')}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-64 h-64 bg-gradient-to-br from-slate-700/50 to-slate-800/50 border-2 border-dashed border-purple-500/50 rounded-xl flex flex-col items-center justify-center p-4 transition-all duration-300 group-hover:border-purple-500 group-hover:bg-slate-700/70">
                        <div className="text-center">
                          <svg
                            className="mx-auto h-10 w-10 text-purple-400 mb-2 group-hover:scale-110 transition-transform duration-300"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 48 48"
                          >
                            <path
                              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <p className="text-sm font-medium text-slate-300 mb-1">
                            {t('coverImage')}
                          </p>
                          <p className="text-xs text-slate-400">
                            {t('previewText')}
                          </p>
                        </div>
                      </div>
                    )}
                  <input
                      id="cover-image-upload"
                    type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setCoverFile(file);
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setCoverPreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        } else {
                          setCoverPreview(null);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-white/10">
                <label className="block text-sm font-medium text-slate-300 mb-4">
                  {t('bookType')}
              </label>
                <div className="flex items-center p-4 bg-slate-700/30 rounded-lg border border-white/10 hover:bg-slate-700/50 transition-colors">
                  <input
                    type="checkbox"
                    {...register('hasAudio')}
                    className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-white/20 rounded bg-slate-700/50 cursor-pointer"
                  />
                  <span className="ml-3 text-sm font-medium text-slate-300">{t('audioBook')}</span>
              </div>
            </div>
            </div>
          </>
        )}

        {/* Қисми аудио файлҳо танҳо дар қадами дуюм намоиш дода мешавад */}
        {currentStep === 2 && (
          <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-xl p-8 border border-white/10">
            <div className="flex items-center mb-6">
              <div className="w-1 h-8 bg-gradient-to-b from-purple-600 to-purple-700 rounded-full mr-4"></div>
              <h2 className="text-2xl font-bold text-white">
                {t('step2')}
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('addAudioFiles')}
                </label>
                <input
                  type="file"
                  accept="audio/*"
                  multiple
                  onChange={handleAudioFilesChange}
                  className="mt-1 block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                  required={hasAudio}
                />
              </div>

              {audioChapters.length > 0 && (
                  <div className="mt-4 space-y-4">
                    <p className="text-sm font-medium text-slate-300">
                      {t('chapterInfo')} ({audioChapters.length}):
                    </p>
                    {audioChapters.map((chapter, index) => (
                      <div key={index} className="p-4 bg-slate-700/50 rounded-lg border border-white/10">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1">
                              {t('chapterName')}
                            </label>
                            <input
                              type="text"
                              value={chapter.title}
                              onChange={(e) => {
                                const updated = [...audioChapters];
                                updated[index].title = e.target.value;
                                setAudioChapters(updated);
                              }}
                              className="w-full px-3 py-2 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-800/50 text-white placeholder:text-slate-400 text-sm"
                              placeholder={t('chapterNamePlaceholder')}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1">
                              {t('chapterSubtitle')}
                            </label>
                            <input
                              type="text"
                              value={chapter.subTitle}
                              onChange={(e) => {
                                const updated = [...audioChapters];
                                updated[index].subTitle = e.target.value;
                                setAudioChapters(updated);
                              }}
                              className="w-full px-3 py-2 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-800/50 text-white placeholder:text-slate-400 text-sm"
                              placeholder={t('chapterSubtitlePlaceholder')}
                            />
                          </div>
                          <div className="flex items-center pt-6">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={chapter.isFreePreview}
                                onChange={(e) => {
                                  const updated = [...audioChapters];
                                  updated[index].isFreePreview = e.target.checked;
                                  setAudioChapters(updated);
                                }}
                                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20 rounded bg-slate-700/50"
                              />
                              <span className="ml-2 text-sm text-slate-300">{t('freePreview')}</span>
                            </label>
                          </div>
                        </div>
                        <div className="mt-2">
                          {chapter.uploading ? (
                            <div className="space-y-2">
                              <div className="text-xs text-slate-300 font-medium">
                                {t('uploading')}
                              </div>
                              <div className="w-full bg-slate-700 rounded-full h-2">
                                <div
                                  className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                                  style={{
                                    width: `${chapter.uploadProgress || 0}%`,
                                  }}
                                ></div>
                              </div>
                              <p className="text-xs text-slate-400">
                                {chapter.uploadProgress || 0}% {t('completed')}
                              </p>
                            </div>
                          ) : chapter.audioUrl ? (
                            <div className="text-xs text-slate-400">
                              <div className="flex items-center justify-between mb-1">
                                <span>{t('file')}: {chapter.file?.name || t('uploaded')} | 
                                  {t('size')}: {chapter.file ? (chapter.file.size / 1024 / 1024).toFixed(2) : '0'} MB | 
                                  {t('duration')}: {Math.floor(chapter.duration / 60)}:{(chapter.duration % 60).toString().padStart(2, '0')}
                                </span>
                                <span className="text-green-400 font-medium">{t('uploaded')} ✓</span>
                              </div>
                            </div>
                          ) : chapter.file ? (
                            <div className="text-xs text-slate-400">
                              {t('file')}: {chapter.file.name} | 
                              {t('size')}: {(chapter.file.size / 1024 / 1024).toFixed(2)} MB | 
                              {t('duration')}: {Math.floor(chapter.duration / 60)}:{(chapter.duration % 60).toString().padStart(2, '0')}
                            </div>
                          ) : (
                            <div>
                              <label className="block text-xs font-medium text-slate-300 mb-1">
                                {t('audioFile')}
                              </label>
                              <input
                                type="file"
                                accept="audio/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleChapterFileChange(index, file);
                                  }
                                }}
                                className="block w-full text-xs text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                              />
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = audioChapters.filter((_, i) => i !== index);
                            setAudioChapters(updated);
                            const updatedFiles = audioFiles.filter((_, i) => i !== index);
                            setAudioFiles(updatedFiles);
                          }}
                          className="mt-2 text-xs text-red-400 hover:text-red-300 transition-colors"
                        >
                          {t('deleteChapter')}
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddChapter}
                      className="w-full mt-4 px-4 py-3 border-2 border-dashed border-white/20 rounded-lg text-sm font-medium text-slate-300 hover:border-purple-500 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-200 flex items-center justify-center"
                    >
                      <PlusCircleIcon className="h-5 w-5 mr-2" />
                      {t('addChapter')}
                    </button>
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Progress Bar - боло аз тугмаҳо */}
        {uploading && uploadProgress.total > 0 && (
          <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-xl p-6 mt-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-300">
                {uploadProgress.message}
              </span>
              <span className="text-sm font-medium text-slate-300">
                {uploadProgress.current} / {uploadProgress.total}
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2.5">
              <div
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-2.5 rounded-full transition-all duration-300"
                style={{
                  width: `${(uploadProgress.current / uploadProgress.total) * 100}%`,
                }}
              ></div>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              {Math.round((uploadProgress.current / uploadProgress.total) * 100)}% {t('completed')}
            </p>
          </div>
        )}

        <div className="flex justify-end space-x-4 pt-6 border-t border-white/10">
          {currentStep === 2 && (
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-6 py-3 bg-slate-700/50 text-slate-300 font-semibold rounded-lg shadow-md hover:shadow-lg border border-white/10 transform hover:-translate-y-0.5 transition-all duration-200"
            >
                {t('back')}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/books')}
            className="px-6 py-3 bg-slate-700/50 text-slate-300 font-semibold rounded-lg shadow-md hover:shadow-lg border border-white/10 transform hover:-translate-y-0.5 transition-all duration-200"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t('loadingButton')}
              </span>
            ) : (
              t('saveButton')
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

