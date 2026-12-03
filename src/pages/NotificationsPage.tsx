import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { fetchNotificationsByUserId, markNotificationAsRead } from '../services/notifications';
import { useUserStore } from '../store/useUserStore';
import { BellIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import type { Notification } from '../types/book';

export const NotificationsPage = () => {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const [expandedNotifications, setExpandedNotifications] = useState<Set<string>>(new Set());

  const {
    data: notifications = [],
    isLoading,
    refetch
  } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => {
      console.log('Fetching notifications for user:', user!.id);
      return fetchNotificationsByUserId(user!.id, 100);
    },
    enabled: !!user?.id
  });

  // Debug: санҷидани огоҳиномаҳо
  useEffect(() => {
    if (user?.id) {
      console.log('User ID:', user.id);
      console.log('Notifications:', notifications);
      console.log('Notifications count:', notifications.length);
    }
  }, [user?.id, notifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.isRead) {
      try {
        await markNotificationAsRead(notification.id);
        refetch();
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }

    // Навигатсия барои намуди огоҳинома
    if (notification.type === 'new_book' && notification.bookId) {
      navigate(`/book/${notification.bookId}`);
    } else if (notification.type === 'discount' && notification.bookId) {
      navigate(`/book/${notification.bookId}`);
    } else if (notification.type === 'review' && notification.bookId) {
      navigate(`/book/${notification.bookId}`);
    } else if (notification.type === 'order_completed') {
      navigate('/library');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;

    try {
      const unreadNotifications = notifications.filter(n => !n.isRead);
      await Promise.all(unreadNotifications.map(n => markNotificationAsRead(n.id)));
      toast.success('Ҳамаи огоҳиномаҳо хонда шуданд');
      refetch();
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Хатогӣ дар хондани огоҳиномаҳо');
    }
  };


  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-semibold text-slate-300 mb-4">Лутфан аввал ворид шавед</p>
            <Link
              to="/login"
              className="inline-block rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition"
            >
              Воридшавӣ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur-lg">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold text-white">Огоҳиномаҳо</h1>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-sm text-purple-400 hover:text-purple-300 transition"
            >
              Ҳамаро хондан
            </button>
          )}
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:block border-b border-white/10 bg-slate-950/80 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Огоҳиномаҳо</h1>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/50 hover:shadow-xl transition"
              >
                Ҳамаро хондан ({unreadCount})
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-purple-600"></div>
              <p className="mt-4 text-slate-400">Боркунии огоҳиномаҳо...</p>
            </div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <BellIcon className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <p className="text-lg font-semibold text-slate-300 mb-2">Огоҳиномаҳо нест</p>
            <p className="text-sm text-slate-500">Ҳанӯз огоҳиномае наомадааст</p>
          </div>
        ) : (
          <div className="space-y-4">
            {(() => {
              // Гурӯҳбандӣ кардани огоҳиномаҳо бо сана
              const groupedNotifications = notifications.reduce((acc, notification) => {
                const dateKey = dayjs(notification.createdAt).format('DD MMM');
                if (!acc[dateKey]) {
                  acc[dateKey] = [];
                }
                acc[dateKey].push(notification);
                return acc;
              }, {} as Record<string, Notification[]>);

              return Object.entries(groupedNotifications).map(([dateKey, dateNotifications]) => (
                <div key={dateKey} className="space-y-3">
                  {/* Date Separator */}
                  <div className="flex items-center gap-3 px-2">
                    <div className="flex-1 h-px bg-white/10"></div>
                    <span className="text-xs font-medium text-slate-400">{dateKey}</span>
                    <div className="flex-1 h-px bg-white/10"></div>
                  </div>

                  {/* Notifications for this date */}
                  {dateNotifications.map((notification) => {
                    const isExpanded = expandedNotifications.has(notification.id);
                    const shouldShowExpand = notification.message.length > 100;
                    
                    return (
                      <div
                        key={notification.id}
                        className="rounded-2xl bg-slate-800/50 border border-white/10 overflow-hidden transition-all"
                      >
                        {/* Header */}
                        <div
                          onClick={() => handleNotificationClick(notification)}
                          className="p-4 cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className={`
                              text-base font-semibold flex-1
                              ${notification.isRead ? 'text-slate-300' : 'text-white'}
                            `}>
                              {notification.title}
                            </h3>
                            {!notification.isRead && (
                              <div className="h-2 w-2 rounded-full bg-purple-500 flex-shrink-0 mt-1"></div>
                            )}
                          </div>
                          
                          {/* Message */}
                          <div className="relative">
                            {!isExpanded && shouldShowExpand ? (
                              <>
                                <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                                  {notification.message}
                                </p>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedNotifications(prev => new Set(prev).add(notification.id));
                                  }}
                                  className="mt-2 flex items-center gap-1 text-sm font-medium text-green-400 hover:text-green-300 transition"
                                >
                                  Нишон додан
                                  <ChevronDownIcon className="h-4 w-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <p className="text-sm text-slate-300 leading-relaxed">
                                  {notification.message}
                                </p>
                                {isExpanded && shouldShowExpand && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const newSet = new Set(expandedNotifications);
                                      newSet.delete(notification.id);
                                      setExpandedNotifications(newSet);
                                    }}
                                    className="mt-2 flex items-center gap-1 text-sm font-medium text-green-400 hover:text-green-300 transition"
                                  >
                                    Пинҳон кардан
                                    <ChevronDownIcon className="h-4 w-4 rotate-180" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Image Banner */}
                        {notification.imageUrl && (
                          <div className="w-full">
                            <img
                              src={notification.imageUrl}
                              alt={notification.title}
                              className="w-full h-48 md:h-64 object-cover"
                              onClick={() => handleNotificationClick(notification)}
                            />
                          </div>
                        )}

                        {/* Time */}
                        <div className="px-4 pb-3">
                          <span className="text-xs text-slate-500">
                            {dayjs(notification.createdAt).format('HH:mm')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ));
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

