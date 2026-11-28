type ModulePageHeaderProps = {
  title: string;
  accentClassName: string;
  description?: string;
  eyebrow?: string;
};

export const ModulePageHeader = ({
  title,
  accentClassName,
  description,
  eyebrow = 'Módulo',
}: ModulePageHeaderProps) => (
  <header>
    <p className={`text-sm font-semibold uppercase tracking-[0.2em] ${accentClassName}`}>{eyebrow}</p>
    <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
    {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
  </header>
);
