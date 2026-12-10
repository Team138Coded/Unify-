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
import { CATEGORIES, categoryLabel } from '../lib/categories';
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

  const [shopForm, setShopForm] = useState({
    shopName: '',
    category: 'food',
    city: '',
    contactNumber: '',
    description: '',
  });
  const [shopErrors, setShopErrors] = useState({});
  const [savingShop, setSavingShop] = useState(false);

  const [profileForm, setProfileForm] = useState({ name: user?.name ?? '' });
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

  const handleShopChange = (event) => {
    const { name, value } = event.target;
    setShopForm((prev) => ({ ...prev, [name]: value }));
    setShopErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleCreateShop = async (event) => {
    event.preventDefault();
    const next = {};
    const shopName = shopForm.shopName.trim();
    const city = shopForm.city.trim();
    const contact = shopForm.contactNumber.trim();
    const description = shopForm.description.trim();

    if (!shopName) next.shopName = 'Shop name is required';
    else if (shopName.length < 3 || shopName.length > 60) {
      next.shopName = 'Shop name must be between 3 and 60 characters';
    }

    if (!city) next.city = 'City is required';
    else if (city.length < 2 || city.length > 60) {
      next.city = 'City must be between 2 and 60 characters';
    }

    if (contact && !isValidPakContact(contact)) next.contactNumber = PAK_CONTACT_HINT;
    if (description.length > 1000) next.description = 'Description must be 1000 characters or fewer';

    setShopErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingShop(true);
    try {
      const { data } = await api.post('/vendors', {
        shopName,
        category: shopForm.category,
        city,
        contactNumber: contact,
        description,
      });
      queryClient.setQueryData(['vendor', 'mine'], data);
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      toast.success('Your shop is live');
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setShopErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not create your shop'));
    } finally {
      setSavingShop(false);
    }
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

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    const name = profileForm.name.trim();
    let nameError;

    if (!name) nameError = 'Name is required';
    else if (name.length < 2 || name.length > 50) nameError = 'Name must be between 2 and 50 characters';
    else if (!isValidPersonName(name)) nameError = 'Name can only contain letters and spaces';

    if (nameError) {
      setProfileErrors({ name: nameError });
      return;
    }

    setProfileErrors({});
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', { name });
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
                    <span className="stat__label">Shop status</span>
                    <span className="stat__value">{shopLoading ? '—' : shop ? 'Live' : 'No shop'}</span>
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
                  </div>
                  <p className="vendor-card__city">
                    <span className="meta-dot" aria-hidden="true" />
                    {shop.city}
                  </p>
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
              <form className="card dashboard__form" onSubmit={handleCreateShop} noValidate>
                <h2 className="dashboard__form-title">Create your shop</h2>
                <p className="dashboard__form-text">
                  This is what buyers see when they open your shop page.
                </p>

                <div className="form-field">
                  <label className="form-field__label" htmlFor="shop-name">
                    Shop name
                  </label>
                  <input
                    id="shop-name"
                    name="shopName"
                    className={`input ${shopErrors.shopName ? 'input--error' : ''}`.trim()}
                    value={shopForm.shopName}
                    onChange={handleShopChange}
                    maxLength={60}
                    aria-invalid={Boolean(shopErrors.shopName)}
                    aria-describedby={shopErrors.shopName ? 'shop-name-error' : undefined}
                  />
                  {shopErrors.shopName && (
                    <span className="form-field__error" id="shop-name-error">
                      {shopErrors.shopName}
                    </span>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label className="form-field__label" htmlFor="shop-category">
                      Category
                    </label>
                    <select
                      id="shop-category"
                      name="category"
                      className="input"
                      value={shopForm.category}
                      onChange={handleShopChange}
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-field__label" htmlFor="shop-city">
                      City
                    </label>
                    <input
                      id="shop-city"
                      name="city"
                      className={`input ${shopErrors.city ? 'input--error' : ''}`.trim()}
                      value={shopForm.city}
                      onChange={handleShopChange}
                      maxLength={60}
                      aria-invalid={Boolean(shopErrors.city)}
                      aria-describedby={shopErrors.city ? 'shop-city-error' : undefined}
                    />
                    {shopErrors.city && (
                      <span className="form-field__error" id="shop-city-error">
                        {shopErrors.city}
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-field__label" htmlFor="shop-contact">
                    Contact number
                  </label>
                  <input
                    id="shop-contact"
                    name="contactNumber"
                    className={`input ${shopErrors.contactNumber ? 'input--error' : ''}`.trim()}
                    placeholder="03XX-XXXXXXX"
                    value={shopForm.contactNumber}
                    onChange={handleShopChange}
                    aria-invalid={Boolean(shopErrors.contactNumber)}
                    aria-describedby={shopErrors.contactNumber ? 'shop-contact-error' : 'shop-contact-hint'}
                  />
                  {shopErrors.contactNumber ? (
                    <span className="form-field__error" id="shop-contact-error">
                      {shopErrors.contactNumber}
                    </span>
                  ) : (
                    <span className="form-field__hint" id="shop-contact-hint">
                      Pakistani number, e.g. 0301-2345678 or +923012345678.
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-field__label" htmlFor="shop-description">
                    Description
                  </label>
                  <textarea
                    id="shop-description"
                    name="description"
                    className={`input ${shopErrors.description ? 'input--error' : ''}`.trim()}
                    rows={4}
                    maxLength={1000}
                    placeholder="Tell buyers what you make and how to order."
                    value={shopForm.description}
                    onChange={handleShopChange}
                    aria-invalid={Boolean(shopErrors.description)}
                  />
                  {shopErrors.description && (
                    <span className="form-field__error">{shopErrors.description}</span>
                  )}
                </div>

                <Button type="submit" loading={savingShop}>
                  Create shop
                </Button>
              </form>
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
                  className={`input ${profileErrors.name ? 'input--error' : ''}`.trim()}
                  value={profileForm.name}
                  maxLength={50}
                  aria-invalid={Boolean(profileErrors.name)}
                  onChange={(event) => {
                    setProfileForm({ name: event.target.value });
                    setProfileErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
                {profileErrors.name && (
                  <span className="form-field__error">{profileErrors.name}</span>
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