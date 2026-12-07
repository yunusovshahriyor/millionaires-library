import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllStories, deleteStory } from '../services/stories';
import { useSearch } from '../contexts/SearchContext';
import toast from 'react-hot-toast';
import { useConfirm } from '../components/ConfirmDialog';
import { PencilIcon, TrashIcon, PlusCircleIcon, PhotoIcon } from '@heroicons/react/24/outline';
import type { Story } from '../services/stories';

export default function StoriesListPage() {
  const confirm = useConfirm();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const { searchTerm } = useSearch();

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const allStories = await getAllStories();
      setStories(allStories);
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани историяҳо');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const confirmed = await confirm({
      title: 'Нест кардани таърих',
      message: `Оё шумо мутмаин ҳастед, ки мехоҳед историяи "${title}"-ро нест кунед? Ин амал баргардонида намешавад.`,
      confirmText: 'Нест кардан',
      cancelText: 'Бекор кардан',
      variant: 'danger',
    });
    if (!confirmed) {
      return;
    }

    try {
      await deleteStory(id);
      toast.success('История бо муваффақият нест шуд');
      loadStories();
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар нест кардани история');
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
      <div className="flex items-center justify-between">
        <Link
          to="/stories/add"
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2"
        >
          <PlusCircleIcon className="w-5 h-5" />
          Историяи нав
        </Link>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
          <p className="text-slate-300 text-lg">Ҳануз история илова нашудааст</p>
          <Link
            to="/stories/add"
            className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Историяи нав илова кунед
          </Link>
        </div>
      ) : (
        <>
          {(() => {
            // Филтр кардани историяҳо бо асоси матни ҷустуҷу
            const filteredStories = stories.filter((story) => {
              if (!searchTerm) return true;
              const searchLower = searchTerm.toLowerCase();
              return (
                story.title.toLowerCase().includes(searchLower)
              );
            });

            if (filteredStories.length === 0) {
              return (
                <div className="col-span-full text-center py-12 bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-sm border border-white/10">
                  <p className="text-slate-300 text-lg">История бо матни ҷустуҷу ёфт нашуд</p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStories.map((story) => (
                  <div
                    key={story.id}
                    className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 p-6 hover:shadow-xl hover:border-purple-500/50 transition-all duration-200"
                  >
                    {/* Қатори аввал: Расм, Ном ва Тугмаҳо */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        {story.slides && story.slides.length > 0 && story.slides[0].imageUrl ? (
                          <img
                            src={story.slides[0].imageUrl}
                            alt={story.title}
                            className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-700 shadow-md flex-shrink-0">
                            <PhotoIcon className="w-8 h-8 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-white truncate">
                            {story.title}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link
                          to={`/stories/edit/${story.id}`}
                          className="p-2 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors"
                          title="Таҳрир кардан"
                        >
                          <PencilIcon className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(story.id, story.title)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="Нест кардан"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Қатори дуюм: Маълумот ва Вазъият */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm pt-2 border-t border-white/10">
                        <span className="text-slate-400">
                          Слайдҳо: <span className="font-semibold text-white">{story.slides.length}</span>
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            story.isActive
                              ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                              : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                          }`}
                        >
                          {story.isActive ? 'Фаъол' : 'Ғайрифаъол'}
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


