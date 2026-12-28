import { Star } from 'lucide-react';

interface RatingStarsProps {
  value: number;
  onChange?: (rating: number) => void;
  size?: number;
  disabled?: boolean;
}

function RatingStars({ value, onChange, size = 14, disabled = false }: RatingStarsProps) {
  const stars = Array.from({ length: 5 }, (_, index) => {
    const rating = index + 1;
    const className = rating <= Math.round(value)
      ? 'fill-amber-400 text-amber-400'
      : 'text-gray-300';

    if (!onChange) {
      return <Star key={rating} size={size} className={className} aria-hidden="true" />;
    }

    return (
      <button
        key={rating}
        type="button"
        aria-pressed={value === rating}
        aria-label={`${rating} ${rating === 1 ? 'star' : 'stars'}`}
        disabled={disabled}
        onClick={() => onChange(rating)}
        className="cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Star size={size} className={className} aria-hidden="true" />
      </button>
    );
  });

  return onChange ? (
    <div role="group" aria-label="Rate this product" className="inline-flex items-center gap-0.5">
      {stars}
    </div>
  ) : (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {stars}
    </span>
  );
}

export default RatingStars;
