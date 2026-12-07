import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getStory, updateStory } from '../services/stories';
import { uploadFile } from '../services/storage';
import { getAllBooks } from '../services/books';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PlusIcon, TrashIcon, PhotoIcon } from '@heroicons/react/24/outline';
import type { StorySlide } from '../services/stories';
import type { Book } from '../types/book';

export default function EditStoryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingStory, setLoadingStory] = useState(true);
  const [title, setTitle] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [order, setOrder] = useState(0);
  const [slides, setSlides] = useState<StorySlide[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [uploadingImages, setUploadingImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (id) {
      loadStory();
    }
    loadBooks();
  }, [id]);

  const loadStory = async () => {
    if (!id) return;

    setLoadingStory(true);
    try {
      const story = await getStory(id);
      if (story) {
        setTitle(story.title);
        setIsActive(story.isActive);
        setOrder(story.order || 0);
        setSlides(story.slides.length > 0 ? story.slides : [{
          id: 'slide_0',
          imageUrl: '',
          title: '',
          description: '',
          duration: 5,
        }]);
      } else {
        toast.error('История ёфт нашуд');
        navigate('/stories');
      }
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар гирифтани история');
      navigate('/stories');
    } finally {
      setLoadingStory(false);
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

  const handleAddSlide = () => {
    setSlides([
      ...slides,
      {
        id: `slide_${slides.length}`,
        imageUrl: '',
        title: '',
        description: '',
        duration: 5,
      }
    ]);
  };

  const handleRemoveSlide = (index: number) => {
    if (slides.length > 1) {
      setSlides(slides.filter((_, i) => i !== index));
    } else {
      toast.error('Ақалан як слайд бояд мавҷуд бошад');
    }
  };

  const handleSlideChange = (index: number, field: keyof StorySlide, value: any) => {
    const newSlides = [...slides];
    newSlides[index] = {
      ...newSlides[index],
      [field]: value,
    };
    setSlides(newSlides);
  };

  const handleImageUpload = async (index: number, file: File) => {
    if (!file) return;

    setUploadingImages({ ...uploadingImages, [index]: true });
    try {
      const sanitizedTitle = title.replace(/[^a-zA-Z0-9]/g, '_') || 'story';
      const imageUrl = await uploadFile(
        file,
        `stories/${sanitizedTitle}/slide_${index}.${file.name.split('.').pop()}`,
        { contentType: file.type }
      );
      handleSlideChange(index, 'imageUrl', imageUrl);
      toast.success('Расм бо муваффақият upload шуд');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар upload кардани расм');
    } finally {
      setUploadingImages({ ...uploadingImages, [index]: false });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id) return;

    if (!title.trim()) {
      toast.error('Лутфан номи историяро ворид кунед');
      return;
    }

    if (slides.length === 0) {
      toast.error('Ақалан як слайд бояд мавҷуд бошад');
      return;
    }

    // Санҷидани оё ҳамаи слайдҳо расм доранд
    const slidesWithoutImage = slides.filter(slide => !slide.imageUrl);
    if (slidesWithoutImage.length > 0) {
      toast.error('Лутфан барои ҳамаи слайдҳо расм upload кунед');
      return;
    }

    setLoading(true);
    try {
      await updateStory(id, {
        title: title.trim(),
        slides: slides.map((slide, index) => ({
          ...slide,
          id: slide.id || `slide_${index}`,
        })),
        isActive,
        order,
      });

      toast.success('История бо муваффақият навсозӣ шуд');
      navigate('/stories');
    } catch (error: any) {
      toast.error(error.message || 'Хатогие дар навсозии история');
    } finally {
      setLoading(false);
    }
  };

  if (loadingStory) {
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
          to="/stories"
          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="w-6 h-6 text-slate-300" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Таҳрир кардани история</h1>
          <p className="text-slate-400 mt-1">Маълумоти историяро тағйир диҳед</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/10 p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Тарафи чап - Форма */}
          <div className="lg:col-span-2 space-y-6">
            {/* Номи история */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
                Номи история *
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

            {/* Тартиб */}
            <div>
              <label htmlFor="order" className="block text-sm font-medium text-slate-300 mb-2">
                Тартиб
              </label>
              <input
                id="order"
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                min="0"
              />
            </div>

            {/* Вазъият */}
            <div className="flex items-center gap-3">
              <input
                id="isActive"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-slate-900/50 text-purple-600 focus:ring-purple-500"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-slate-300">
                Фаъол
              </label>
            </div>

            {/* Слайдҳо */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white">Слайдҳо</h2>

          {slides.map((slide, index) => (
            <div
              key={slide.id || index}
              className="bg-slate-900/50 rounded-xl p-6 border border-white/10 space-y-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Слайд {index + 1}</h3>
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSlide(index)}
                    className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Расм */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Расм * {uploadingImages[index] && <span className="text-yellow-400">(Upload истодааст...)</span>}
                </label>
                {slide.imageUrl ? (
                  <div className="relative">
                    <img
                      src={slide.imageUrl}
                      alt={`Slide ${index + 1}`}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(index, file);
                      }}
                      className="mt-2 w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white text-sm"
                    />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center">
                    <PhotoIcon className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(index, file);
                      }}
                      className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white text-sm"
                      required
                    />
                  </div>
                )}
              </div>

              {/* Ном */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Ном
                </label>
                <input
                  type="text"
                  value={slide.title || ''}
                  onChange={(e) => handleSlideChange(index, 'title', e.target.value)}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                />
              </div>

              {/* Тавсиф */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Тавсиф
                </label>
                <textarea
                  value={slide.description || ''}
                  onChange={(e) => handleSlideChange(index, 'description', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                />
              </div>

              {/* Китоб */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Китоб
                </label>
                <select
                  value={slide.bookId || ''}
                  onChange={(e) => handleSlideChange(index, 'bookId', e.target.value || undefined)}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                >
                  <option value="">-- Китобро интихоб кунед --</option>
                  {books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.bookName} - {book.authorName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Пайванд */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Пайванд
                </label>
                <input
                  type="url"
                  value={slide.linkUrl || ''}
                  onChange={(e) => handleSlideChange(index, 'linkUrl', e.target.value || undefined)}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  placeholder="https://..."
                />
              </div>

              {/* Муддат */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Муддат (сонияҳо)
                </label>
                <input
                  type="number"
                  value={slide.duration || 5}
                  onChange={(e) => handleSlideChange(index, 'duration', Number(e.target.value) || 5)}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  min="1"
                />
              </div>
            </div>
          ))}

              {/* Тугмаи Слайди нав */}
              <button
                type="button"
                onClick={handleAddSlide}
                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
              >
                <PlusIcon className="w-5 h-5" />
                Слайди нав
              </button>
            </div>

            {/* Тугмаҳо */}
            <div className="flex items-center gap-4 pt-6 border-t border-white/10">
              <Link
                to="/stories"
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition"
              >
                Бекор кардан
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Идома...' : 'Навсозӣ'}
              </button>
            </div>
          </div>

          {/* Тарафи рост - Намоиши пешакӣ */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <div className="bg-slate-900/50 rounded-xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4">Намоиши пешакӣ</h3>
                <div className="space-y-4">
                  {/* Номи история */}
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Номи история</p>
                    <p className="text-base font-semibold text-white">
                      {title || 'Номи история'}
                    </p>
                  </div>

                  {/* Вазъият */}
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Вазъият</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        isActive
                          ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                          : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                      }`}
                    >
                      {isActive ? 'Фаъол' : 'Ғайрифаъол'}
                    </span>
                  </div>

                  {/* Слайдҳо */}
                  <div>
                    <p className="text-xs text-slate-400 mb-2">Слайдҳо ({slides.length})</p>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto">
                      {slides.map((slide, index) => (
                          <div
                            key={slide.id || index}
                            className="bg-slate-800/50 rounded-lg overflow-hidden border border-white/10"
                          >
                            {/* Намоиши мобилӣ - ба монанди расм */}
                            <div className="relative aspect-[9/16] bg-black">
                              {slide.imageUrl ? (
                                <img
                                  src={slide.imageUrl}
                                  alt={`Slide ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-slate-700/50 flex items-center justify-center">
                                  <PhotoIcon className="w-16 h-16 text-slate-500" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                              
                              {/* Маълумоти слайд */}
                              <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                                {/* Номи слайд */}
                                {slide.title && (
                                  <h4 className="text-xl md:text-2xl font-bold text-yellow-400 mb-2 uppercase tracking-wide">
                                    {slide.title}
                                  </h4>
                                )}
                                
                                {/* Тавсиф */}
                                {slide.description && (
                                  <p className="text-white/90 text-sm mb-3 line-clamp-2">
                                    {slide.description}
                                  </p>
                                )}
                              </div>
                              
                              {/* Индикатори муддат */}
                              <div className="absolute top-2 right-2 bg-black/50 px-2 py-1 rounded text-xs text-white">
                                {slide.duration || 5}с
                              </div>
                            </div>
                          </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

