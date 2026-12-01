import { useState } from 'react';
import { Plus, X } from 'lucide-react';

const PRESET_COLORS = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#F9FAFB' },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Navy', hex: '#1E3A75' },
  { name: 'Sand', hex: '#D6C7B2' },
  { name: 'Olive', hex: '#556B2F' },
  { name: 'Terracotta', hex: '#C2410C' },
  { name: 'Grey', hex: '#64748B' },
];

interface ColorOptionsProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

export default function ColorOptions({ colors, onChange }: ColorOptionsProps) {
  const [customColor, setCustomColor] = useState('');

  const toggleColor = (name: string) => {
    if (colors.includes(name)) {
      onChange(colors.filter((c) => c !== name));
    } else {
      onChange([...colors, name]);
    }
  };

  const addCustomColor = () => {
    const trimmed = customColor.trim();
    if (!trimmed) return;
    if (!colors.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...colors, trimmed]);
    }
    setCustomColor('');
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-gray-900">Color options</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Select available variants shoppers can pick on the product page.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((preset) => {
          const selected = colors.includes(preset.name);
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => toggleColor(preset.name)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                selected
                  ? 'border-primary bg-primary-light/40 text-primary'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-gray-300 shrink-0"
                style={{ backgroundColor: preset.hex }}
              />
              {preset.name}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 max-w-xs">
        <input
          type="text"
          value={customColor}
          onChange={(e) => setCustomColor(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustomColor();
            }
          }}
          placeholder="Add custom color (e.g. Emerald)"
          className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={addCustomColor}
          className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {colors.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {colors.map((color) => (
            <span
              key={color}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-800"
            >
              {color}
              <button
                type="button"
                onClick={() => toggleColor(color)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label={`Remove ${color}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
