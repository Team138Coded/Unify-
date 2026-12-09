const VendorCardSkeleton = () => (
  <div className="card vendor-card vendor-card--skeleton" aria-hidden="true">
    <div className="skeleton cover" />
    <div className="vendor-card__body">
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
      <div className="skeleton skeleton--line" />
    </div>
  </div>
);

export default VendorCardSkeleton;