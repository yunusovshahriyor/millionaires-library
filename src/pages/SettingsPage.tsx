import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRightOnRectangleIcon,
  ArrowLeftIcon,
  EnvelopeIcon,
  KeyIcon,
  LanguageIcon,
  ChatBubbleLeftRightIcon,
  ShareIcon,
  InformationCircleIcon,
  UserIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import { useUserStore } from '../store/useUserStore';
import { logout, changeEmail } from '../services/auth';
import { getTelegramUser } from '../services/telegramAuth';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';

export const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useUserStore();
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [isChangingEmail, setIsChangingEmail] = useState(false);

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

  // Санҷидани он, ки оё корбар дар Telegram WebApp аст
  const isTelegramWebApp = !!getTelegramUser();
  
  // Танҳо барои мобилӣ: 3 меню
  const mobileSettingsItems = [
    {
      icon: UserIcon,
      label: 'Маълумотҳои шахсӣ',
      onClick: () => navigate('/profile/edit'),
      color: 'text-blue-400',
      gradient: 'from-blue-500/20 to-cyan-500/20'
    },
    {
      icon: LanguageIcon,
      label: 'Иваз кардани забон',
      onClick: () => {
        toast('Функсияи иваз кардани забон ба зудӣ омода мешавад', { icon: 'ℹ️' });
      },
      color: 'text-cyan-400',
      gradient: 'from-cyan-500/20 to-teal-500/20'
    },
    // Менюи "Баромадан аз профил" танҳо барои мобилӣ ва агар дар Telegram WebApp набошад
    ...(isTelegramWebApp ? [] : [{
      icon: ArrowRightOnRectangleIcon,
      label: 'Баромадан аз профил',
      onClick: handleLogout,
      color: 'text-red-400',
      gradient: 'from-red-500/20 to-rose-500/20'
    }])
  ];

  // Барои desktop: ҳамаи менюҳо
  const desktopSettingsItems = [
    {
      icon: UserIcon,
      label: 'Маълумотҳои шахсӣ',
      onClick: () => navigate('/profile/edit'),
      color: 'text-blue-400',
      gradient: 'from-blue-500/20 to-cyan-500/20'
    },
    {
      icon: EnvelopeIcon,
      label: 'Иваз кардани почтаи электронӣ',
      onClick: () => {
        setShowChangeEmail(true);
      },
      color: 'text-purple-400',
      gradient: 'from-purple-500/20 to-indigo-500/20'
    },
    {
      icon: KeyIcon,
      label: 'Иваз кардани рамз',
      onClick: () => {
        toast('Функсияи иваз кардани рамз ба зудӣ омода мешавад', { icon: 'ℹ️' });
      },
      color: 'text-green-400',
      gradient: 'from-green-500/20 to-emerald-500/20'
    },
    {
      icon: KeyIcon,
      label: 'Иваз кардани рамзи мазкур',
      onClick: () => {
        toast('Функсияи иваз кардани рамзи мазкур ба зудӣ омода мешавад', { icon: 'ℹ️' });
      },
      color: 'text-yellow-400',
      gradient: 'from-yellow-500/20 to-orange-500/20'
    },
    {
      icon: LanguageIcon,
      label: 'Иваз кардани забон',
      onClick: () => {
        toast('Функсияи иваз кардани забон ба зудӣ омода мешавад', { icon: 'ℹ️' });
      },
      color: 'text-cyan-400',
      gradient: 'from-cyan-500/20 to-teal-500/20'
    },
    {
      icon: ChatBubbleLeftRightIcon,
      label: 'Шарҳ гузоштан',
      onClick: () => navigate('/review'),
      color: 'text-pink-400',
      gradient: 'from-pink-500/20 to-rose-500/20'
    },
    {
      icon: ShareIcon,
      label: 'Хабар додан ба дигарон',
      onClick: () => {
        toast('Функсияи хабар додан ба дигарон ба зудӣ омода мешавад', { icon: 'ℹ️' });
      },
      color: 'text-indigo-400',
      gradient: 'from-indigo-500/20 to-purple-500/20'
    },
    {
      icon: InformationCircleIcon,
      label: 'Дар бораи барнома',
      onClick: () => navigate('/about-platform'),
      color: 'text-slate-400',
      gradient: 'from-slate-500/20 to-slate-700/20'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
      {/* Mobile Header */}
      <div className="md:hidden border-b border-white/10 bg-slate-950/80 backdrop-blur-lg sticky top-0 z-10 telegram-header">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-white/10 transition"
            >
              <ArrowLeftIcon className="h-6 w-6 text-white" />
            </button>
            <p className="text-lg font-semibold text-white">Танзимот</p>
          </div>
         
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:block">
        <div className="max-w-4xl mx-auto px-8 py-12">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Танзимоти барнома
          </h1>
          <p className="text-slate-400 mb-8">Идоракунии танзимоти барнома ва хусусиятҳои шумо</p>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-2xl px-4 py-6 md:max-w-4xl md:px-8 md:py-12">
        {user ? (
          <>
            {/* Settings Items - Мобилӣ: 3 меню, Desktop: ҳамаи менюҳо */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {/* Мобилӣ: танҳо 3 меню */}
              <div className="md:hidden space-y-4">
                {mobileSettingsItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={index}
                      onClick={item.onClick}
                      className="group relative overflow-hidden w-full rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 p-6 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20 text-left"
                    >
                      <div className="relative flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${item.gradient} group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className={`h-6 w-6 ${item.color}`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-white font-semibold group-hover:text-purple-300 transition-colors">{item.label}</h3>
                        </div>
                        <ChevronRightIcon className="h-5 w-5 text-slate-400 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                      </div>
                    </button>
                  );
                })}
              </div>
              
              {/* Desktop: ҳамаи менюҳо */}
              {desktopSettingsItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={index}
                    onClick={item.onClick}
                    className="hidden md:block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 p-6 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20 text-left"
                  >
                    <div className="relative flex items-center gap-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${item.gradient} group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`h-6 w-6 ${item.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-semibold group-hover:text-purple-300 transition-colors">{item.label}</h3>
                      </div>
                      <ChevronRightIcon className="h-5 w-5 text-slate-400 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Logout Button - Танҳо барои desktop ва агар дар Telegram WebApp набошад */}
            {!isTelegramWebApp && (
              <button
                onClick={handleLogout}
                className="hidden md:flex w-full mt-4 items-center gap-4 rounded-xl bg-red-500/20 border border-red-500/50 p-4 hover:bg-red-500/30 transition"
              >
                <ArrowRightOnRectangleIcon className="h-6 w-6 text-red-400" />
                <span className="flex-1 text-red-400 font-medium">Баромадан аз барнома</span>
              </button>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 mb-4">Барои дидани танзимот, лутфан ворид шавед</p>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-semibold hover:from-purple-600 hover:to-cyan-600 transition"
            >
              Воридшавӣ
            </button>
          </div>
        )}

        {/* Version */}
        <div className="text-center mt-8">
          <p className="text-sm text-slate-500">Версия: 1.2.6</p>
        </div>
      </div>

      {/* Change Email Modal */}
      {showChangeEmail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/10">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Иваз кардани почтаи электронӣ</h2>
              <button
                onClick={() => {
                  setShowChangeEmail(false);
                  setNewEmail('');
                  setCurrentPassword('');
                }}
                className="p-1 rounded-full hover:bg-white/20 transition"
              >
                <XMarkIcon className="h-6 w-6 text-white" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 bg-slate-950">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Почтаи кунунӣ
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-white/10 text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Почтаи нав
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-white/10 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Рамзи кунунӣ
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Рамзи кунуниро ворид кунед"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-white/10 text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none transition"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowChangeEmail(false);
                    setNewEmail('');
                    setCurrentPassword('');
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-slate-800/50 text-slate-300 font-semibold hover:bg-slate-800 transition"
                >
                  Бекор кардан
                </button>
                <button
                  onClick={async () => {
                    if (!newEmail || !currentPassword) {
                      toast.error('Лутфан ҳамаи майдонҳоро пур кунед');
                      return;
                    }

                    if (newEmail === user?.email) {
                      toast.error('Почтаи нав бояд аз почтаи кунунӣ фарқ кунад');
                      return;
                    }

                    setIsChangingEmail(true);
                    try {
                      await changeEmail(newEmail, currentPassword);
                      toast.success('Почтаи электронӣ бо муваффақият иваз карда шуд');
                      setShowChangeEmail(false);
                      setNewEmail('');
                      setCurrentPassword('');
                      // Навсозии профили корбар
                      if (user) {
                        setUser({
                          ...user,
                          email: newEmail
                        });
                      }
                    } catch (error: any) {
                      toast.error(error.message || 'Хатогӣ дар иваз кардани почта');
                    } finally {
                      setIsChangingEmail(false);
                    }
                  }}
                  disabled={isChangingEmail}
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isChangingEmail ? 'Иваз карда истодааст...' : 'Иваз кардан'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
