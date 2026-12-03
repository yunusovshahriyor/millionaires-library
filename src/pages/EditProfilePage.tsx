import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { updateUserProfile, fetchFullUserData, logout } from '../services/auth';
import { uploadUserAvatar } from '../services/storage';
import { useUserStore } from '../store/useUserStore';
import { getTelegramUser } from '../services/telegramAuth';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, CameraIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

interface EditProfileFormData {
  displayName: string;
  phoneNumber: string;
}

export const EditProfilePage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAvatar, setIsLoadingAvatar] = useState(false);
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm<EditProfileFormData>({
    defaultValues: {
      displayName: user?.name || '',
      phoneNumber: ''
    }
  });

  // Гирифтани рақами телефони мавҷуда
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) {
        navigate('/profile');
        return;
      }

      try {
        const fullData = await fetchFullUserData(user.id);
        if (fullData?.phoneNumber) {
          setPhoneNumber(fullData.phoneNumber);
          setValue('phoneNumber', fullData.phoneNumber);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    loadUserData();
  }, [user, navigate, setValue]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Санҷидани андозаи файл (максимум 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Андозаи сурат набояд аз 5MB зиёд бошад');
      return;
    }

    // Санҷидани намуди файл
    if (!file.type.startsWith('image/')) {
      toast.error('Лутфан файли сурат интихоб кунед');
      return;
    }

    setIsLoadingAvatar(true);
    try {
      // Upload ба Firebase Storage
      const downloadURL = await uploadUserAvatar(user.id, file);
      setUploadedAvatarUrl(downloadURL);
      toast.success('Сурат бо муваффақият боргирӣ шуд!');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар боркунии сурат рух дод');
    } finally {
      setIsLoadingAvatar(false);
    }
  };

  const onSubmit = async (data: EditProfileFormData) => {
    if (!user) return;

    setIsLoading(true);
    try {
      await updateUserProfile(user.id, {
        displayName: data.displayName,
        phoneNumber: data.phoneNumber.trim() || undefined,
        photoURL: uploadedAvatarUrl || undefined
      });

      // Навсозии дар store
      setUser({
        ...user,
        name: data.displayName,
        avatar: uploadedAvatarUrl || user.avatar
      });

      toast.success('Маълумотҳо бо муваффақият навсозӣ шуданд!');
      navigate('/profile');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие рух дод');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      toast.success('Бо муваффақият баромадед');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие рух дод');
    }
  };

  if (!user) {
    return null;
  }

  // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
  const isTelegramUser = !user.email || getTelegramUser() !== null;

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0">
      {/* Header */}
      <div className="border-b border-white/10 bg-slate-950/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/profile')}
              className="p-2 rounded-full hover:bg-white/10 transition"
            >
              <ArrowLeftIcon className="h-5 w-5 text-white" />
            </button>
            <div>
              <p className="text-lg font-semibold text-white">Тағйир додани маълумотҳо</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-2xl px-4 py-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {uploadedAvatarUrl || user.avatar ? (
                  <img 
                    src={uploadedAvatarUrl || user.avatar} 
                    alt={user.name} 
                    className="h-full w-full object-cover" 
                  />
                ) : (
                  <span className="text-4xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <label
                htmlFor="avatar-upload"
                className={`absolute bottom-0 right-0 h-10 w-10 rounded-full bg-purple-600 flex items-center justify-center cursor-pointer hover:bg-purple-700 transition shadow-lg ${
                  isLoadingAvatar ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isLoadingAvatar ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <CameraIcon className="h-5 w-5 text-white" />
                )}
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isLoadingAvatar}
                />
              </label>
            </div>
            {isLoadingAvatar && (
              <p className="mt-2 text-sm text-slate-400">Боркунии сурат ба Firebase Storage...</p>
            )}
            {uploadedAvatarUrl && !isLoadingAvatar && (
              <p className="mt-2 text-sm text-green-400">Сурат бо муваффақият боргирӣ шуд!</p>
            )}
          </div>

          {/* Display Name */}
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-slate-300 mb-2">
              Номи шумо
            </label>
            <input
              id="displayName"
              type="text"
              {...register('displayName', {
                required: 'Ном зарур аст',
                minLength: {
                  value: 2,
                  message: 'Ном ақалан 2 аломат бошад'
                }
              })}
              className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
              placeholder="Номи шумо"
            />
            {errors.displayName && (
              <p className="mt-1 text-sm text-red-400">{errors.displayName.message}</p>
            )}
          </div>

          {/* Email (Read-only) - Танҳо барои корбарони email/password */}
          {!isTelegramUser && (
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={user.email || ''}
                disabled
                className="w-full rounded-xl border border-white/20 bg-slate-800/30 px-4 py-3 text-slate-400 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-slate-500">Email-ро тағйир додан мумкин нест</p>
            </div>
          )}

          {/* Phone Number */}
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-slate-300 mb-2">
              Рақами телефон
            </label>
            <input
              id="phoneNumber"
              type="tel"
              {...register('phoneNumber', {
                pattern: {
                  value: /^\+?[0-9]{10,15}$/,
                  message: 'Рақами телефон нодуруст аст'
                }
              })}
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                setValue('phoneNumber', e.target.value);
              }}
              className="w-full rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
              placeholder="+992901234567"
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-400">{errors.phoneNumber.message}</p>
            )}
          </div>

          {/* Plan (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Обуна
            </label>
            <div className="w-full rounded-xl border border-white/20 bg-slate-800/30 px-4 py-3">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                user.plan === 'premium' 
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' 
                  : 'bg-slate-700 text-slate-300'
              }`}>
                {user.plan === 'premium' ? 'Премиум' : 'Ройгон'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Обунаро дар саҳифаи танзимот тағйир диҳед</p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="flex-1 rounded-xl border border-white/20 bg-slate-800/50 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800/70 transition"
            >
              Бекор кардан
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 transition hover:shadow-xl hover:shadow-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Навсозӣ...' : 'Навсозӣ'}
            </button>
          </div>

          {/* Logout Button */}
          <div className="pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              Баромадан аз профил
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

