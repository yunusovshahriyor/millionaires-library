import { Link, useLocation } from 'react-router-dom';
import { BellIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { getCurrentUser, getUserProfile, type UserProfile } from '../../services/auth';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../../contexts/SearchContext';
import logo from '../../assets/logo.png';

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const { searchTerm, setSearchTerm } = useSearch();

  useEffect(() => {
    const loadUserProfile = async () => {
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile);
      }
    };
    loadUserProfile();
  }, [user]);

  // Муайян кардани саҳифаи ҷорӣ барои placeholder
  const getSearchPlaceholder = () => {
    if (location.pathname.includes('/books')) {
      return 'Ҷустуҷӯи китобҳо...';
    } else if (location.pathname.includes('/categories')) {
      return 'Ҷустуҷӯи категорияҳо...';
    } else if (location.pathname.includes('/authors')) {
      return 'Ҷустуҷӯи нависандаҳо...';
    }
    return 'Ҷустуҷӯ...';
  };

  // Пинҳон кардани қисми ҷустуҷу дар саҳифаҳои муайян
  const shouldShowSearch = () => {
    return location.pathname.includes('/books') || 
           location.pathname.includes('/categories') ||
           location.pathname.includes('/authors') ||
           location.pathname === '/';
  };


  return (
    <>
      {/* Desktop Header */}
    <header className="hidden md:block bg-slate-950/80 backdrop-blur-lg border-b border-white/10 sticky top-0 z-40">
      <div className="flex items-center justify-between gap-4 px-4 py-4" style={{ paddingLeft: 'calc(0rem + 1rem)' }}>
        <div className="flex items-center gap-4 flex-1">
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <img src={logo} alt="Millionaires Library" className="h-10 w-10 rounded-2xl object-cover shadow-lg" />
            <div className="flex flex-col" style={{ marginLeft: '1rem' }}>
              <p className="text-lg font-semibold text-white leading-tight">КИТОБХОНАИ МИЛЛИОНЕР</p>
              <p className="text-xs text-slate-400 leading-tight">Админ панел барои идора кардани китобҳо</p>
            </div>
          </Link>

          {/* Search Bar */}
          {shouldShowSearch() && (
            <div className="flex-1 flex items-center gap-3 max-w-md">
              <div className="flex-1 flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-800/50 px-4 py-2">
                <MagnifyingGlassIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={getSearchPlaceholder()}
                  className="flex-1 bg-transparent text-white placeholder:text-slate-400 outline-none text-sm"
                />
              </div>
            </div>
          )}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user && (
            <>
              <button
                className="relative h-10 w-10 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/10 transition backdrop-blur-sm flex items-center justify-center"
                aria-label="Огоҳинова"
              >
                <BellIcon className="h-5 w-5 text-white" />
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="h-10 w-10 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/10 transition backdrop-blur-sm flex items-center justify-center cursor-pointer"
                aria-label="Профил"
                title="Профил"
              >
                {userProfile?.userType === 'company'
                  ? userProfile?.companyLogoUrl
                    ? (
                      <img
                        src={userProfile.companyLogoUrl}
                        alt={userProfile.displayName || 'Company'}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full rounded-full bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center">
                        <span className="text-white font-bold text-xs">
                          {(userProfile?.displayName || user?.email || 'C').charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )
                  : user?.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'User'} className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <div className="h-full w-full rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                      <span className="text-white font-bold text-xs">
                        {(userProfile?.displayName || user?.displayName || user?.email || 'A').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
              </button>
            </>
          )}
        </div>
      </div>
    </header>

      {/* Mobile Header */}
      <header className="md:hidden bg-slate-950/80 backdrop-blur-lg border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 flex-1">
            <img src={logo} alt="Millionaires Library" className="h-8 w-8 rounded-xl object-cover" />
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-white leading-tight">
                {location.pathname.includes('/books/edit/')
                  ? 'Таҳрири китоб'
                  : location.pathname === '/books' || location.pathname.startsWith('/books/')
                  ? 'Рӯйхатти китобҳо'
                  : location.pathname.includes('/categories/edit/') || location.pathname.includes('/categories/add')
                  ? 'Таҳрири категория'
                  : location.pathname === '/categories' || location.pathname.startsWith('/categories/')
                  ? 'Рӯйхатти категорияҳо'
                  : location.pathname.includes('/authors/edit/') || location.pathname.includes('/authors/add')
                  ? 'Таҳрири нависанда'
                  : location.pathname === '/authors' || location.pathname.startsWith('/authors/')
                  ? 'Рӯйхатти нависандаҳо'
                  : location.pathname === '/access' || location.pathname.startsWith('/access/')
                  ? 'Фуруши китобҳо'
                  : 'КИТОБХОНАИ МИЛЛИОНЕР'}
              </p>
              <p className="text-xs text-slate-400 leading-tight">
                {location.pathname.includes('/books/edit/')
                  ? 'Маълумоти китобро тағйир диҳед'
                  : location.pathname === '/books' || location.pathname.startsWith('/books/')
                  ? 'Идораи китобҳо ва маълумот'
                  : location.pathname.includes('/categories/edit/') || location.pathname.includes('/categories/add')
                  ? 'Маълумоти категорияро тағйир диҳед'
                  : location.pathname === '/categories' || location.pathname.startsWith('/categories/')
                  ? 'Идораи категорияҳо ва маълумот'
                  : location.pathname.includes('/authors/edit/') || location.pathname.includes('/authors/add')
                  ? 'Маълумоти нависандаро тағйир диҳед'
                  : location.pathname === '/authors' || location.pathname.startsWith('/authors/')
                  ? 'Идораи нависандаҳо ва маълумот'
                  : location.pathname === '/access' || location.pathname.startsWith('/access/')
                  ? 'Идораи дастрасҳо ва статистика'
                  : 'Админ панел'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {shouldShowSearch() && (
              <button
                onClick={() => navigate('/search')}
                className="p-2 text-white hover:bg-slate-800 rounded-lg transition"
                aria-label="Ҷустуҷӯ"
              >
                <MagnifyingGlassIcon className="h-5 w-5" />
              </button>
            )}
            {user && (
              <button
                onClick={() => navigate('/profile')}
                className="h-8 w-8 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/10 transition flex items-center justify-center"
                aria-label="Профил"
              >
                {userProfile?.userType === 'company'
                  ? userProfile?.companyLogoUrl
                    ? (
                      <img
                        src={userProfile.companyLogoUrl}
                        alt={userProfile.displayName || 'Company'}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full rounded-full bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center">
                        <span className="text-white font-bold text-xs">
                          {(userProfile?.displayName || user?.email || 'C').charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )
                  : user?.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'User'} className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <div className="h-full w-full rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                      <span className="text-white font-bold text-xs">
                        {(userProfile?.displayName || user?.displayName || user?.email || 'A').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
};

