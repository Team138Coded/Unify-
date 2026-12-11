import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import PasswordChecklist from '../components/ui/PasswordChecklist';
import useAuth from '../hooks/useAuth';
import useProducts from '../hooks/useProducts';
import api from '../lib/api';
import SellerSetupForm from '../components/vendor/SellerSetupForm';
import { categoryLabel } from '../lib/categories';
import { businessTypeLabel } from '../lib/businessTypes';
import { formatPrice } from '../lib/format';
import { getErrorMessage } from '../lib/errors';
import {
  isStrongPassword,
  isValidPakContact,
  isValidPersonName,
  PAK_CONTACT_HINT,
  PASSWORD_HINT,
} from '../lib/validate';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'shop', label: 'My Shop', vendorOnly: true },
  { id: 'products', label: 'My Products', vendorOnly: true },
  { id: 'settings', label: 'Settings' },
];

const Dashboard = () => {
  const { user, token, setAuth } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();

  const isVendor = user?.role === 'vendor';
  const visibleTabs = TABS.filter((tab) => !tab.vendorOnly || isVendor);
  const requestedTab = params.get('tab') ?? 'overview';
  const activeTab = visibleTabs.some((tab) => tab.id === requestedTab) ? requestedTab : 'overview';

  const { data: shop, isLoading: shopLoading } = useQuery({
    queryKey: ['vendor', 'mine'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/vendors/mine');
        return data;
      } catch (error) {
        if (error.response?.status === 404) return null;
        throw error;
      }
    },
    enabled: isVendor,
    retry: false,
  });

  const {
    products,
    total: productTotal,
    isLoading: productsLoading,
    hasNextPage: hasMoreProducts,
    isFetchingNextPage: isLoadingMore,
    fetchNextPage: fetchMoreProducts,
    refetch: refetchProducts,
  } = useProducts({ vendorId: shop?._id, limit: 12 }, { enabled: Boolean(shop?._id) });

  const [profileForm, setProfileForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    city: user?.city ?? '',
    deliveryAddress: user?.deliveryAddress ?? '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const goToTab = (id) => {
    const next = new URLSearchParams(params);
    next.set('tab', id);
    setParams(next, { replace: true });
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      toast.success('Product deleted');
      refetchProducts();
      queryClient.invalidateQueries({ queryKey: ['products'] });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete this product'));
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    setProfileErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    const next = {};
    const name = profileForm.name.trim();
    const phone = profileForm.phone.trim();
    const city = profileForm.city.trim();
    const deliveryAddress = profileForm.deliveryAddress.trim();

    if (!name) next.name = 'Name is required';
    else if (name.length < 2 || name.length > 50) next.name = 'Name must be between 2 and 50 characters';
    else if (!isValidPersonName(name)) next.name = 'Name can only contain letters and spaces';

    if (phone && !isValidPakContact(phone)) next.phone = PAK_CONTACT_HINT;
    if (city && (city.length < 2 || city.length > 60)) {
      next.city = 'City must be between 2 and 60 characters';
    }
    if (deliveryAddress && (deliveryAddress.length < 5 || deliveryAddress.length > 300)) {
      next.deliveryAddress = 'Delivery address must be between 5 and 300 characters';
    }

    setProfileErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', {
        name,
        phone,
        city,
        deliveryAddress,
      });
      setAuth(data.user, token);
      toast.success('Profile updated');
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setProfileErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not update your profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSavePassword = async (event) => {
    event.preventDefault();
    const next = {};
    if (!passwordForm.oldPassword) next.oldPassword = 'Current password is required';
    if (!passwordForm.newPassword) next.newPassword = 'New password is required';
    else if (!isStrongPassword(passwordForm.newPassword)) next.newPassword = PASSWORD_HINT;
    if (!passwordForm.confirmPassword) next.confirmPassword = 'Please confirm your new password';
    else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      next.confirmPassword = 'Passwords do not match';
    }
    setPasswordErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingPassword(true);
    try {
      await api.put('/users/change-password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated');
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setPasswordErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not change your password'));
    } finally {
      setSavingPassword(false);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <Layout>
      <div className="dashboard container">
        <header className="dashboard__head">
          <div>
            <h1 className="dashboard__title">Hi, {firstName}</h1>
            <p className="dashboard__subtitle">
              {isVendor ? 'Manage your shop and products.' : 'Your Unify activity at a glance.'}
            </p>
          </div>
          <div className="dashboard__badges">
            <Badge>{isVendor ? 'Vendor' : 'Buyer'}</Badge>
            {user?.onboardingTags?.length > 0 && (
              <span className="dashboard__tags">{user.onboardingTags.length} interests</span>
            )}
          </div>
        </header>

        <nav className="tabs" aria-label="Dashboard sections">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tabs__item ${activeTab === tab.id ? 'tabs__item--active' : ''}`.trim()}
              aria-pressed={activeTab === tab.id}
              onClick={() => goToTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === 'overview' && (
          <section className="dashboard__panel">
            <div className="stat-grid">
              {isVendor ? (
                <>
                  <div className="card stat">
                    <span className="stat__label">Products</span>
                    <span className="stat__value">{productsLoading ? '—' : productTotal}</span>
                  </div>
                  <div className="card stat">
                    <span className="stat__label">Verification</span>
                    <span className="stat__value">
                      {shopLoading
                        ? '—'
                        : !shop
                          ? 'No shop'
                          : shop.verificationStatus === 'verified'
                            ? 'Verified'
                            : shop.verificationStatus === 'rejected'
                              ? 'Rejected'
                              : 'Pending'}
                    </span>
                  </div>
                  <div className="card stat">
                    <span className="stat__label">Shop views</span>
                    <span className="stat__value">—</span>
                    <span className="stat__hint">Analytics coming soon</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="card stat">
                    <span className="stat__label">Saved vendors</span>
                    <span className="stat__value">0</span>
                    <span className="stat__hint">Saving arrives with accounts</span>
                  </div>
                  <div className="card stat">
                    <span className="stat__label">Recent activity</span>
                    <span className="stat__value">—</span>
                  </div>
                </>
              )}
            </div>

            {isVendor && !shopLoading && !shop && (
              <div className="card dashboard__cta">
                <div>
                  <h2 className="dashboard__cta-title">You have not opened your shop yet</h2>
                  <p className="dashboard__cta-text">
                    Add your shop details so buyers can find you in Explore.
                  </p>
                </div>
                <Button onClick={() => goToTab('shop')}>Create your shop</Button>
              </div>
            )}

            {isVendor && shop && (
              <div className="card dashboard__cta">
                <div>
                  <h2 className="dashboard__cta-title">{shop.shopName}</h2>
                  <p className="dashboard__cta-text">
                    {shop.city} · {productTotal} product{productTotal === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="dashboard__cta-actions">
                  <Button variant="secondary" onClick={() => navigate(`/vendor/${shop._id}`)}>
                    View public shop
                  </Button>
                  <Button onClick={() => navigate('/dashboard/add-product')}>Add product</Button>
                </div>
              </div>
            )}

            {!isVendor && (
              <div className="card dashboard__cta">
                <div>
                  <h2 className="dashboard__cta-title">Looking for something handmade?</h2>
                  <p className="dashboard__cta-text">
                    Browse food, clothing, embroidery, clay, freelancers and crafts near you.
                  </p>
                </div>
                <Button onClick={() => navigate('/explore')}>Explore vendors</Button>
              </div>
            )}
          </section>
        )}

        {activeTab === 'shop' && isVendor && (
          <section className="dashboard__panel">
            {shopLoading ? (
              <div className="grid-loading">
                <Spinner size="lg" />
              </div>
            ) : shop ? (
              <div className="card shop-summary">
                <div className={`shop-summary__cover cover--${shop.category || 'other'}`.trim()}>
                  {shop.coverImage ? (
                    <img src={shop.coverImage} alt={shop.shopName} />
                  ) : (
                    <span aria-hidden="true">{categoryLabel(shop.category)}</span>
                  )}
                </div>
                <div className="shop-summary__body">
                  <div className="vendor-card__head">
                    <h2 className="shop-summary__title">{shop.shopName}</h2>
                    <Badge category={shop.category} />
                    <span className={`status-badge status-badge--${shop.verificationStatus || 'pending'}`}>
                      {shop.verificationStatus === 'verified'
                        ? 'Verified'
                        : shop.verificationStatus === 'rejected'
                          ? 'Verification rejected'
                          : 'Verification pending'}
                    </span>
                  </div>
                  <p className="vendor-card__city">
                    <span className="meta-dot" aria-hidden="true" />
                    {shop.city}
                  </p>
                  <p className="vendor-card__city">{businessTypeLabel(shop.businessType)}</p>
                  {shop.contactNumber && (
                    <p className="vendor-card__city">Tel. {shop.contactNumber}</p>
                  )}
                  <p className="vendor-card__description">
                    {shop.description || 'No description added yet.'}
                  </p>
                  <div className="shop-summary__actions">
                    <Button variant="secondary" onClick={() => navigate(`/vendor/${shop._id}`)}>
                      View public page
                    </Button>
                    <Button onClick={() => navigate('/dashboard/add-product')}>Add product</Button>
                  </div>
                </div>
              </div>
            ) : (
              <SellerSetupForm
                title="Create your shop"
                intro="This is what buyers see when they open your shop page. Your CNIC and proof stay private."
                submitLabel="Create shop"
                onCreated={(created) => {
                  queryClient.setQueryData(['vendor', 'mine'], created);
                  queryClient.invalidateQueries({ queryKey: ['vendors'] });
                }}
              />
            )}
          </section>
        )}

        {activeTab === 'products' && isVendor && (
          <section className="dashboard__panel">
            <div className="dashboard__panel-head">
              <h2 className="dashboard__panel-title">My products</h2>
              <Button disabled={!shop} onClick={() => navigate('/dashboard/add-product')}>
                Add product
              </Button>
            </div>

            {shopLoading || productsLoading ? (
              <div className="grid-loading">
                <Spinner size="lg" />
              </div>
            ) : !shop ? (
              <EmptyState
                title="Create your shop first"
                subtitle="Products belong to a shop, so open yours before listing items."
                actionLabel="Go to My Shop"
                onAction={() => goToTab('shop')}
              />
            ) : products.length === 0 ? (
              <EmptyState
                title="No products yet"
                subtitle="Add your first product so buyers can find it in Explore."
                actionLabel="Add product"
                onAction={() => navigate('/dashboard/add-product')}
              />
            ) : (
              <>
                <div className="product-table">
                  {products.map((product) => (
                  <div key={product._id} className="product-row">
                    <div className="product-row__media">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt="" />
                      ) : (
                        <span aria-hidden="true">{categoryLabel(product.category)}</span>
                      )}
                    </div>
                    <div className="product-row__info">
                      <p className="product-row__name">{product.name}</p>
                      <p className="product-row__meta">
                        {formatPrice(product.price)} · {product.inStock ? 'In stock' : 'Out of stock'}
                      </p>
                    </div>
                    <div className="product-row__actions">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/dashboard/edit-product/${product._id}`)}
                      >
                        Edit
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDeleteProduct(product)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
                </div>

                {hasMoreProducts && (
                  <div className="explore__load-more">
                    <Button
                      variant="secondary"
                      loading={isLoadingMore}
                      onClick={() => fetchMoreProducts()}
                    >
                      Load more
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="dashboard__panel dashboard__panel--split">
            <form className="card dashboard__form" onSubmit={handleSaveProfile}>
              <h2 className="dashboard__form-title">Account details</h2>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-name">
                  Name
                </label>
                <input
                  id="settings-name"
                  name="name"
                  className={`input ${profileErrors.name ? 'input--error' : ''}`.trim()}
                  value={profileForm.name}
                  maxLength={50}
                  aria-invalid={Boolean(profileErrors.name)}
                  onChange={handleProfileChange}
                />
                {profileErrors.name && (
                  <span className="form-field__error">{profileErrors.name}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-phone">
                  Phone
                </label>
                <input
                  id="settings-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  className={`input ${profileErrors.phone ? 'input--error' : ''}`.trim()}
                  value={profileForm.phone}
                  placeholder="03XX-XXXXXXX"
                  aria-invalid={Boolean(profileErrors.phone)}
                  onChange={handleProfileChange}
                />
                {profileErrors.phone ? (
                  <span className="form-field__error">{profileErrors.phone}</span>
                ) : (
                  <span className="form-field__hint">Pakistani number, e.g. 0301-2345678.</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-city">
                  City
                </label>
                <input
                  id="settings-city"
                  name="city"
                  autoComplete="address-level2"
                  className={`input ${profileErrors.city ? 'input--error' : ''}`.trim()}
                  value={profileForm.city}
                  maxLength={60}
                  aria-invalid={Boolean(profileErrors.city)}
                  onChange={handleProfileChange}
                />
                {profileErrors.city && (
                  <span className="form-field__error">{profileErrors.city}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-address">
                  Delivery address
                </label>
                <textarea
                  id="settings-address"
                  name="deliveryAddress"
                  className={`input ${profileErrors.deliveryAddress ? 'input--error' : ''}`.trim()}
                  rows={3}
                  maxLength={300}
                  value={profileForm.deliveryAddress}
                  placeholder="House, street, sector and city"
                  aria-invalid={Boolean(profileErrors.deliveryAddress)}
                  onChange={handleProfileChange}
                />
                {profileErrors.deliveryAddress && (
                  <span className="form-field__error">{profileErrors.deliveryAddress}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-email">
                  Email
                </label>
                <input
                  id="settings-email"
                  className="input"
                  value={user?.email ?? ''}
                  readOnly
                  disabled
                />
                <span className="form-field__hint">Your email cannot be changed.</span>
              </div>

              <Button type="submit" loading={savingProfile}>
                Save changes
              </Button>
            </form>

            <form className="card dashboard__form" onSubmit={handleSavePassword} noValidate>
              <h2 className="dashboard__form-title">Change password</h2>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-old-password">
                  Current password
                </label>
                <input
                  id="settings-old-password"
                  name="oldPassword"
                  type="password"
                  autoComplete="current-password"
                  className={`input ${passwordErrors.oldPassword ? 'input--error' : ''}`.trim()}
                  value={passwordForm.oldPassword}
                  onChange={handlePasswordChange}
                />
                {passwordErrors.oldPassword && (
                  <span className="form-field__error">{passwordErrors.oldPassword}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-new-password">
                  New password
                </label>
                <input
                  id="settings-new-password"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  className={`input ${passwordErrors.newPassword ? 'input--error' : ''}`.trim()}
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                />
                {passwordErrors.newPassword && (
                  <span className="form-field__error">{passwordErrors.newPassword}</span>
                )}
                <PasswordChecklist value={passwordForm.newPassword} />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="settings-confirm-password">
                  Confirm new password
                </label>
                <input
                  id="settings-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  className={`input ${passwordErrors.confirmPassword ? 'input--error' : ''}`.trim()}
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                />
                {passwordErrors.confirmPassword && (
                  <span className="form-field__error">{passwordErrors.confirmPassword}</span>
                )}
              </div>

              <Button type="submit" loading={savingPassword}>
                Update password
              </Button>
            </form>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;