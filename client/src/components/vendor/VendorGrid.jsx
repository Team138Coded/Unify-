import VendorCard from './VendorCard';
import VendorCardSkeleton from './VendorCardSkeleton';
import Reveal from '../ui/Reveal';

const SKELETON_COUNT = 6;

const VendorGrid = ({ vendors = [], isLoading = false, reveal = false }) => {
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
      {vendors.map((vendor, index) =>
        reveal ? (
          <Reveal key={vendor._id} className="vendor-grid__item" delay={(index % 6) * 70}>
            <VendorCard vendor={vendor} />
          </Reveal>
        ) : (
          <VendorCard key={vendor._id} vendor={vendor} />
        )
      )}
    </div>
  );
};

export default VendorGrid;
