import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllBooks, deleteBook } from '../services/books';
import { getCurrentUser, isAdmin } from '../services/auth';
import { useSearch } from '../contexts/SearchContext';
import toast from 'react-hot-toast';
import { useConfirm } from '../components/ConfirmDialog';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';
import type { Book } from '../types/book';

export default function BooksListPage() {
  const confirm = useConfirm();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const { searchTerm } = useSearch();

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        toast.error('Корбар ворид нашудааст');
        return;
      }
      
      // Агар корбар админ бошад, ҳамаи китобҳоро намоиш медиҳем
      const adminStatus = await isAdmin(currentUser.uid);
      const userBooks = adminStatus ? await getAllBooks() : await getAllBooks(currentUser.uid);
      setBooks(userBooks);
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани китобҳо');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, bookName: string, bookUserId?: string) => {
    // Санҷидани тааллуқи китоб ба корбар
    const currentUser = getCurrentUser();
    if (!currentUser) {
      toast.error('Корбар ворид нашудааст');
      return;
    }

    // Агар корбар админ набошад, танҳо китобҳои худро нест карда метавонад
    const adminStatus = await isAdmin(currentUser.uid);
    if (!adminStatus && bookUserId && bookUserId !== currentUser.uid) {
      toast.error('Шумо ҳуқуқи нест кардани ин китобро надоред');
      return;
    }

    const confirmed = await confirm({
      title: 'Нест кардани китоб',
      message: `Оё шумо мутмаин ҳастед, ки мехоҳед китоби "${bookName}"-ро нест кунед? Ин амал баргардонида намешавад.`,
      confirmText: 'Нест кардан',
      cancelText: 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await deleteBook(id);
      toast.success('Китоб бо муваффақият нест шуд');
      loadBooks();
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар нест кардани китоб');
    }
  };

  const filteredBooks = books.filter((book) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && book.isActive) ||
      (filter === 'inactive' && !book.isActive);

    const matchesSearch =
      book.bookName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.categoryName.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="hidden md:block text-4xl font-bold text-white mb-2">Рӯйхати китобҳо</h1>
          <p className="hidden md:block text-lg text-slate-400">
            Идораи китобҳо ва маълумот
          </p>
        </div>
        {/* Desktop Button */}
        <Link
          to="/books/add"
          className="hidden md:inline-flex px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 items-center"
        >
          <PlusCircleIcon className="h-5 w-5 mr-2" />
          Китоби нав
        </Link>
        {/* Mobile Floating Button */}
        <Link
          to="/books/add"
          className="md:hidden fixed bottom-24 right-4 z-50 h-14 w-14 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-full shadow-2xl hover:shadow-purple-500/50 flex items-center justify-center transition-all duration-200 hover:scale-110"
          aria-label="Китоби нав"
        >
          <PlusCircleIcon className="h-7 w-7" />
        </Link>
      </div>

      <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex space-x-2 overflow-x-auto pb-2 sm:pb-0">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700/50'
                }`}
              >
                Ҳама
              </button>
              <button
                onClick={() => setFilter('active')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === 'active'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700/50'
                }`}
              >
                Фаъол
              </button>
              <button
                onClick={() => setFilter('inactive')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === 'inactive'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700/50'
                }`}
              >
                Ғайрифаъол
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-white/10">
          {filteredBooks.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Китоб ёфт нашуд
            </div>
          ) : (
            filteredBooks.map((book) => (
              <div key={book.id} className="p-4 hover:bg-slate-700/30 transition-colors">
                <div className="flex gap-4">
                  <img
                    src={book.bookImage}
                    alt={book.bookName}
                    className="h-24 w-16 object-cover rounded flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/120x160?text=No+Image';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold text-white truncate">
                          {book.bookName}
                        </h3>
                        <p className="text-sm text-slate-400 mt-1">{book.authorName}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Link
                          to={`/books/edit/${book.id}`}
                          className="p-2 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-colors"
                          aria-label="Таҳрир"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(book.id, book.bookName, book.userId)}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                          aria-label="Нест кардан"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {book.isFeatured && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          Махсус
                        </span>
                      )}
                      <span
                        className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${
                          book.isActive
                            ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                        }`}
                      >
                        {book.isActive ? 'Фаъол' : 'Ғайрифаъол'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-400">
                      <span>{book.categoryName}</span>
                      <span>•</span>
                      <span>{book.type}</span>
                      <span>•</span>
                      <span className="text-slate-300 font-medium">
                        {typeof book.price === 'number' ? book.price.toFixed(2) : Number(book.price || 0).toFixed(2)} Сомонӣ
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Сурат
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Номи китоб
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Нависанда
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Категория
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Намуд
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Нарх
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Вазъият
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Амалҳо
                </th>
              </tr>
            </thead>
            <tbody className="bg-slate-800/50 divide-y divide-white/10">
              {filteredBooks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-sm text-slate-400">
                    Китоб ёфт нашуд
                  </td>
                </tr>
              ) : (
                filteredBooks.map((book) => (
                  <tr key={book.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <img
                        src={book.bookImage}
                        alt={book.bookName}
                        className="h-16 w-12 object-cover rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/120x160?text=No+Image';
                        }}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-white">
                        {book.bookName}
                      </div>
                      {book.isFeatured && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-500/20 text-purple-300 mt-1 border border-purple-500/30">
                          Махсус
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {book.authorName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {book.categoryName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {book.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {typeof book.price === 'number' ? book.price.toFixed(2) : Number(book.price || 0).toFixed(2)} Сомонӣ
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          book.isActive
                            ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                        }`}
                      >
                        {book.isActive ? 'Фаъол' : 'Ғайрифаъол'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <Link
                          to={`/books/edit/${book.id}`}
                          className="text-purple-400 hover:text-purple-300 transition-colors"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(book.id, book.bookName, book.userId)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-700/50 px-4 md:px-6 py-3 border-t border-white/10">
          <div className="text-sm text-slate-300">
            Ҳамагӣ: <span className="font-medium text-white">{filteredBooks.length}</span> китоб
          </div>
        </div>
      </div>
    </div>
  );
}

