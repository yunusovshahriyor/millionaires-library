import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { getAuthor, updateAuthor } from '../services/authors';
import { translateToRuAndEn } from '../services/translation';
import { uploadFile, sanitizeFileName, deleteFileByUrl } from '../services/storage';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import type { Author } from '../types/book';

interface AuthorFormData {
  name: string;
  nameEn: string;
  nameRu: string;
  bio: string;
  bioRu?: string;
  bioEn?: string;
  photo?: string;
  website?: string;
  email?: string;
  birthDate?: string;
  nationality?: string;
  isActive: boolean;
}

export default function EditAuthorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<AuthorFormData>({
    defaultValues: {
      name: '',
      nameEn: '',
      nameRu: '',
      bio: '',
      bioRu: '',
      bioEn: '',
      photo: '',
      isActive: true,
    },
  });

  const [loading, setLoading] = useState(false);
  const [author, setAuthor] = useState<Author | null>(null);
  const [loadingAuthor, setLoadingAuthor] = useState(true);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  
  const photoUrl = watch('photo');

  useEffect(() => {
    if (id) {
      loadAuthor();
    }
  }, [id]);

  const loadAuthor = async () => {
    if (!id) return;

    try {
      const authorData = await getAuthor(id);
      if (!authorData) {
        toast.error('Нависанда ёфт нашуд');
        navigate('/authors');
        return;
      }

      setAuthor(authorData);
      reset({
        name: authorData.name || '',
        nameEn: authorData.nameEn || '',
        nameRu: authorData.nameRu || '',
        bio: authorData.bio || '',
        bioRu: authorData.bioRu || '',
        bioEn: authorData.bioEn || '',
        photo: authorData.photo || '',
        isActive: authorData.isActive !== false,
      });
      
      // Нигоҳ доштани preview-и акси мавҷуда
      if (authorData.photo) {
        setPhotoPreview(authorData.photo);
      }
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани нависанда');
      navigate('/authors');
    } finally {
      setLoadingAuthor(false);
    }
  };


  const onSubmit = async (data: AuthorFormData) => {
    if (!id) return;

    setLoading(true);

    try {
      let finalData = { ...data };

      // Боргузории акс агар файл интихоб шуда бошад
      let finalPhotoUrl = data.photo?.trim() || '';
      const oldPhotoUrl = author?.photo;
      
      if (photoFile) {
        try {
          toast.loading('Боргузории акс...', { id: 'uploadPhoto' });
          const sanitizedAuthorName = sanitizeFileName(finalData.name);
          const sanitizedFileName = sanitizeFileName(photoFile.name) || 'photo';
          const fileExtension = photoFile.name.split('.').pop() || 'jpg';
          const filePath = `authors/${sanitizedAuthorName}/${sanitizedFileName}-${Date.now()}.${fileExtension}`;
          
          finalPhotoUrl = await uploadFile(photoFile, filePath, {
            contentType: photoFile.type || 'image/jpeg',
          });
          
          toast.success('Акс бо муваффақият боргузор шуд', { id: 'uploadPhoto' });
          
          // Нест кардани расми пештара агар мавҷуд бошад ва аз Storage бошад
          if (oldPhotoUrl && oldPhotoUrl.trim() && oldPhotoUrl !== finalPhotoUrl) {
            try {
              // Санҷидани, ки оё URL-и Firebase Storage аст
              if (oldPhotoUrl.includes('firebasestorage.googleapis.com') || oldPhotoUrl.includes('firebase')) {
                await deleteFileByUrl(oldPhotoUrl);
                console.log('Расми пештара аз Storage нест карда шуд');
              }
            } catch (deleteError: any) {
              // Агар нест кардани расми пештара муваффақ нашуд, хатогӣ намедиҳем
              // чунки расми нав аллакай боргузор шудааст
              console.warn('Хатогӣ дар нест кардани расми пештара:', deleteError);
            }
          }
        } catch (error: any) {
          console.error('Хатогӣ дар боргузории акс:', error);
          toast.error(`Хатогӣ дар боргузории акс: ${error.message || 'Боргузорӣ муваффақ нашуд'}`, { id: 'uploadPhoto' });
          setLoading(false);
          return;
        }
      }

      // Тарҷума кардани ном ва тавсиф
      try {
        toast.loading('Тарҷума карда истодааст...', { id: 'translating' });
        
        // Тарҷума кардани ном
        const nameTranslations = await translateToRuAndEn(finalData.name);
        
        // Санҷидани тарҷумаи ном - бояд ҳама мавҷуд бошанд
        if (!nameTranslations.nameEn || !nameTranslations.nameRu) {
          toast.error('Тарҷумаи ном муваффақ нашуд. Лутфан дубора кӯшиш кунед.', { id: 'translating' });
          setLoading(false);
          return;
        }
        
        finalData.nameEn = nameTranslations.nameEn;
        finalData.nameRu = nameTranslations.nameRu;
      
        // Тарҷума кардани тавсиф агар мавҷуд бошад
        if (finalData.bio && finalData.bio.trim()) {
          const bioTranslations = await translateToRuAndEn(finalData.bio);
          if (bioTranslations.nameEn) {
            finalData.bioEn = bioTranslations.nameEn;
          }
          if (bioTranslations.nameRu) {
            finalData.bioRu = bioTranslations.nameRu;
          }
        }
      
        toast.success('Тарҷума бо муваффақият анҷом шуд', { id: 'translating' });
      } catch (error: any) {
        console.error('Хатогӣ дар тарҷума:', error);
        toast.error(`Хатогӣ дар тарҷума: ${error.message || 'Тарҷума муваффақ нашуд'}`, { id: 'translating' });
        setLoading(false);
        return;
      }

      // Навсозии маълумотҳо дар база
      await updateAuthor(id, {
        name: finalData.name,
        nameEn: finalData.nameEn || undefined,
        nameRu: finalData.nameRu || undefined,
        bio: finalData.bio,
        bioRu: finalData.bioRu || undefined,
        bioEn: finalData.bioEn || undefined,
        photo: finalPhotoUrl || undefined,
        isActive: finalData.isActive,
      });

      toast.success('Нависанда бо муваффақият навсозӣ шуд');
      navigate('/authors');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозии нависанда');
    } finally {
      setLoading(false);
    }
  };

  if (loadingAuthor) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-slate-300">Бор шуда истодааст...</div>
      </div>
    );
  }

  if (!author) {
    return null;
  }

  return (
    <div className="space-y-0 md:space-y-6">
      <div className="hidden md:flex items-center gap-4">
        <Link
          to="/authors"
          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-6 h-6 text-slate-300" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Таҳрири нависанда</h1>
          <p className="text-slate-400 mt-1">Маълумоти нависандаро тағйир диҳед</p>
        </div>
      </div>

      {/* Mobile back button */}
      <div className="md:hidden mb-4">
        <Link
          to="/authors"
          className="inline-flex items-center gap-2 p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-300" />
          <span className="text-slate-300 text-sm">Бозгашт</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* Номи тоҷикӣ */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
              Ном (тоҷикӣ) *
            </label>
            <input
              id="name"
              type="text"
              {...register('name', { required: 'Ном зарур аст' })}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              placeholder="Номи нависанда"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          {/* Номи англисӣ (пинҳон) */}
          <div className="hidden">
            <label htmlFor="nameEn" className="block text-sm font-medium text-slate-300 mb-2">
              Ном (англисӣ)
            </label>
            <input
              id="nameEn"
              type="text"
              {...register('nameEn')}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
            />
          </div>

          {/* Номи русӣ (пинҳон) */}
          <div className="hidden">
            <label htmlFor="nameRu" className="block text-sm font-medium text-slate-300 mb-2">
              Ном (русӣ)
            </label>
            <input
              id="nameRu"
              type="text"
              {...register('nameRu')}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
            />
          </div>

          {/* Акс */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Акси нависанда
            </label>
            
            {/* Интихоби файл */}
            <div className="mb-4">
              <label className="block text-xs text-slate-400 mb-2">
                Интихоб аз компютер:
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Санҷидани андозаи файл (максимум 5MB)
                    if (file.size > 5 * 1024 * 1024) {
                      toast.error('Андозаи файл аз 5MB зиёд аст');
                      return;
                    }
                    
                    // Санҷидани намуди файл
                    if (!file.type.startsWith('image/')) {
                      toast.error('Лутфан файли акс интихоб кунед');
                      return;
                    }
                    
                    setPhotoFile(file);
                    
                    // Эҷоди preview
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setPhotoPreview(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                    
                    // Холӣ кардани URL инпут агар файл интихоб шуда бошад
                    const urlInput = document.getElementById('photo-url') as HTMLInputElement;
                    if (urlInput) {
                      urlInput.value = '';
                      setValue('photo', '');
                    }
                  }
                }}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700 cursor-pointer"
              />
              {photoFile && (
                <div className="mt-2">
                  <p className="text-xs text-slate-400 mb-2">Файли интихобшуда: {photoFile.name}</p>
                  {photoPreview && (
                    <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-white/10">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreview(null);
                        }}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Divider */}
            <div className="flex items-center my-4">
              <div className="flex-1 border-t border-white/10"></div>
              <span className="px-3 text-xs text-slate-500">Ё</span>
              <div className="flex-1 border-t border-white/10"></div>
            </div>
            
            {/* Интихоби URL */}
          <div>
              <label htmlFor="photo-url" className="block text-xs text-slate-400 mb-2">
                Интихоб бо URL (ссилка):
            </label>
            <input
                id="photo-url"
              type="url"
              {...register('photo')}
                onChange={(e) => {
                  const urlValue = e.target.value.trim();
                  // Холӣ кардани файл агар URL ворид шуда бошад
                  if (urlValue) {
                    setPhotoFile(null);
                    setPhotoPreview(urlValue);
                    // Холӣ кардани file input
                    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                    if (fileInput) {
                      fileInput.value = '';
                    }
                  } else {
                    setPhotoPreview(null);
                  }
                }}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
              placeholder="https://example.com/photo.jpg"
            />
              {photoUrl && !photoFile && (
                <div className="mt-2">
                  <p className="text-xs text-slate-400 mb-2">URL-и интихобшуда:</p>
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-white/10">
                    <img
                      src={photoUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}
              {photoPreview && !photoFile && !photoUrl && (
                <div className="mt-2">
                  <p className="text-xs text-slate-400 mb-2">Акси мавҷуда:</p>
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-white/10">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Тавсиф */}
        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-slate-300 mb-2">
            Тавсиф (тоҷикӣ) *
          </label>
          <textarea
            id="bio"
            rows={4}
            {...register('bio', { required: 'Тавсиф зарур аст' })}
            className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400 resize-none"
            placeholder="Тавсифи нависанда"
          />
          {errors.bio && (
            <p className="mt-1 text-sm text-red-400">{errors.bio.message}</p>
          )}
        </div>

        {/* Тавсифҳои тарҷумашуда (пинҳон) */}
        <div className="hidden">
          <label htmlFor="bioRu" className="block text-sm font-medium text-slate-300 mb-2">
            Тавсиф (русӣ)
          </label>
          <textarea
            id="bioRu"
            rows={4}
            {...register('bioRu')}
            className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400 resize-none"
          />
        </div>

        <div className="hidden">
          <label htmlFor="bioEn" className="block text-sm font-medium text-slate-300 mb-2">
            Тавсиф (англисӣ)
          </label>
          <textarea
            id="bioEn"
            rows={4}
            {...register('bioEn')}
            className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400 resize-none"
          />
        </div>

        {/* Вазъият */}
        <div className="flex items-center">
          <input
            type="checkbox"
            {...register('isActive')}
            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20 rounded bg-slate-700/50"
          />
          <span className="ml-2 text-sm text-slate-300">Фаъол</span>
        </div>

        {/* Тугмаҳо */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4 pt-6 border-t border-white/10">
          <Link
            to="/authors"
            className="flex-1 sm:flex-initial px-6 py-3 bg-slate-700/50 text-slate-300 font-semibold rounded-lg shadow-md hover:shadow-lg border border-white/10 transform hover:-translate-y-0.5 transition-all duration-200 text-center"
          >
            Бекор кардан
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 sm:flex-initial px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Навсозӣ шуда истодааст...' : 'Навсозӣ кардан'}
          </button>
        </div>
      </form>
    </div>
  );
}

