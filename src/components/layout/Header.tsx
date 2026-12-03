import { NavLink, Link } from 'react-router-dom';
import { MagnifyingGlassIcon, BellIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import { useUserStore } from '../../store/useUserStore';
import { useFiltersStore } from '../../store/useFiltersStore';
import logo from '../../assets/logo.png';

export const Header = () => {
  const { user } = useUserStore();
  const { search, setSearch } = useFiltersStore();

  return (
    <header className="hidden md:block bg-slate-950/80 backdrop-blur-lg border-b border-white/10 sticky top-0 z-40">
      <div className="flex items-center justify-between gap-4 px-4 py-4" style={{ paddingLeft: 'calc(0rem + 1rem)' }}>
        <div className="flex items-center gap-4 flex-1">
          <NavLink to="/" className="flex items-center gap-3 flex-shrink-0">
          <img src={logo} alt="Millionaires Library" className="h-10 w-10 rounded-2xl object-cover shadow-lg" />
            <div className="flex flex-col" style={{ marginLeft: '1rem' }}>
              <p className="text-lg font-semibold text-white leading-tight">КИТОБХОНАИ МИЛЛИОНЕР</p>
              <p className="text-xs text-slate-400 leading-tight">Китобҳои молиявӣ ва рушди шахсӣ</p>
          </div>
        </NavLink>

          {/* Search Bar */}
          <div className="flex-1 flex items-center gap-3">
            <div className="flex-1 flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-800/50 px-4 py-2">
              <MagnifyingGlassIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ҷустуҷӯи китобҳо..."
                className="flex-1 bg-transparent text-white placeholder:text-slate-400 outline-none text-sm"
              />
            </div>
            <button
              className="px-4 py-2 rounded-2xl bg-purple-500 hover:bg-purple-600 text-white font-semibold text-sm transition whitespace-nowrap"
            >
              Ҷустуҷӯ
            </button>
          </div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <button
                className="relative h-10 w-10 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/10 transition backdrop-blur-sm flex items-center justify-center"
                aria-label="Огоҳинова"
              >
                <BellIcon className="h-5 w-5 text-white" />
                {/* Badge for notifications - can be added later */}
                {/* <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span> */}
              </button>
              <button
                className="relative h-10 w-10 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/10 transition backdrop-blur-sm flex items-center justify-center"
                aria-label="Корзина"
              >
                <ShoppingCartIcon className="h-5 w-5 text-white" />
                {/* Badge for cart items - can be added later */}
                {/* <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span> */}
              </button>
              <Link
                to="/profile"
                className="h-10 w-10 overflow-hidden rounded-full border-2 border-purple-500/50 hover:border-purple-500 transition cursor-pointer"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{user.name.charAt(0).toUpperCase()}</span>
                  </div>
                )}
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white hover:border-white/40 hover:bg-white/10 transition backdrop-blur-sm"
              >
                Воридшавӣ
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30 hover:shadow-xl hover:shadow-white/40 transition"
              >
                Бақайдгирӣ
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

