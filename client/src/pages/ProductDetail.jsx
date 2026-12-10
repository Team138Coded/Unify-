import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ProductGrid from '../components/product/ProductGrid';
import useProducts from '../hooks/useProducts';
import useAuth from '../hooks/useAuth';
import api from '../lib/api';
import { formatPrice } from '../lib/format';
import { categoryLabel } from '../lib/categories';
import { getErrorMessage } from '../lib/errors';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeImage, setActiveImage] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`);
      return data;
    },
  });

  const vendor = typeof product?.vendor === 'object' ? product.vendor : null;
  const vendorId = vendor?._id;

  const { products: relatedProducts } = useProducts(
    { vendorId, limit: 4 },
    { enabled: Boolean(vendorId) }
  );

  const images = product?.images?.length ? product.images : [];
  const safeIndex = Math.min(activeImage, Math.max(images.length - 1, 0));
  const currentImage = images[safeIndex];
  const related = relatedProducts.filter((item) => item._id !== product?._id).slice(0, 4);

  const handleContact = () => {
    if (!isAuthenticated) {
      toast.error('Log in to see this vendor’s contact number');
      navigate('/login');
      return;
    }
    if (vendor?.contactNumber) {
      toast.success(`${vendor.shopName}: ${vendor.contactNumber}`, { duration: 6000 });
    } else {
      toast('This vendor has not added a contact number yet');
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="detail container">
          <div className="detail__grid">
            <div className="skeleton skeleton--gallery" />
            <div>
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
              <div className="skeleton skeleton--line" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !product) {
    return (
      <Layout>
        <div className="container" style={{ paddingTop: '48px' }}>
          <EmptyState
            title="Product not found"
            subtitle={getErrorMessage(error, 'This product may have been removed.')}
            actionLabel="Back to explore"
            onAction={() => navigate('/explore?type=products')}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="detail container">
        <nav className="breadcrumb">
          <Link to="/explore?type=products">Explore</Link>
          {vendor && (
            <>
              <span aria-hidden="true">/</span>
              <Link to={`/vendor/${vendor._id}`}>{vendor.shopName}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="breadcrumb__current">{product.name}</span>
        </nav>

        <div className="detail__grid">
          <div className="detail__gallery">
            <div className="detail__main">
              {currentImage && !imageFailed ? (
                <img
                  className="detail__main-img"
                  src={currentImage}
                  alt={product.name}
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <span className="detail__placeholder" aria-hidden="true">
                  {categoryLabel(product.category)}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="detail__thumbs">
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className={`detail__thumb ${index === safeIndex ? 'detail__thumb--active' : ''}`.trim()}
                    onClick={() => {
                      setActiveImage(index);
                      setImageFailed(false);
                    }}
                    aria-label={`Show image ${index + 1}`}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail__info">
            {product.category && <Badge category={product.category} />}
            <h1 className="detail__title">{product.name}</h1>
            <p className="detail__price">{formatPrice(product.price)}</p>
            <p className={`stock ${product.inStock ? 'stock--in' : 'stock--out'}`.trim()}>
              {product.inStock ? '● In stock' : '● Out of stock'}
            </p>

            <p className="detail__description">
              {product.description || 'This product does not have a description yet.'}
            </p>

            {product.tags?.length > 0 && (
              <div className="detail__tags">
                {product.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            )}

            <div className="detail__actions">
              <Button size="lg" onClick={handleContact}>
                Contact vendor
              </Button>
              {isAuthenticated && vendor?.contactNumber && (
                <span className="detail__contact">Tel. {vendor.contactNumber}</span>
              )}
            </div>

            {vendor && (
              <Link to={`/vendor/${vendor._id}`} className="vendor-mini card">
                <span className={`vendor-mini__thumb cover--${vendor.coverImage ? '' : vendor.category || 'other'}`.trim()}>
                  {vendor.coverImage ? (
                    <img src={vendor.coverImage} alt={vendor.shopName} />
                  ) : (
                    <span aria-hidden="true">{categoryLabel(product.category)}</span>
                  )}
                </span>
                <span className="vendor-mini__body">
                  <span className="vendor-mini__name">{vendor.shopName}</span>
                  <span className="vendor-mini__city">
                    <span className="meta-dot" aria-hidden="true" />
                    {vendor.city}
                  </span>
                </span>
                <span className="vendor-mini__cta">View shop →</span>
              </Link>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="section detail__related">
            <div className="section__head">
              <h2 className="section__title">More from this shop</h2>
            </div>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;