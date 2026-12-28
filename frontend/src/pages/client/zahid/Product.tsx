import { useEffect, useState } from 'react';
import { Check, Heart, ShoppingBag, Truck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import { MarketplacePage, ProductGrid } from '../../../components/zahid/common/ZahidCommon';
import RatingStars from '../../../components/zahid/common/RatingStars';
import { fetchBackendProduct, fetchBackendStoreProducts } from '../../../services/oussama/productService';
import { fetchBackendStore } from '../../../services/manal/storeService';
import { createBackendReview, fetchBackendReviews } from '../../../services/manal/reviewService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Product as ProductType, Store } from '../../../types/zahid';
import type { BackendReview } from '../../../services/manal/reviewService';

function ProductPage() {
  const { products: demoProducts, stores: demoStores } = useDemoData();
  const { isDemo } = useAuthUser();
  const { productId } = useParams<{ productId: string }>();

  const [backendState, setBackendState] = useState<{
    productId: string;
    product: ProductType | null;
    store: Store | null;
    related: ProductType[];
  } | null>(null);
  const [backendReviews, setBackendReviews] = useState<BackendReview[]>([]);

  useEffect(() => {
    if (isDemo || !productId) return;
    let active = true;
    fetchBackendProduct(productId)
      .then(async (foundProduct) => {
        const [foundStore, storeProducts] = await Promise.all([
          fetchBackendStore(foundProduct.storeId),
          fetchBackendStoreProducts(foundProduct.storeId),
        ]);
        if (!active) return;
        setBackendState({
          productId,
          product: foundProduct,
          store: foundStore,
          related: storeProducts.filter((item) => item.id !== foundProduct.id).slice(0, 4),
        });
      })
      .catch(() => {
        if (active) setBackendState({ productId, product: null, store: null, related: [] });
      });
    return () => { active = false; };
  }, [isDemo, productId]);

  useEffect(() => {
    if (isDemo || !productId) return;
    let active = true;
    fetchBackendReviews(productId)
      .then((reviews) => {
        if (!active) return;
        setBackendReviews(reviews);
      })
      .catch(() => {
        if (active) setBackendReviews([]);
      });
    return () => { active = false; };
  }, [isDemo, productId]);

  const loadingProduct = !isDemo && Boolean(productId) && backendState?.productId !== productId;
  const product = isDemo
    ? (productId ? demoProducts.find((entry) => entry.id === productId) : demoProducts[0])
    : (backendState && backendState.productId === productId ? backendState.product : null);
  const store = isDemo
    ? demoStores.find((entry) => entry.id === product?.storeId)
    : (backendState && backendState.productId === productId ? backendState.store : null);
  const relatedProducts = isDemo
    ? demoProducts.filter((entry) => entry.storeId === product?.storeId && entry.id !== product?.id).slice(0, 4)
    : (backendState && backendState.productId === productId ? backendState.related : []);

  const {
    favoriteProductIds,
    toggleFavorite,
    addToCart,
  } = useMarketplace();
  const [selectedColorDraft, setSelectedColorDraft] = useState<{ productId: string; color: string } | null>(null);
  const selectedColor = selectedColorDraft && selectedColorDraft.productId === product?.id
    ? selectedColorDraft.color
    : (product?.colors[0] ?? '');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [ratingMessage, setRatingMessage] = useState('');
  const isFavorite = product ? favoriteProductIds.includes(product.id) : false;
  const productRating = product
    ? {
      rating: backendReviews.length
        ? backendReviews.reduce((sum, review) => sum + Number(review.rating), 0) / backendReviews.length
        : (product.rating ?? 0),
      ratingCount: backendReviews.length || (product.ratingCount ?? 0),
      userRating: null,
    }
    : null;
  const discount = product?.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  if (loadingProduct) {
    return (
      <MarketplacePage>
        <p className="my-12 rounded-xl bg-white p-8 text-center text-sm text-gray-500">
          Loading product...
        </p>
      </MarketplacePage>
    );
  }

  if (!product || !store) {
    return (
      <MarketplacePage>
        <p className="my-12 rounded-xl bg-white p-8 text-center text-sm text-gray-500">
          Product details are not available.{' '}
          <Link to="/shop" className="font-semibold text-primary hover:underline">Browse products</Link>
        </p>
      </MarketplacePage>
    );
  }

  function handleAddToCart() {
    if (!product) return;
    addToCart(product.id, quantity, selectedColor);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  async function handleRateProduct(rating: number) {
    if (!product) return;
    if (isDemo) {
      setRatingMessage('Sign in to submit a review.');
      return;
    }
    try {
      await createBackendReview(product.id, { rating });
      setRatingMessage('Thanks! Your review was saved.');
      setBackendReviews(await fetchBackendReviews(product.id));
    } catch (error) {
      setRatingMessage(error instanceof Error ? error.message : 'Could not save your review.');
    }
  }

  return (
    <MarketplacePage>
      <p className="my-4 text-sm text-gray-500">
        <Link to="/" className="hover:text-primary">Home</Link> /{' '}
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-primary">{product.category}</Link> /{' '}
        <span className="font-semibold text-gray-800">{product.name}</span>
      </p>

      <section className="my-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <img
            src={product.image}
            alt={product.name}
            onError={(event) => { event.currentTarget.src = productPlaceholder; }}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              {product.category} · <Link to={`/store/${store.id}`} className="hover:underline">{store.name}</Link>
            </p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">{product.name}</h1>
            {productRating && (
              <div className="mt-2 flex items-center gap-2">
                <RatingStars value={productRating.rating} />
                <span className="text-sm font-semibold text-gray-700">
                  {productRating.rating.toFixed(1)}
                </span>
                <span className="text-xs text-gray-500">
                  ({productRating.ratingCount} {productRating.ratingCount === 1 ? 'rating' : 'ratings'})
                </span>
              </div>
            )}
          </div>

          {productRating && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-sm font-bold text-gray-900">
                {productRating.userRating === null ? 'Rate this product' : 'Your rating'}
              </p>
              <div className="mt-2">
                <RatingStars
                  value={productRating.userRating ?? 0}
                  onChange={handleRateProduct}
                  size={22}
                />
              </div>
              <p aria-live="polite" className={`mt-2 text-xs ${ratingMessage.includes('Could') || ratingMessage.includes('Sign') ? 'text-rose-600' : 'text-gray-500'}`}>
                {ratingMessage || 'Choose a rating to review this product.'}
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-gray-900">{product.price} Mad</span>
            {product.oldPrice && <span className="text-sm font-semibold text-gray-400 line-through">{product.oldPrice} Mad</span>}
            {discount !== null && <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-700">Save {discount}%</span>}
          </div>

          <p className="text-sm leading-relaxed text-gray-600">{product.description}</p>

          {product.colors.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-xs font-bold text-gray-800">
                Color: <span className="font-semibold text-gray-500">{selectedColor}</span>
              </legend>
              <div className="flex items-center gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    aria-label={`Select ${color}`}
                    aria-pressed={selectedColor === color}
                    onClick={() => setSelectedColorDraft({ productId: product.id, color })}
                    className={`h-7 w-7 rounded-full border border-gray-300 ${
                      selectedColor === color ? 'ring-2 ring-primary ring-offset-2' : ''
                    }`}
                    style={{ backgroundColor: color.toLowerCase() }}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <p className={`flex items-center gap-2 text-xs font-semibold ${product.stock > 0 ? 'text-green-700' : 'text-rose-600'}`}>
            <span className={`inline-block h-2 w-2 rounded-full ${product.stock > 0 ? 'bg-green-600' : 'bg-rose-600'}`} />
            {product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}
          </p>

          <div className="space-y-2">
            <div className="flex gap-3">
              <div className="flex h-11 items-center rounded-lg border border-gray-200 bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  className="px-3 font-bold text-gray-600 disabled:opacity-40"
                >
                  −
                </button>
                <span className="px-2 text-sm font-bold text-gray-800" aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= product.stock}
                  onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))}
                  className="px-3 font-bold text-gray-600 disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleAddToCart}
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  added ? 'bg-green-600' : 'bg-primary hover:bg-primary-dark'
                }`}
              >
                <ShoppingBag size={16} /> {added ? 'Added to bag' : `Add to bag · ${product.price * quantity} Mad`}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
                aria-pressed={isFavorite}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-white"
              >
                <Heart size={18} className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-500'} />
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2 text-xs font-semibold text-gray-600">
            <p className="flex items-center gap-2"><Truck size={15} className="text-gray-400" /> Shipping details are supplied by the store.</p>
            <p className="flex items-center gap-2"><Check size={15} className="text-gray-400" /> Protected by Nexora buyer support.</p>
          </div>

          <Link to={`/store/${store.id}`} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 transition hover:border-primary">
            <div className="flex items-center gap-3">
              <img
                src={store.logo || storeLogoPlaceholder}
                alt=""
                onError={(event) => { event.currentTarget.src = storeLogoPlaceholder; }}
                className="h-11 w-11 rounded-lg border border-gray-100 object-cover"
              />
              <div>
                <h2 className="text-sm font-bold text-gray-900">Sold by {store.name}</h2>
                <p className="text-xs font-medium text-gray-500">Independent shop · {store.city}</p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-bold text-gray-800">More from {store.name}</h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </MarketplacePage>
  );
}

export default ProductPage;
