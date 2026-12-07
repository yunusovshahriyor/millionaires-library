import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { PlusCircleIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { getBook, updateBook } from '../services/books';
import { getCurrentUser, isAdmin } from '../services/auth';
import { uploadBookCover, uploadBookPDF, uploadBookEPUB, uploadBookAudio, deleteFileByUrl, downloadFileFromUrl } from '../services/storage';
import { getCategories } from '../services/categories';
import { getAllAuthors } from '../services/authors';
import type { Book, AudioChapter } from '../types/book';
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
  rating: number;
  readers: number;
  tags: string;
  pageCount?: number;
  publisher?: string;
  isbn?: string;
  yearPublished?: number;
  isActive: boolean;
  isFeatured: boolean;
}

export default function EditBookPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [fullPdfFile, setFullPdfFile] = useState<File | null>(null);
  const [audioFiles, setAudioFiles] = useState<File[]>([]);
  const [audioChapters, setAudioChapters] = useState<Array<{
    file?: File;
    title: string;
    subTitle: string;
    isFreePreview: boolean;
    order: number;
    duration: number;
    existingChapter?: AudioChapter;
    audioUrl?: string; // URL-и файли upload шуда
    uploading?: boolean; // Оё файл upload мешавад?
    uploadProgress?: number; // Progress-и upload (0-100)
  }>>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm<BookFormData>();

  const hasPDF = watch('hasPDF');
  const hasAudio = watch('hasAudio');
  const language = watch('language');
  const [isFree, setIsFree] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'tg' | 'ru' | 'en' | null>(null);
  const [authorSearch, setAuthorSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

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
      title: 'Таҳрири китоб',
      subtitle1: 'Маълумоти китобро тағйир диҳед',
      bookName: 'Номи китоб',
      bookNamePlaceholder: 'Номи китобро ворид кунед',
      authorName: 'Номи нависанда',
      authorPlaceholder: 'Нависанда...',
      category: 'Категория',
      categoryPlaceholder: 'Категория...',
      language: 'Забон',
      price: 'Нарх (Сомонӣ)',
      free: 'Ройгон',
      pages: 'Шумораи саҳифаҳо',
      discount: 'Тахфиф',
      discountPlaceholder: 'Мисол: -30% барои обуначиён',
      publisher: 'Нашриёт',
      isbn: 'ISBN',
      year: 'Соли нашр',
      description: 'Тавсиф',
      descriptionPlaceholder: 'Тавсифи китобро нависед',
      tags: 'Тегҳо',
      tagsPlaceholder: 'Мисол: таърих, адабиёт, илм',
      isActive: 'Фаъол',
      coverImage: 'Сурати китоб (JPG, PNG, WebP)',
      pdfFile: 'PDF ё EPUB файл',
      bookType: 'Намуди китоб',
      audioBook: 'Аудио китоб',
      authorNotFound: 'Нависанда ёфт нашуд',
      categoryNotFound: 'Категория ёфт нашуд',
      saveButton: 'Навсозӣ кардан',
      loadingButton: 'Бор шуда истодааст...',
      clickOrDrag: 'Клик кунед ё файлро кашида оред',
      clickToChange: 'Ба тағйир додани сурат клик кунед',
      editAudioFiles: 'Таҳрир кардани аудио файлҳо',
      audioChapters: 'Аудио бобҳо',
      chapterName: 'Номи боб',
      chapterNamePlaceholder: 'Пешгуфтор...',
      chapterDescription: 'Тавсифи боб',
      chapterDescriptionPlaceholder: 'Маълумот...',
      freePreview: 'Ройгон (Preview)',
      addChapter: 'Иловаи боб',
      deleteChapter: 'Нест кардани боб',
      downloadAudio: 'Боргирӣ',
      downloadAllAudio: 'Ҳамаи аудиоҳоро боргирӣ кунед',
      downloading: 'Боргирӣ шуда истодааст...',
      audioFile: 'Файли аудио',
      replaceAudioFile: 'Иваз кардани файли аудио',
      uploadingFile: 'Боркунии файл...',
      fileUploaded: 'Upload шуд',
      returnToOldFile: 'Баргардондан ба файли қадим',
      currentFile: 'Файли мавҷуд',
      fileSize: 'Ҳаҷм',
      duration: 'Муддат',
      show: 'Намоиш',
      replace: 'Иваз кардани',
      file: 'Файл',
      newFile: 'Файли нав',
      completed: 'анҷом ёфт',
    },
    ru: {
      title: 'Редактирование книги',
      subtitle1: 'Измените информацию о книге',
      bookName: 'Название книги',
      bookNamePlaceholder: 'Введите название книги',
      authorName: 'Имя автора',
      authorPlaceholder: 'Автор...',
      category: 'Категория',
      categoryPlaceholder: 'Категория...',
      language: 'Язык',
      price: 'Цена (Сомони)',
      free: 'Бесплатно',
      pages: 'Количество страниц',
      discount: 'Скидка',
      discountPlaceholder: 'Пример: -30% для подписчиков',
      publisher: 'Издательство',
      isbn: 'ISBN',
      year: 'Год издания',
      description: 'Описание',
      descriptionPlaceholder: 'Напишите описание книги',
      tags: 'Теги',
      tagsPlaceholder: 'Пример: история, литература, наука',
      isActive: 'Активен',
      coverImage: 'Обложка книги (JPG, PNG, WebP)',
      pdfFile: 'PDF или EPUB файл',
      bookType: 'Тип книги',
      audioBook: 'Аудио книга',
      authorNotFound: 'Автор не найден',
      categoryNotFound: 'Категория не найдена',
      saveButton: 'Обновить',
      loadingButton: 'Загрузка...',
      clickOrDrag: 'Нажмите или перетащите файл',
      clickToChange: 'Нажмите, чтобы изменить изображение',
      editAudioFiles: 'Редактирование аудио файлов',
      audioChapters: 'Аудио главы',
      chapterName: 'Название главы',
      chapterNamePlaceholder: 'Предисловие...',
      chapterDescription: 'Описание главы',
      chapterDescriptionPlaceholder: 'Информация...',
      freePreview: 'Бесплатно (Превью)',
      addChapter: 'Добавить главу',
      deleteChapter: 'Удалить главу',
      downloadAudio: 'Скачать',
      downloadAllAudio: 'Скачать все аудио',
      downloading: 'Скачивание...',
      audioFile: 'Аудио файл',
      replaceAudioFile: 'Заменить аудио файл',
      uploadingFile: 'Загрузка файла...',
      fileUploaded: 'Загружено',
      returnToOldFile: 'Вернуться к старому файлу',
      currentFile: 'Текущий файл',
      fileSize: 'Размер',
      duration: 'Длительность',
      show: 'Показать',
      replace: 'Заменить',
      file: 'Файл',
      newFile: 'Новый файл',
      completed: 'завершено',
    },
    en: {
      title: 'Edit Book',
      subtitle1: 'Edit book information',
      bookName: 'Book Name',
      bookNamePlaceholder: 'Enter book name',
      authorName: 'Author Name',
      authorPlaceholder: 'Author...',
      category: 'Category',
      categoryPlaceholder: 'Category...',
      language: 'Language',
      price: 'Price (Somoni)',
      free: 'Free',
      pages: 'Number of pages',
      discount: 'Discount',
      discountPlaceholder: 'Example: -30% for subscribers',
      publisher: 'Publisher',
      isbn: 'ISBN',
      year: 'Year Published',
      description: 'Description',
      descriptionPlaceholder: 'Write book description',
      tags: 'Tags',
      tagsPlaceholder: 'Example: history, literature, science',
      isActive: 'Active',
      coverImage: 'Book Cover (JPG, PNG, WebP)',
      pdfFile: 'PDF or EPUB file',
      bookType: 'Book Type',
      audioBook: 'Audio Book',
      authorNotFound: 'Author not found',
      categoryNotFound: 'Category not found',
      saveButton: 'Update',
      loadingButton: 'Loading...',
      clickOrDrag: 'Click or drag file here',
      clickToChange: 'Click to change image',
      editAudioFiles: 'Edit audio files',
      audioChapters: 'Audio chapters',
      chapterName: 'Chapter name',
      chapterNamePlaceholder: 'Preface...',
      chapterDescription: 'Chapter description',
      chapterDescriptionPlaceholder: 'Information...',
      freePreview: 'Free (Preview)',
      addChapter: 'Add chapter',
      deleteChapter: 'Delete chapter',
      downloadAudio: 'Download',
      downloadAllAudio: 'Download all audio',
      downloading: 'Downloading...',
      audioFile: 'Audio file',
      replaceAudioFile: 'Replace audio file',
      uploadingFile: 'Uploading file...',
      fileUploaded: 'Uploaded',
      returnToOldFile: 'Return to old file',
      currentFile: 'Current file',
      fileSize: 'Size',
      duration: 'Duration',
      show: 'Show',
      replace: 'Replace',
      file: 'File',
      newFile: 'New file',
      completed: 'completed',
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
        resolve(0);
      });
    });
  };

  // Илова кардани файлҳои нави аудио
  const handleAudioFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (!id || !book) {
      toast.error('Лутфан аввал маълумоти китобро бор кунед');
      return;
    }

    const bookName = book.bookName;

    for (const file of files) {
      await getAudioDuration(file);
      let chapterIndex = 0;

   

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
  // Боргирии аудио файли боб ба компютер
  const [downloadingAudio, setDownloadingAudio] = useState<number | 'all' | null>(null);

  const getChapterAudioUrl = (chapter: (typeof audioChapters)[number]) =>
    chapter.audioUrl || chapter.existingChapter?.audioUrl || '';

  const getChapterFileName = (chapter: (typeof audioChapters)[number], index: number) => {
    const url = getChapterAudioUrl(chapter);
    const rawName = decodeURIComponent(url.split('?')[0].split('/').pop() || '');
    const ext = (rawName.includes('.') ? rawName.split('.').pop() : '') || 'mp3';
    const base = (chapter.title || `audio_${index + 1}`).replace(/[\\/:*?"<>|]+/g, '_').trim();
    return `${String(index + 1).padStart(2, '0')}_${base}.${ext}`;
  };

  const handleDownloadChapter = async (index: number) => {
    const chapter = audioChapters[index];
    const url = chapter && getChapterAudioUrl(chapter);
    if (!url) {
      toast.error('Файл барои боргирӣ ёфт нашуд');
      return;
    }
    setDownloadingAudio(index);
    try {
      await downloadFileFromUrl(url, getChapterFileName(chapter, index));
    } catch (error: any) {
      toast.error(`Боргирӣ нашуд: ${error.message || error}`);
    } finally {
      setDownloadingAudio(null);
    }
  };

  const handleDownloadAllChapters = async () => {
    setDownloadingAudio('all');
    let done = 0;
    try {
      for (let i = 0; i < audioChapters.length; i++) {
        const url = getChapterAudioUrl(audioChapters[i]);
        if (!url) continue;
        try {
          await downloadFileFromUrl(url, getChapterFileName(audioChapters[i], i));
          done++;
        } catch (error: any) {
          toast.error(`Боби ${i + 1}: боргирӣ нашуд (${error.message || error})`);
        }
      }
      if (done > 0) toast.success(`Боргирӣ шуд: ${done}`);
    } finally {
      setDownloadingAudio(null);
    }
  };

  const handleAddChapter = () => {
    const newChapter = {
      file: undefined as File | undefined,
      title: ``,
      subTitle: '',
      isFreePreview: false,
      order: audioChapters.length + 1, // Ба таври автомати муайян карда мешавад
      duration: 0,
    };
    setAudioChapters([...audioChapters, newChapter]);
  };

  // Илова кардани файл ба боби мавҷуд
  const handleChapterFileChange = async (index: number, file: File) => {
    if (!id || !book) {
      toast.error('Лутфан аввал маълумоти китобро бор кунед');
      return;
    }

    const bookName = book.bookName;
    const chapterData = audioChapters[index];

    // Нест кардани файли пештара аз Storage агар мавҷуд бошад
    if (chapterData?.existingChapter?.audioUrl) {
      try {
        await deleteFileByUrl(chapterData.existingChapter.audioUrl);
        toast.success('Файли пештара аз Storage нест карда шуд');
      } catch (error: any) {
        console.warn('Хатогӣ дар нест кардани файли пештараи аудио:', error.message || error);
        // Идома додани раванд ҳатто агар нест кардани файли қадима муваффақ нашавад
      }
    } else if (chapterData?.audioUrl) {
      // Агар файл аллакай upload шуда бошад, вале existingChapter нест (яъне файли нав)
      try {
        await deleteFileByUrl(chapterData.audioUrl);
        toast.success('Файли пештара аз Storage нест карда шуд');
      } catch (error: any) {
        console.warn('Хатогӣ дар нест кардани файли пештараи аудио:', error.message || error);
      }
    }

    const duration = await getAudioDuration(file);
    const updated = [...audioChapters];
    updated[index] = {
      ...updated[index],
      file,
      duration,
      uploading: true,
      uploadProgress: 1,
      audioUrl: undefined,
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
      if (!id) {
        navigate('/books');
        return;
      }

      try {
        const [bookData, cats, auths] = await Promise.all([
          getBook(id),
          getCategories(),
          getAllAuthors(),
        ]);

        if (!bookData) {
          toast.error('Китоб ёфт нашуд');
          navigate('/books');
          return;
        }

        // Санҷидани тааллуқи китоб ба корбар
        const currentUser = getCurrentUser();
        if (!currentUser) {
          toast.error('Корбар ворид нашудааст');
          navigate('/books');
          return;
        }

        // Агар корбар админ набошад, танҳо китобҳои худро таҳрир карда метавонад
        const adminStatus = await isAdmin(currentUser.uid);
        if (!adminStatus && bookData.userId && bookData.userId !== currentUser.uid) {
          toast.error('Шумо ҳуқуқи таҳрири ин китобро надоред');
          navigate('/books');
          return;
        }

        setBook(bookData);
        setCategories(cats);
        setAuthors(auths);

        // Муайян кардани selectedLanguage аз забон дар база
        if (bookData.language) {
          const lang = bookData.language as string;
          if (lang === 'Тоҷикӣ' || lang === 'tg') {
            setSelectedLanguage('tg');
          } else if (lang === 'Русӣ' || lang === 'ru') {
            setSelectedLanguage('ru');
          } else if (lang === 'Англисӣ' || lang === 'en') {
            setSelectedLanguage('en');
          }
        }

        // Бор кардани сурати китоб барои preview
        if (bookData.bookImage) {
          setCoverPreview(bookData.bookImage);
        }

        // Бор кардани бобҳои мавҷуд
        if (bookData.audioChapters && bookData.audioChapters.length > 0) {
          const existingChapters = bookData.audioChapters.map((chapter) => ({
            existingChapter: chapter,
            title: chapter.title,
            subTitle: chapter.subTitle || '',
            isFreePreview: chapter.isFreePreview,
            order: chapter.order,
            duration: chapter.duration,
            audioUrl: chapter.audioUrl, // Нигоҳ доштани URL-и мавҷуд
          }));
          setAudioChapters(existingChapters);
        }

        // Муайян кардани hasPDF ва hasAudio
        const hasPDFValue = bookData.hasPDF !== undefined 
          ? bookData.hasPDF 
          : (bookData.type === 'PDF' || bookData.type === 'PDF+Audio' || !!bookData.fullPdfUrl);
        const hasAudioValue = bookData.hasAudio !== undefined 
          ? bookData.hasAudio 
          : (bookData.type === 'Audio' || bookData.type === 'PDF+Audio' || !!bookData.audioUrl || (bookData.audioUrls && bookData.audioUrls.length > 0) || (bookData.audioChapters && bookData.audioChapters.length > 0));

        const priceValue = bookData.price || 0;
        // Агар дар база майдони isFree мавҷуд бошад, онро истифода мекунем, ва агар не, аз нарх муайян мекунем
        const isFreeValue = bookData.isFree !== undefined ? bookData.isFree : (priceValue === 0);
        setIsFree(isFreeValue);

        // Табдил додани номи забон ба коди забон барои form
        let languageCode: 'tg' | 'ru' | 'en' = 'tg';
        if (bookData.language) {
          const lang = bookData.language as string;
          if (lang === 'Тоҷикӣ' || lang === 'tg') {
            languageCode = 'tg';
          } else if (lang === 'Русӣ' || lang === 'ru') {
            languageCode = 'ru';
          } else if (lang === 'Англисӣ' || lang === 'en') {
            languageCode = 'en';
          }
        }

        reset({
          bookName: bookData.bookName,
          authorName: bookData.authorName,
          categoryName: bookData.categoryName,
          hasPDF: hasPDFValue,
          hasAudio: hasAudioValue,
          description: bookData.description,
          language: languageCode,
          price: priceValue,
          textDiscount: bookData.textDiscount || '',
          rating: bookData.rating,
          readers: bookData.readers || 0,
          tags: Array.isArray(bookData.tags) ? bookData.tags.join(', ') : (bookData.tags || ''),
          pageCount: bookData.pageCount,
          publisher: bookData.publisher || '',
          isbn: bookData.isbn || '',
          yearPublished: bookData.yearPublished,
          isActive: bookData.isActive,
          isFeatured: bookData.isFeatured || false,
        });

        // Бор кардани authorSearch ва categorySearch
        if (bookData.authorName && auths.length > 0) {
          const author = auths.find(a => a.name === bookData.authorName);
          if (author) {
            const lang = languageCode;
            if (lang === 'ru' && author.nameRu) {
              setAuthorSearch(author.nameRu);
            } else if (lang === 'en' && author.nameEn) {
              setAuthorSearch(author.nameEn);
            } else {
              setAuthorSearch(author.name);
            }
          } else {
            setAuthorSearch(bookData.authorName);
          }
        }

        if (bookData.categoryName && cats.length > 0) {
          const category = cats.find(c => c.name === bookData.categoryName);
          if (category) {
            const lang = languageCode;
            if (lang === 'ru' && category.nameRu) {
              setCategorySearch(category.nameRu);
            } else if (lang === 'en' && category.nameEn) {
              setCategorySearch(category.nameEn);
            } else {
              setCategorySearch(category.name);
            }
          } else {
            setCategorySearch(bookData.categoryName);
          }
        }
      } catch (error: any) {
        toast.error(error.message || 'Хатогие дар бор кардани китоб');
        navigate('/books');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, navigate, reset]);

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

  // Функсия барои намоиш додани хатогиҳои validation дар toast
  const onError = (errors: any) => {
    Object.keys(errors).forEach((key) => {
      const error = errors[key];
      if (error?.message) {
        toast.error(error.message);
      }
    });
  };

  const onSubmit = async (data: BookFormData) => {
    if (!id || !book) return;

    // Санҷидани тааллуқи китоб ба корбар
    const currentUser = getCurrentUser();
    if (!currentUser) {
      toast.error('Корбар ворид нашудааст');
      return;
    }

    // Агар корбар админ набошад, танҳо китобҳои худро навсозӣ карда метавонад
    const adminStatus = await isAdmin(currentUser.uid);
    if (!adminStatus && book.userId && book.userId !== currentUser.uid) {
      toast.error('Шумо ҳуқуқи навсозии ин китобро надоред');
      return;
    }

    setUploading(true);

    try {
      let bookImage = book.bookImage;
      let urlFile = (book as any).urlFile || book.fullPdfUrl || (book as any).demoPdfUrl || '';
      let chapters: AudioChapter[] = book.audioChapters || [];

      // Истифодаи номи китоб барои папка дар Storage
      // Агар номи китоб тағйир ёфта бошад, номи навро истифода мекунем
      const bookName = data.bookName || book.bookName;

      // Upload кардани файлҳои нав агар интихоб шуда бошанд
      // Пеш аз upload кардани файли нав, файли қадимаро нест мекунем
      if (coverFile) {
        // Аввал расми қадимаро аз Storage нест мекунем (аз URL-и дар база буда)
        if (book.bookImage) {
          try {
            await deleteFileByUrl(book.bookImage);
          } catch (error: any) {
            // Агар хатогӣ рух диҳад, онро сабт мекунем, вале амали upload-ро идома медиҳем
            console.warn('Хатогӣ дар нест кардани файли қадимаи сурат:', error.message || error);
          }
        }
        // Баъд расми навро upload мекунем (ба ҷои расми қадима)
        bookImage = await uploadBookCover(coverFile, bookName);
      }

      if (fullPdfFile) {
        // Аввал файли қадимаи PDF/EPUB-ро аз Storage нест мекунем (аз URL-и дар база буда)
        if (urlFile) {
          try {
            await deleteFileByUrl(urlFile);
          } catch (error: any) {
            console.warn('Хатогӣ дар нест кардани файли қадима:', error.message || error);
          }
        }
        // Баъд файли навро upload мекунем
        const fileFormat = detectFileFormat(fullPdfFile);
        if (fileFormat === 'epub') {
          urlFile = await uploadBookEPUB(fullPdfFile, bookName, 'full');
        } else if (fileFormat === 'pdf') {
          urlFile = await uploadBookPDF(fullPdfFile, bookName, 'full');
        } else {
          throw new Error('Формати файл нодуруст аст. Лутфан файли PDF ё EPUB-ро интихоб кунед');
        }
      }

      // Навсозии бобҳои мавҷуд ва upload кардани бобҳои нав
      const updatedChapters: AudioChapter[] = [];
      
      for (let i = 0; i < audioChapters.length; i++) {
        const chapterData = audioChapters[i];
        const order = i + 1; // Ба таври автомати муайян карда мешавад
        
        // Агар боби мавҷуд бошад ва файли нав нест, мавҷудбударо истифода мекунем
        if (chapterData.existingChapter && !chapterData.file) {
          const chapter: AudioChapter = {
            id: chapterData.existingChapter.id,
            audioUrl: chapterData.existingChapter.audioUrl,
            bookId: chapterData.existingChapter.bookId,
            duration: chapterData.existingChapter.duration,
            fileSize: chapterData.existingChapter.fileSize,
            isFreePreview: chapterData.isFreePreview,
            order: order, // Ба таври автомати муайян карда мешавад
            title: chapterData.title,
          };
          // Иловаи subTitle танҳо агар мавҷуд бошад
          if (chapterData.subTitle && chapterData.subTitle.trim()) {
            chapter.subTitle = chapterData.subTitle.trim();
          }
          updatedChapters.push(chapter);
        } 
        // Агар файли нав бошад ё аллакай upload шуда бошад
        else if (chapterData.file || chapterData.audioUrl) {
          // Агар файл аллакай upload шуда бошад, URL-ро истифода мекунем
          let audioUrl = chapterData.audioUrl;
          
          // Агар файл аллакай upload нашуда бошад, upload мекунем
          if (!audioUrl && chapterData.file) {
            // Аввал файли қадимаи аудиоро аз Storage нест мекунем (аз URL-и дар база буда)
            if (chapterData.existingChapter?.audioUrl) {
              try {
                await deleteFileByUrl(chapterData.existingChapter.audioUrl);
              } catch (error: any) {
                console.warn('Хатогӣ дар нест кардани файли қадимаи аудио:', error.message || error);
              }
            }
            // Баъд файли навро upload мекунем (ба ҷои файли қадима)
            audioUrl = await uploadBookAudio(chapterData.file, bookName);
          }
          
          if (!audioUrl) {
            continue; // Агар URL нест, гузаштан
          }
          
          const chapterId = chapterData.existingChapter?.id || `chapter_${String(updatedChapters.length + 1).padStart(3, '0')}`;
          
          const chapter: AudioChapter = {
            id: chapterId,
            audioUrl,
            bookId: id,
            duration: chapterData.duration,
            fileSize: chapterData.file?.size || chapterData.existingChapter?.fileSize || 0,
            isFreePreview: chapterData.isFreePreview,
            order: order, // Ба таври автомати муайян карда мешавад
            title: chapterData.title,
          };
          // Иловаи subTitle танҳо агар мавҷуд бошад
          if (chapterData.subTitle && chapterData.subTitle.trim()) {
            chapter.subTitle = chapterData.subTitle.trim();
          }
          updatedChapters.push(chapter);
        }
        // Агар боби нав бошад ва файл нест, онро нест мекунем (бояд файл дошта бошад)
      }
      
      // Санҷидани бобҳое, ки файл надоранд
      const chaptersWithoutFiles = audioChapters.filter((ch) => !ch.file && !ch.existingChapter && !ch.audioUrl);
      if (chaptersWithoutFiles.length > 0) {
        toast.error('Лутфан барои ҳамаи бобҳои нав файлҳои аудиоро интихоб кунед');
        setUploading(false);
        return;
      }

      // Санҷидани бобҳое, ки аллакай upload мешаванд
      const chaptersUploading = audioChapters.filter(ch => ch.uploading);
      if (chaptersUploading.length > 0) {
        toast.error('Лутфан интизор шавед, то файлҳо upload шаванд');
        setUploading(false);
        return;
      }

      // Нест кардани файлҳои бобҳое, ки нест карда шудаанд
      // (яъне бобҳое, ки дар book.audioChapters мавҷуданд, вале дар updatedChapters нестанд)
      const existingChapterIds = new Set(updatedChapters.map(ch => ch.id));
      const deletedChapters = chapters.filter(ch => !existingChapterIds.has(ch.id));
      
      for (const deletedChapter of deletedChapters) {
        if (deletedChapter.audioUrl) {
          try {
            await deleteFileByUrl(deletedChapter.audioUrl);
            console.log('Файли боби нестшуда аз Storage нест карда шуд:', deletedChapter.id);
          } catch (error: any) {
            console.warn('Хатогӣ дар нест кардани файли боби нестшуда:', error.message || error);
          }
        }
      }
      
      chapters = updatedChapters;

      // Санҷидани бобҳои аудио - агар ҳама нест карда шаванд
      const hasAudioChapters = chapters.length > 0;
      
      // Агар бобҳои аудио нестанд, hasAudio бояд false бошад
      const finalHasAudio = hasAudioChapters && hasAudio;

      // Таҳияи маълумоти китоб
      const tagsArray = data.tags
        ? data.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [];

      // Муайян кардани type
      let bookType: 'PDF' | 'Audio' | 'EPUB' | 'PDF+Audio' = book.type as 'PDF' | 'Audio' | 'EPUB' | 'PDF+Audio' || 'PDF';
      const fileFormat = fullPdfFile ? detectFileFormat(fullPdfFile) : null;
      
      // Агар бобҳои аудио нестанд, намуди китобро ба PDF/EPUB иваз мекунем
      if (!hasAudioChapters) {
        if (fileFormat === 'epub') {
          bookType = 'EPUB';
        } else if (fileFormat === 'pdf') {
          bookType = 'PDF';
        } else if (hasPDF) {
          // Агар файл нав нест, аммо hasPDF мавҷуд аст
          bookType = 'PDF';
        }
      } else if (finalHasAudio && fullPdfFile) {
        // Агар ҳам Audio ва ҳам PDF мавҷуд бошад
        if (fileFormat === 'epub') {
          bookType = 'EPUB';
        } else {
          bookType = 'PDF+Audio';
        }
      } else if (finalHasAudio) {
        // Агар танҳо Audio бошад
        bookType = 'Audio';
      } else if (fileFormat === 'epub') {
        bookType = 'EPUB';
      } else if (fileFormat === 'pdf') {
        bookType = 'PDF';
      } else if (hasPDF) {
        // Агар файл нав нест, аммо hasPDF мавҷуд аст
        bookType = 'PDF';
      }

      // Санҷидани файлҳои PDF/EPUB - агар на файли нав ва на файли қадима мавҷуд набошад
      const hasPdfFile = fullPdfFile || urlFile || (book as any).urlFile || book.fullPdfUrl || (book as any).demoPdfUrl;
      
      // Агар ҳам бобҳои аудио ва ҳам файли PDF/EPUB нестанд, китоб ғайрифаъол мешавад
      const finalIsActive = !hasAudioChapters && !hasPdfFile ? false : data.isActive;

      // Муайян кардани format барои web app
      // format бояд 'pdf', 'epub', ё 'audio' бошад
      let format: 'pdf' | 'epub' | 'audio' = (book as any).format || 'pdf';
      
      if (bookType === 'Audio') {
        format = 'audio';
      } else if (fileFormat === 'epub' || bookType === 'EPUB') {
        format = 'epub';
      } else if (fileFormat === 'pdf' || bookType === 'PDF' || bookType === 'PDF+Audio') {
        format = 'pdf';
      }

      // Эҷоди объекти навсозӣ бо танҳо майдонҳои мавҷуд
      const updateData: any = {
        userId: book.userId || currentUser.uid, // Нигоҳ доштани userId
        bookName: data.bookName,
        authorName: data.authorName,
        bookImage,
        categoryName: data.categoryName,
        type: bookType,
        format: format, // Майдони format барои web app
        hasPDF: fullPdfFile ? hasPDF : (book.hasPDF || false),
        hasAudio: finalHasAudio,
        description: data.description,
        language: (() => {
          const languageMap: { [key: string]: string } = {
            'tg': 'Тоҷикӣ',
            'ru': 'Русӣ',
            'en': 'Англисӣ'
          };
          return languageMap[data.language] || data.language;
        })(),
        price: data.price,
        rating: book.rating || 5, // Нигоҳ доштани қимати қадим
        readers: book.readers || 0, // Нигоҳ доштани қимати қадим
        numSale: book.numSale || book.readers || 0, // Нигоҳ доштани қимати қадим
        isActive: finalIsActive,
        isFree: isFree,
        tags: tagsArray,
        updatedAt: new Date().toISOString(), // Навсозии вақти навсозӣ
      };

      // Иловаи urlFile барои web app
      if (urlFile && (format === 'pdf' || format === 'epub')) {
        updateData.urlFile = urlFile;
      } else if (!updateData.urlFile && (book as any).urlFile && (format === 'pdf' || format === 'epub')) {
        // Агар urlFile навсозӣ нашуда бошад, мавҷудбударо нигоҳ медорем
        updateData.urlFile = (book as any).urlFile;
      }
      // Навсозӣ ё нест кардани audioChapters
      if (chapters.length > 0) {
        updateData.audioChapters = chapters;
        // Барои мутаобиқат бо китобҳои қадим, агар танҳо як боб бошад
        if (chapters.length === 1) {
          updateData.audioUrl = chapters[0].audioUrl;
        } else {
          // Агар бобҳои зиёд мавҷуд бошанд, audioUrl-ро нест мекунем
          updateData.audioUrl = null;
        }
      } else {
        // Агар ҳамаи бобҳо нест карда шаванд, audioChapters ва audioUrl-ро нест мекунем
        // Дар Firebase Realtime Database, барои нест кардани майдони мавҷуд, мо бояд null-ро фиристем
        updateData.audioChapters = null;
        updateData.audioUrl = null;
      }
      if (data.textDiscount && data.textDiscount.trim()) {
        updateData.textDiscount = data.textDiscount.trim();
      }
      if (data.pageCount) {
        updateData.pageCount = data.pageCount;
      }
      if (data.publisher && data.publisher.trim()) {
        updateData.publisher = data.publisher.trim();
      }
      if (data.isbn && data.isbn.trim()) {
        updateData.isbn = data.isbn.trim();
      }
      if (data.yearPublished) {
        updateData.yearPublished = data.yearPublished;
      }

      await updateBook(id, updateData);
      toast.success('Китоб бо муваффақият навсозӣ шуд!');
      navigate('/books');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозии китоб');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Бор шуда истодааст...</div>
      </div>
    );
  }

  if (!book) {
    return null;
  }

  return (
    <div className="space-y-0 md:space-y-6">
      <div className="hidden md:block">
        <h1 className="text-4xl font-bold text-white mb-2">
          {selectedLanguage ? t('title') : 'Таҳрири китоб'}
        </h1>
        <p className="text-lg text-slate-400">
          {t('subtitle1')}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
        <div>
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
                            e.preventDefault();
                            setAuthorSearch(displayName);
                            setValue('authorName', author.name);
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
                            e.preventDefault();
                            setCategorySearch(displayName);
                            setValue('categoryName', cat.name);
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
                      if (e.target.checked) {
                        setValue('price', 0);
                      }
                    }}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20 rounded bg-slate-700/50"
                  />
                  <span className="ml-2 text-sm text-slate-300">{t('free')}</span>
                </label>
              </div>
              <input
                type="number"
                step="0.01"
                {...register('price', { min: 0 })}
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
                {t('discount')}
              </label>
              <input
                type="text"
                {...register('textDiscount')}
                placeholder={t('discountPlaceholder')}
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

            <div>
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
                  {((book as any).urlFile || book.fullPdfUrl || (book as any).demoPdfUrl) && !fullPdfFile && (
                    <div className="mt-3 w-64 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                      <p className="text-sm text-blue-300">
                        Файли ҷорӣ: <a href={(book as any).urlFile || book.fullPdfUrl || (book as any).demoPdfUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-200">Намоиш</a>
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
                            {t('clickOrDrag')}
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
                          setCoverPreview(book?.bookImage || null);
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

            {hasAudio && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    {t('editAudioFiles')}
                  </label>
                  <input
                    type="file"
                    accept="audio/*"
                    multiple
                    onChange={handleAudioFilesChange}
                    className="mt-1 block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                  />
                </div>

                {audioChapters.length > 0 && (
                  <div className="mt-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-300">
                        {t('audioChapters')} ({audioChapters.length}):
                      </p>
                      {audioChapters.some((ch) => getChapterAudioUrl(ch)) && (
                        <button
                          type="button"
                          onClick={handleDownloadAllChapters}
                          disabled={downloadingAudio !== null}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ArrowDownTrayIcon className="h-4 w-4" />
                          {downloadingAudio === 'all' ? t('downloading') : t('downloadAllAudio')}
                        </button>
                      )}
                    </div>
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
                              {t('chapterDescription')}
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
                              placeholder={t('chapterDescriptionPlaceholder')}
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
                                {t('uploadingFile')}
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
                                {chapter.uploadProgress || 0}% {t('completed') || 'анҷом ёфт'}
                              </p>
                            </div>
                          ) : chapter.audioUrl ? (
                            <div className="space-y-2 text-xs text-slate-400">
                              <div className="flex items-center justify-between mb-1">
                                <span>{t('file') || 'Файл'}: {chapter.file?.name || chapter.existingChapter?.title || t('fileUploaded')} | 
                                  {t('fileSize')}: {chapter.file ? (chapter.file.size / 1024 / 1024).toFixed(2) : chapter.existingChapter ? (chapter.existingChapter.fileSize / 1024 / 1024).toFixed(2) : '0'} MB | 
                                  {t('duration')}: {Math.floor(chapter.duration / 60)}:{(chapter.duration % 60).toString().padStart(2, '0')}
                                </span>
                                <span className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadChapter(index)}
                                    disabled={downloadingAudio !== null}
                                    className="inline-flex items-center gap-1 rounded-md bg-slate-600 px-2 py-1 text-xs font-semibold text-slate-100 transition hover:bg-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    <ArrowDownTrayIcon className="h-3.5 w-3.5" />
                                    {downloadingAudio === index ? t('downloading') : t('downloadAudio')}
                                  </button>
                                  <span className="text-green-400 font-medium">✓ {t('fileUploaded')}</span>
                                </span>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1">
                                  {t('replaceAudioFile')}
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
                            </div>
                          ) : chapter.file ? (
                            <div className="space-y-2">
                              <div className="text-xs text-slate-400">
                                {t('newFile') || 'Файли нав'}: {chapter.file.name} | 
                                {t('fileSize')}: {(chapter.file.size / 1024 / 1024).toFixed(2)} MB | 
                                {t('duration')}: {Math.floor(chapter.duration / 60)}:{(chapter.duration % 60).toString().padStart(2, '0')}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...audioChapters];
                                  updated[index].file = undefined;
                                  updated[index].duration = updated[index].existingChapter?.duration || 0;
                              updated[index].audioUrl = updated[index].existingChapter?.audioUrl;
                                  setAudioChapters(updated);
                                }}
                                className="text-xs text-slate-400 hover:text-slate-300 underline transition-colors"
                              >
                                {t('returnToOldFile')}
                              </button>
                            </div>
                          ) : chapter.existingChapter ? (
                            <div className="space-y-2">
                              <div className="text-xs text-slate-400">
                                {t('currentFile')}: <a href={chapter.existingChapter.audioUrl} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 hover:underline">{t('show')}</a> | 
                                {t('fileSize')}: {(chapter.existingChapter.fileSize / 1024 / 1024).toFixed(2)} MB | 
                                {t('duration')}: {Math.floor(chapter.existingChapter.duration / 60)}:{(chapter.existingChapter.duration % 60).toString().padStart(2, '0')}
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-slate-300 mb-1">
                                  {t('replaceAudioFile')}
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
                            </div>
                          ) : (
                            <div>
                              <label className="block text-xs font-medium text-slate-300 mb-1">
                                {t('audioFile')} *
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
                          onClick={async () => {
                            const chapterToDelete = audioChapters[index];
                            
                            // Нест кардани файл аз Storage агар мавҷуд бошад
                            if (chapterToDelete?.existingChapter?.audioUrl) {
                              try {
                                await deleteFileByUrl(chapterToDelete.existingChapter.audioUrl);
                                toast.success('Файли аудио аз Storage нест карда шуд');
                              } catch (error: any) {
                                console.warn('Хатогӣ дар нест кардани файли аудио:', error.message || error);
                                toast.error('Хатогӣ дар нест кардани файл аз Storage');
                              }
                            } else if (chapterToDelete?.audioUrl) {
                              // Агар файл аллакай upload шуда бошад (файли нав)
              try {
                await deleteFileByUrl(chapterToDelete.audioUrl);
                toast.success('Файли аудио аз Storage нест карда шуд');
              } catch (error: any) {
                console.warn('Хатогӣ дар нест кардани файли аудио:', error.message || error);
                toast.error('Хатогӣ дар нест кардани файл аз Storage');
              }
            }
                            
                            // Нест кардани боб аз рӯйхат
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
            )}

        <div className="flex justify-end space-x-4 pt-6 border-t border-white/10">
          <button
            type="button"
            onClick={() => navigate('/books')}
            className="px-6 py-3 bg-slate-700/50 text-slate-300 font-semibold rounded-lg shadow-md hover:shadow-lg border border-white/10 transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Бекор кардан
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



