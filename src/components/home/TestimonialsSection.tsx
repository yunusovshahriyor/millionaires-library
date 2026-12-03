import { testimonials } from '../../data/testimonials';

export const TestimonialsSection = () => {
  return (
    <section className="bg-slate-900 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-white">Фикри истифодабарандагон</h2>
          <p className="mt-2 text-sm text-slate-400">Боварӣ аз таҷрибаи воқеии истифодабарандагони китобхона</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-white/20 bg-slate-800/50 backdrop-blur-sm p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-xl hover:border-white/30"
            >
              <div className="flex items-center gap-3">
                <img src={item.avatar} alt={item.name} className="h-12 w-12 rounded-full object-cover border-2 border-white/20" />
                <div>
                  <p className="font-semibold text-white">{item.name}</p>
                  <p className="text-xs text-slate-400">{item.role}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">{item.message}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};


