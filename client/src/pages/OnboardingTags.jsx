import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import SellerSetupForm from '../components/vendor/SellerSetupForm';
import useAuth from '../hooks/useAuth';
import api from '../lib/api';
import { CATEGORIES } from '../lib/categories';
import { getErrorMessage } from '../lib/errors';
import { PAK_CONTACT_HINT, isValidPakContact } from '../lib/validate';

const OnboardingTags = () => {
  const { user, token, setAuth } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isVendor = user?.role === 'vendor';

  const [selected, setSelected] = useState(user?.onboardingTags ?? []);
  const [profile, setProfile] = useState({
    phone: user?.phone ?? '',
    city: user?.city ?? '',
    deliveryAddress: user?.deliveryAddress ?? '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const toggleTag = (value) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((tag) => tag !== value) : [...prev, value]
    );
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateProfile = () => {
    const next = {};
    const phone = profile.phone.trim();
    const city = profile.city.trim();
    const address = profile.deliveryAddress.trim();

    if (phone && !isValidPakContact(phone)) next.phone = PAK_CONTACT_HINT;
    if (city && (city.length < 2 || city.length > 60)) {
      next.city = 'City must be between 2 and 60 characters';
    }
    if (address && (address.length < 5 || address.length > 300)) {
      next.deliveryAddress = 'Delivery address must be between 5 and 300 characters';
    }

    return next;
  };

  const handleSave = async () => {
    const profileErrors = validateProfile();
    setErrors(profileErrors);
    if (Object.keys(profileErrors).length > 0) return;

    const details = {};
    if (profile.phone.trim()) details.phone = profile.phone.trim();
    if (profile.city.trim()) details.city = profile.city.trim();
    if (profile.deliveryAddress.trim()) details.deliveryAddress = profile.deliveryAddress.trim();

    setSaving(true);
    try {
      let latestUser = user;

      if (selected.length) {
        const { data } = await api.put('/users/onboarding-tags', { tags: selected });
        latestUser = data.user;
      }

      if (Object.keys(details).length) {
        const { data } = await api.put('/users/profile', details);
        latestUser = data.user;
      }

      if (latestUser) setAuth(latestUser, token);
      toast.success('Your Unify profile is ready');
      navigate('/dashboard');
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not save your details'));
    } finally {
      setSaving(false);
    }
  };

  if (isVendor) {
    return (
      <Layout>
        <div className="onboarding container">
          <header className="onboarding__head">
            <span className="hero__eyebrow">Seller setup</span>
            <h1 className="onboarding__title">Open your shop</h1>
            <p className="onboarding__subtitle">
              Tell buyers who you are and where you work. We review your proof before your shop is
              marked verified.
            </p>
          </header>

          <SellerSetupForm
            title="Shop details"
            intro="Your shop name, city and category appear in Explore. Your CNIC and proof stay private."
            submitLabel="Submit for verification"
            onCreated={(shop) => {
              queryClient.setQueryData(['vendor', 'mine'], shop);
              navigate('/dashboard?tab=shop');
            }}
          />

          <div className="onboarding__actions">
            <Button variant="ghost" size="lg" onClick={() => navigate('/dashboard')}>
              Skip for now
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="onboarding container">
        <header className="onboarding__head">
          <span className="hero__eyebrow">Personalise your feed</span>
          <h1 className="onboarding__title">What interests you?</h1>
          <p className="onboarding__subtitle">
            Pick the categories you care about, then add a phone number and delivery address so
            vendors can reach you. You can change this later.
          </p>
        </header>

        <div className="tag-grid">
          {CATEGORIES.map((category, index) => {
            const active = selected.includes(category.value);
            return (
              <button
                key={category.value}
                type="button"
                className={`tag-card ${active ? 'tag-card--active' : ''}`.trim()}
                aria-pressed={active}
                onClick={() => toggleTag(category.value)}
              >
                <span className="tag-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="tag-card__label">{category.label}</span>
              </button>
            );
          })}
        </div>

        <div className="card onboarding__card">
          <h2 className="dashboard__form-title">Delivery details</h2>
          <p className="dashboard__form-text">
            Optional. Vendors use these details to arrange local delivery.
          </p>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-field__label" htmlFor="onboarding-phone">
                Phone
              </label>
              <input
                id="onboarding-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                className={`input ${errors.phone ? 'input--error' : ''}`.trim()}
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="03XX-XXXXXXX"
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone ? (
                <span className="form-field__error">{errors.phone}</span>
              ) : (
                <span className="form-field__hint">Pakistani number.</span>
              )}
            </div>

            <div className="form-field">
              <label className="form-field__label" htmlFor="onboarding-city">
                City
              </label>
              <input
                id="onboarding-city"
                name="city"
                autoComplete="address-level2"
                className={`input ${errors.city ? 'input--error' : ''}`.trim()}
                value={profile.city}
                onChange={handleProfileChange}
                maxLength={60}
                placeholder="Islamabad"
                aria-invalid={Boolean(errors.city)}
              />
              {errors.city && <span className="form-field__error">{errors.city}</span>}
            </div>
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="onboarding-address">
              Delivery address
            </label>
            <textarea
              id="onboarding-address"
              name="deliveryAddress"
              className={`input ${errors.deliveryAddress ? 'input--error' : ''}`.trim()}
              rows={3}
              maxLength={300}
              value={profile.deliveryAddress}
              onChange={handleProfileChange}
              placeholder="House, street, sector and city"
              aria-invalid={Boolean(errors.deliveryAddress)}
            />
            {errors.deliveryAddress && (
              <span className="form-field__error">{errors.deliveryAddress}</span>
            )}
          </div>
        </div>

        <div className="onboarding__actions">
          <Button size="lg" loading={saving} onClick={handleSave}>
            Save interests
          </Button>
          <Button variant="ghost" size="lg" onClick={() => navigate('/dashboard')}>
            Skip for now
          </Button>
        </div>

        <p className="onboarding__note">
          {selected.length
            ? `${selected.length} categor${selected.length === 1 ? 'y' : 'ies'} selected`
            : 'Select at least one category, or skip and decide later.'}
        </p>
      </div>
    </Layout>
  );
};

export default OnboardingTags;
