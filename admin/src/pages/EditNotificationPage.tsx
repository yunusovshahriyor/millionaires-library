import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getNotification, updateNotification } from '../services/notifications';
import { uploadFile } from '../services/storage';
import { getAllBooks } from '../services/books';
import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import type { Notification } from '../services/notifications';
import type { Book } from '../types/book';

interface User {
  uid: string;
  displayName?: string;
  email?: string;
  nameUser?: string;
}

export default function EditNotificationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingNotification, setLoadingNotification] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<Notification['type']>('new_book');
  const [bookId, setBookId] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isRead, setIsRead] = useState(false);
  const [userIdType, setUserIdType] = useState<'all' | 'specific'>('all');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [searchUserTerm, setSearchUserTerm] = useState('');

  useEffect(() => {
    if (id) {
      loadNotification();
    }
    loadBooks();
    loadUsers();
  }, [id]);

  const loadNotification = async () => {
    if (!id) return;

    setLoadingNotification(true);
    try {
      const notification = await getNotification(id);
      if (notification) {
        setTitle(notification.title);
        setMessage(notification.message);
        setType(notification.type);
        setBookId(notification.bookId || '');
        setCategoryId(notification.categoryId || '');
        setImageUrl(notification.imageUrl || '');
        setIsRead(notification.isRead);

        // Ташаккул додани userIdType ва selectedUserIds
        if (Array.isArray(notification.userId)) {
          setUserIdType('specific');
          setSelectedUserIds(notification.userId);
        } else if (notification.userId === 'All_user' || notification.userId === 'all_user' || notification.userId === 'ALL_USER') {
          setUserIdType('all');
          setSelectedUserIds([]);
        } else {
          setUserIdType('specific');
          setSelectedUserIds([notification.userId]);
        }
      } else {
        toast.error('Огоҳинома ёфт нашуд');
        navigate('/notifications');
      }
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани огоҳинома');
      navigate('/notifications');
    } finally {
      setLoadingNotification(false);
    }
  };

  const loadBooks = async () => {
    try {
      const allBooks = await getAllBooks();
      setBooks(allBooks);
    } catch (error) {
      console.error('Хатогие дар гирифтани китобҳо:', error);
    }
  };

  const loadUsers = async () => {
    if (!firebaseReady || !realtimeDb) {
      return;
    }

    try {
      const usersRef = ref(realtimeDb, 'Users');
      const snapshot = await get(usersRef);
      
      if (!snapshot.exists()) {
        return;
      }

      const usersData = snapshot.val() as Record<string, any>;
      const usersList: User[] = Object.entries(usersData).map(([uid, data]) => {
        // Гирифтани номи корбар
        let displayName = 'Номаълум';
        
        if (data.displayName) {
          displayName = data.displayName;
        } else if (data.nameUser) {
          displayName = data.nameUser;
        } else if (data.firstName) {
          displayName = data.firstName + (data.lastName ? ` ${data.lastName}` : '');
        } else if (data.owner?.firstName) {
          displayName = data.owner.firstName + (data.owner.lastName ? ` ${data.owner.lastName}` : '');
        } else if (data.email) {
          displayName = data.email;
        }
        
        return {
          uid,
          displayName,
          email: data.email || '',
          nameUser: data.nameUser || '',
        };
      });

      setUsers(usersList);
    } catch (error) {
      console.error('Хатогие дар гирифтани корбарон:', error);
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    setUploadingImage(true);
    try {
      const uploadedImageUrl = await uploadFile(
        file,
        `notifications/${Date.now()}.${file.name.split('.').pop()}`,
        { contentType: file.type }
      );
      setImageUrl(uploadedImageUrl);
      toast.success('Расм бо муваффақият upload шуд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар upload кардани расм');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUserToggle = (uid: string) => {
    if (selectedUserIds.includes(uid)) {
      setSelectedUserIds(selectedUserIds.filter(id => id !== uid));
    } else {
      setSelectedUserIds([...selectedUserIds, uid]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id) return;

    if (!title.trim()) {
      toast.error('Лутфан номи огоҳиномаро ворид кунед');
      return;
    }

    if (!message.trim()) {
      toast.error('Лутфан пайғомро ворид кунед');
      return;
    }

    if (userIdType === 'specific' && selectedUserIds.length === 0) {
      toast.error('Лутфан ақалан як корбарро интихоб кунед');
      return;
    }

    setLoading(true);
    try {
      const userId = userIdType === 'all' 
        ? 'All_user' 
        : selectedUserIds.length === 1 
          ? selectedUserIds[0] 
          : selectedUserIds;

      await updateNotification(id, {
        userId,
        type,
        title: title.trim(),
        message: message.trim(),
        bookId: bookId || undefined,
        categoryId: categoryId || undefined,
        imageUrl: imageUrl || undefined,
        isRead,
      });

      toast.success('Огоҳинома бо муваффақият навсозӣ шуд');
      navigate('/notifications');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозии огоҳинома');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    if (!searchUserTerm) return true;
    const searchLower = searchUserTerm.toLowerCase();
    return (
      user.displayName?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.uid.toLowerCase().includes(searchLower) ||
      user.nameUser?.toLowerCase().includes(searchLower)
    );
  });

  if (loadingNotification) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-slate-300">Бор шуда истодааст...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/notifications"
          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-6 h-6 text-slate-300" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Таҳрири огоҳинома</h1>
          <p className="text-slate-400 mt-1">Маълумоти огоҳиномаро тағйир диҳед</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 p-8">
        <div className="space-y-6">
          {/* Ном */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
              Номи огоҳинома *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              required
            />
          </div>

          {/* Пайғом */}
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-2">
              Пайғом *
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              required
            />
          </div>

          {/* Навъ */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-slate-300 mb-2">
              Навъи огоҳинома *
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value as Notification['type'])}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              required
            >
              <option value="new_book">Китоби нав</option>
              <option value="discount">Тафовут</option>
              <option value="review">Шарҳ</option>
              <option value="order_completed">Фармоиш анҷом ёфт</option>
              <option value="premium_expired">Premium ба охир расид</option>
            </select>
          </div>

          {/* Китоб */}
          <div>
            <label htmlFor="bookId" className="block text-sm font-medium text-slate-300 mb-2">
              Китоб
            </label>
            <select
              id="bookId"
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
            >
              <option value="">-- Китобро интихоб кунед --</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.bookName} - {book.authorName}
                </option>
              ))}
            </select>
          </div>

          {/* Расм */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Расм {uploadingImage && <span className="text-yellow-400">(Upload истодааст...)</span>}
            </label>
            {imageUrl ? (
              <div className="space-y-2">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white text-sm"
                />
              </div>
            ) : (
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white text-sm"
              />
            )}
          </div>

          {/* Корбарон */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Барои кӣ фиристода шавад *
            </label>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="userIdType"
                    value="all"
                    checked={userIdType === 'all'}
                    onChange={(e) => {
                      setUserIdType(e.target.value as 'all' | 'specific');
                      setSelectedUserIds([]);
                    }}
                    className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-slate-300">Ҳамаи корбарон</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="userIdType"
                    value="specific"
                    checked={userIdType === 'specific'}
                    onChange={(e) => setUserIdType(e.target.value as 'all' | 'specific')}
                    className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-slate-300">Корбарони муайян</span>
                </label>
              </div>

              {userIdType === 'specific' && (
                <div className="bg-slate-900/50 rounded-lg p-4 border border-white/10">
                  <input
                    type="text"
                    placeholder="Ҷустуҷӯи корбар..."
                    value={searchUserTerm}
                    onChange={(e) => setSearchUserTerm(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white mb-4 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  />
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {filteredUsers.length === 0 ? (
                      <p className="text-slate-400 text-sm text-center py-4">Корбар ёфт нашуд</p>
                    ) : (
                      filteredUsers.map((user) => (
                        <label
                          key={user.uid}
                          className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedUserIds.includes(user.uid)}
                            onChange={() => handleUserToggle(user.uid)}
                            className="w-4 h-4 text-purple-600 focus:ring-purple-500 rounded"
                          />
                          <div className="flex-1">
                            <p className="text-white font-medium">{user.displayName}</p>
                            <p className="text-slate-400 text-sm">{user.email || user.uid}</p>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                  {selectedUserIds.length > 0 && (
                    <p className="text-sm text-slate-400 mt-2">
                      {selectedUserIds.length} корбар интихоб шудааст
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Вазъияти хонда шудан */}
          <div className="flex items-center gap-3">
            <input
              id="isRead"
              type="checkbox"
              checked={isRead}
              onChange={(e) => setIsRead(e.target.checked)}
              className="w-5 h-5 rounded border-white/20 bg-slate-900/50 text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="isRead" className="text-sm font-medium text-slate-300">
              Хонда шуда
            </label>
          </div>

          {/* Тугмаҳо */}
          <div className="flex items-center gap-4 pt-6 border-t border-white/10">
            <Link
              to="/notifications"
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition"
            >
              Бекор кардан
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Навсозӣ шуда истодааст...' : 'Навсозии огоҳинома'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

