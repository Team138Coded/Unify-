import Spinner from '../ui/Spinner';
import ProductCard from './ProductCard';

const ProductGrid = ({ products = [], isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid-loading">
        <Spinner size="lg" />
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