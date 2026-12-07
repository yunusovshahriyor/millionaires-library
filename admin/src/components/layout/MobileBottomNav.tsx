import { useNavigate, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  BookOpenIcon,
  Squares2X2Icon,
  UserGroupIcon,
  ShoppingBagIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolidIcon,
  BookOpenIcon as BookOpenSolidIcon,
  Squares2X2Icon as Squares2X2SolidIcon,
  UserGroupIcon as UserGroupSolidIcon,
  ShoppingBagIcon as ShoppingBagSolidIcon,
} from '@heroicons/react/24/solid';

export const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Танҳо менюҳои асосӣ барои bottom navigation
  const bottomNavItems = [
    { id: 'books', path: '/books', label: '', icon: BookOpenIcon, solidIcon: BookOpenSolidIcon },
    { id: 'categories', path: '/categories', label: '', icon: Squares2X2Icon, solidIcon: Squares2X2SolidIcon },
    { id: 'home', path: '/', label: '', icon: HomeIcon, solidIcon: HomeSolidIcon },
    { id: 'authors', path: '/authors', label: '', icon: UserGroupIcon, solidIcon: UserGroupSolidIcon },
    { id: 'access', path: '/access', label: '', icon: ShoppingBagIcon, solidIcon: ShoppingBagSolidIcon },
  ];

  const handleNavClick = (path: string) => {
    navigate(path);
  };

  const getActiveNavItem = () => {
    if (location.pathname === '/') return 'home';
    if (location.pathname.includes('/books') && !location.pathname.includes('/add') && !location.pathname.includes('/edit')) return 'books';
    if (location.pathname.includes('/categories')) return 'categories';
    if (location.pathname.includes('/authors')) return 'authors';
    if (location.pathname.includes('/access')) return 'access';
    return null;
  };

  const activeNavItem = getActiveNavItem();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-lg border-t border-white/10 z-40">
      <div className="flex items-center justify-around px-2 py-2">
        {bottomNavItems.map((item) => {
          const Icon = activeNavItem === item.id ? item.solidIcon : item.icon;
          const isActive = activeNavItem === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.path)}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition min-w-[60px] ${
                isActive ? 'text-purple-400' : 'text-slate-400'
              }`}
              aria-label={item.label}
            >
              <Icon className={`h-6 w-6 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
              <span className={`text-xs font-medium ${isActive ? 'text-purple-400' : 'text-slate-400'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

