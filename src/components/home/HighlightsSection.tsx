import { useQuery } from '@tanstack/react-query';
import { fetchUsersCount, fetchBooksCount } from '../../services/books';

export const HighlightsSection = () => {
  const { data: usersCount = 52000, isLoading: usersLoading } = useQuery({
    queryKey: ['usersCount'],
    queryFn: fetchUsersCount,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const { data: booksCount = 640, isLoading: booksLoading } = useQuery({
    queryKey: ['booksCount'],
    queryFn: fetchBooksCount,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const highlights = [
    {
      id: 'readers',
      title: 'ХОНАНДАГОН',
      stat: usersLoading ? '...' : `${usersCount.toLocaleString()}+`,
      description: 'Корбарони фаъол дар тамоми ҷаҳон'
    },
    {
      id: 'books',
      title: 'КИТОБҲО',
      stat: booksLoading ? '...' : `${booksCount}+`,
      description: 'Каталоги мунтазам навшуда'
    },
    {
      id: 'languages',
      title: 'ЗАБОНҲО',
      stat: '3',
      description: 'Тоҷики, русӣ ва англисӣ'
    }
  ];

  return (
    <section className="bg-slate-900 py-12 text-white">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:grid-cols-3">
        {highlights.map((item) => (
          <div key={item.id} className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
            <p className="text-sm uppercase tracking-[0.4em] text-white/70">{item.title}</p>
            <p className="mt-4 text-4xl font-semibold">{item.stat}</p>
            <p className="mt-2 text-sm text-white/70">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};


