import ProductCard from '../products/ProductCard';
import type { ProductGridProps } from '../../../types/zahid';

function ProductGrid({ products, columns = 4 }: ProductGridProps) {
  const gridColumns = columns === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  return (
    <div className={`grid ${gridColumns} gap-5`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default ProductGrid;
