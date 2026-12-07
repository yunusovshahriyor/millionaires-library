import { useEffect, useState } from 'react';
import { getCurrentUser, isAdmin } from '../services/auth';
import { getAllUsersWithPendingPayments, getPendingPaymentsForBook, grantBookAccess, rejectPendingPayment, type PendingPayment } from '../services/access';
import { getAllBooks } from '../services/books';
import { getSellerOrders, getAllCompletedOrders, getSalesStatistics, type OrderWithUser } from '../services/orders';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircleIcon, XCircleIcon, BookOpenIcon, ChartBarIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';
import type { Book } from '../types/book';

interface PaymentWithUser {
  userId: string;
  userEmail: string;
  userDisplayName: string;
  payment: PendingPayment;
}

export default function AccessManagementPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'pending' | 'statistics' | 'completed'>('pending');
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [usersWithPayments, setUsersWithPayments] = useState<Array<{ userId: string; userEmail: string; userDisplayName: string; pendingPayments: Record<string, PendingPayment> }>>([]);
  const [paymentsForBook, setPaymentsForBook] = useState<PaymentWithUser[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [completedOrders, setCompletedOrders] = useState<OrderWithUser[]>([]);
  const [statistics, setStatistics] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  });

  useEffect(() => {
    const loadData = async () => {
      const user = getCurrentUser();
      if (!user) {
        navigate('/login');
        return;
      }

      try {
        const adminStatus = await isAdmin(user.uid);
        let loadedBooks: Book[] = [];
        
        if (!adminStatus && user.uid) {
          // Агар корбар админ набошад, танҳо китобҳои худро намоиш медиҳем
          loadedBooks = await getAllBooks(user.uid);
          console.log('Loaded user books:', loadedBooks.length, 'for user:', user.uid);
        } else {
          // Агар корбар админ бошад, ҳамаи китобҳоро намоиш медиҳем
          loadedBooks = await getAllBooks();
          console.log('Loaded all books:', loadedBooks.length);
        }
        
        setBooks(loadedBooks);
        
        // Агар китобҳо нестанд, хабар диҳед
        if (loadedBooks.length === 0) {
          console.warn('No books found. Admin status:', adminStatus, 'User ID:', user.uid);
          if (!adminStatus) {
            toast.error('Китобҳои шумо ёфт нашуд. Лутфан аввал китобҳоро илова кунед.');
          } else {
            toast.error('Китобҳо дар базаи маълумот ёфт нашуд.');
          }
        }

        if (viewMode === 'pending') {
          // Барои админ ва ҳамаи истифодабарандагон – ҳамаи пардохтҳои интизорӣ
          console.log('Loading pending payments. Admin:', adminStatus);
          
          if (selectedBookId) {
            const payments = await getPendingPaymentsForBook(selectedBookId);
            console.log('Payments for book:', payments.length);
            setPaymentsForBook(payments);
            // Пок кардани usersWithPayments, чунки мо танҳо paymentsForBook-ро истифода мебарем
            setUsersWithPayments([]);
          } else {
            const payments = await getAllUsersWithPendingPayments();
            console.log('All users with pending payments:', payments.length);
            setUsersWithPayments(payments);
            // Пок кардани paymentsForBook, чунки мо танҳо usersWithPayments-ро истифода мебарем
            setPaymentsForBook([]);
            
            if (payments.length === 0) {
              console.warn('No pending payments found. Admin:', adminStatus);
            } else {
              console.log('Successfully loaded', payments.length, 'users with pending payments');
            }
          }
        } else if (viewMode === 'statistics') {
          // Гирифтани статистика
          const stats = await getSalesStatistics(adminStatus ? undefined : user.uid);
          setStatistics(stats);
        } else if (viewMode === 'completed') {
          // Гирифтани фурушҳои анҷомшуда
          const orders = adminStatus ? await getAllCompletedOrders() : await getSellerOrders(user.uid);
          setCompletedOrders(orders);
        }
      } catch (error: any) {
        toast.error(error.message || 'Хатогие дар гирифтани маълумот');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate, viewMode, selectedBookId]);

  const handleGrantAccess = async (userId: string, bookId: string) => {
    const key = `${userId}-${bookId}`;
    if (processingIds.has(key)) return;

    setProcessingIds(prev => new Set(prev).add(key));
    
    try {
      await grantBookAccess(userId, bookId);
      toast.success('Дастрасӣ бо муваффақият дода шуд');
      
      // Навсозии рӯйхат ва статистика
      const user = getCurrentUser();
      if (user) {
        const adminStatus = await isAdmin(user.uid);

        if (viewMode === 'pending') {
          if (selectedBookId) {
            console.log('Reloading payments for book after granting access');
            const payments = await getPendingPaymentsForBook(selectedBookId);
            console.log('Reloaded payments for book:', payments.length);
            setPaymentsForBook(payments);
            setUsersWithPayments([]);
          } else {
            console.log('Reloading all pending payments after granting access');
            const payments = await getAllUsersWithPendingPayments();
            console.log('Reloaded all pending payments:', payments.length);
            setUsersWithPayments(payments);
            setPaymentsForBook([]);
          }
        } else if (viewMode === 'statistics') {
          const stats = await getSalesStatistics(adminStatus ? undefined : user.uid);
          setStatistics(stats);
        } else if (viewMode === 'completed') {
          const orders = adminStatus ? await getAllCompletedOrders() : await getSellerOrders(user.uid);
          setCompletedOrders(orders);
        }
      }
    } catch (error: any) {
      console.error('Error granting access:', error);
      toast.error(error.message || 'Хатогие дар додани дастрасӣ');
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  };

  const handleRejectPayment = async (userId: string, bookId: string) => {
    const key = `${userId}-${bookId}`;
    if (processingIds.has(key)) return;

    setProcessingIds(prev => new Set(prev).add(key));
    
    try {
      await rejectPendingPayment(userId, bookId);
      toast.success('Пардохт нест карда шуд');
      
      // Навсозии рӯйхат
      const user = getCurrentUser();
      if (user) {
        const adminStatus = await isAdmin(user.uid);

        if (viewMode === 'pending') {
          if (selectedBookId) {
            console.log('Reloading payments for book after rejecting payment');
            const payments = await getPendingPaymentsForBook(selectedBookId);
            console.log('Reloaded payments for book:', payments.length);
            setPaymentsForBook(payments);
            setUsersWithPayments([]);
          } else {
            console.log('Reloading all pending payments after rejecting payment');
            const payments = await getAllUsersWithPendingPayments();
            console.log('Reloaded all pending payments:', payments.length);
            setUsersWithPayments(payments);
            setPaymentsForBook([]);
          }
        }
      }
    } catch (error: any) {
      console.error('Error rejecting payment:', error);
      toast.error(error.message || 'Хатогие дар нест кардани пардохт');
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  };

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

  return (
    <div className="space-y-0 md:space-y-6">
      {/* Header */}
      <div className="hidden md:block mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Фуруши китобҳо</h1>
        <p className="text-lg text-slate-400">
          Идораи дастрасҳо, статистика ва фурушҳои анҷомшуда
        </p>
      </div>

      {/* View Mode Toggle */}
      <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 border border-white/10">
        <div className="flex items-center gap-1.5 md:gap-3 mb-4 md:mb-6 bg-slate-900/50 p-1 rounded-lg">
          <button
            onClick={() => {
              setViewMode('pending');
              setSelectedBookId('');
            }}
            className={`flex-1 md:flex-initial px-3 md:px-4 py-2.5 rounded-md font-medium transition-all duration-200 text-xs md:text-sm ${
              viewMode === 'pending'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                : 'bg-transparent text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Пардохтҳои интизорӣ
          </button>
          <button
            onClick={() => {
              setViewMode('statistics');
              setSelectedBookId('');
            }}
            className={`flex-1 md:flex-initial px-3 md:px-4 py-2.5 rounded-md font-medium transition-all duration-200 text-xs md:text-sm ${
              viewMode === 'statistics'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                : 'bg-transparent text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Статистика
          </button>
          <button
            onClick={() => {
              setViewMode('completed');
              setSelectedBookId('');
            }}
            className={`flex-1 md:flex-initial px-3 md:px-4 py-2.5 rounded-md font-medium transition-all duration-200 text-xs md:text-sm ${
              viewMode === 'completed'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                : 'bg-transparent text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Фурушҳои анҷомшуда
          </button>
        </div>

        {viewMode === 'pending' && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Китобро интихоб кунед (ихтиёрӣ)
            </label>
            <select
              value={selectedBookId}
              onChange={async (e) => {
                const newBookId = e.target.value;
                setSelectedBookId(newBookId);
                try {
                  if (newBookId) {
                    console.log('Loading payments for selected book:', newBookId);
                    const payments = await getPendingPaymentsForBook(newBookId);
                    console.log('Payments for book loaded:', payments.length);
                    setPaymentsForBook(payments);
                    // Пок кардани usersWithPayments, чунки мо танҳо paymentsForBook-ро истифода мебарем
                    setUsersWithPayments([]);
                  } else {
                    console.log('Loading all pending payments');
                    const payments = await getAllUsersWithPendingPayments();
                    console.log('All pending payments loaded:', payments.length);
                    setUsersWithPayments(payments);
                    // Пок кардани paymentsForBook, чунки мо танҳо usersWithPayments-ро истифода мебарем
                    setPaymentsForBook([]);
                  }
                } catch (error: any) {
                  console.error('Error loading payments:', error);
                  toast.error(error.message || 'Хатогие дар гирифтани пардохтҳо');
                }
              }}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">-- Ҳамаи пардохтҳо --</option>
              {books.length === 0 ? (
                <option value="" disabled>Китобҳо ёфт нашуд</option>
              ) : (
                books.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.bookName || 'Номаълум'} - {book.authorName || 'Номаълум'}
                  </option>
                ))
              )}
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl md:rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        {viewMode === 'statistics' ? (
          <div className="p-4 md:p-8">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-4 md:mb-6">Статистикаи фуруш</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
              <div className="bg-slate-900/50 rounded-xl p-4 md:p-6 border border-white/10">
                <div className="flex items-center justify-between mb-3 md:mb-4">
                  <div className="p-2 md:p-3 bg-blue-500/20 rounded-lg">
                    <ChartBarIcon className="h-5 w-5 md:h-6 md:w-6 text-blue-400" />
                  </div>
                </div>
                <p className="text-xs md:text-sm text-slate-400 mb-1">Ҳамаи фурушҳо</p>
                <p className="text-xl md:text-2xl font-bold text-white">{statistics.totalSales}</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4 md:p-6 border border-white/10">
                <div className="flex items-center justify-between mb-3 md:mb-4">
                  <div className="p-2 md:p-3 bg-green-500/20 rounded-lg">
                    <CurrencyDollarIcon className="h-5 w-5 md:h-6 md:w-6 text-green-400" />
                  </div>
                </div>
                <p className="text-xs md:text-sm text-slate-400 mb-1">Даромади умумӣ</p>
                <p className="text-xl md:text-2xl font-bold text-white">{typeof statistics.totalRevenue === 'number' ? statistics.totalRevenue.toFixed(2) : Number(statistics.totalRevenue || 0).toFixed(2)} сомонӣ</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4 md:p-6 border border-white/10">
                <div className="flex items-center justify-between mb-3 md:mb-4">
                  <div className="p-2 md:p-3 bg-purple-500/20 rounded-lg">
                    <BookOpenIcon className="h-5 w-5 md:h-6 md:w-6 text-purple-400" />
                  </div>
                </div>
                <p className="text-xs md:text-sm text-slate-400 mb-1">Шумораи фармоишҳо</p>
                <p className="text-xl md:text-2xl font-bold text-white">{statistics.totalOrders}</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4 md:p-6 border border-white/10">
                <div className="flex items-center justify-between mb-3 md:mb-4">
                  <div className="p-2 md:p-3 bg-orange-500/20 rounded-lg">
                    <ChartBarIcon className="h-5 w-5 md:h-6 md:w-6 text-orange-400" />
                  </div>
                </div>
                <p className="text-xs md:text-sm text-slate-400 mb-1">Миёнаи фармоиш</p>
                <p className="text-xl md:text-2xl font-bold text-white">{typeof statistics.averageOrderValue === 'number' ? statistics.averageOrderValue.toFixed(2) : Number(statistics.averageOrderValue || 0).toFixed(2)} сомонӣ</p>
              </div>
            </div>
          </div>
        ) : viewMode === 'completed' ? (
          <div className="divide-y divide-white/10">
            {completedOrders.length === 0 ? (
              <div className="p-4 md:p-8 text-center text-slate-400">
                Фурушҳои анҷомшуда нестанд
              </div>
            ) : (
              completedOrders.map((order) => {
                const orderBooks = books.filter(b => order.books.some(ob => ob.bookId === b.id));
                return (
                  <div key={order.id} className="p-4 md:p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 md:gap-3 mb-3">
                          <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-xs md:text-sm">
                              {(order.userDisplayName || 'U').charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base md:text-lg font-semibold text-white truncate">
                              {order.userDisplayName || 'Номаълум'}
                            </h3>
                            <p className="text-xs md:text-sm text-slate-400 truncate">{order.userEmail || ''}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              Фармоиш #{order.id.slice(-8)} • {new Date(order.completedAt || order.createdAt).toLocaleDateString('tg-TJ', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-2 ml-0 md:ml-12">
                          {orderBooks.map((book) => {
                            const orderBook = order.books.find(ob => ob.bookId === book.id);
                            return (
                              <div key={book.id} className="flex items-center gap-2 text-xs md:text-sm">
                                <BookOpenIcon className="h-4 w-4 text-blue-400 flex-shrink-0" />
                                <span className="text-white truncate">{book.bookName}</span>
                                <span className="text-slate-400">-</span>
                                <span className="text-green-400 font-semibold flex-shrink-0">{orderBook?.price || 0} сомонӣ</span>
                              </div>
                            );
                          })}
                          <div className="pt-2 border-t border-white/10 mt-2">
                            <p className="text-xs md:text-sm text-slate-400">
                              Усули пардохт: <span className="text-slate-300">{order.paymentMethod}</span>
                            </p>
                            <p className="text-xs md:text-sm text-slate-400 mt-1">
                              Маблағи умумӣ: <span className="text-green-400 font-semibold">{order.finalAmount} сомонӣ</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : viewMode === 'pending' && !selectedBookId ? (
          <div className="divide-y divide-white/10">
            {usersWithPayments.length === 0 ? (
              <div className="p-4 md:p-8 text-center text-slate-400">
                <p className="mb-2">Пардохтҳои интизорӣ нестанд</p>
                <p className="text-xs text-slate-500">
                  {(() => {
                    const user = getCurrentUser();
                    if (user) {
                      return 'Лутфан интизор шавед, то корбарон пардохтҳоро ирсол кунанд.';
                    }
                    return '';
                  })()}
                </p>
              </div>
            ) : (
              usersWithPayments.map((userData) => (
                <div key={userData.userId} className="p-4 md:p-6">
                  <div className="flex items-center gap-2 md:gap-3 mb-4">
                    <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xs md:text-sm">
                        {userData.userDisplayName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base md:text-lg font-semibold text-white truncate">{userData.userDisplayName}</h3>
                      <p className="text-xs md:text-sm text-slate-400 truncate">{userData.userEmail}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {Object.entries(userData.pendingPayments).map(([bookId, payment]) => {
                      const book = books.find(b => b.id === bookId);
                      const key = `${userData.userId}-${bookId}`;
                      const isProcessing = processingIds.has(key);
                      
                      return (
                        <div
                          key={key}
                          className="bg-slate-900/50 rounded-lg p-3 md:p-4 border border-white/10"
                        >
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <BookOpenIcon className="h-4 w-4 md:h-5 md:w-5 text-blue-400 flex-shrink-0" />
                                <h4 className="text-white font-medium text-sm md:text-base truncate">
                                  {payment.bookTitle || book?.bookName || 'Номаълум'}
                                </h4>
                              </div>
                              <div className="space-y-1 text-xs md:text-sm">
                                <p className="text-slate-400">
                                  Маблағ: <span className="text-green-400 font-semibold">{payment.amount} сомонӣ</span>
                                </p>
                                <p className="text-slate-400">
                                  Усули пардохт: <span className="text-slate-300">{payment.paymentMethod}</span>
                                </p>
                                <p className="text-slate-400">
                                  Сана: <span className="text-slate-300">
                                    {new Date(payment.createdAt).toLocaleDateString('tg-TJ', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 w-full md:w-auto md:ml-4">
                              <button
                                onClick={() => handleGrantAccess(userData.userId, bookId)}
                                disabled={isProcessing}
                                className="flex-1 md:flex-initial px-3 md:px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                              >
                                <CheckCircleIcon className="h-4 w-4 md:h-5 md:w-5" />
                                {isProcessing ? 'Идома...' : 'Дастрасӣ'}
                              </button>
                              <button
                                onClick={() => handleRejectPayment(userData.userId, bookId)}
                                disabled={isProcessing}
                                className="flex-1 md:flex-initial px-3 md:px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                              >
                                <XCircleIcon className="h-4 w-4 md:h-5 md:w-5" />
                                Рад
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {!selectedBookId ? (
              <div className="p-4 md:p-8 text-center text-slate-400">
                Лутфан китобро интихоб кунед
              </div>
            ) : paymentsForBook.length === 0 ? (
              <div className="p-4 md:p-8 text-center text-slate-400">
                Пардохтҳои интизорӣ барои ин китоб нестанд
              </div>
            ) : (
              paymentsForBook.map((item) => {
                const key = `${item.userId}-${item.payment.bookId}`;
                const isProcessing = processingIds.has(key);
                
                return (
                  <div key={key} className="p-4 md:p-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                        <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-sm md:text-base">
                            {item.userDisplayName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base md:text-lg font-semibold text-white truncate">{item.userDisplayName}</h3>
                          <p className="text-xs md:text-sm text-slate-400 truncate">{item.userEmail}</p>
                          <div className="mt-2 space-y-1 text-xs md:text-sm">
                            <p className="text-slate-400">
                              Маблағ: <span className="text-green-400 font-semibold">{item.payment.amount} сомонӣ</span>
                            </p>
                            <p className="text-slate-400">
                              Усули пардохт: <span className="text-slate-300">{item.payment.paymentMethod}</span>
                            </p>
                            <p className="text-slate-400">
                              Сана: <span className="text-slate-300">
                                {new Date(item.payment.createdAt).toLocaleDateString('tg-TJ', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full md:w-auto md:ml-4">
                        <button
                          onClick={() => handleGrantAccess(item.userId, item.payment.bookId)}
                          disabled={isProcessing}
                          className="flex-1 md:flex-initial px-3 md:px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                        >
                          <CheckCircleIcon className="h-4 w-4 md:h-5 md:w-5" />
                          {isProcessing ? 'Идома...' : 'Дастрасӣ'}
                        </button>
                        <button
                          onClick={() => handleRejectPayment(item.userId, item.payment.bookId)}
                          disabled={isProcessing}
                          className="flex-1 md:flex-initial px-3 md:px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                        >
                          <XCircleIcon className="h-4 w-4 md:h-5 md:w-5" />
                          Рад
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

