import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, isAdmin } from '../../services/auth';
import {
  HomeIcon,
  BookOpenIcon,
  Squares2X2Icon,
  UserGroupIcon,
  ShoppingBagIcon,
  PhotoIcon,
  BellIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolidIcon,
  BookOpenIcon as BookOpenSolidIcon,
  Squares2X2Icon as Squares2X2SolidIcon,
  UserGroupIcon as UserGroupSolidIcon,
  ShoppingBagIcon as ShoppingBagSolidIcon,
  PhotoIcon as PhotoSolidIcon,
  BellIcon as BellSolidIcon,
} from '@heroicons/react/24/solid';

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState(() => {
    if (location.pathname === '/') return 'home';
    if (location.pathname.includes('/books') && !location.pathname.includes('/add') && !location.pathname.includes('/edit')) return 'books';
    if (location.pathname.includes('/books/add')) return 'add';
    if (location.pathname.includes('/categories')) return 'categories';
    if (location.pathname.includes('/authors')) return 'authors';
    if (location.pathname.includes('/stories')) return 'stories';
    if (location.pathname.includes('/notifications')) return 'notifications';
    if (location.pathname.includes('/access')) return 'access';
    return 'home';
  });

  useEffect(() => {
    const checkAdminStatus = async () => {
      const user = getCurrentUser();
      if (user) {
        const adminStatus = await isAdmin(user.uid);
        setUserIsAdmin(adminStatus);
      }
    };
    checkAdminStatus();
  }, []);

  const handleNavClick = (item: string, path: string) => {
    setActiveNavItem(item);
    navigate(path);
  };

  const allNavItems = [
    { id: 'home', path: '/', label: 'Дашборд', icon: HomeIcon, solidIcon: HomeSolidIcon, adminOnly: false },
    { id: 'books', path: '/books', label: 'Китобҳо', icon: BookOpenIcon, solidIcon: BookOpenSolidIcon, adminOnly: false },
    { id: 'categories', path: '/categories', label: 'Категорияҳо', icon: Squares2X2Icon, solidIcon: Squares2X2SolidIcon, adminOnly: false },
    { id: 'authors', path: '/authors', label: 'Нависандаҳо', icon: UserGroupIcon, solidIcon: UserGroupSolidIcon, adminOnly: false },
    { id: 'stories', path: '/stories', label: 'Историяҳо', icon: PhotoIcon, solidIcon: PhotoSolidIcon, adminOnly: true },
    { id: 'notifications', path: '/notifications', label: 'Огоҳиномаҳо', icon: BellIcon, solidIcon: BellSolidIcon, adminOnly: true },
    { id: 'access', path: '/access', label: 'Фурӯши китобҳо', icon: ShoppingBagIcon, solidIcon: ShoppingBagSolidIcon, adminOnly: false },
  ];

  // Фильтр кардани менюҳо: танҳо менюҳое, ки барои админ зарур нест ё корбар админ аст
  const navItems = allNavItems.filter(item => !item.adminOnly || userIsAdmin);

  return (
    <div 
      className={`hidden md:block ${isExpanded ? 'w-64' : 'w-20'} bg-slate-950/80 backdrop-blur-lg flex flex-col items-center justify-center fixed left-0 top-[95px] h-[calc(100vh-73px)] overflow-hidden z-50 transition-all duration-300`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Navigation Menu */}
      <div className={`flex flex-col gap-4 ${isExpanded ? 'w-full px-4' : 'w-full'}`}>
        {navItems.map((item) => {
          const Icon = activeNavItem === item.id ? item.solidIcon : item.icon;
          const isActive = activeNavItem === item.id;
          
          return (
        <button 
              key={item.id}
              onClick={() => handleNavClick(item.id, item.path)}
              className={`flex items-center gap-3 ${isExpanded ? 'w-full px-4' : 'w-full justify-center'} p-3 rounded-lg transition ${isActive ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
              title={!isExpanded ? item.label : undefined}
            >
              <Icon className={`h-6 w-6 flex-shrink-0 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
              {isExpanded && (
                <span className={`text-sm font-medium whitespace-nowrap ${isActive ? 'text-purple-400' : 'text-slate-300'}`}>
                  {item.label}
                </span>
          )}
        </button>
          );
        })}
      </div>
    </div>
  );
};

