import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { categoryEmoji } from '../../lib/categories';

const VendorCard = ({ vendor }) => (
  <Card as={Link} to={`/vendor/${vendor._id}`} className="vendor-card">
    <div className={`cover cover--${vendor.category || 'other'}`}>
      {vendor.coverImage ? (
        <img className="cover__img" src={vendor.coverImage} alt={vendor.shopName} />
      ) : (
        <span className="cover__emoji" aria-hidden="true">
          {categoryEmoji(vendor.category)}
        </span>
      )}
    </div>
    <div className="vendor-card__body">
      <div className="vendor-card__head">
        <h3 className="vendor-card__title">{vendor.shopName}</h3>
        <Badge category={vendor.category} />
      </div>
      <p className="vendor-card__city">📍 {vendor.city}</p>
      {vendor.description && <p className="vendor-card__description">{vendor.description}</p>}
    </div>
  </Card>
);

export default VendorCard;