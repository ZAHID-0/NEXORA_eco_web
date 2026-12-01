import type { StoreSettings } from '../../../services/oussama/types';
import Toggle from '../common/Toggle';

type Props = {
  store: StoreSettings;
  onChange: (updates: Partial<StoreSettings>) => void;
};

const LAYOUTS = [
  { value: 'hero', title: 'Hero Banner', desc: 'Full-width banner above store profile' },
  { value: 'split', title: 'Split Showcase', desc: 'Story and banner side by side' },
  { value: 'minimal', title: 'Minimal Header', desc: 'Clean header focused on products' },
] as const;

export default function LandingOptions({ store, onChange }: Props) {
  const sections = store.sections ?? {
    featuredProducts: true,
    visitsBadge: true,
    aboutSection: true,
    shippingTab: true,
    reviews: false,
  };

  const toggleSection = (key: keyof typeof sections) => {
    onChange({
      sections: {
        ...sections,
        [key]: !sections[key],
      },
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
      <div>
        <h3 className="text-base font-bold text-gray-900">Landing layout & sections</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Choose how your storefront opens and toggle visible sections.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {LAYOUTS.map((item) => {
          const active = (store.landingLayout ?? 'hero') === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange({ landingLayout: item.value })}
              className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                active
                  ? 'border-primary bg-primary-light/30 ring-1 ring-primary'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <p className="text-xs font-bold text-gray-900">{item.title}</p>
              <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-gray-100 pt-1">
        <Toggle
          label="Featured products spotlight"
          description="Pin your best-selling items at the top of the store page"
          checked={sections.featuredProducts}
          onChange={() => toggleSection('featuredProducts')}
        />
        <Toggle
          label="Show monthly visits & followers"
          description="Display visits and followers count in your store header"
          checked={sections.visitsBadge}
          onChange={() => toggleSection('visitsBadge')}
        />
        <Toggle
          label="About the workshop section"
          description="Include your brand story and city origin tab"
          checked={sections.aboutSection}
          onChange={() => toggleSection('aboutSection')}
        />
        <Toggle
          label="Shipping & returns tab"
          description="Show estimated delivery timelines directly on your store"
          checked={sections.shippingTab}
          onChange={() => toggleSection('shippingTab')}
        />
        <Toggle
          label="Shopper reviews block"
          description="Highlight buyer feedback below your catalog"
          checked={sections.reviews}
          onChange={() => toggleSection('reviews')}
        />
      </div>
    </div>
  );
}
