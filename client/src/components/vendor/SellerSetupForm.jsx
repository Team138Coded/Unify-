import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import api from '../../lib/api';
import { CATEGORIES } from '../../lib/categories';
import { BUSINESS_TYPES } from '../../lib/businessTypes';
import { getErrorMessage } from '../../lib/errors';
import {
  CNIC_HINT,
  PAK_CONTACT_HINT,
  formatCnic,
  isValidCnic,
  isValidPakContact,
} from '../../lib/validate';

const MAX_PROOF_BYTES = 5 * 1024 * 1024;

const INITIAL_FORM = {
  shopName: '',
  category: 'food',
  businessType: 'individual_home',
  city: '',
  fullAddress: '',
  contactNumber: '',
  whatsappNumber: '',
  cnic: '',
  description: '',
};

const SellerSetupForm = ({
  onCreated,
  title = 'Set up your shop',
  intro = 'Buyers see these details on your public shop page. You can update them later.',
  submitLabel = 'Create shop',
}) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [proof, setProof] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const previewRef = useRef('');

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    []
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === 'cnic' ? formatCnic(value) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleProof = (event) => {
    const file = event.target.files?.[0] ?? null;
    setErrors((prev) => ({ ...prev, verificationProof: undefined }));

    if (!file) {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = '';
      setPreview('');
      setProof(null);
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
    const shopName = form.shopName.trim();
    const city = form.city.trim();
    const fullAddress = form.fullAddress.trim();
    const contact = form.contactNumber.trim();
    const whatsapp = form.whatsappNumber.trim();
    const description = form.description.trim();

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

    if (!city) next.city = 'City is required';
    else if (city.length < 2 || city.length > 60) {
      next.city = 'City must be between 2 and 60 characters';
    }

    if (!fullAddress) next.fullAddress = 'Street or sector address is required';
    else if (fullAddress.length < 10 || fullAddress.length > 300) {
      next.fullAddress = 'Full address must be between 10 and 300 characters';
    }

    if (!contact) next.contactNumber = 'Phone number is required';
    else if (!isValidPakContact(contact)) next.contactNumber = PAK_CONTACT_HINT;

    if (whatsapp && !isValidPakContact(whatsapp)) next.whatsappNumber = PAK_CONTACT_HINT;

    if (!form.cnic.trim()) next.cnic = 'CNIC is required';
    else if (!isValidCnic(form.cnic)) next.cnic = CNIC_HINT;

    if (description.length > 1000) next.description = 'Description must be 1000 characters or fewer';

    if (!proof) next.verificationProof = 'Add a CNIC or workspace photo';

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append('shopName', form.shopName.trim());
      payload.append('category', form.category);
      payload.append('businessType', form.businessType);
      payload.append('city', form.city.trim());
      payload.append('fullAddress', form.fullAddress.trim());
      payload.append('contactNumber', form.contactNumber.trim());
      if (form.whatsappNumber.trim()) {
        payload.append('whatsappNumber', form.whatsappNumber.trim());
      }
      payload.append('cnic', form.cnic.trim());
      payload.append('description', form.description.trim());
      if (proof) payload.append('verificationProof', proof);

      const { data } = await api.post('/vendors', payload);
      toast.success('Shop submitted. Verification is pending.');
      if (onCreated) onCreated(data);
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        setErrors(
          Object.fromEntries(
            fieldErrors.filter((item) => item.field).map((item) => [item.field, item.message])
          )
        );
      }
      toast.error(getErrorMessage(error, 'Could not create your shop'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card dashboard__form seller-setup" onSubmit={handleSubmit} noValidate>
      <h2 className="dashboard__form-title">{title}</h2>
      <p className="dashboard__form-text">{intro}</p>

      <div className="form-field">
        <label className="form-field__label" htmlFor="seller-shop-name">
          Shop name *
        </label>
        <input
          id="seller-shop-name"
          name="shopName"
          className={`input ${errors.shopName ? 'input--error' : ''}`.trim()}
          value={form.shopName}
          onChange={handleChange}
          maxLength={60}
          aria-invalid={Boolean(errors.shopName)}
        />
        {errors.shopName && <span className="form-field__error">{errors.shopName}</span>}
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label className="form-field__label" htmlFor="seller-business-type">
            Business type *
          </label>
          <select
            id="seller-business-type"
            name="businessType"
            className="input"
            value={form.businessType}
            onChange={handleChange}
          >
            {BUSINESS_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="seller-category">
            Category *
          </label>
          <select
            id="seller-category"
            name="category"
            className="input"
            value={form.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label className="form-field__label" htmlFor="seller-city">
            City *
          </label>
          <input
            id="seller-city"
            name="city"
            className={`input ${errors.city ? 'input--error' : ''}`.trim()}
            value={form.city}
            onChange={handleChange}
            maxLength={60}
            placeholder="Wah Cantt"
            aria-invalid={Boolean(errors.city)}
          />
          {errors.city && <span className="form-field__error">{errors.city}</span>}
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="seller-cnic">
            CNIC *
          </label>
          <input
            id="seller-cnic"
            name="cnic"
            inputMode="numeric"
            className={`input ${errors.cnic ? 'input--error' : ''}`.trim()}
            value={form.cnic}
            onChange={handleChange}
            placeholder="12345-1234567-1"
            aria-invalid={Boolean(errors.cnic)}
          />
          {errors.cnic ? (
            <span className="form-field__error">{errors.cnic}</span>
          ) : (
            <span className="form-field__hint">Hyphens are added for you.</span>
          )}
        </div>
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="seller-address">
          Full street or sector address *
        </label>
        <input
          id="seller-address"
          name="fullAddress"
          className={`input ${errors.fullAddress ? 'input--error' : ''}`.trim()}
          value={form.fullAddress}
          onChange={handleChange}
          maxLength={300}
          placeholder="House 12, Street 4, Sector B, Wah Cantt"
          aria-invalid={Boolean(errors.fullAddress)}
        />
        {errors.fullAddress && <span className="form-field__error">{errors.fullAddress}</span>}
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label className="form-field__label" htmlFor="seller-contact">
            Phone *
          </label>
          <input
            id="seller-contact"
            name="contactNumber"
            inputMode="tel"
            className={`input ${errors.contactNumber ? 'input--error' : ''}`.trim()}
            value={form.contactNumber}
            onChange={handleChange}
            placeholder="03XX-XXXXXXX"
            aria-invalid={Boolean(errors.contactNumber)}
          />
          {errors.contactNumber ? (
            <span className="form-field__error">{errors.contactNumber}</span>
          ) : (
            <span className="form-field__hint">Pakistani number.</span>
          )}
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="seller-whatsapp">
            WhatsApp
          </label>
          <input
            id="seller-whatsapp"
            name="whatsappNumber"
            inputMode="tel"
            className={`input ${errors.whatsappNumber ? 'input--error' : ''}`.trim()}
            value={form.whatsappNumber}
            onChange={handleChange}
            placeholder="03XX-XXXXXXX"
            aria-invalid={Boolean(errors.whatsappNumber)}
          />
          {errors.whatsappNumber && (
            <span className="form-field__error">{errors.whatsappNumber}</span>
          )}
        </div>
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="seller-description">
          Description
        </label>
        <textarea
          id="seller-description"
          name="description"
          className={`input ${errors.description ? 'input--error' : ''}`.trim()}
          rows={4}
          maxLength={1000}
          placeholder="Tell buyers what you make and how to order."
          value={form.description}
          onChange={handleChange}
        />
        {errors.description && <span className="form-field__error">{errors.description}</span>}
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="seller-proof">
          Verification proof *
        </label>
        <input
          id="seller-proof"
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

      <Button type="submit" size="lg" loading={saving}>
        {submitLabel}
      </Button>
    </form>
  );
};

export default SellerSetupForm;
