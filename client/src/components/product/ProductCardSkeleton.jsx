const ProductCardSkeleton = () => (
  <div className="card product-card product-card--skeleton" aria-hidden="true">
    <div className="skeleton product-card__media" />
    <div className="product-card__body">
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
    </div>
  </div>
);

export default ProductCardSkeleton;