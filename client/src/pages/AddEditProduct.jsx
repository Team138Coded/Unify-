import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import api from '../lib/api';
import { CATEGORIES } from '../lib/categories';
import { getErrorMessage } from '../lib/errors';

const MAX_IMAGES = 4;

const ProductForm = ({ productId, initial }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(productId);

  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    price: initial ? String(initial.price) : '',
    category: initial?.category || 'food',
    tags: initial?.tags?.join(', ') ?? '',
    inStock: initial ? Boolean(initial.inStock) : true,
  });
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const existingImages = initial?.images ?? [];
  // New uploads replace the saved gallery, so the count is whichever set is active.
  const imageCount = images.length || existingImages.length;

  // Release the object URLs created for the previews.
  useEffect(
    () => () => {
      images.forEach((image) => URL.revokeObjectURL(image.url));
    },
    [images]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleImages = (event) => {
    const picked = Array.from(event.target.files ?? []).slice(0, MAX_IMAGES);
    setImages(picked.map((file) => ({ file, url: URL.createObjectURL(file) })));
    setErrors((prev) => ({ ...prev, images: undefined }));
  };

  const removeImage = (url) => {
    setImages((prev) => prev.filter((image) => image.url !== url));
  };

  const parsedTags = form.tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required';
    const price = Number(form.price);
    if (!form.price) next.price = 'Price is required';
    else if (Number.isNaN(price) || price <= 0) next.price = 'Price must be a positive number';
    if (images.length === 0 && existingImages.length === 0) {
      next.images = 'Add at least one image';
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const payload = new FormData();
    payload.append('name', form.name.trim());
    payload.append('description', form.description.trim());
    payload.append('price', form.price);
    payload.append('category', form.category);
    payload.append('tags', form.tags);
    payload.append('inStock', String(form.inStock));
    images.forEach((image) => payload.append('images', image.file));

    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/products/${productId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product added');
      }
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      navigate('/dashboard?tab=products');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save this product'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card product-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label className="form-field__label" htmlFor="product-name">
          Product name
        </label>
        <input
          id="product-name"
          name="name"
          className={`input ${errors.name ? 'input--error' : ''}`.trim()}
          value={form.name}
          onChange={handleChange}
        />
        {errors.name && <span className="form-field__error">{errors.name}</span>}
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="product-description">
          Description
        </label>
        <textarea
          id="product-description"
          name="description"
          className="input"
          rows={4}
          placeholder="Materials, sizes, how long it takes to make…"
          value={form.description}
          onChange={handleChange}
        />
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label className="form-field__label" htmlFor="product-price">
            Price (PKR)
          </label>
          <input
            id="product-price"
            name="price"
            type="number"
            min="1"
            step="1"
            className={`input ${errors.price ? 'input--error' : ''}`.trim()}
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && <span className="form-field__error">{errors.price}</span>}
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="product-category">
            Category
          </label>
          <select
            id="product-category"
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

      <div className="form-field">
        <label className="form-field__label" htmlFor="product-tags">
          Tags
        </label>
        <input
          id="product-tags"
          name="tags"
          className="input"
          placeholder="handmade, clay, gift"
          value={form.tags}
          onChange={handleChange}
        />
        <span className="form-field__hint">Separate tags with commas.</span>
        {parsedTags.length > 0 && (
          <div className="tag-preview">
            {parsedTags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        )}
      </div>

      <div className="form-field">
        <span className="form-field__label">In stock</span>
        <label className="switch">
          <input
            type="checkbox"
            checked={form.inStock}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, inStock: event.target.checked }))
            }
          />
          <span className="switch__track" aria-hidden="true" />
          <span className="switch__label">
            {form.inStock ? 'Available to order' : 'Out of stock'}
          </span>
        </label>
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="product-images">
          Images ({imageCount}/{MAX_IMAGES})
        </label>
        <input
          id="product-images"
          className="uploader__input"
          type="file"
          accept="image/*"
          multiple
          onChange={handleImages}
        />
        <span className="form-field__hint">
          Up to 4 photos — JPG, PNG, GIF or WebP, 5 MB each.
        </span>
        {errors.images && <span className="form-field__error">{errors.images}</span>}

        {(existingImages.length > 0 || images.length > 0) && (
          <div className="uploader">
            {existingImages.map((src) => (
              <div key={src} className="uploader__preview">
                <img src={src} alt="" />
                <span className="uploader__tag">Saved</span>
              </div>
            ))}
            {images.map((image) => (
              <div key={image.url} className="uploader__preview">
                <img src={image.url} alt="" />
                <button
                  type="button"
                  className="uploader__remove"
                  onClick={() => removeImage(image.url)}
                  aria-label="Remove image"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {isEdit && images.length > 0 && (
          <span className="form-field__hint">The new photos replace the saved ones.</span>
        )}
      </div>

      <div className="product-form__actions">
        <Button type="submit" size="lg" loading={submitting}>
          {isEdit ? 'Save changes' : 'Add product'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => navigate('/dashboard?tab=products')}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const AddEditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`);
      return data;
    },
    enabled: isEdit,
  });

  const { data: shop, isLoading: shopLoading } = useQuery({
    queryKey: ['vendor', 'mine'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/vendors/mine');
        return data;
      } catch (queryError) {
        if (queryError.response?.status === 404) return null;
        throw queryError;
      }
    },
    enabled: !isEdit,
    retry: false,
  });

  if ((isEdit && isLoading) || (!isEdit && shopLoading)) {
    return (
      <Layout>
        <div className="grid-loading">
          <Spinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (isEdit && (error || !product)) {
    return (
      <Layout>
        <div className="container" style={{ paddingTop: '48px' }}>
          <EmptyState
            icon="🚫"
            title="Product not found"
            subtitle={getErrorMessage(error, 'This product may have been deleted.')}
            actionLabel="Back to my products"
            onAction={() => navigate('/dashboard?tab=products')}
          />
        </div>
      </Layout>
    );
  }

  if (!isEdit && !shop) {
    return (
      <Layout>
        <div className="container" style={{ paddingTop: '48px' }}>
          <EmptyState
            icon="🏪"
            title="Create your shop first"
            subtitle="Products belong to a shop, so open yours before listing items."
            actionLabel="Go to My Shop"
            onAction={() => navigate('/dashboard?tab=shop')}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="product-form-page container">
        <nav className="breadcrumb">
          <Link to="/dashboard?tab=products">My products</Link>
          <span aria-hidden="true">/</span>
          <span className="breadcrumb__current">{isEdit ? 'Edit product' : 'Add product'}</span>
        </nav>

        <header className="section__head">
          <h1 className="section__title">{isEdit ? 'Edit product' : 'Add a product'}</h1>
          <p className="section__subtitle">
            {isEdit
              ? 'Update the details buyers see on your product page.'
              : `List a new item in ${shop.shopName}.`}
          </p>
        </header>

        <ProductForm key={product?._id ?? 'new'} productId={id} initial={product} />
      </div>
    </Layout>
  );
};

export default AddEditProduct;