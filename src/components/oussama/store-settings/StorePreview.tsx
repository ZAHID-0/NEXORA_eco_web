import { Heart, Mail, MapPin, Truck } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import type { Product, StoreSettings } from '../../../services/oussama/types';

type Props = {
  store: StoreSettings;
  products: Product[];
  onSaveDraft: () => void;
  onPublish: () => void;
};

export default function StorePreview({ store, products, onSaveDraft, onPublish }: Props) {
  let fontClass = 'font-sans';
  if (store.font === 'serif') fontClass = 'font-serif';
  if (store.font === 'mono') fontClass = 'font-mono';

  let radiusClass = 'rounded-xl';
  let buttonRadiusClass = 'rounded-lg';
  if (store.corners === 'sharp') {
    radiusClass = 'rounded-none';
    buttonRadiusClass = 'rounded-none';
  } else if (store.corners === 'pill') {
    radiusClass = 'rounded-3xl';
    buttonRadiusClass = 'rounded-full';
  }

  const activeProducts = products.filter((p) => p.status === 'active').slice(0, 3);
  const sections = store.sections;

  return (
    <div className="space-y-4 sticky top-22">
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-gray-400">Live storefront preview</p>
            <p className="text-xs text-gray-500">Updates as you customize</p>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              store.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {store.published ? 'Published' : 'Draft'}
          </span>
        </div>

        <div className={`bg-background p-3 border border-gray-200 overflow-hidden ${radiusClass} ${fontClass}`}>
          <div className={`bg-white border border-gray-200 overflow-hidden ${radiusClass}`}>
            {store.landingLayout === 'split' ? (
              <div className="grid grid-cols-2 min-h-32">
                <div
                  className="p-4 text-white flex flex-col justify-center"
                  style={{ backgroundColor: store.color }}
                >
                  <p className="text-[0.6rem] font-bold uppercase opacity-80">{store.category}</p>
                  <h4 className="text-base font-bold mt-1">{store.name || 'Your Store'}</h4>
                  <p className="text-xs opacity-90 mt-1 line-clamp-2">{store.description}</p>
                </div>
                <img src={store.banner} alt={store.name} className="w-full h-32 object-cover" />
              </div>
            ) : store.landingLayout === 'minimal' ? (
              <div className="h-3 w-full" style={{ backgroundColor: store.color }} />
            ) : (
              <div
                className="relative bg-cover bg-center p-4 text-white"
                style={{ backgroundImage: `url(${store.banner})` }}
              >
                <div className="absolute inset-0 bg-black/45" />
                <div className="relative z-10 space-y-1.5">
                  <span
                    className={`inline-block text-[0.65rem] font-bold px-2 py-0.5 text-white ${buttonRadiusClass}`}
                    style={{ backgroundColor: store.color }}
                  >
                    {store.category}
                  </span>
                  <h4 className="text-lg font-bold">{store.name || 'Your Store'}</h4>
                  <p className="text-xs text-white/90 line-clamp-2 max-w-xs">{store.description}</p>
                </div>
              </div>
            )}

            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={store.logo}
                    alt={store.name}
                    className={`w-10 h-10 object-cover border border-gray-200 shrink-0 ${buttonRadiusClass}`}
                    onError={(e) => {
                      e.currentTarget.src = storeLogoPlaceholder;
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {store.name || 'Store Name'}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin size={10} /> {store.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white ${buttonRadiusClass}`}
                    style={{ backgroundColor: store.color }}
                  >
                    <Heart size={10} /> Follow
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-1 text-xs font-bold border border-gray-200 text-gray-700 ${buttonRadiusClass}`}
                  >
                    <Mail size={10} />
                  </span>
                </div>
              </div>

              {sections?.visitsBadge && (
                <div className="flex items-center gap-4 text-xs font-semibold text-gray-500 border-y border-gray-100 py-2">
                  <span>{store.visits} visits</span>
                  <span>{store.followers} followers</span>
                  <span>{products.length} products</span>
                </div>
              )}

              {sections?.featuredProducts && (
                <div className="space-y-2">
                  <p className="text-[0.65rem] font-bold uppercase text-gray-400">
                    Featured products
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {activeProducts.map((item) => (
                      <div
                        key={item.id}
                        className={`border border-gray-100 overflow-hidden bg-gray-50 ${buttonRadiusClass}`}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-14 object-cover"
                          onError={(e) => {
                            e.currentTarget.src = productPlaceholder;
                          }}
                        />
                        <div className="p-1.5">
                          <p className="text-[0.65rem] font-bold text-gray-800 truncate">
                            {item.name}
                          </p>
                          <p className="text-[0.65rem] font-bold" style={{ color: store.color }}>
                            {item.price} Mad
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sections?.aboutSection && (
                <div className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg">
                  <span className="font-bold text-gray-800">About: </span>
                  {store.description || 'Store description'}
                </div>
              )}

              {sections?.shippingTab && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                  <Truck size={12} style={{ color: store.color }} />
                  <span>{store.shipping}</span>
                </div>
              )}

              {sections?.reviews && (
                <div className="border-t border-gray-100 pt-2 text-xs text-gray-500 italic">
                  “Fast delivery and thoughtful packaging.” — Verified buyer
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onSaveDraft}
            className="flex-1 h-10 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer"
          >
            Save changes
          </button>
          <button
            type="button"
            onClick={onPublish}
            className="flex-1 h-10 rounded-lg bg-primary hover:bg-primary-dark text-xs font-bold text-white cursor-pointer"
          >
            Publish store
          </button>
        </div>
      </div>
    </div>
  );
}
