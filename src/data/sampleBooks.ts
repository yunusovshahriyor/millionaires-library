import type { Book, Category, Highlight } from '../types/book';

export const sampleBooks: Book[] = [
  {
    id: 'rich-dad',
    title: 'Падари сарватманд, падари камбағал',
    author: 'Роберт Киосаки',
    coverUrl:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=60',
    demoUrl: 'https://firebasestorage.googleapis.com/demo/rich_dad_demo.pdf',
    fullUrl: 'https://firebasestorage.googleapis.com/demo/rich_dad_full.pdf',
    category: 'Молиявӣ',
    description:
      'Дастури классикӣ оид ба саводи молиявӣ ва сохтани дороиҳо барои соҳибкорон ва коргарони замони нав.',
    tags: ['инвеститсия', 'молия', 'саводи молиявӣ'],
    rating: 4.9,
    readers: 15600,
    downloads: 9800,
    price: 25,
    discountText: '-30% барои обуначиён',
    language: 'tg',
    hasAudio: true,
    format: 'pdf',
    updatedAt: '2024-10-01'
  },
  {
    id: 'atomic-habits',
    title: 'Одатҳои атомӣ',
    author: 'Ҷеймс Клир',
    coverUrl:
      'https://images.unsplash.com/photo-1526318896980-cf78c088247c?auto=format&fit=crop&w=400&q=60',
    demoUrl: 'https://firebasestorage.googleapis.com/demo/atomic_demo.pdf',
    fullUrl: 'https://firebasestorage.googleapis.com/demo/atomic_full.pdf',
    category: 'Рушди шахсӣ',
    description:
      'Системае барои сохтани одатҳои қавӣ ва шикастани одатҳои бад бо қадамҳои хурд ва устувор.',
    tags: ['одатҳо', 'тарбия', 'интизом'],
    rating: 4.8,
    readers: 8700,
    downloads: 6200,
    price: 18,
    language: 'ru',
    hasAudio: false,
    format: 'epub',
    updatedAt: '2024-09-12'
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    author: 'Cal Newport',
    coverUrl:
      'https://images.unsplash.com/photo-1472289065668-ce650ac443d2?auto=format&fit=crop&w=400&q=60',
    demoUrl: 'https://firebasestorage.googleapis.com/demo/deepwork_demo.pdf',
    fullUrl: 'https://firebasestorage.googleapis.com/demo/deepwork_full.pdf',
    category: 'Карера',
    description:
      'Қоидаҳои фокус ва кори амиқ барои касоне, ки мехоҳанд натиҷаҳои баланд ба даст оранд.',
    tags: ['консентратсия', 'карера', 'маҳорат'],
    rating: 4.7,
    readers: 5400,
    downloads: 4100,
    price: 15,
    language: 'en',
    hasAudio: true,
    format: 'pdf',
    updatedAt: '2024-08-05'
  },
  {
    id: 'ikigai',
    title: 'Икигай',
    author: 'Héctor García',
    coverUrl:
      'https://images.unsplash.com/photo-1491841651911-c44c30c34548?auto=format&fit=crop&w=400&q=60',
    demoUrl: 'https://firebasestorage.googleapis.com/demo/ikigai_demo.pdf',
    fullUrl: 'https://firebasestorage.googleapis.com/demo/ikigai_full.pdf',
    category: 'Фалсафа',
    description:
      'Сири умри дароз ва хушбахтонаи ҷопониҳо бо роҳи пайдо кардани маънои шахсӣ.',
    tags: ['ҳаёт', 'фалсафа', 'солимӣ'],
    rating: 4.6,
    readers: 4600,
    downloads: 3300,
    price: 17,
    discountText: 'Нав',
    language: 'ru',
    hasAudio: false,
    format: 'audio',
    updatedAt: '2024-07-19'
  }
];

export const categories: Category[] = [
  {
    id: 'finance',
    name: 'Молия',
    description: 'Инвеститсия, буҷет ва стратегияҳои пулии муосир',
    icon: '💸',
    count: 24,
    accent: 'from-emerald-400/20 to-emerald-500/10'
  },
  {
    id: 'self-growth',
    name: 'Рушди шахсӣ',
    description: 'Маҳоратҳои мулоим, интизом ва психология',
    icon: '🌱',
    count: 31,
    accent: 'from-blue-400/20 to-blue-500/10'
  },
  {
    id: 'business',
    name: 'Бизнес',
    description: 'Идеяҳо, кейсҳо ва таҷрибаи соҳибкорон',
    icon: '🚀',
    count: 18,
    accent: 'from-purple-400/20 to-purple-500/10'
  },
  {
    id: 'audio',
    name: 'Аудиокитобҳо',
    description: 'Моҳияти китобҳоро гӯш кунед',
    icon: '🎧',
    count: 12,
    accent: 'from-orange-400/20 to-orange-500/10'
  }
];

export const highlights: Highlight[] = [
  {
    id: 'readers',
    title: 'Хонандагон',
    stat: '52 000+',
    description: 'Корбарони фаъол дар тамоми ҷаҳон'
  },
  {
    id: 'library',
    title: 'Китобҳо',
    stat: '640+',
    description: 'Каталоги мунтазам навшуда'
  },
  {
    id: 'languages',
    title: 'Забонҳо',
    stat: '3',
    description: 'Тоҷики, русӣ ва англисӣ'
  }
];


