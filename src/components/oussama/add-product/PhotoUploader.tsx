import type { ChangeEvent } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';

const PRESET_PHOTOS = [
  { label: 'Headphones', url: '/images/products/headphones.webp' },
  { label: 'Earbuds', url: '/images/products/earbuds.webp' },
  { label: 'Speaker', url: '/images/products/speaker.webp' },
  { label: 'Lamp', url: '/images/products/lamp.webp' },
  { label: 'Backpack', url: '/images/products/backpack.webp' },
  { label: 'Sneaker', url: '/images/products/sneaker.webp' },
];

interface PhotoUploaderProps {
  image: string;
  onChange: (imageUrl: string) => void;
}

export default function PhotoUploader({ image, onChange }: PhotoUploaderProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-gray-900">Product photos</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Upload an image, paste a URL, or pick from Nexora studio samples.
          </p>
        </div>
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:border-primary hover:text-primary cursor-pointer">
          <Upload size={14} />
          Upload file
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-28 h-28 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shrink-0 flex items-center justify-center">
          {image ? (
            <img
              src={image}
              alt="Product preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = productPlaceholder;
              }}
            />
          ) : (
            <ImagePlus size={24} className="text-gray-400" />
          )}
        </div>

        <div className="flex-1 w-full space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Image URL</label>
            <input
              type="text"
              value={image}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/products/headphones.webp"
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs text-gray-800 outline-none focus:border-primary"
            />
          </div>

          <div>
            <p className="text-[0.7rem] font-bold text-gray-500 mb-1.5">Quick presets</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_PHOTOS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => onChange(preset.url)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    image === preset.url
                      ? 'border-primary bg-primary-light/40 text-primary'
                      : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
