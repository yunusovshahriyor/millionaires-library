import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllNotifications, deleteNotification } from '../services/notifications';
import { useSearch } from '../contexts/SearchContext';
import toast from 'react-hot-toast';
import { useConfirm } from '../components/ConfirmDialog';
import { PencilIcon, TrashIcon, PlusCircleIcon, BellIcon } from '@heroicons/react/24/outline';
import type { Notification } from '../services/notifications';

export default function NotificationsListPage() {
  const confirm = useConfirm();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { searchTerm } = useSearch();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const allNotifications = await getAllNotifications();
      setNotifications(allNotifications);
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани огоҳиномаҳо');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const confirmed = await confirm({
      title: 'Нест кардани огоҳинома',
      message: `Оё шумо мутмаин ҳастед, ки мехоҳед огоҳиномаи "${title}"-ро нест кунед? Ин амал баргардонида намешавад.`,
      confirmText: 'Нест кардан',
      cancelText: 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await deleteNotification(id);
      toast.success('Огоҳинома бо муваффақият нест шуд');
      loadNotifications();
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар нест кардани огоҳинома');
    }
  };

  const getTypeLabel = (type: Notification['type']): string => {
    const labels: Record<Notification['type'], string> = {
      new_book: 'Китоби нав',
      discount: 'Тафовут',
      review: 'Шарҳ',
      order_completed: 'Фармоиш анҷом ёфт',
      premium_expired: 'Premium ба охир расид',
    };
    return labels[type] || type;
  };

  const formatUserId = (userId: string | string[]): string => {
    if (Array.isArray(userId)) {
      return `${userId.length} корбар`;
    }
    if (userId === 'All_user' || userId === 'all_user' || userId === 'ALL_USER') {
      return 'Ҳамаи корбарон';
    }
    return userId;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-slate-300">Бор шуда истодааст...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/notifications/add"
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2"
        >
          <PlusCircleIcon className="w-5 h-5" />
          Огоҳиномаи нав
        </Link>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
          <p className="text-slate-300 text-lg">Ҳануз огоҳинома илова нашудааст</p>
          <Link
            to="/notifications/add"
            className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Огоҳиномаи нав илова кунед
          </Link>
        </div>
      ) : (
        <>
          {(() => {
            // Филтр кардани огоҳиномаҳо бо асоси матни ҷустуҷу
            const filteredNotifications = notifications.filter((notification) => {
              if (!searchTerm) return true;
              const searchLower = searchTerm.toLowerCase();
              return (
                notification.title.toLowerCase().includes(searchLower) ||
                notification.message.toLowerCase().includes(searchLower) ||
                getTypeLabel(notification.type).toLowerCase().includes(searchLower)
              );
            });

            if (filteredNotifications.length === 0) {
              return (
                <div className="col-span-full text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
                  <p className="text-slate-300 text-lg">Огоҳинома бо матни ҷустуҷу ёфт нашуд</p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 p-6 hover:shadow-xl hover:border-purple-500/50 transition-all duration-200"
                  >
                    {/* Қатори аввал: Расм, Ном ва Тугмаҳо */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        {notification.imageUrl ? (
                          <img
                            src={notification.imageUrl}
                            alt={notification.title}
                            className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-700 shadow-md flex-shrink-0">
                            <BellIcon className="w-8 h-8 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-white truncate">
                            {notification.title}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link
                          to={`/notifications/edit/${notification.id}`}
                          className="p-2 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors"
                          title="Таҳрир кардан"
                        >
                          <PencilIcon className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(notification.id, notification.title)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="Нест кардан"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Қатори дуюм: Маълумот ва Вазъият */}
                    <div className="space-y-3">
                      <p className="text-sm text-slate-300 line-clamp-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between text-sm pt-2 border-t border-white/10">
                        <div className="flex flex-col gap-1">
                          <span className="text-slate-400">
                            Навъ: <span className="font-semibold text-white">{getTypeLabel(notification.type)}</span>
                          </span>
                          <span className="text-slate-400">
                            Корбар: <span className="font-semibold text-white">{formatUserId(notification.userId)}</span>
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            notification.isRead
                              ? 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}
                        >
                          {notification.isRead ? 'Хонда шуда' : 'Нахонда'}
                        </span>
                      </div>
                      {notification.createdAt && (
                        <div className="text-xs text-slate-500">
                          {new Date(notification.createdAt).toLocaleString('tg-TJ', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
}

