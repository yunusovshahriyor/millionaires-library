import { NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  HeartIcon,
  HomeIcon,
  BellIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon,
  HomeIcon as HomeSolidIcon
} from '@heroicons/react/24/solid';
import classNames from 'classnames';
import { useAudioPlayer } from '../../contexts/AudioPlayerContext';

const navItems = [
  { to: '/catalog', label: '', icon: MagnifyingGlassIcon, activeIcon: MagnifyingGlassIcon },
  { to: '/favorites', label: '', icon: HeartIcon, activeIcon: HeartSolidIcon },
  { to: '/', label: '', icon: HomeIcon, activeIcon: HomeSolidIcon },
  { to: '/notifications', label: '', icon: BellIcon, activeIcon: BellIcon },
  { to: '/profile', label: '', icon: UserIcon, activeIcon: UserIcon }
];

export const BottomNavigation = () => {
  const { isAudioPlayerOpen, isAudioPlayerMinimized } = useAudioPlayer();
  const location = useLocation();
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  
  // Check if EPUB/PDF viewer is open
  useEffect(() => {
    const checkReaderViewer = () => {
      const epubViewer = document.querySelector('.epub-container');
      const pdfViewer = document.querySelector('.pdf-viewer-container');
      setIsReaderOpen(epubViewer !== null || pdfViewer !== null);
    };
    
    // Check initially
    checkReaderViewer();
    
    // Check on location change
    const interval = setInterval(checkReaderViewer, 100);
    
    // Also check when DOM changes
    const observer = new MutationObserver(checkReaderViewer);
    observer.observe(document.body, { childList: true, subtree: true });
    
    return () => {
      clearInterval(interval);
      observer.disconnect();
    };
  }, [location]);

  // Hide BottomNavigation only if audio player is open and NOT minimized, or if reader is open
  const shouldHide = (isAudioPlayerOpen && !isAudioPlayerMinimized) || isReaderOpen;
  
  // Debug logging
  useEffect(() => {
    console.log('BottomNavigation state:', { isAudioPlayerOpen, isAudioPlayerMinimized, isReaderOpen, shouldHide });
  }, [isAudioPlayerOpen, isAudioPlayerMinimized, isReaderOpen, shouldHide]);

  return (
    <nav className={classNames(
      'fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-slate-950/95 backdrop-blur-lg md:hidden transition-transform duration-300',
      shouldHide ? 'translate-y-full' : 'translate-y-0'
    )}>
      <div className="mx-auto flex max-w-7xl items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const ActiveIcon = item.activeIcon;
          
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                classNames(
                  'flex flex-col items-center gap-1 rounded-lg px-3 py-2 transition-colors',
                  isActive
                    ? 'text-purple-400'
                    : 'text-slate-400 hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <ActiveIcon className="h-6 w-6" />
                  ) : (
                    <Icon className="h-6 w-6" />
                  )}
                  <span className="text-xs font-medium">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

