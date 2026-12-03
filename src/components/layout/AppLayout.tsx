import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { BottomNavigation } from './BottomNavigation';
import { Sidebar } from './Sidebar';

export const AppLayout = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Header />
      <Sidebar />
      <main className="flex-1 pb-16 md:pb-0 md:ml-20">
        <Outlet />
      </main>
      <Footer />
      <BottomNavigation />
    </div>
  );
};

