import VendorCard from './VendorCard';
import VendorCardSkeleton from './VendorCardSkeleton';

const SKELETON_COUNT = 6;

const VendorGrid = ({ vendors = [], isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="vendor-grid">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <VendorCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!vendors.length) return null;

  return (
    <div className="vendor-grid">
      {vendors.map((vendor) => (
        <VendorCard key={vendor._id} vendor={vendor} />
      ))}
    </div>
  );
};

export default VendorGrid;