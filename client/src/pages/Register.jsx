import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Brand from '../components/layout/Brand';
import PasswordChecklist from '../components/ui/PasswordChecklist';
import { CATEGORIES } from '../lib/categories';
import { BUSINESS_TYPES } from '../lib/businessTypes';
import { getErrorMessage } from '../lib/errors';
import {
  CNIC_HINT,
  PAK_CONTACT_HINT,
  PASSWORD_HINT,
  USERNAME_HINT,
  formatCnic,
  formatUsername,
  isStrongPassword,
  isValidCnic,
  isValidEmail,
  isValidPakContact,
  isValidPersonName,
  isValidUsername,
} from '../lib/validate';

const ROLE_OPTIONS = [
  { value: 'buyer', label: 'Buyer', hint: 'Shop from local vendors' },
  { value: 'vendor', label: 'Seller / Vendor', hint: 'Open a shop and sell your work' },
];

const MAX_PROOF_BYTES = 5 * 1024 * 1024;

const INITIAL_FORM = {
  role: 'buyer',
  name: '',
  username: '',
  email: '',
  phone: '',
  city: '',
  deliveryAddress: '',
  shopName: '',
  businessType: 'individual_home',
  category: 'food',
  contactNumber: '',
  whatsappNumber: '',
  fullAddress: '',
  cnic: '',
  password: '',
  confirmPassword: '',
};

const Field = ({
  id,
  name,
  label,
  value,
  onChange,
  error,
  hint,
  type = 'text',
  autoComplete,
  ...rest
}) => (
  <div className="form-field">
    <label className="form-field__label" htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      name={name}
      type={type}
      autoComplete={autoComplete}
      className={`input ${error ? 'input--error' : ''}`.trim()}
      value={value}
      onChange={onChange}
      aria-invalid={Boolean(error)}
      {...rest}
    />
    {error ? (
      <span className="form-field__error">{error}</span>
    ) : hint ? (
      <span className="form-field__hint">{hint}</span>
    ) : null}
  </div>
);

const Register = () => {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    role: params.get('role') === 'vendor' ? 'vendor' : 'buyer',
  }));
  const [proof, setProof] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const previewRef = useRef('');

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    []
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    let nextValue = value;
    if (name === 'cnic') nextValue = formatCnic(value);
    if (name === 'username') nextValue = formatUsername(value);
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const resetProof = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = '';
    setPreview('');
    setProof(null);
  };

  const setRole = (role) => {
    if (role === form.role) return;
    if (role !== 'vendor') {
      resetProof();
      setErrors({});
    }
    setForm((prev) => ({ ...prev, role }));
  };

  const handleProof = (event) => {
    const file = event.target.files?.[0] ?? null;
    setErrors((prev) => ({ ...prev, verificationProof: undefined }));

    if (!file) {
      resetProof();
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, verificationProof: 'Upload a JPG or PNG image' }));
      event.target.value = '';
      return;
    }

    if (file.size > MAX_PROOF_BYTES) {
      setErrors((prev) => ({ ...prev, verificationProof: 'Image must be 5 MB or smaller' }));
      event.target.value = '';
      return;
    }

    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    setPreview(url);
    setProof(file);
  };

  const validate = () => {
    const next = {};
    const isVendor = form.role === 'vendor';

    const name = form.name.trim();
    if (!name) next.name = isVendor ? 'Owner name is required' : 'Name is required';
    else if (name.length < 2 || name.length > 50) next.name = 'Name must be between 2 and 50 characters';
    else if (!isValidPersonName(name)) next.name = 'Name can only contain letters and spaces';

    const email = form.email.trim();
    if (!email) next.email = 'Email is required';
    else if (!isValidEmail(email)) next.email = 'Enter a valid email address';

    if (isVendor) {
      const shopName = form.shopName.trim();
      if (!shopName) next.shopName = 'Shop name is required';
      else if (shopName.length < 3 || shopName.length > 60) {
        next.shopName = 'Shop name must be between 3 and 60 characters';
      }

      if (!BUSINESS_TYPES.some((type) => type.value === form.businessType)) {
        next.businessType = 'Choose a business type';
      }

      if (!CATEGORIES.some((category) => category.value === form.category)) {
        next.category = 'Choose a category';
      }

      const city = form.city.trim();
      if (!city) next.city = 'City is required';
      else if (city.length < 2 || city.length > 60) next.city = 'City must be between 2 and 60 characters';

      const address = form.fullAddress.trim();
      if (!address) next.fullAddress = 'Full address is required';
      else if (address.length < 10 || address.length > 300) {
        next.fullAddress = 'Full address must be between 10 and 300 characters';
      }

      const contact = form.contactNumber.trim();
      if (!contact) next.contactNumber = 'Phone number is required';
      else if (!isValidPakContact(contact)) next.contactNumber = PAK_CONTACT_HINT;

      const whatsapp = form.whatsappNumber.trim();
      if (whatsapp && !isValidPakContact(whatsapp)) next.whatsappNumber = PAK_CONTACT_HINT;

      if (!form.cnic.trim()) next.cnic = 'CNIC is required';
      else if (!isValidCnic(form.cnic)) next.cnic = CNIC_HINT;

      if (!proof) next.verificationProof = 'Add a CNIC or workspace photo';
    } else {
      if (!form.username) next.username = 'Username is required';
      else if (!isValidUsername(form.username)) next.username = USERNAME_HINT;

      const phone = form.phone.trim();
      if (!phone) next.phone = 'Phone number is required';
      else if (!isValidPakContact(phone)) next.phone = PAK_CONTACT_HINT;

      const city = form.city.trim();
      if (!city) next.city = 'City is required';
      else if (city.length < 2 || city.length > 60) next.city = 'City must be between 2 and 60 characters';

      const address = form.deliveryAddress.trim();
      if (!address) next.deliveryAddress = 'Delivery address is required';
      else if (address.length < 5 || address.length > 300) {
        next.deliveryAddress = 'Delivery address must be between 5 and 300 characters';
      }
    }

    if (!form.password) next.password = 'Password is required';
    else if (!isStrongPassword(form.password)) next.password = PASSWORD_HINT;

    if (!form.confirmPassword) next.confirmPassword = 'Please confirm your password';
    else if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match';

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const isVendor = form.role === 'vendor';
    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('role', form.role);
      payload.append('name', form.name.trim());
      payload.append('email', form.email.trim());
      payload.append('password', form.password);

      if (isVendor) {
        payload.append('shopName', form.shopName.trim());
        payload.append('businessType', form.businessType);
        payload.append('category', form.category);
        payload.append('city', form.city.trim());
        payload.append('fullAddress', form.fullAddress.trim());
        payload.append('contactNumber', form.contactNumber.trim());
        if (form.whatsappNumber.trim()) {
          payload.append('whatsappNumber', form.whatsappNumber.trim());
        }
        payload.append('cnic', form.cnic.trim());
        if (proof) payload.append('verificationProof', proof);
      } else {
        payload.append('username', form.username);
        payload.append('phone', form.phone.trim());
        payload.append('city', form.city.trim());
        payload.append('deliveryAddress', form.deliveryAddress.trim());
      }

      const { data } = await api.post('/auth/register', payload);
      setAuth(data.user, data.token);
      toast.success(`Welcome to Unify, ${data.user.name.split(' ')[0]}`);
      navigate(isVendor ? '/dashboard?tab=shop' : '/onboarding');
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not create your account'));
    } finally {
      setSubmitting(false);
    }
  };

  const isVendor = form.role === 'vendor';

  return (
    <div className="auth">
      <div className={`auth__card ${isVendor ? 'auth__card--wide' : ''}`.trim()}>
        <Link to="/" className="auth__logo" aria-label="Unify home">
          <Brand size="sm" />
        </Link>
        <h1 className="auth__title">Create your account</h1>
        <p className="auth__subtitle">Join buyers and hidden-gem sellers in your city.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <span className="form-field__label">I want to</span>
            <div className="role-toggle" role="group" aria-label="Account type">
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`role-toggle__option ${
                    form.role === option.value ? 'role-toggle__option--active' : ''
                  }`.trim()}
                  aria-pressed={form.role === option.value}
                  onClick={() => setRole(option.value)}
                >
                  <span className="role-toggle__title">{option.label}</span>
                  <span className="role-toggle__hint">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="auth__dynamic" key={form.role}>
            <div className="auth__section-label">
              {isVendor ? 'Owner and shop details' : 'Your details'}
            </div>

            <Field
              id="register-name"
              name="name"
              label={isVendor ? 'Owner full name' : 'Full name'}
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
            />

            {isVendor ? (
              <>
                <Field
                  id="register-shop-name"
                  name="shopName"
                  label="Shop name"
                  value={form.shopName}
                  onChange={handleChange}
                  error={errors.shopName}
                  maxLength={60}
                  placeholder="Ayesha's Home Kitchen"
                />

                <div className="form-grid-2">
                  <div className="form-field">
                    <label className="form-field__label" htmlFor="register-business-type">
                      Business type
                    </label>
                    <select
                      id="register-business-type"
                      name="businessType"
                      className={`input ${errors.businessType ? 'input--error' : ''}`.trim()}
                      value={form.businessType}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.businessType)}
                    >
                      {BUSINESS_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    {errors.businessType && (
                      <span className="form-field__error">{errors.businessType}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-field__label" htmlFor="register-category">
                      Category
                    </label>
                    <select
                      id="register-category"
                      name="category"
                      className={`input ${errors.category ? 'input--error' : ''}`.trim()}
                      value={form.category}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.category)}
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                    {errors.category && <span className="form-field__error">{errors.category}</span>}
                  </div>
                </div>
              </>
            ) : (
              <Field
                id="register-username"
                name="username"
                label="Username"
                autoComplete="username"
                value={form.username}
                onChange={handleChange}
                error={errors.username}
                hint={USERNAME_HINT}
                maxLength={20}
                placeholder="ayesha_k"
              />
            )}

            <Field
              id="register-email"
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            {isVendor ? (
              <div className="form-grid-2">
                <Field
                  id="register-contact"
                  name="contactNumber"
                  label="Phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.contactNumber}
                  onChange={handleChange}
                  error={errors.contactNumber}
                  hint="Pakistani number."
                  placeholder="03XX-XXXXXXX"
                />
                <Field
                  id="register-whatsapp"
                  name="whatsappNumber"
                  label="WhatsApp (optional)"
                  type="tel"
                  value={form.whatsappNumber}
                  onChange={handleChange}
                  error={errors.whatsappNumber}
                  placeholder="03XX-XXXXXXX"
                />
              </div>
            ) : (
              <Field
                id="register-phone"
                name="phone"
                label="Phone number"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                error={errors.phone}
                hint="Pakistani number."
                placeholder="03XX-XXXXXXX"
              />
            )}

            <div className="form-grid-2">
              <Field
                id="register-city"
                name="city"
                label="City"
                autoComplete="address-level2"
                value={form.city}
                onChange={handleChange}
                error={errors.city}
                maxLength={60}
                placeholder="Wah Cantt"
              />

              {isVendor && (
                <Field
                  id="register-cnic"
                  name="cnic"
                  label="CNIC"
                  inputMode="numeric"
                  value={form.cnic}
                  onChange={handleChange}
                  error={errors.cnic}
                  hint="Hyphens are added for you."
                  placeholder="12345-1234567-1"
                />
              )}
            </div>

            {isVendor ? (
              <div className="form-field">
                <label className="form-field__label" htmlFor="register-address">
                  Full business or home address
                </label>
                <textarea
                  id="register-address"
                  name="fullAddress"
                  className={`input ${errors.fullAddress ? 'input--error' : ''}`.trim()}
                  rows={3}
                  maxLength={300}
                  value={form.fullAddress}
                  onChange={handleChange}
                  placeholder="House 12, Street 4, Sector B, Wah Cantt"
                  aria-invalid={Boolean(errors.fullAddress)}
                />
                {errors.fullAddress && (
                  <span className="form-field__error">{errors.fullAddress}</span>
                )}
              </div>
            ) : (
              <div className="form-field">
                <label className="form-field__label" htmlFor="register-address">
                  Delivery address
                </label>
                <textarea
                  id="register-address"
                  name="deliveryAddress"
                  className={`input ${errors.deliveryAddress ? 'input--error' : ''}`.trim()}
                  rows={3}
                  maxLength={300}
                  autoComplete="street-address"
                  value={form.deliveryAddress}
                  onChange={handleChange}
                  placeholder="House, street, sector and city"
                  aria-invalid={Boolean(errors.deliveryAddress)}
                />
                {errors.deliveryAddress && (
                  <span className="form-field__error">{errors.deliveryAddress}</span>
                )}
              </div>
            )}

            {isVendor && (
              <div className="form-field">
                <label className="form-field__label" htmlFor="register-proof">
                  Verification proof
                </label>
                <input
                  id="register-proof"
                  type="file"
                  accept="image/*"
                  className="input file-input"
                  onChange={handleProof}
                  aria-invalid={Boolean(errors.verificationProof)}
                />
                <span className="form-field__hint">
                  A CNIC photo or your workspace. JPG or PNG, up to 5 MB. Only Unify reviewers see it.
                </span>
                {preview && (
                  <div className="file-preview">
                    <img src={preview} alt="Verification proof preview" />
                  </div>
                )}
                {errors.verificationProof && (
                  <span className="form-field__error">{errors.verificationProof}</span>
                )}
              </div>
            )}
          </div>

          <div className="auth__section-label">Password</div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              className={`input ${errors.password ? 'input--error' : ''}`.trim()}
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password && <span className="form-field__error">{errors.password}</span>}
            <PasswordChecklist value={form.password} />
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-confirm">
              Confirm password
            </label>
            <input
              id="register-confirm"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              className={`input ${errors.confirmPassword ? 'input--error' : ''}`.trim()}
              value={form.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(errors.confirmPassword)}
            />
            {errors.confirmPassword && (
              <span className="form-field__error">{errors.confirmPassword}</span>
            )}
          </div>

          <Button type="submit" size="lg" loading={submitting} className="auth__submit">
            {isVendor ? 'Create account and shop' : 'Create account'}
          </Button>
        </form>

        <p className="auth__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
