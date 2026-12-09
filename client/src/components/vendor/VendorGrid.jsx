import Spinner from '../ui/Spinner';
import VendorCard from './VendorCard';

const VendorGrid = ({ vendors = [], isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid-loading">
        <Spinner size="lg" />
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