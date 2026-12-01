import type { ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import type { StoreSettings } from '../../../services/oussama/types';
import SegmentedControl from '../common/SegmentedControl';

const ACCENT_COLORS = ['#2563EB', '#0F7A55', '#C2410C', '#7C3AED', '#DB2777', '#111827'];

const PRESET_BANNERS = [
  { label: 'Lumen', url: '/images/stores/lumen-banner.webp' },
  { label: 'Noor', url: '/images/stores/noor-banner.webp' },
  { label: 'Casa', url: '/images/stores/casa-banner.webp' },
  { label: 'Glow', url: '/images/stores/glow-banner.webp' },
];

const PRESET_LOGOS = [
  { label: 'Lumen', url: '/images/stores/lumen-logo.webp' },
  { label: 'Noor', url: '/images/stores/noor-logo.webp' },
  { label: 'Casa', url: '/images/stores/casa-logo.webp' },
  { label: 'Glow', url: '/images/stores/glow-logo.webp' },
];

type Props = {
  store: StoreSettings;
  onChange: (updates: Partial<StoreSettings>) => void;
};

export default function BrandingForm({ store, onChange }: Props) {
  const handleFileUpload = (field: 'logo' | 'banner', e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ [field]: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
      <div>
        <h3 className="text-base font-bold text-gray-900">Branding & visuals</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Customize your store logo, banner, brand accent color, font, and corners.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-700">Store logo</label>
            <label className="inline-flex items-center gap-1 text-xs font-bold text-primary cursor-pointer hover:underline">
              <Upload size={12} /> Upload
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload('logo', e)}
                className="hidden"
              />
            </label>
          </div>
          <div className="flex items-center gap-3">
            <img
              src={store.logo}
              alt="Logo"
              className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0"
              onError={(e) => {
                e.currentTarget.src = storeLogoPlaceholder;
              }}
            />
            <input
              type="text"
              value={store.logo}
              onChange={(e) => onChange({ logo: e.target.value })}
              className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_LOGOS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => onChange({ logo: preset.url })}
                className={`px-2 py-0.5 rounded-md text-xs font-semibold border cursor-pointer ${
                  store.logo === preset.url
                    ? 'border-primary bg-primary-light/40 text-primary'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-700">Store banner</label>
            <label className="inline-flex items-center gap-1 text-xs font-bold text-primary cursor-pointer hover:underline">
              <Upload size={12} /> Upload
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload('banner', e)}
                className="hidden"
              />
            </label>
          </div>
          <div className="h-12 w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
            <img src={store.banner} alt="Banner" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_BANNERS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => onChange({ banner: preset.url })}
                className={`px-2 py-0.5 rounded-md text-xs font-semibold border cursor-pointer ${
                  store.banner === preset.url
                    ? 'border-primary bg-primary-light/40 text-primary'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-gray-700">Accent color</label>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange({ color: hex })}
              className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                store.color.toLowerCase() === hex.toLowerCase()
                  ? 'border-gray-900 scale-110'
                  : 'border-white shadow-sm'
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
          <input
            type="color"
            value={store.color}
            onChange={(e) => onChange({ color: e.target.value })}
            className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5"
          />
          <span className="text-xs font-mono font-semibold text-gray-500 uppercase">
            {store.color}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700">Typography</label>
          <SegmentedControl
            value={store.font ?? 'sans'}
            onChange={(font) => onChange({ font: font as StoreSettings['font'] })}
            options={[
              { value: 'sans', label: 'Modern Sans' },
              { value: 'serif', label: 'Editorial Serif' },
              { value: 'mono', label: 'Studio Mono' },
            ]}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700">Corner radius</label>
          <SegmentedControl
            value={store.corners ?? 'rounded'}
            onChange={(corners) => onChange({ corners: corners as StoreSettings['corners'] })}
            options={[
              { value: 'sharp', label: 'Sharp' },
              { value: 'rounded', label: 'Rounded' },
              { value: 'pill', label: 'Soft Pill' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
