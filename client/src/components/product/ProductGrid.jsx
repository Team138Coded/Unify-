import ProductCard from './ProductCard';
import ProductCardSkeleton from './ProductCardSkeleton';

const SKELETON_COUNT = 8;

const ProductGrid = ({ products = [], isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="product-grid">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!products.length) return null;

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;