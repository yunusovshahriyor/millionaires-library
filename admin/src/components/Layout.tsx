import { ReactNode, useEffect, useState } from 'react';
import { Header } from './layout/Header';
import { Sidebar } from './layout/Sidebar';
import { MobileBottomNav } from './layout/MobileBottomNav';
import { useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, getUserProfile, isProfileComplete } from '../services/auth';
import { XMarkIcon, UserIcon } from '@heroicons/react/24/outline';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isProfilePage = location.pathname === '/profile';
  const [showProfileWarning, setShowProfileWarning] = useState(false);

  useEffect(() => {
    const checkProfile = async () => {
      const user = getCurrentUser();
      if (!user || isProfilePage) {
        setShowProfileWarning(false);
        return;
      }

      try {
        const profile = await getUserProfile(user.uid);
        const isComplete = isProfileComplete(profile);
        setShowProfileWarning(!isComplete);
      } catch (error) {
        console.error('Хатогие дар санҷидани профил:', error);
        setShowProfileWarning(false);
      }
    };

    checkProfile();
  }, [location.pathname, isProfilePage]);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col relative">
      <Header />
      <Sidebar />
      <MobileBottomNav />
      
      <main className={`flex-1 pb-20 md:pb-0 md:ml-20 md:pt-0 pt-16 ${isProfilePage ? 'bg-transparent' : 'bg-slate-950'} relative z-10`}>
        {/* Profile Warning Banner - дар паҳлуи Sidebar */}
        {showProfileWarning && (
          <div className="w-full bg-gradient-to-r from-amber-600 to-orange-600 border-b border-orange-700 relative z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <UserIcon className="h-5 w-5 text-white flex-shrink-0" />
                  <p className="text-sm font-medium text-white">
                    Лутфан маълумоти профили худро пур кунед, то ҳамаи имкониятҳо барои шумо дастрас бошанд.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => navigate('/profile')}
                    className="px-3 md:px-4 py-1.5 bg-white text-orange-600 rounded-lg font-medium hover:bg-orange-50 transition-colors text-xs md:text-sm whitespace-nowrap"
                  >
                    Пур кардан
                  </button>
                  <button
                    onClick={() => setShowProfileWarning(false)}
                    className="p-1.5 text-white hover:bg-orange-700 rounded-lg transition-colors flex-shrink-0"
                    aria-label="Пинҳон кардан"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!isProfilePage && (
          <div className={`p-4 md:p-8 ${showProfileWarning ? 'pt-0 md:pt-0' : ''}`}>
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        )}
        {isProfilePage && children}
      </main>
    </div>
  );
}


