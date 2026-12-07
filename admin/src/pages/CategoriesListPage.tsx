import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllCategories, deleteCategory } from '../services/categories';
import { getCurrentUser, isAdmin } from '../services/auth';
import { useSearch } from '../contexts/SearchContext';
import toast from 'react-hot-toast';
import { useConfirm } from '../components/ConfirmDialog';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';
import type { Category } from '../types/book';

export default function CategoriesListPage() {
  const confirm = useConfirm();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { searchTerm } = useSearch();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        toast.error('Корбар ворид нашудааст');
        return;
      }
      
      // Агар корбар админ бошад, ҳамаи категорияҳоро намоиш медиҳем
      const adminStatus = await isAdmin(currentUser.uid);
      const allCategories = adminStatus ? await getAllCategories() : await getAllCategories(currentUser.uid);
      // Ҷудо кардани категорияҳо бо тартиб
      const sortedCategories = allCategories.sort((a, b) => a.order - b.order);
      setCategories(sortedCategories);
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани категорияҳо');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const confirmed = await confirm({
      title: 'Нест кардани категория',
      message: `Оё шумо мутмаин ҳастед, ки мехоҳед категорияи "${name}"-ро нест кунед? Ин амал баргардонида намешавад.`,
      confirmText: 'Нест кардан',
      cancelText: 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await deleteCategory(id);
      toast.success('Категория бо муваффақият нест шуд');
      loadCategories();
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар нест кардани категория');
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
          to="/categories/add"
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2"
        >
          <PlusCircleIcon className="w-5 h-5" />
          Категорияи нав
        </Link>
      </div>

      {/* Mobile FAB */}
      <Link
        to="/categories/add"
        className="md:hidden fixed bottom-24 right-4 z-50 h-14 w-14 rounded-full bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 flex items-center justify-center"
        aria-label="Категорияи нав"
      >
        <PlusCircleIcon className="w-7 h-7" />
      </Link>

      {categories.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
          <p className="text-slate-300 text-lg">Ҳануз категория илова нашудааст</p>
          <Link
            to="/categories/add"
            className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Категорияи нав илова кунед
          </Link>
        </div>
      ) : (
        <>
          {(() => {
            // Филтр кардани категорияҳо бо асоси матни ҷустуҷу
            const filteredCategories = categories.filter((category) => {
              if (!searchTerm) return true;
              const searchLower = searchTerm.toLowerCase();
              return (
                category.name.toLowerCase().includes(searchLower) ||
                (category.nameEn && category.nameEn.toLowerCase().includes(searchLower)) ||
                (category.nameRu && category.nameRu.toLowerCase().includes(searchLower)) ||
                (category.description && category.description.toLowerCase().includes(searchLower)) ||
                (category.descriptionEn && category.descriptionEn.toLowerCase().includes(searchLower)) ||
                (category.descriptionRu && category.descriptionRu.toLowerCase().includes(searchLower))
              );
            });

            if (filteredCategories.length === 0) {
              return (
                <div className="col-span-full text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
                  <p className="text-slate-300 text-lg">Категория бо матни ҷустуҷу ёфт нашуд</p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 p-4 md:p-6 hover:shadow-xl hover:border-purple-500/50 transition-all duration-200"
            >
              {/* Қатори аввал: Иконка, Ном ва Тугмаҳо */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg flex items-center justify-center text-2xl md:text-3xl bg-gradient-to-br from-purple-500 to-purple-700 shadow-md flex-shrink-0">
                    {category.icon || '📚'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base md:text-lg font-semibold text-white line-clamp-2">
                      {category.name}
                    </h3>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to={`/categories/edit/${category.id}`}
                    className="p-2 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors"
                    title="Таҳрир кардан"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={() => handleDelete(category.id, category.name)}
                    className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                    title="Нест кардан"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Қатори дуюм: Тавсиф, Китобҳо ва Вазъият */}
              <div className="space-y-3">
                {category.description && (
                  <p className="text-sm text-slate-300 line-clamp-2">{category.description}</p>
                )}
                
                <div className="flex items-center justify-between text-sm pt-2 border-t border-white/10">
                  <span className="text-slate-400">
                    Китобҳо: <span className="font-semibold text-white">{category.count || 0}</span>
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      category.isActive
                        ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                        : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                    }`}
                  >
                    {category.isActive ? 'Фаъол' : 'Ғайрифаъол'}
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

