import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllAuthors, deleteAuthor } from '../services/authors';
import { getCurrentUser, isAdmin } from '../services/auth';
import { useSearch } from '../contexts/SearchContext';
import toast from 'react-hot-toast';
import { useConfirm } from '../components/ConfirmDialog';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';
import type { Author } from '../types/book';

export default function AuthorsListPage() {
  const confirm = useConfirm();
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const { searchTerm } = useSearch();

  useEffect(() => {
    loadAuthors();
  }, []);

  const loadAuthors = async () => {
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        toast.error('Корбар ворид нашудааст');
        return;
      }
      
      // Агар корбар админ бошад, ҳамаи нависандагонро намоиш медиҳем
      const adminStatus = await isAdmin(currentUser.uid);
      const allAuthors = adminStatus ? await getAllAuthors() : await getAllAuthors(currentUser.uid);
      setAuthors(allAuthors);
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани нависандаҳо');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const confirmed = await confirm({
      title: 'Нест кардани нависанда',
      message: `Оё шумо мутмаин ҳастед, ки мехоҳед нависандаи "${name}"-ро нест кунед? Ин амал баргардонида намешавад.`,
      confirmText: 'Нест кардан',
      cancelText: 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await deleteAuthor(id);
      toast.success('Нависанда бо муваффақият нест шуд');
      loadAuthors();
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар нест кардани нависанда');
    }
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
      {/* Desktop тугма */}
      <div className="hidden md:flex items-center justify-between">
        <Link
          to="/authors/add"
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2"
        >
          <PlusCircleIcon className="w-5 h-5" />
          Нависандаи нав
        </Link>
      </div>

      {/* Mobile FAB */}
      <Link
        to="/authors/add"
        className="md:hidden fixed bottom-24 right-4 z-50 h-14 w-14 rounded-full bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 flex items-center justify-center"
        aria-label="Нависандаи нав"
      >
        <PlusCircleIcon className="w-7 h-7" />
      </Link>

      {authors.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
          <p className="text-slate-300 text-lg">Ҳануз нависанда илова нашудааст</p>
          <Link
            to="/authors/add"
            className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Нависандаи нав илова кунед
          </Link>
        </div>
      ) : (
        <>
          {(() => {
            // Филтр кардани нависандаҳо бо асоси матни ҷустуҷу
            const filteredAuthors = authors.filter((author) => {
              if (!searchTerm) return true;
              const searchLower = searchTerm.toLowerCase();
              return (
                author.name.toLowerCase().includes(searchLower) ||
                (author.nameEn && author.nameEn.toLowerCase().includes(searchLower)) ||
                (author.nameRu && author.nameRu.toLowerCase().includes(searchLower)) ||
                (author.bio && author.bio.toLowerCase().includes(searchLower)) ||
                (author.bioEn && author.bioEn.toLowerCase().includes(searchLower)) ||
                (author.bioRu && author.bioRu.toLowerCase().includes(searchLower))
              );
            });

            if (filteredAuthors.length === 0) {
              return (
                <div className="col-span-full text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
                  <p className="text-slate-300 text-lg">Нависанда бо матни ҷустуҷу ёфт нашуд</p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredAuthors.map((author) => (
                  <div
                    key={author.id}
                    className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 p-4 md:p-6 hover:shadow-xl hover:border-purple-500/50 transition-all duration-200 overflow-hidden"
                  >
                    {/* Қатори аввал: Акс, Ном ва Тугмаҳо */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {author.photo ? (
                          <img
                            src={author.photo}
                            alt={author.name}
                            className="w-12 h-12 md:w-14 md:h-14 rounded-lg object-cover bg-gradient-to-br from-purple-500 to-purple-700 shadow-md flex-shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg flex items-center justify-center text-xl md:text-2xl bg-gradient-to-br from-purple-500 to-purple-700 shadow-md flex-shrink-0 text-white font-bold">
                            {author.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base md:text-lg font-semibold text-white line-clamp-2 break-words">
                            {author.name}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link
                          to={`/authors/edit/${author.id}`}
                          className="p-2 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors"
                          title="Таҳрир кардан"
                        >
                          <PencilIcon className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(author.id, author.name)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="Нест кардан"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Қатори дуюм: Тавсиф, Маълумот ва Вазъият */}
                    <div className="space-y-3">
                      {author.bio && (
                        <p className="text-sm text-slate-300 line-clamp-2">{author.bio}</p>
                      )}
                      
                      
                      <div className="flex items-center justify-between text-sm pt-2 border-t border-white/10">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            author.isActive
                              ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                              : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                          }`}
                        >
                          {author.isActive ? 'Фаъол' : 'Ғайрифаъол'}
                        </span>
                      </div>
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

