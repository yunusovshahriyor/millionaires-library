import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { getCategory, updateCategory } from '../services/categories';
import { translateCategory } from '../services/translation';
import { getBestIconForCategory } from '../services/iconSearch';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import type { Category } from '../types/book';

interface CategoryFormData {
  name: string;
  nameEn: string;
  nameRu: string;
  description: string;
  descriptionRu?: string;
  descriptionEn?: string;
  icon: string;
  isActive: boolean;
  order: number;
}

const EMOJI_ICONS = [
  '💰', '📚', '💼', '🎯', '🚀', '💡', '🌟', '📖', '🎓', '🏆',
  '💪', '🎨', '🎵', '🎬', '🏠', '🌍', '❤️', '🎁', '⭐', '🔥',
  '📱', '💻', '⌚', '🎮', '🎤', '🎧', '📷', '📹', '🎞️', '📺',
  '📻', '📞', '☎️', '📠', '💾', '💿', '📀', '💽', '📼', '🔊',
  '🔉', '🔈', '📢', '📣', '📯', '🔔', '🔕', '📬', '📭', '📮',
  '📪', '📫', '📥', '📤', '📦', '📧', '📨', '📩', '📰', '📑',
  '📊', '📈', '📉', '📜', '📋', '📅', '📆', '🗓️', '📇', '🗂️',
  '🗞️', '📄', '📃', '📑', '🧾', '📊', '📈', '📉', '📊', '📋',
  '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷',
  '🎺', '🎸', '🪕', '🎻', '🎲', '🎯', '🎳', '🎮', '🎰', '🧩',
  '🏀', '⚽', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸',
  '🥊', '🥋', '🥅', '⛳', '🏌️', '🏇', '🧘', '🏄', '🏊', '🚣',
  '🧗', '🚵', '🚴', '🏂', '⛷️', '🎿', '⛸️', '🛷', '🏑', '🏒',
  '🥌', '🎯', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹',
  '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑',
  '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒',
  '🌶️', '🌽', '🥕', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨',
  '🧀', '🥚', '🍳', '🥞', '🥓', '🥩', '🍗', '🍖', '🌭', '🍔',
  '🍟', '🍕', '🥪', '🥙', '🌮', '🌯', '🥗', '🥘', '🥫', '🍝',
  '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🥠', '🥡', '🍢', '🍡',
  '🍧', '🍨', '🍦', '🥧', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫',
  '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '☕', '🍵',
  '🥤', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧃',
  '🧉', '🧊', '🥢', '🍽️', '🍴', '🥄', '🔪', '🏺', '🌍', '🌎',
  '🌏', '🌐', '🗺️', '🧭', '🏔️', '⛰️', '🌋', '🗻', '🏕️', '🏖️',
  '🏜️', '🏝️', '🏞️', '🏟️', '🏛️', '🏗️', '🧱', '🏘️', '🏚️', '🏠',
  '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏨', '🏩', '🏪', '🏫',
  '🏬', '🏭', '🏯', '🏰', '🗼', '🗽', '⛪', '🕌', '🛕', '🕍',
  '⛩️', '🕋', '⛲', '⛺', '🌁', '🌃', '🏙️', '🌄', '🌅', '🌆',
  '🌇', '🌉', '♨️', '🎠', '🎡', '🎢', '💈', '🎪', '🚂', '🚃',
  '🚄', '🚅', '🚆', '🚇', '🚈', '🚉', '🚊', '🚝', '🚞', '🚋',
  '🚌', '🚍', '🚎', '🚐', '🚑', '🚒', '🚓', '🚔', '🚕', '🚖',
  '🚗', '🚘', '🚙', '🚚', '🚛', '🚜', '🏎️', '🏍️', '🛵', '🚲',
  '🛴', '🛹', '🛼', '🚁', '🛸', '✈️', '🛫', '🛬', '🪂', '💺',
  '🚀', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '⛽', '🚧', '🚦',
  '🚥', '🗺️', '🗿', '🛕', '🕍', '⛩️', '🕋', '⛲', '⛺', '🌁',
];


export default function EditCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<CategoryFormData>({
    defaultValues: {
      name: '',
      nameEn: '',
      nameRu: '',
      description: '',
      icon: '📚',
      isActive: true,
      order: 1,
    },
  });

  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<Category | null>(null);
  const [loadingCategory, setLoadingCategory] = useState(true);

  const selectedIcon = watch('icon');

  useEffect(() => {
    if (id) {
      loadCategory();
    }
  }, [id]);

  const loadCategory = async () => {
    if (!id) return;

    try {
      const categoryData = await getCategory(id);
      if (!categoryData) {
        toast.error('Категория ёфт нашуд');
        navigate('/categories');
        return;
      }

      setCategory(categoryData);
      reset({
        name: categoryData.name || '',
        nameEn: categoryData.nameEn || '',
        nameRu: categoryData.nameRu || '',
        description: categoryData.description || '',
        descriptionRu: categoryData.descriptionRu || '',
        descriptionEn: categoryData.descriptionEn || '',
        icon: categoryData.icon || '📚',
        isActive: categoryData.isActive !== false,
        order: categoryData.order || 1,
      });
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани категория');
      navigate('/categories');
    } finally {
      setLoadingCategory(false);
    }
  };

  const onSubmit = async (data: CategoryFormData) => {
    if (!id || !category) return;

    setLoading(true);

    try {
      // Тарҷума кардани ном ва тавсиф ва пайдо кардани иконка (ҳатмист)
      let finalData = { ...data };
      
      try {
        // Ҳамеша тарҷума мекунем
        toast.loading('Тарҷума карда истодааст...', { id: 'translating' });
        
        const translations = await translateCategory(finalData.name, finalData.description || '');
        
        // Санҷидани тарҷумаҳо - бояд ҳама мавҷуд бошанд
        if (!translations.nameEn || !translations.nameRu) {
          toast.error('Тарҷума муваффақ нашуд. Лутфан дубора кӯшиш кунед.', { id: 'translating' });
          setLoading(false);
          return;
        }
        
        // Таъин кардани тарҷумаҳо
        finalData.nameEn = translations.nameEn;
        finalData.nameRu = translations.nameRu;
        
        // Пайдо кардани иконкаи мувофиқ
        const icon = getBestIconForCategory(finalData.name);
        if (icon) {
          finalData.icon = icon;
        } else {
          // Агар иконка пайдо нашавад, иконкаи пешфарзро истифода мекунем
          finalData.icon = finalData.icon || category.icon || '📚';
        }
        
        // Илова кардани тавсифҳои тарҷумашуда
        if (translations.descriptionRu) {
          finalData.descriptionRu = translations.descriptionRu;
        }
        if (translations.descriptionEn) {
          finalData.descriptionEn = translations.descriptionEn;
        }
        
        toast.success('Тарҷума бо муваффақият анҷом шуд', { id: 'translating' });
      } catch (error: any) {
        console.error('Хатогӣ дар тарҷума:', error);
        toast.error(`Хатогӣ дар тарҷума: ${error.message || 'Тарҷума муваффақ нашуд'}`, { id: 'translating' });
        setLoading(false);
        return; // Агар тарҷума муваффақ нашавад, маълумотҳо ба база фиристода намешаванд
      }

      // Таҳияи объекти навсозӣ бо нест кардани undefined ва нигоҳ доштани id ва userId
      const updateData: any = {
        name: finalData.name,
        icon: finalData.icon,
        isActive: finalData.isActive,
        order: finalData.order,
      };

      // Нигоҳ доштани id ва userId
      if (category.id) {
        updateData.id = category.id;
      }
      if (category.userId) {
        updateData.userId = category.userId;
      }

      // Илова кардани тарҷумаҳо танҳо агар мавҷуд бошанд
      if (finalData.nameEn && finalData.nameEn.trim()) {
        updateData.nameEn = finalData.nameEn.trim();
      }
      if (finalData.nameRu && finalData.nameRu.trim()) {
        updateData.nameRu = finalData.nameRu.trim();
      }
      if (finalData.description) {
        updateData.description = finalData.description;
      }
      if (finalData.descriptionRu && finalData.descriptionRu.trim()) {
        updateData.descriptionRu = finalData.descriptionRu.trim();
      }
      if (finalData.descriptionEn && finalData.descriptionEn.trim()) {
        updateData.descriptionEn = finalData.descriptionEn.trim();
      }

      await updateCategory(id, updateData);
      toast.success('Категория бо муваффақият навсозӣ шуд');
      navigate('/categories');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозии категория');
    } finally {
      setLoading(false);
    }
  };


  if (loadingCategory) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-slate-300">Бор шуда истодааст...</div>
      </div>
    );
  }

  if (!category) {
    return null;
  }

  return (
    <div className="space-y-0 md:space-y-6">
      <div className="hidden md:flex items-center gap-4">
        <Link
          to="/categories"
          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-6 h-6 text-slate-300" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Таҳрири категория</h1>
          <p className="text-slate-400 mt-1">Маълумоти категорияро тағйир диҳед</p>
        </div>
      </div>

      {/* Mobile back button */}
      <div className="md:hidden mb-4">
        <Link
          to="/categories"
          className="inline-flex items-center gap-2 p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-300" />
          <span className="text-slate-300 text-sm">Бозгашт</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* Номи тоҷикӣ */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
              Ном
            </label>
            <div className="relative">
              <input
                id="name"
                type="text"
                {...register('name', { required: 'Номи тоҷикӣ зарур аст' })}
                className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400"
                placeholder="Молиявӣ"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          {/* Номи англисӣ - пинҳон карда шуда, зеро ба таври автоматикӣ тарҷума мешавад */}
          <div className="hidden">
            <label htmlFor="nameEn" className="block text-sm font-medium text-gray-700 mb-2">
              Номи англисӣ <span className="text-xs text-gray-500">(автоматикӣ тарҷума мешавад)</span>
            </label>
            <input
              id="nameEn"
              type="text"
              {...register('nameEn')}
              className="input-field"
              placeholder="Finance"
            />
          </div>

          {/* Номи русӣ - пинҳон карда шуда, зеро ба таври автоматикӣ тарҷума мешавад */}
          <div className="hidden">
            <label htmlFor="nameRu" className="block text-sm font-medium text-gray-700 mb-2">
              Номи русӣ <span className="text-xs text-gray-500">(автоматикӣ тарҷума мешавад)</span>
            </label>
            <input
              id="nameRu"
              type="text"
              {...register('nameRu')}
              className="input-field"
              placeholder="Финансы"
            />
          </div>
<br />
          {/* Тавсиф */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-white mb-2">
              Тавсиф
            </label>
            <textarea
              id="description"
              {...register('description', { required: 'Тавсиф зарур аст' })}
              className="w-full px-4 py-3 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-slate-700/50 text-white placeholder:text-slate-400 min-h-[100px] resize-none"
              placeholder="Тавсифи категория"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
            )}
          </div>

          {/* Икон - пинҳон карда шуда, зеро ба таври автоматикӣ гирифта мешавад */}
          <div className="hidden">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Икон *
            </label>
            <div className="grid grid-cols-10 gap-2 mb-3 max-h-64 overflow-y-auto p-2 border border-white/10 rounded-lg bg-slate-700/30">
              {EMOJI_ICONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setValue('icon', emoji)}
                  className={`w-10 h-10 rounded-lg text-2xl flex items-center justify-center transition-all ${
                    selectedIcon === emoji
                      ? 'ring-2 ring-brand-500 bg-brand-50'
                      : 'bg-slate-600/50 hover:bg-slate-600'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <input
              type="text"
              {...register('icon', { required: 'Икон зарур аст' })}
              className="input-field"
              placeholder="📚"
            />
            {errors.icon && (
              <p className="mt-1 text-sm text-red-600">{errors.icon.message}</p>
            )}
          </div>

          {/* Тартиб - пинҳон карда шуда, зеро ба таври автоматикӣ муайян карда мешавад */}
          <div className="hidden">
            <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-2">
              Тартиб *
            </label>
            <input
              id="order"
              type="number"
              {...register('order', {
                required: 'Тартиб зарур аст',
                min: { value: 1, message: 'Тартиб бояд аз 1 калонтар бошад' },
                valueAsNumber: true,
              })}
              className="input-field"
              placeholder="1"
            />
            {errors.order && (
              <p className="mt-1 text-sm text-red-600">{errors.order.message}</p>
            )}
          </div>
<br />
          {/* Фаъол/Ғайрифаъол */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Вазъият
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  {...register('isActive', { valueAsNumber: false })}
                  value="true"
                  checked={watch('isActive') === true}
                  onChange={() => setValue('isActive', true)}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20"
                />
                <span className="ml-2 text-sm font-medium text-slate-300">Фаъол</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  {...register('isActive', { valueAsNumber: false })}
                  value="false"
                  checked={watch('isActive') === false}
                  onChange={() => setValue('isActive', false)}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-white/20"
                />
                <span className="ml-2 text-sm font-medium text-slate-300">Ғайрифаъол</span>
              </label>
            </div>
          </div>
        </div>

        {/* Тугмаҳо */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4 pt-6 border-t border-white/10">
            <Link
              to="/categories"
            className="flex-1 sm:flex-initial px-6 py-3 bg-slate-700/50 text-slate-300 font-semibold rounded-lg shadow-md hover:shadow-lg border border-white/10 transform hover:-translate-y-0.5 transition-all duration-200 text-center"
            >
              Бекор кардан
            </Link>
            <button
              type="submit"
              disabled={loading}
            className="flex-1 sm:flex-initial px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Бор шуда истодааст...' : 'Навсозӣ кардан'}
            </button>
        </div>
      </form>
    </div>
  );
}

