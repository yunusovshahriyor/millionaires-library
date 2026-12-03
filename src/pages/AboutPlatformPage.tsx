import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, BookOpenIcon, UsersIcon, SparklesIcon, HeartIcon } from '@heroicons/react/24/outline';
import logo from '../assets/logo.png';

export const AboutPlatformPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: BookOpenIcon,
      title: 'Платфорама',
      description: 'Платформа китобҳои электронӣ ва аудио китобҳоро дар забонҳои гуногун пешниҳод мекунад'
    },
    {
      icon: SparklesIcon,
      title: 'Интерфейси зебо',
      description: 'Дизайни замонавӣ ва истифодаи осон.'
    },
    {
      icon: UsersIcon,
      title: 'Ҷамъият',
      description: 'Пайвастшавӣ бо дигар хонандагон ва мубодилаи фикрҳо дар бораи китобҳо'
    },
    {
      icon: HeartIcon,
      title: 'Хусусиятҳои махсус',
      description: 'Нигоҳ доштани китобҳо, пайгирӣ кардани пешрафт ва дигар хусусиятҳои зиёд'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white pb-20 md:pb-0">
      {/* Header */}
      <div className="border-b border-white/10 bg-slate-950/80 backdrop-blur-lg sticky top-0 z-10 telegram-header">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-white/10 transition"
          >
            <ArrowLeftIcon className="h-6 w-6 text-white" />
          </button>
          <h1 className="text-lg md:text-xl font-semibold text-white">Дар бораи барнома</h1>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 mb-6">
            <img src={logo} alt="Китобхонаи Миллионер" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Китобхонаи Миллионер
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Платформаи замонавӣ барои хонандагон, ки ба шумо имконияти дастрасӣ ба китобҳои бисёри электронӣ ва аудио, интерфейси зебо ва замонавиро пешниҳод мекунад.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="rounded-2xl border border-white/10 bg-slate-800/50 p-6 hover:bg-slate-800/70 transition"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20">
                    <Icon className="h-6 w-6 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-slate-400">{feature.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mission Section */}
        <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-6 md:p-8 mb-8">
          <h3 className="text-2xl font-bold text-white mb-4">Миссияи мо</h3>
          <p className="text-slate-300 leading-relaxed mb-4">
            Мо барои он мекушем, ки дониш ва китобҳо барои ҳама дастрас бошанд. Платформаи мо ба шумо имконияти дастрасӣ ба китобҳои бисёри электронӣ ва аудио, интерфейси зебо ва замонавиро пешниҳод мекунад.
          </p>
          <p className="text-slate-300 leading-relaxed">
            Мо барои он мекушем, ки ҳар як корбар тавонад китобҳои дӯстдоштаи худро пайдо кунад, онҳоро хонад ва бо дигарон мубодилаи фикр кунад.
          </p>
        </div>

        {/* Version & Info */}
        <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-6 md:p-8">
          <h3 className="text-2xl font-bold text-white mb-4">Маълумот</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Версия:</span>
              <span className="text-white font-semibold">1.2.6</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Санаи нашр:</span>
              <span className="text-white font-semibold">2023</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Забонҳо:</span>
              <span className="text-white font-semibold">Тоҷикӣ, Русӣ, English</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

