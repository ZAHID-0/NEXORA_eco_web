import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import SellerLayout from '../../../components/oussama/common/SellerLayout';
import BrandingForm from '../../../components/oussama/store-settings/BrandingForm';
import ContactForm from '../../../components/oussama/store-settings/ContactForm';
import IdentityForm from '../../../components/oussama/store-settings/IdentityForm';
import LandingOptions from '../../../components/oussama/store-settings/LandingOptions';
import StorePreview from '../../../components/oussama/store-settings/StorePreview';
import { getSellerProducts } from '../../../services/oussama/productService';
import { getSellerStore, saveSellerStore } from '../../../services/oussama/storeService';
import type { StoreSettings } from '../../../services/oussama/types';

export default function StoreSetings() {
  const [store, setStore] = useState<StoreSettings>(() => getSellerStore());
  const products = getSellerProducts(store.id);

  const handleUpdate = (updates: Partial<StoreSettings>) => {
    setStore({ ...store, ...updates });
  };

  const handleSave = (publish: boolean) => {
    if (!store.name.trim()) {
      toast.error('Please enter a store name.');
      return;
    }

    const updated = saveSellerStore({
      ...store,
      name: store.name.trim(),
      published: publish,
    });
    setStore(updated);
    toast.success(publish ? 'Store published!' : 'Store changes saved.');
  };

  return (
    <SellerLayout
      title="Create & customize store"
      subtitle="Configure your store identity, branding, landing layout, and contact info."
      actions={
        <Link
          to={`/stores/${store.id}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700"
        >
          <ExternalLink size={14} />
          Open store page
        </Link>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-5">
          <IdentityForm store={store} onChange={handleUpdate} />
          <BrandingForm store={store} onChange={handleUpdate} />
          <LandingOptions store={store} onChange={handleUpdate} />
          <ContactForm store={store} onChange={handleUpdate} />
        </div>

        <div>
          <StorePreview
            store={store}
            products={products}
            onSaveDraft={() => handleSave(false)}
            onPublish={() => handleSave(true)}
          />
        </div>
      </div>
    </SellerLayout>
  );
}
