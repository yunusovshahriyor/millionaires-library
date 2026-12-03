import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRightIcon,
  UserPlusIcon,
  Cog6ToothIcon,
  ChatBubbleLeftRightIcon,
  Squares2X2Icon,
  PlayIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  UserIcon,
  EnvelopeIcon,
  KeyIcon,
  LanguageIcon,
  BookOpenIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';
import { useUserStore, type UserProfile } from '../store/useUserStore';
import { changeEmail } from '../services/auth';
import { getTelegramUser } from '../services/telegramAuth';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';
import logo from '../assets/logo.png';

// Компоненти User Info бо marquee
const UserInfoSection = ({ user }: { user: UserProfile }) => {
  const nameContainerRef = useRef<HTMLDivElement>(null);
  const nameContentRef = useRef<HTMLDivElement>(null);
  const emailContainerRef = useRef<HTMLDivElement>(null);
  const emailContentRef = useRef<HTMLDivElement>(null);
  const [nameNeedsMarquee, setNameNeedsMarquee] = useState(false);
  const [emailNeedsMarquee, setEmailNeedsMarquee] = useState(false);
  
  // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
  const isTelegramUser = !user.email || getTelegramUser() !== null;

  useEffect(() => {
    const checkMarquee = () => {
      // Санҷидани ном
      if (nameContainerRef.current && nameContentRef.current) {
        const containerWidth = nameContainerRef.current.offsetWidth;
        const contentWidth = nameContentRef.current.scrollWidth;
        setNameNeedsMarquee(contentWidth > containerWidth);
      }

      // Санҷидани email
      if (emailContainerRef.current && emailContentRef.current) {
        const containerWidth = emailContainerRef.current.offsetWidth;
        const contentWidth = emailContentRef.current.scrollWidth;
        setEmailNeedsMarquee(contentWidth > containerWidth);
      }
    };

    checkMarquee();
    window.addEventListener('resize', checkMarquee);
    return () => window.removeEventListener('resize', checkMarquee);
  }, [user.name, user.email]);

  return (
    <Link
      to="/profile/edit"
      className="mb-8 block rounded-2xl border border-white/20 bg-slate-800/50 p-6 hover:bg-slate-800/70 transition cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="h-full w-full rounded-full object-cover" />
          ) : (
            <span className="text-2xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          {/* Ном - қатори аввал */}
          <div
            ref={nameContainerRef}
            className={`marquee-container ${nameNeedsMarquee ? 'needs-marquee' : ''}`}
          >
            <div ref={nameContentRef} className={nameNeedsMarquee ? 'marquee-content' : ''}>
              <span className="text-xl font-bold text-white">{user.name}</span>
              {nameNeedsMarquee && (
                <>
                  <span className="text-xl font-bold text-white mx-4">{user.name}</span>
                </>
              )}
            </div>
          </div>
          
          {/* Email - қатори дуюм (танҳо барои корбарони email/password) */}
          {!isTelegramUser && user.email && (
            <div
              ref={emailContainerRef}
              className={`marquee-container ${emailNeedsMarquee ? 'needs-marquee' : ''}`}
            >
              <div ref={emailContentRef} className={emailNeedsMarquee ? 'marquee-content' : ''}>
                <span className="text-sm text-slate-400">{user.email}</span>
                {emailNeedsMarquee && (
                  <>
                    <span className="text-sm text-slate-400 mx-4">{user.email}</span>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="mt-2">
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
              user.plan === 'premium' 
                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' 
                : 'bg-slate-700 text-slate-300'
            }`}>
              {user.plan === 'premium' ? 'Премиум' : 'Ройгон'}
            </span>
          </div>
        </div>
        <ChevronRightIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
      </div>
    </Link>
  );
};

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useUserStore();
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  // Санҷидани он, ки оё корбар бо Telegram ворид шудааст
  const isTelegramUser = user ? (!user.email || getTelegramUser() !== null) : false;

  // Агар корбар ворид шуда бошад
  if (user) {
    const accountItems: Array<{ icon: any; label: string; to: string; color: string; gradient: string }> = [];

    const appItems = [
      {
        icon: UserIcon,
        label: 'Маълумотҳои шахсӣ',
        to: '/profile/edit',
        color: 'text-blue-400',
        gradient: 'from-blue-500/20 to-cyan-500/20',
        onClick: () => navigate('/profile/edit')
      },
      // Танҳо барои корбарони email/password
      ...(isTelegramUser ? [] : [{
        icon: EnvelopeIcon,
        label: 'Иваз кардани почтаи электронӣ',
        to: '#',
        color: 'text-purple-400',
        gradient: 'from-purple-500/20 to-indigo-500/20',
        onClick: () => setShowChangeEmail(true)
      }]),
      {
        icon: KeyIcon,
        label: 'Иваз кардани рамз',
        to: '#',
        color: 'text-green-400',
        gradient: 'from-green-500/20 to-emerald-500/20',
        onClick: () => toast('Функсияи иваз кардани рамз ба зудӣ омода мешавад', { icon: 'ℹ️' })
      },
      {
        icon: KeyIcon,
        label: 'Иваз кардани рамзи мазкур',
        to: '#',
        color: 'text-yellow-400',
        gradient: 'from-yellow-500/20 to-orange-500/20',
        onClick: () => toast('Функсияи иваз кардани рамзи мазкур ба зудӣ омода мешавад', { icon: 'ℹ️' })
      },
      {
        icon: LanguageIcon,
        label: 'Иваз кардани забон',
        to: '#',
        color: 'text-cyan-400',
        gradient: 'from-cyan-500/20 to-teal-500/20',
        onClick: () => toast('Функсияи иваз кардани забон ба зудӣ омода мешавад', { icon: 'ℹ️' })
      },
      {
        icon: ChatBubbleLeftRightIcon,
        label: 'Шарҳ гузоштан',
        to: '/review',
        color: 'text-pink-400',
        gradient: 'from-pink-500/20 to-rose-500/20',
        onClick: () => navigate('/review')
      },
      {
        icon: InformationCircleIcon,
        label: 'Дар бораи барнома',
        to: '/about-platform',
        color: 'text-slate-400',
        gradient: 'from-slate-500/20 to-slate-700/20',
        onClick: () => navigate('/about-platform')
      }
    ];

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
        {/* Mobile Header */}
   

        {/* Desktop Layout */}
        <div className="hidden md:flex min-h-screen">
          {/* Sidebar */}
          <div className="w-80 border-r border-white/10 bg-slate-900/50 backdrop-blur-xl p-8">
            <Link to="/profile/edit" className="block group">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="relative mb-4">
                  <div className="h-32 w-32 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-2xl shadow-purple-500/50">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="h-full w-full rounded-full object-cover" />
                    ) : (
                      <span className="text-4xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full p-2 group-hover:scale-110 transition-transform">
                    <ChevronRightIcon className="h-4 w-4 text-white rotate-[-90deg]" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                  {user.name}
                </h2>
                {!isTelegramUser && user.email && (
                  <p className="text-sm text-slate-400 mb-3">{user.email}</p>
                )}
                <span className={`inline-block rounded-full px-4 py-1.5 text-sm font-semibold ${
                  user.plan === 'premium' 
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg shadow-yellow-500/50' 
                    : 'bg-slate-700 text-slate-300'
                }`}>
                  {user.plan === 'premium' ? 'Премиум' : 'Ройгон'}
                </span>
              </div>
            </Link>

            <div className="space-y-2">
              {accountItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex items-center gap-3 rounded-xl bg-gradient-to-r p-4 hover:scale-105 transition-all duration-300 border border-white/10 hover:border-white/20 group"
                  >
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${item.gradient} group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <span className="flex-1 text-white font-medium group-hover:text-purple-300 transition-colors">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-8">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Танзимоти барнома
              </h1>
              <p className="text-slate-400 mb-8">Идоракунии танзимоти барнома ва хусусиятҳои шумо</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
                {appItems.map((item) => {
                  const Icon = item.icon;
                  
                  if (item.onClick) {
                    return (
                      <button
                        key={item.label}
                        onClick={item.onClick}
                        className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 p-6 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20 text-left w-full"
                      >
                        {item.gradient && (
                          <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                            background: (() => {
                              const gradientParts = item.gradient.split(' ');
                              const fromColor = gradientParts[0]?.replace('from-', '').replace('/20', '') || 'purple-500';
                              const toColor = gradientParts[2]?.replace('to-', '').replace('/20', '') || 'cyan-500';
                              return `linear-gradient(135deg, ${fromColor}20, ${toColor}20)`;
                            })()
                          }}></div>
                        )}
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
                  }
                  
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 p-6 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20"
                    >
                      {item.gradient && (
                        <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                          background: (() => {
                            const gradientParts = item.gradient.split(' ');
                            const fromColor = gradientParts[0]?.replace('from-', '').replace('/20', '') || 'purple-500';
                            const toColor = gradientParts[2]?.replace('to-', '').replace('/20', '') || 'cyan-500';
                            return `linear-gradient(135deg, ${fromColor}20, ${toColor}20)`;
                          })()
                        }}></div>
                      )}
                      <div className="relative flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${item.gradient} group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className={`h-6 w-6 ${item.color}`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-white font-semibold group-hover:text-purple-300 transition-colors">{item.label}</h3>
                        </div>
                        <ChevronRightIcon className="h-5 w-5 text-slate-400 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-12 text-center">
                <p className="text-sm text-slate-500">Версия: 1.2.6</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Content */}
        <div className="md:hidden">
          <div className="mx-auto max-w-2xl px-4 py-6">
            {/* User Info - Clickable */}
            <UserInfoSection user={user} />

            {/* Mobile Menu Items */}
            <div className="space-y-2 mb-8">
              <Link
                to="/library"
                className="flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
              >
                <BookOpenIcon className="h-6 w-6 text-blue-400" />
                <span className="flex-1 text-white font-medium">Китобҳои ман</span>
                <ChevronRightIcon className="h-5 w-5 text-slate-400" />
              </Link>

              <Link
                to="/bookmarks"
                className="flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
              >
                <BookmarkIcon className="h-6 w-6 text-purple-400" />
                <span className="flex-1 text-white font-medium">Китобҳои нигоҳдошта</span>
                <ChevronRightIcon className="h-5 w-5 text-slate-400" />
              </Link>

              <Link
                to="/settings"
                className="flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
              >
                <Cog6ToothIcon className="h-6 w-6 text-green-400" />
                <span className="flex-1 text-white font-medium text-left">Танзимот</span>
                <ChevronRightIcon className="h-5 w-5 text-slate-400" />
              </Link>

              <Link
                to="/review"
                className="w-full flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
              >
                <ChatBubbleLeftRightIcon className="h-6 w-6 text-pink-400" />
                <span className="flex-1 text-white font-medium text-left">Шарҳ гузоштан</span>
                <ChevronRightIcon className="h-5 w-5 text-slate-400" />
              </Link>

              <Link
                to="/about-platform"
                className="w-full flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
              >
                <InformationCircleIcon className="h-6 w-6 text-slate-400" />
                <span className="flex-1 text-white font-medium text-left">Дар бораи барнома</span>
                <ChevronRightIcon className="h-5 w-5 text-slate-400" />
              </Link>
            </div>

            {/* Version */}
            <div className="text-center mt-8">
              <p className="text-sm text-green-400">Версия: 1.2.6</p>
            </div>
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
                    value={user.email || ''}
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

                      if (newEmail === user.email) {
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
                        setUser({
                          ...user,
                          email: newEmail
                        });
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
  }

  // Агар корбар ворид нашуда бошад
  const accountItems = [
    { icon: ArrowRightIcon, label: 'Воридшавӣ', to: '/login', color: 'text-teal-400' },
    { icon: UserPlusIcon, label: 'Бақайдгирӣ', to: '/register', color: 'text-teal-400' }
  ];

  const appItems = [
    { icon: Cog6ToothIcon, label: 'Танзимот', to: '/settings', color: 'text-purple-400', gradient: 'from-purple-500/20 to-indigo-500/20' },
    { icon: ChatBubbleLeftRightIcon, label: 'Шарҳ гузоштан', to: '/review', color: 'text-blue-400', gradient: 'from-blue-500/20 to-cyan-500/20' },
    { icon: Squares2X2Icon, label: 'Дигар замимаҳои мо', to: '/apps', color: 'text-yellow-400', gradient: 'from-yellow-500/20 to-orange-500/20' },
    { icon: PlayIcon, label: 'Саҳифаи шиносой', to: '/about', color: 'text-cyan-400', gradient: 'from-cyan-500/20 to-teal-500/20' },
    { icon: InformationCircleIcon, label: 'Дар бораи барнома', to: '/about-platform', color: 'text-indigo-400', gradient: 'from-indigo-500/20 to-purple-500/20' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
      {/* Mobile Header */}
      <div className="md:hidden border-b border-white/10 bg-slate-950/80 backdrop-blur-lg sticky top-0 z-10 telegram-header">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Китобхонаи Миллионер" className="h-10 w-10 rounded-full object-cover" />
            <p className="text-lg font-semibold text-white">Китобхонаи Миллионер</p>
          </div>
        </div>
      </div>

      {/* Desktop Layout - Not Logged In */}
      <div className="hidden md:block">
        <div className="max-w-6xl mx-auto px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Хуш омадед
            </h1>
            <p className="text-xl text-slate-400">Барои идома додан, лутфан ворид шавед ё бақайдгирӣ кунед</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
            {accountItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 p-8 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative text-center">
                    <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="h-8 w-8 text-purple-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">{item.label}</h3>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center text-slate-300">Хусусиятҳои барнома</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {appItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="group rounded-xl bg-slate-800/30 border border-white/10 p-4 hover:border-white/20 hover:bg-slate-800/50 transition-all duration-300 hover:scale-105"
                  >
                    <div className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${item.gradient} mb-3 group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <p className="text-sm text-white group-hover:text-purple-300 transition-colors">{item.label}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-sm text-slate-500">Версия: 1.2.6</p>
          </div>
        </div>
      </div>

      {/* Mobile Content - Not Logged In */}
      <div className="md:hidden">
        <div className="mx-auto max-w-2xl px-4 py-6">
          {/* Account Section */}
          <div className="space-y-2 mb-8">
            {accountItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
                >
                  <Icon className={`h-6 w-6 ${item.color}`} />
                  <span className="flex-1 text-white font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* App Section */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-green-400 mb-3 px-2">БАРНОМА</h3>
            <div className="space-y-2">
              {appItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex items-center gap-4 rounded-xl bg-slate-800/50 border border-white/10 p-4 hover:bg-slate-800/70 transition"
                  >
                    <Icon className={`h-6 w-6 ${item.color}`} />
                    <span className="flex-1 text-white font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Version */}
          <div className="text-center mt-8">
            <p className="text-sm text-green-400">Версия: 1.2.6</p>
          </div>
        </div>
      </div>
    </div>
  );
}

