import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import RatingStars from '../common/RatingStars';
import type { ProductCardProps } from '../../../types/zahid';

const badgeColors: Record<string, string> = {
  'Bestseller': 'bg-blue-100 text-blue-700',
  'New': 'bg-green-100 text-green-700',
  'Almost gone': 'bg-orange-100 text-orange-700',
  'Clean beauty': 'bg-pink-100 text-pink-700',
  'Small batch': 'bg-purple-100 text-purple-700',
  'Member favorite': 'bg-yellow-100 text-yellow-700',
};

function ProductCard({ product }: ProductCardProps) {
  const { favoriteProductIds, toggleFavorite, getProductRating } = useMarketplace();
  const isFavorite = favoriteProductIds.includes(product.id);
  const rating = getProductRating(product.id, product.rating ?? 0, product.ratingCount ?? 0);

  return (
    <article className='marketplace-card bg-white rounded-lg overflow-hidden relative'>
      <div className='relative'>
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <img src={product.image} alt={product.name} className='h-32 w-full object-cover' onError={(event) => { event.currentTarget.src = productPlaceholder; }} />
          {product.label && <span className={`absolute top-3 left-3 text-[0.6rem] font-bold px-2 py-0.5 rounded-full ${badgeColors[product.label] ?? 'bg-gray-100 text-gray-600'}`}>{product.label}</span>}
        </Link>
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
          aria-pressed={isFavorite}
          className="absolute right-4 top-3 cursor-pointer rounded-full bg-white p-2"
        >
          <Heart size={18} className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
      </div>
      <Link to={`/product/${product.id}`} className='block px-4 pt-5 pb-3'>
        <div>
          <div>
            <p className='text-xs text-gray-400 font-semibold tracking-tight'>{product.category}</p>
            <h3 className='font-bold text-gray-900 text-sm tracking-tight mt-0.5'>{product.name}</h3>
            <div className="mt-1.5 flex items-center gap-1.5">
              <RatingStars value={rating.rating} />
              <span className="text-[11px] font-semibold text-gray-500">
                {rating.rating.toFixed(1)} ({rating.ratingCount})
              </span>
            </div>
          </div>
          <div className='flex items-center text-sm font-bold mt-2 gap-3'>
            <p className='text-gray-900'>{product.price} Mad</p>
            {product.oldPrice && <p className='line-through text-gray-400 font-medium text-xs'>{product.oldPrice} Mad</p>}
          </div>
        </div>
      </Link>
    </article>
  )
}

export default ProductCard
