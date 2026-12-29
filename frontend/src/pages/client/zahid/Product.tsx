import { useEffect, useState } from 'react';
import { Check, Heart, ShoppingBag, Truck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import { MarketplacePage, ProductGrid } from '../../../components/zahid/common/ZahidCommon';
import RatingStars from '../../../components/zahid/common/RatingStars';
import { fetchBackendProduct, fetchBackendProducts, fetchBackendStoreProducts } from '../../../services/oussama/productService';
import { fetchBackendStore } from '../../../services/manal/storeService';
import {
  createBackendReview,
  deleteBackendReview,
  fetchBackendReviews,
  updateBackendReview,
} from '../../../services/manal/reviewService';
import { fetchBackendOrders } from '../../../services/zahid/orderService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { Product as ProductType, Store } from '../../../types/zahid';
import type { BackendReview } from '../../../services/manal/reviewService';

function ProductPage() {
  const { products: demoProducts, stores: demoStores } = useDemoData();
  const { user: authUser, isDemo } = useAuthUser();
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (isDemo || productId) return;
    let active = true;
    fetchBackendProducts()
      .then((list) => {
        if (active && list[0]) navigate(`/product/${list[0].id}`, { replace: true });
      })
      .catch(() => {});
    return () => { active = false; };
  }, [isDemo, productId, navigate]);

  const [backendState, setBackendState] = useState<{
    productId: string;
    product: ProductType | null;
    store: Store | null;
    related: ProductType[];
    error?: string;
  } | null>(null);
  const [backendReviews, setBackendReviews] = useState<BackendReview[]>([]);
  const [reviewsError, setReviewsError] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewSubmitError, setReviewSubmitError] = useState(false);
  const [reviewEligibility, setReviewEligibility] = useState<{
    userId: number;
    productId: string;
    eligible: boolean;
  } | null>(null);
  const [reviewEligibilityError, setReviewEligibilityError] = useState<{
    userId: number;
    productId: string;
    message: string;
  } | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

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
      .catch((error: unknown) => {
        if (active) setBackendState({
          productId,
          product: null,
          store: null,
          related: [],
          error: error instanceof Error ? error.message : 'Product details could not be loaded.',
        });
      });
    return () => { active = false; };
  }, [isDemo, productId, loadAttempt]);

  useEffect(() => {
    if (isDemo || !productId) return;
    let active = true;
    fetchBackendReviews(productId)
      .then((reviews) => {
        if (!active) return;
        setBackendReviews(reviews);
        setReviewComment(reviews.find((review) => review.Id_USER === authUser?.id)?.comment ?? '');
        setReviewsError('');
      })
      .catch((error: unknown) => {
        if (active) {
          setBackendReviews([]);
          setReviewsError(error instanceof Error ? error.message : 'Reviews could not be loaded.');
        }
      });
    return () => { active = false; };
  }, [isDemo, productId, authUser?.id, loadAttempt]);

  useEffect(() => {
    const userId = authUser?.id;
    if (isDemo || !productId || !userId || authUser.role === 'seller') return undefined;

    let active = true;
    fetchBackendOrders()
      .then((orders) => {
        if (!active) return;
        const eligible = orders.some((order) => {
          const items = order.order_items ?? order.orderItems ?? [];
          return Number(order.user_id) === userId
            && order.status === 'completed'
            && order.payments?.some((payment) => payment.status === 'paid')
            && items.some((item) => item.product_id === Number(productId));
        });
        setReviewEligibility({ userId, productId, eligible });
        setReviewEligibilityError(null);
      })
      .catch((error: unknown) => {
        if (active) {
          setReviewEligibilityError({
            userId,
            productId,
            message: error instanceof Error ? error.message : 'Purchase eligibility could not be checked.',
          });
        }
      });

    return () => { active = false; };
  }, [isDemo, productId, authUser?.id, authUser?.role, loadAttempt]);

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
  const [selectedVariantDraft, setSelectedVariantDraft] = useState<{ productId: string; variantId: string } | null>(null);
  const productVariants = product?.variants ?? [];
  const selectedVariantId = selectedVariantDraft && selectedVariantDraft.productId === product?.id
    ? selectedVariantDraft.variantId
    : productVariants[0]?.id;
  const selectedVariant = productVariants.find((variant) => variant.id === selectedVariantId) ?? null;
  const [added, setAdded] = useState(false);
  const [ratingMessage, setRatingMessage] = useState('');
  const isFavorite = product ? favoriteProductIds.includes(product.id) : false;
  const userReview = backendReviews.find((review) => review.Id_USER === authUser?.id) ?? null;
  const currentReviewEligibility = reviewEligibility && reviewEligibility.userId === authUser?.id
    && reviewEligibility.productId === productId
    ? reviewEligibility
    : null;
  const currentReviewEligibilityError = reviewEligibilityError
    && reviewEligibilityError.userId === authUser?.id
    && reviewEligibilityError.productId === productId
    ? reviewEligibilityError.message
    : '';
  const reviewEligibilityLoading = Boolean(
    !isDemo
    && productId
    && authUser
    && authUser.role !== 'seller'
    && !currentReviewEligibility
    && !currentReviewEligibilityError,
  );
  const canWriteReview = Boolean(
    authUser
    && authUser.role !== 'seller'
    && (userReview
      || currentReviewEligibility?.eligible),
  );
  const productRating = product
    ? {
      rating: backendReviews.length
        ? backendReviews.reduce((sum, review) => sum + Number(review.rating), 0) / backendReviews.length
        : (product.rating ?? 0),
      ratingCount: backendReviews.length || (product.ratingCount ?? 0),
      userRating: userReview ? Number(userReview.rating) : null,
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
          {backendState?.error ?? 'Product details are not available.'}{' '}
          <Link to="/shop" className="font-semibold text-primary hover:underline">Browse products</Link>
          {backendState?.error && (
            <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)} className="ml-3 font-semibold text-primary underline">
              Try again
            </button>
          )}
        </p>
      </MarketplacePage>
    );
  }

  async function handleAddToCart() {
    if (!product || !selectedVariant) return;
    if (!await addToCart(
      product.id,
      1,
      selectedVariant.optionValue,
      selectedVariant.id,
      selectedVariant.optionName,
    )) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  async function handleRateProduct(rating: number) {
    if (!product) return;
    if (isDemo || !authUser) {
      setRatingMessage('Sign in to submit a review.');
      setReviewSubmitError(true);
      return;
    }
    if (!canWriteReview) {
      setRatingMessage('A review requires a completed, paid order for this product.');
      setReviewSubmitError(true);
      return;
    }
    setReviewSaving(true);
    setRatingMessage('');
    setReviewSubmitError(false);
    try {
      const payload = {
        rating,
        comment: reviewComment.trim() || undefined,
      };
      if (userReview) {
        await updateBackendReview(userReview.Id_reviews, payload);
        setRatingMessage('Your review was updated.');
      } else {
        await createBackendReview(product.id, payload);
        setRatingMessage('Thanks! Your review was saved.');
      }
      try {
        setBackendReviews(await fetchBackendReviews(product.id));
        setReviewsError('');
      } catch (error) {
        setReviewsError(error instanceof Error ? error.message : 'Reviews could not be refreshed.');
      }
    } catch (error) {
      setRatingMessage(error instanceof Error ? error.message : 'Could not save your review.');
      setReviewSubmitError(true);
    } finally {
      setReviewSaving(false);
    }
  }

  async function handleDeleteReview() {
    if (!userReview) return;
    setReviewSaving(true);
    setRatingMessage('');
    setReviewSubmitError(false);
    try {
      await deleteBackendReview(userReview.Id_reviews);
      setBackendReviews((current) => current.filter((review) => review.Id_reviews !== userReview.Id_reviews));
      setReviewComment('');
      setRatingMessage('Your review was deleted.');
    } catch (error) {
      setRatingMessage(error instanceof Error ? error.message : 'Could not delete your review.');
      setReviewSubmitError(true);
    } finally {
      setReviewSaving(false);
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
              {reviewsError && <p role="alert" className="mb-2 text-xs text-rose-600">{reviewsError}</p>}
              <p className="text-sm font-bold text-gray-900">
                {userReview ? 'Your review' : 'Rate this product'}
              </p>
              <label className="mt-2 block text-xs font-medium text-gray-700">
                Review (optional)
                <textarea
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  maxLength={2000}
                  rows={3}
                  disabled={reviewSaving || (!canWriteReview && Boolean(authUser))}
                  className="mt-1 w-full resize-y rounded-lg border border-gray-200 p-2 text-sm outline-none focus:border-primary disabled:bg-gray-50"
                  placeholder="Share your experience"
                />
              </label>
              <div className="mt-2">
                <RatingStars
                  value={productRating.userRating ?? 0}
                  onChange={handleRateProduct}
                  size={22}
                  disabled={reviewSaving || !canWriteReview}
                />
              </div>
              <p aria-live="polite" className={`mt-2 text-xs ${reviewSubmitError ? 'text-rose-600' : 'text-gray-500'}`}>
                {ratingMessage || (!authUser
                  ? 'Sign in to submit a review.'
                  : reviewEligibilityLoading
                    ? 'Checking purchase eligibility...'
                    : currentReviewEligibilityError || (canWriteReview
                      ? 'Choose a rating to review this product.'
                      : 'A review is available after a completed, paid order.'))}
              </p>
              {reviewSaving && <p role="status" className="mt-1 text-xs text-gray-500">Saving review...</p>}
              {userReview && (
                <button
                  type="button"
                  disabled={reviewSaving}
                  onClick={() => void handleDeleteReview()}
                  className="mt-2 text-xs font-semibold text-rose-600 underline disabled:opacity-50"
                >
                  Delete my review
                </button>
              )}
            </div>
          )}

          {backendReviews.length > 0 && (
            <section aria-label="Customer reviews" className="rounded-xl border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-bold text-gray-900">Customer reviews</h2>
              <ul className="mt-3 divide-y divide-gray-100">
                {backendReviews.map((review) => (
                  <li key={review.Id_reviews} className="py-3 first:pt-0 last:pb-0">
                    <RatingStars value={Number(review.rating)} />
                    {review.comment && <p className="mt-1 text-sm text-gray-700">{review.comment}</p>}
                    {review.created_at && (
                      <p className="mt-1 text-[11px] text-gray-500">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-gray-900">{product.price} Mad</span>
            {product.oldPrice && <span className="text-sm font-semibold text-gray-400 line-through">{product.oldPrice} Mad</span>}
            {discount !== null && <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-700">Save {discount}%</span>}
          </div>

          <p className="text-sm leading-relaxed text-gray-600">{product.description}</p>

          {productVariants.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-xs font-bold text-gray-800">
                {selectedVariant?.optionName ?? 'Product option'}: <span className="font-semibold text-gray-500">{selectedVariant?.optionValue}</span>
              </legend>
              <div className="flex flex-wrap items-center gap-2">
                {productVariants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    title={`${variant.optionName}: ${variant.optionValue}`}
                    aria-label={`Select ${variant.optionName} ${variant.optionValue}`}
                    aria-pressed={selectedVariant?.id === variant.id}
                    disabled={variant.stock <= 0}
                    onClick={() => setSelectedVariantDraft({ productId: product.id, variantId: variant.id })}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                      selectedVariant?.id === variant.id
                        ? 'border-primary bg-primary text-white'
                        : 'border-gray-300 text-gray-700 hover:border-primary'
                    }`}
                  >
                    {variant.optionValue}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <p className={`flex items-center gap-2 text-xs font-semibold ${selectedVariant && selectedVariant.stock > 0 ? 'text-green-700' : 'text-rose-600'}`}>
            <span className={`inline-block h-2 w-2 rounded-full ${selectedVariant && selectedVariant.stock > 0 ? 'bg-green-600' : 'bg-rose-600'}`} />
            {selectedVariant
              ? selectedVariant.stock > 0 ? `In stock (${selectedVariant.stock})` : 'Out of stock'
              : 'No selectable product options'}
          </p>

          <div className="space-y-2">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={!selectedVariant || selectedVariant.stock === 0}
                onClick={handleAddToCart}
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  added ? 'bg-green-600' : 'bg-primary hover:bg-primary-dark'
                }`}
              >
                <ShoppingBag size={16} /> {added ? 'Added to bag' : `Add one variant · ${product.price} Mad`}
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
