type ModuleTab<T extends string> = {
  value: T;
  label: string;
};

type ModuleTabsProps<T extends string> = {
  tabs: readonly ModuleTab<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
};

export const ModuleTabs = <T extends string>({
  tabs,
  activeTab,
  onChange,
}: ModuleTabsProps<T>) => (
  <div role="group" aria-label="Secciones del módulo" className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        type="button"
        aria-pressed={activeTab === tab.value}
        onClick={() => onChange(tab.value)}
        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
          activeTab === tab.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
        }`}
      >
        {tab.label}
      </button>
    ))}
  </div>
);
