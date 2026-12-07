import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { createAuthor } from '../services/authors';
import { getCurrentUser } from '../services/auth';
import { translateToRuAndEn } from '../services/translation';
import { uploadFile, sanitizeFileName } from '../services/storage';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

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

export default function AddAuthorPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, watch } = useForm<AuthorFormData>({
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
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  
  const photoUrl = watch('photo');

  const onSubmit = async (data: AuthorFormData) => {
    setLoading(true);

    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        toast.error('Корбар ворид нашудааст');
        setLoading(false);
      return;
    }

      // Тарҷума кардани ном ва тавсиф (ҳатмист)
      let finalData = { ...data };

      // Боргузории акс агар файл интихоб шуда бошад
      let finalPhotoUrl = data.photo?.trim() || '';
      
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
        } catch (error: any) {
          console.error('Хатогӣ дар боргузории акс:', error);
          toast.error(`Хатогӣ дар боргузории акс: ${error.message || 'Боргузорӣ муваффақ нашуд'}`, { id: 'uploadPhoto' });
          setLoading(false);
          return;
        }
      }
      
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
        return; // Агар тарҷума муваффақ нашавад, маълумотҳо ба база фиристода намешаванд
      }

      // Таҳияи объекти нависанда бо нест кардани undefined
      const authorToCreate: any = {
        name: finalData.name,
        nameEn: finalData.nameEn,
        nameRu: finalData.nameRu,
        bio: finalData.bio,
        isActive: finalData.isActive,
        userId: currentUser.uid,
      };

      // Илова кардани тарҷумаҳои тавсиф танҳо агар мавҷуд бошанд
      if (finalData.bioRu && finalData.bioRu.trim()) {
        authorToCreate.bioRu = finalData.bioRu.trim();
      }
      if (finalData.bioEn && finalData.bioEn.trim()) {
        authorToCreate.bioEn = finalData.bioEn.trim();
      }
      if (finalPhotoUrl) {
        authorToCreate.photo = finalPhotoUrl;
      }

      await createAuthor(authorToCreate);

      toast.success('Нависанда бо муваффақият илова шуд');
      navigate('/authors');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар илова кардани нависанда');
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-3xl font-bold text-white">Илова кардани нависандаи нав</h1>
          <p className="text-slate-400 mt-1">Маълумоти нависандаи навро ворид кунед</p>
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
              Ном (тоҷикӣ)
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
                  // Холӣ кардани файл агар URL ворид шуда бошад
                  if (e.target.value.trim()) {
                    setPhotoFile(null);
                    setPhotoPreview(null);
                    // Холӣ кардани file input
                    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                    if (fileInput) {
                      fileInput.value = '';
                    }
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
            </div>
          </div>
        </div>

        {/* Тавсиф */}
        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-slate-300 mb-2">
            Тавсиф (тоҷикӣ)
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
            {loading ? 'Илова шуда истодааст...' : 'Илова кардан'}
          </button>
        </div>
      </form>
    </div>
  );
}

