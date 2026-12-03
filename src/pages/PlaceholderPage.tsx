interface PlaceholderPageProps {
  title: string;
  description: string;
}

export const PlaceholderPage = ({ title, description }: PlaceholderPageProps) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-20 text-center">
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-brand-500">Скоро</p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
};


