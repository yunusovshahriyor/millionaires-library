import { FunnelIcon } from '@heroicons/react/24/outline';
import { useFiltersStore } from '../../store/useFiltersStore';

const languages = [
  { value: 'all', label: 'Ҳама' },
  { value: 'tg', label: 'Тоҷикӣ' },
  { value: 'ru', label: 'Русӣ' },
  { value: 'en', label: 'Англисӣ' }
];

const formats = [
  { value: 'all', label: 'Ҳама' },
  { value: 'pdf', label: 'PDF' },
  { value: 'audio', label: 'Audio' },
  { value: 'epub', label: 'EPUB' }
];

const sorts = [
  { value: 'latest', label: 'Навтарин' },
  { value: 'popular', label: 'Популяр' },
  { value: 'price-low', label: 'Арзон → Гарон' },
  { value: 'price-high', label: 'Гарон → Арзон' }
];

export const FiltersBar = () => {
  const { search, setSearch, language, setLanguage, format, setFormat, sort, setSort } =
    useFiltersStore();

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex flex-1 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4">
          <FunnelIcon className="h-5 w-5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ҷустуҷӯи китоб, муаллиф ё жанр..."
            className="flex-1 bg-transparent px-3 py-3 text-sm outline-none"
          />
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as typeof language)}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          {languages.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>

        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as typeof format)}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          {formats.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          {sorts.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};


