import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import ColorOptions from '../../../components/oussama/add-product/ColorOptions';
import PhotoUploader from '../../../components/oussama/add-product/PhotoUploader';
import PricingBox from '../../../components/oussama/add-product/PricingBox';
import ProductForm from '../../../components/oussama/add-product/ProductForm';
import ProductPreview from '../../../components/oussama/add-product/ProductPreview';
import SellerLayout from '../../../components/oussama/common/SellerLayout';
import {
  createSellerProduct,
  getSellerProductById,
  updateSellerProduct,
} from '../../../services/oussama/productService';
import { getSellerStore } from '../../../services/oussama/storeService';

export default function AddProduct() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const editId = productId ?? searchParams.get('edit') ?? undefined;

  const store = getSellerStore();
  const existing = editId ? getSellerProductById(editId) : undefined;
  const isEditing = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState(existing?.category ?? store.category ?? 'Tech');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [label, setLabel] = useState(existing?.label ?? '');
  const [image, setImage] = useState(
    existing?.image ?? '/images/products/headphones.webp'
  );
  const [colors, setColors] = useState<string[]>(existing?.colors ?? ['Black']);
  const [price, setPrice] = useState<number>(existing?.price ?? 79);
  const [oldPrice, setOldPrice] = useState<number | null>(existing?.oldPrice ?? null);
  const [stock, setStock] = useState<number>(existing?.stock ?? 15);

  const handleFieldChange = (
    field: 'name' | 'category' | 'description' | 'label',
    value: string
  ) => {
    if (field === 'name') setName(value);
    if (field === 'category') setCategory(value);
    if (field === 'description') setDescription(value);
    if (field === 'label') setLabel(value);
  };

  const handleSubmit = (status: 'active' | 'draft') => {
    if (!name.trim()) {
      toast.error('Please enter a product name.');
      return;
    }
    if (price <= 0) {
      toast.error('Price must be greater than 0.');
      return;
    }

    const payload = {
      storeId: store.id,
      name: name.trim(),
      category,
      price,
      oldPrice: oldPrice && oldPrice > price ? oldPrice : null,
      colors,
      stock,
      image: image.trim() || '/images/products/headphones.webp',
      description: description.trim() || 'Thoughtfully crafted product.',
      label: label || null,
      status,
    };

    if (existing) {
      updateSellerProduct(existing.id, payload);
      toast.success(`Updated "${payload.name}"`);
    } else {
      createSellerProduct(payload);
      toast.success(
        status === 'active'
          ? `Published "${payload.name}"`
          : `Saved "${payload.name}" as draft`
      );
    }

    navigate('/seller/products');
  };

  return (
    <SellerLayout
      title={isEditing ? `Edit: ${existing?.name}` : 'Add product'}
      subtitle={
        isEditing
          ? 'Update product information, pricing, variants, or stock.'
          : 'Create a new product listing with live preview before publishing.'
      }
      actions={
        <Link
          to="/seller/products"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700"
        >
          <ArrowLeft size={14} />
          Back to products
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-5">
          <ProductForm
            name={name}
            category={category}
            description={description}
            label={label}
            onChange={handleFieldChange}
          />
          <PhotoUploader image={image} onChange={setImage} />
          <PricingBox
            price={price}
            oldPrice={oldPrice}
            stock={stock}
            onPriceChange={setPrice}
            onOldPriceChange={setOldPrice}
            onStockChange={setStock}
          />
          <ColorOptions colors={colors} onChange={setColors} />
        </div>

        <div>
          <ProductPreview
            name={name}
            category={category}
            price={price}
            oldPrice={oldPrice}
            stock={stock}
            image={image}
            description={description}
            colors={colors}
            label={label}
            storeName={store.name}
            isEditing={isEditing}
            onSaveDraft={() => handleSubmit('draft')}
            onPublish={() => handleSubmit('active')}
          />
        </div>
      </div>
    </SellerLayout>
  );
}
