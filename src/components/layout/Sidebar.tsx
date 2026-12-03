import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  PlayIcon,
  FolderIcon,
  HeartIcon,
  BookmarkIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolidIcon,
  PlayIcon as PlaySolidIcon,
  BookmarkIcon as BookmarkSolidIcon,
  FolderIcon as FolderSolidIcon,
  HeartIcon as HeartSolidIcon,
  BookOpenIcon as BookOpenSolidIcon
} from '@heroicons/react/24/solid';

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeNavItem, setActiveNavItem] = useState(() => {
    if (location.pathname === '/') return 'home';
    if (location.pathname === '/audio' || location.pathname.startsWith('/audio')) return 'audio';
    if (location.pathname === '/categories' || location.pathname.startsWith('/categories')) return 'category';
    if (location.pathname.includes('/catalog')) return 'category';
    if (location.pathname.includes('/favorites')) return 'favorites';
    if (location.pathname === '/bookmarks' || location.pathname.startsWith('/bookmarks')) return 'bookmark';
    if (location.pathname === '/library' || location.pathname.startsWith('/library')) return 'library';
    return 'home';
  });

  useEffect(() => {
    if (location.pathname === '/') {
      setActiveNavItem('home');
    } else if (location.pathname === '/audio' || location.pathname.startsWith('/audio')) {
      setActiveNavItem('audio');
    } else if (location.pathname === '/categories' || location.pathname.startsWith('/categories')) {
      setActiveNavItem('category');
    } else if (location.pathname.includes('/catalog')) {
      setActiveNavItem('category');
    } else if (location.pathname.includes('/favorites')) {
      setActiveNavItem('favorites');
    } else if (location.pathname === '/bookmarks' || location.pathname.startsWith('/bookmarks')) {
      setActiveNavItem('bookmark');
    } else if (location.pathname === '/library' || location.pathname.startsWith('/library')) {
      setActiveNavItem('library');
    }
  }, [location.pathname]);

  const handleNavClick = (item: string, path: string) => {
    setActiveNavItem(item);
    navigate(path);
  };

  return (
    <div className="hidden md:block w-20 bg-slate-950/80 backdrop-blur-lg flex flex-col items-center justify-center fixed left-0 top-[95px] h-[calc(100vh-73px)] overflow-hidden z-50">
      {/* Navigation Menu */}
      <div className="flex flex-col gap-4">
        <button style={{ transition: 'all 0.3s ease', padding: '8px 25px' }}
          onClick={() => handleNavClick('home', '/')}
          className={`p-3 rounded-lg transition ${activeNavItem === 'home' ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
        >
          {activeNavItem === 'home' ? (
            <HomeSolidIcon className="h-6 w-6 text-purple-400" />
          ) : (
            <HomeIcon className="h-6 w-6 text-slate-400 hover:text-purple-400" />
          )}
        </button>
        <button style={{ transition: 'all 0.3s ease', padding: '8px 25px' }}
          onClick={() => handleNavClick('audio', '/audio')}
          className={`p-3 rounded-lg transition ${activeNavItem === 'audio' ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
        >
          {activeNavItem === 'audio' ? (
            <PlaySolidIcon className="h-6 w-6 text-purple-400" />
          ) : (
            <PlayIcon className="h-6 w-6 text-slate-400" />
          )}
        </button>
        <button style={{ transition: 'all 0.3s ease', padding: '8px 25px' }}
          onClick={() => handleNavClick('category', '/categories')}
          className={`p-3 rounded-lg transition ${activeNavItem === 'category' ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
        >
          {activeNavItem === 'category' ? (
            <FolderSolidIcon className="h-6 w-6 text-purple-400" />
          ) : (
            <FolderIcon className="h-6 w-6 text-slate-400" />
          )}
        </button>
        <button style={{ transition: 'all 0.3s ease', padding: '8px 25px' }}
          onClick={() => handleNavClick('favorites', '/favorites')}
          className={`p-3 rounded-lg transition ${activeNavItem === 'favorites' ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
        >
          {activeNavItem === 'favorites' ? (
            <HeartSolidIcon className="h-6 w-6 text-purple-400" />
          ) : (
            <HeartIcon className="h-6 w-6 text-slate-400" />
          )}
        </button>
        <button style={{ transition: 'all 0.3s ease', padding: '8px 25px' }}
          onClick={() => handleNavClick('bookmark', '/bookmarks')}
          className={`p-3 rounded-lg transition ${activeNavItem === 'bookmark' ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
        >
          {activeNavItem === 'bookmark' ? (
            <BookmarkSolidIcon className="h-6 w-6 text-purple-400" />
          ) : (
            <BookmarkIcon className="h-6 w-6 text-slate-400" />
          )}
        </button>
        <button style={{ transition: 'all 0.3s ease', padding: '8px 25px' }}
          onClick={() => handleNavClick('library', '/library')}
          className={`p-3 rounded-lg transition ${activeNavItem === 'library' ? 'bg-slate-800 shadow-md' : 'hover:bg-slate-800/50'}`}
        >
          {activeNavItem === 'library' ? (
            <BookOpenSolidIcon className="h-6 w-6 text-purple-400" />
          ) : (
            <BookOpenIcon className="h-6 w-6 text-slate-400" />
          )}
        </button>
      </div>
    </div>
  );
};


