type Option = {
  value: string;
  label: string;
  badge?: number;
};

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

export default function SegmentedControl({ options, value, onChange }: Props) {
  return (
    <div className="inline-flex flex-wrap items-center bg-gray-100 p-1 rounded-xl border border-gray-200 gap-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              active
                ? 'bg-white text-primary shadow-sm border border-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[0.65rem] font-bold ${
                  active ? 'bg-primary-light text-primary' : 'bg-gray-200 text-gray-600'
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
