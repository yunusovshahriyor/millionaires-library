import { auth } from '../lib/firebase';

// Файлҳо ба Cloudflare R2 тавассути Worker бор мешаванд (r2-worker/).
const UPLOAD_URL = ((import.meta.env.VITE_UPLOAD_URL as string) || '').replace(/\/$/, '');
const R2_PUBLIC_URL = ((import.meta.env.VITE_R2_PUBLIC_URL as string) || '').replace(/\/$/, '');

export interface UploadMetadata {
  contentType?: string;
  [key: string]: unknown;
}

const getToken = async (): Promise<string> => {
  const user = auth?.currentUser;
  if (!user) throw new Error('Аввал ворид шавед');
  return user.getIdToken();
};

const assertConfigured = () => {
  if (!UPLOAD_URL) throw new Error('VITE_UPLOAD_URL муайян нашудааст');
};

/**
 * Функсияи транслитератсия аз кирилл ба лотин
 */
const transliterate = (text: string): string => {
  const cyrillicToLatin: { [key: string]: string } = {
    // Ҳарфҳои асосии кирилл
    'А': 'A', 'а': 'a', 'Б': 'B', 'б': 'b', 'В': 'V', 'в': 'v',
    'Г': 'G', 'г': 'g', 'Д': 'D', 'д': 'd', 'Е': 'E', 'е': 'e',
    'Ё': 'Yo', 'ё': 'yo', 'Ж': 'Zh', 'ж': 'zh', 'З': 'Z', 'з': 'z',
    'И': 'I', 'и': 'i', 'Й': 'Y', 'й': 'y', 'К': 'K', 'к': 'k',
    'Л': 'L', 'л': 'l', 'М': 'M', 'м': 'm', 'Н': 'N', 'н': 'n',
    'О': 'O', 'о': 'o', 'П': 'P', 'п': 'p', 'Р': 'R', 'р': 'r',
    'С': 'S', 'с': 's', 'Т': 'T', 'т': 't', 'У': 'U', 'у': 'u',
    'Ф': 'F', 'ф': 'f', 'Х': 'Kh', 'х': 'kh', 'Ц': 'Ts', 'ц': 'ts',
    'Ч': 'Ch', 'ч': 'ch', 'Ш': 'Sh', 'ш': 'sh', 'Щ': 'Shch', 'щ': 'shch',
    'Ъ': '', 'ъ': '', 'Ы': 'Y', 'ы': 'y', 'Ь': '', 'ь': '',
    'Э': 'E', 'э': 'e', 'Ю': 'Yu', 'ю': 'yu', 'Я': 'Ya', 'я': 'ya',
    // Ҳарфҳои тоҷикӣ
    'Ғ': 'Gh', 'ғ': 'gh', 'Ӯ': 'U', 'ӯ': 'u', 'Қ': 'Q', 'қ': 'q',
    'Ҳ': 'H', 'ҳ': 'h', 'Ҷ': 'J', 'ҷ': 'j', 'Ӣ': 'I', 'ӣ': 'i',
  };

  return text
    .split('')
    .map((char) => cyrillicToLatin[char] || char)
    .join('');
};

/**
 * Номи файлро содда мекунад ва ба лотин мегардонад
 */
export const sanitizeFileName = (fileName: string): string => {
  // Аввал транслитератсия карда мешавад
  let sanitized = transliterate(fileName);
  
  // Пробелҳо ва аломатҳои махсусро ба _ иваз мекунем
  sanitized = sanitized
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_{2,}/g, '_') // Ду ва зиёда _-ро ба як _ иваз мекунем
    .replace(/^_+|_+$/g, ''); // _-ҳоро аз оғоз ва охир бардорем
  
  return sanitized;
};

/**
 * Номи китобро барои папка содда мекунад
 */
const sanitizeBookName = (bookName: string): string => {
  return sanitizeFileName(bookName);
};

export const uploadFile = async (
  file: File,
  path: string,
  metadata?: UploadMetadata,
  onProgress?: (progress: number) => void
): Promise<string> => {
  assertConfigured();
  const token = await getToken();

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `${UPLOAD_URL}/upload?key=${encodeURIComponent(path)}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', metadata?.contentType || file.type || 'application/octet-stream');
    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
      };
    }
    xhr.onload = () => {
      let body: any = {};
      try { body = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300 && body.url) {
        resolve(body.url as string);
      } else {
        reject(new Error(`Хатогие дар upload кардани файл: ${body.error || xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error('Хатогие дар upload кардани файл: шабака'));
    xhr.send(file);
  });
};

export const uploadBookCover = async (file: File, bookName: string): Promise<string> => {
  const sanitizedBookName = sanitizeBookName(bookName);
  const sanitizedFileName = sanitizeFileName(file.name);
  // Агар номи файл аллакай формати дуруст дошта бошад, онро нигоҳ медорем
  const finalFileName = sanitizedFileName || 'cover';
  const fileExtension = file.name.split('.').pop() || 'png';
  const fileName = `books/${sanitizedBookName}/cover/${finalFileName}.${fileExtension}`;
  return uploadFile(file, fileName, {
    contentType: file.type,
  });
};

export const uploadBookPDF = async (
  file: File,
  bookName: string,
  type: 'demo' | 'full'
): Promise<string> => {
  const sanitizedBookName = sanitizeBookName(bookName);
  let sanitizedFileName = sanitizeFileName(file.name);
  
  // Расми PDF-ро бардорем
  sanitizedFileName = sanitizedFileName.replace(/\.pdf$/i, '');
  
  // Агар номи файл холӣ бошад, номи стандартиро истифода мекунем
  if (!sanitizedFileName) {
    sanitizedFileName = `pdf_file_${type}`;
  } else {
    // Агар номи файл аллакай _demo ё _full дошта бошад, онро нигоҳ медорем
    if (!sanitizedFileName.endsWith(`_${type}`)) {
      sanitizedFileName = `${sanitizedFileName}_${type}`;
    }
  }
  
  const fileName = `books/${sanitizedBookName}/pdf/${sanitizedFileName}.pdf`;
  return uploadFile(file, fileName, {
    contentType: 'application/pdf',
  });
};

export const uploadBookEPUB = async (
  file: File,
  bookName: string,
  type: 'demo' | 'full'
): Promise<string> => {
  const sanitizedBookName = sanitizeBookName(bookName);
  let sanitizedFileName = sanitizeFileName(file.name);
  
  // Расми EPUB-ро бардорем
  sanitizedFileName = sanitizedFileName.replace(/\.epub$/i, '');
  
  // Агар номи файл холӣ бошад, номи стандартиро истифода мекунем
  if (!sanitizedFileName) {
    sanitizedFileName = `epub_file_${type}`;
  } else {
    // Агар номи файл аллакай _demo ё _full дошта бошад, онро нигоҳ медорем
    if (!sanitizedFileName.endsWith(`_${type}`)) {
      sanitizedFileName = `${sanitizedFileName}_${type}`;
    }
  }
  
  const fileName = `books/${sanitizedBookName}/epub/${sanitizedFileName}.epub`;
  return uploadFile(file, fileName, {
    contentType: 'application/epub+zip',
  });
};

export const uploadCompanyLogo = async (file: File, companyId: string): Promise<string> => {
  const sanitizedCompanyId = sanitizeFileName(companyId);
  const sanitizedFileName = sanitizeFileName(file.name) || 'logo';
  const fileExtension = file.name.split('.').pop() || 'png';
  const fileName = `companies/${sanitizedCompanyId}/logo/${sanitizedFileName}-${Date.now()}.${fileExtension}`;

  return uploadFile(file, fileName, {
    contentType: file.type || 'image/png',
  });
};

export const uploadBookAudio = async (
  file: File,
  bookName: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  const sanitizedBookName = sanitizeBookName(bookName);
  const sanitizedFileName = sanitizeFileName(file.name);
  // Агар номи файл холӣ бошад, номи стандартиро истифода мекунем
  const finalFileName = sanitizedFileName || 'audio_file';
  const fileExtension = file.name.split('.').pop() || 'mp3';
  const fileName = `books/${sanitizedBookName}/audio/${finalFileName}.${fileExtension}`;
  return uploadFile(
    file,
    fileName,
    {
      contentType: file.type || 'audio/mpeg',
    },
    onProgress
  );
};

/**
 * Нест кардани файл аз R2 бо URL. Истинодҳои кӯҳнаи Firebase Storage нодида гирифта мешаванд.
 */
export const deleteFileByUrl = async (fileUrl: string): Promise<void> => {
  if (!fileUrl || !fileUrl.trim()) return;
  if (!R2_PUBLIC_URL || !fileUrl.startsWith(R2_PUBLIC_URL + '/')) return;
  assertConfigured();
  const key = fileUrl
    .slice(R2_PUBLIC_URL.length + 1)
    .split('?')[0]
    .split('/')
    .map(decodeURIComponent)
    .join('/');
  const token = await getToken();
  const res = await fetch(`${UPLOAD_URL}/file?key=${encodeURIComponent(key)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Хатогие дар нест кардани файл: ${res.status}`);
};

/**
 * Нест кардани тамоми папкаи китоб аз R2
 */
export const deleteBookFolder = async (bookName: string): Promise<void> => {
  assertConfigured();
  const token = await getToken();
  const prefix = `books/${sanitizeBookName(bookName)}`;
  const res = await fetch(`${UPLOAD_URL}/folder?prefix=${encodeURIComponent(prefix)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Хатогие дар нест кардани папкаи китоб: ${res.status}`);
};

/**
 * Файлро аз URL ба компютер боргирӣ мекунад (тавассути blob, то барои URL-и
 * дигар домен низ кор кунад; R2 CORS-ро иҷозат медиҳад).
 */
export const downloadFileFromUrl = async (url: string, fileName: string): Promise<void> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    // Бо таъхир озод мекунем, то браузер боргириро оғоз карда тавонад
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  }
};
