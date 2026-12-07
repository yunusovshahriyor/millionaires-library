import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllBooks } from '../services/books';
import { getCurrentUser, isAdmin } from '../services/auth';
import { BookOpenIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    activeBooks: 0,
    featuredBooks: 0,
    totalDownloads: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const currentUser = getCurrentUser();
        if (!currentUser) {
          setLoading(false);
          return;
        }
        
        // Агар корбар админ бошад, ҳамаи китобҳоро намоиш медиҳем
        const adminStatus = await isAdmin(currentUser.uid);
        const books = adminStatus ? await getAllBooks() : await getAllBooks(currentUser.uid);
        setStats({
          totalBooks: books.length,
          activeBooks: books.filter((b) => b.isActive).length,
          featuredBooks: books.filter((b) => b.isFeatured).length,
          totalDownloads: books.reduce((sum, b) => sum + b.downloads, 0),
        });
      } catch (error) {
        console.error('Хатогие дар гирифтани омор:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mb-4"></div>
          <div className="text-lg text-slate-300">Бор шуда истодааст...</div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Ҳамаи китобҳо',
      value: stats.totalBooks,
      icon: BookOpenIcon,
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100',
      link: '/books',
    },
    {
      title: 'Китобҳои фаъол',
      value: stats.activeBooks,
      icon: ChartBarIcon,
      gradient: 'from-green-500 to-green-600',
      bgGradient: 'from-green-50 to-green-100',
      link: '/books',
    },
    {
      title: 'Китобҳои махсус',
      value: stats.featuredBooks,
      icon: BookOpenIcon,
      gradient: 'from-purple-500 to-purple-600',
      bgGradient: 'from-purple-50 to-purple-100',
      link: '/books',
    },
    {
      title: 'Боргириҳо',
      value: stats.totalDownloads.toLocaleString(),
      icon: ChartBarIcon,
      gradient: 'from-orange-500 to-orange-600',
      bgGradient: 'from-orange-50 to-orange-100',
      link: '/books',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="hidden md:block text-4xl font-bold text-white mb-2">Дашборд</h1>
        <p className="hidden md:block text-lg text-slate-400">
          Омори умумии китобхона ва идораи маълумот
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              to={stat.link}
              className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg p-6 border border-white/10 hover:border-purple-500/50 transition-all duration-200 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-400 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {stat.value}
                  </p>
                </div>
                <div className={`bg-gradient-to-br ${stat.gradient} p-4 rounded-xl group-hover:scale-110 transition-transform duration-200 shadow-lg`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <span className="text-xs text-slate-400 group-hover:text-purple-400 transition-colors">
                  Тафсилотро дидан →
                </span>
              </div>
            </Link>
          );
        })}
      </div>

    </div>
  );
}
