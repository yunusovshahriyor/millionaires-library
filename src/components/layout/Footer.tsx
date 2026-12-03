import { NavLink } from 'react-router-dom';
import logo from '../../assets/logo.png';

const footerLinks = [
  {
    title: 'Китобхона',
    items: [
      { label: 'Каталог', to: '/categories' },
      { label: 'Китобҳои нав', to: '/categories?sort=latest' },
      { label: 'Аудиокитобҳо', to: '/categories?format=audio' }
    ]
  },
  {
    title: 'Дастгирӣ',
    items: [
      { label: 'FAQ', to: '/support' },
      { label: 'Ирсоли дархост', to: '/support/contact' },
      { label: 'Роҳнамо', to: '/guide' }
    ]
  },
  {
    title: 'Дигар',
    items: [
      { label: 'Дар бораи мо', to: '/about' },
      { label: 'Ҳамкорӣ', to: '/partners' },
      { label: 'Шартҳо', to: '/terms' }
    ]
  }
];

export const Footer = () => {
  return (
    <footer className="hidden md:block border-t border-white/10 bg-slate-950/50 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img src={logo} alt="Millionaires Library" className="h-10 w-10 rounded-2xl object-cover shadow-lg" />
              <div>
                <p className="text-lg font-semibold text-white">Millionaires Library</p>
                <p className="text-xs text-slate-400">Китобхонаи рақамии соҳибкорон</p>
              </div>
            </div>
            <p className="text-sm text-slate-400">
              Дастрасӣ ба беҳтарин китобҳои молиявӣ ва худрушди тоҷикӣ, русӣ ва англисӣ.
            </p>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title}>
              <p className="text-sm font-semibold uppercase tracking-wide text-purple-400">
                {section.title}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {section.items.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    className="text-sm text-slate-300 transition hover:text-purple-400"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Millionaires Library. Ҳамаи ҳуқуқҳо ҳифз шудаанд.</p>
        </div>
      </div>
    </footer>
  );
};


