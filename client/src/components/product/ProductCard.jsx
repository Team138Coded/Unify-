import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { categoryLabel } from '../../lib/categories';
import { formatPrice } from '../../lib/format';

const ProductCard = ({ product }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const image = product.images?.[0];
  const vendorName = typeof product.vendor === 'object' ? product.vendor?.shopName : null;

  return (
    <Card as={Link} to={`/product/${product._id}`} className="product-card">
      <div className="product-card__media">
        {image && !imageFailed ? (
          <img
            className="product-card__img"
            src={image}
            alt={product.name}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="product-card__placeholder" aria-hidden="true">
            {categoryLabel(product.category)}
          </span>
        )}
      </div>
      <div className="product-card__body">
        <h3 className="product-card__title">{product.name}</h3>
        {vendorName && <p className="product-card__vendor">{vendorName}</p>}
        <div className="product-card__foot">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          {product.category && <Badge category={product.category} />}
        </div>
      </div>
    </Card>
  );
};

export default ProductCard;
