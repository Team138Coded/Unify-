import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Layout from '../components/layout/Layout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ProductGrid from '../components/product/ProductGrid';
import useProducts from '../hooks/useProducts';
import useAuth from '../hooks/useAuth';
import api from '../lib/api';
import { categoryLabel } from '../lib/categories';
import { getErrorMessage } from '../lib/errors';

const VendorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // Fire-and-forget: track vendor view for recommendation engine
    if (isAuthenticated) {
      api.post('/api/recommendations/track', { vendorId: id, category: '' }).catch(() => {});
    }
  }, [id, isAuthenticated]);

  const { data: vendor, isLoading, error } = useQuery({
    queryKey: ['vendor', id],
    queryFn: async () => {
      const { data } = await api.get(`/vendors/${id}`);
      return data;
    },
  });

  const { products, isLoading: productsLoading } = useProducts(
    { vendorId: id },
    { enabled: Boolean(id) }
  );

  const isOwner = Boolean(vendor && user && String(vendor.owner?._id) === String(user._id));

  if (isLoading) {
    return (
      <Layout>
        <div className="vendor-hero">
          <div className="skeleton skeleton--cover" />
          <div className="vendor-hero__bar container">
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        </div>
        <div className="section container">
          <div className="vendor-grid">
            {[0, 1, 2].map((item) => (
              <div key={item} className="skeleton skeleton--card" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !vendor) {
    return (
      <Layout>
        <div className="container" style={{ paddingTop: '48px' }}>
          <EmptyState
            title="Shop not found"
            subtitle={getErrorMessage(error, 'This vendor may have closed their shop.')}
            actionLabel="Browse vendors"
            onAction={() => navigate('/explore')}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="vendor-hero">
        <div className={`vendor-hero__cover ${vendor.coverImage ? '' : `cover--${vendor.category}`}`.trim()}>
          {vendor.coverImage ? (
            <img className="vendor-hero__img" src={vendor.coverImage} alt={vendor.shopName} />
          ) : (
            <span className="vendor-hero__label" aria-hidden="true">
              {categoryLabel(vendor.category)}
            </span>
          )}
        </div>

        <div className="vendor-hero__bar container">
          <div>
            <div className="vendor-hero__title-row">
              <h1 className="vendor-hero__title">{vendor.shopName}</h1>
              <Badge category={vendor.category} />
            </div>
            <p className="vendor-hero__meta">
              <span className="meta-dot" aria-hidden="true" />
              {vendor.city}
            </p>
            {isAuthenticated ? (
              vendor.contactNumber ? (
                <p className="vendor-hero__meta">Tel. {vendor.contactNumber}</p>
              ) : (
                <p className="vendor-hero__meta">No contact number provided yet</p>
              )
            ) : (
              <p className="vendor-hero__meta">
                <Link to="/login">Log in</Link> to see contact details
              </p>
            )}
          </div>

          {isOwner && (
            <Button variant="secondary" onClick={() => navigate('/dashboard?tab=shop')}>
              Edit shop
            </Button>
          )}
        </div>
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section__title">About this shop</h2>
          <p className="section__subtitle">
            {vendor.description || 'This shop has not added a description yet.'}
          </p>
        </div>
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section__title">Products</h2>
          <p className="section__subtitle">Everything sold by {vendor.shopName}.</p>
        </div>
        {products.length === 0 && !productsLoading ? (
          <EmptyState
            title="No products listed yet"
            subtitle={`${vendor.shopName} has not published any products.`}
            actionLabel="Browse other vendors"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <ProductGrid products={products} isLoading={productsLoading} />
        )}
      </section>
    </Layout>
  );
};

export default VendorProfile;