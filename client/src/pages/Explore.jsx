import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import VendorGrid from '../components/vendor/VendorGrid';
import ProductGrid from '../components/product/ProductGrid';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import useVendors from '../hooks/useVendors';
import useProducts from '../hooks/useProducts';
import { CATEGORIES } from '../lib/categories';
import { formatPrice } from '../lib/format';

const MAX_PRICE = 50000;
const PRICE_STEP = 500;
const SEARCH_DEBOUNCE = 400;

const parseCategories = (value) =>
  value
    ? value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const Explore = () => {
  const [params, setParams] = useSearchParams();

  const type = params.get('type') === 'products' ? 'products' : 'vendors';
  const categoryParam = params.get('category') ?? '';
  const city = params.get('city') ?? '';
  const searchParam = params.get('search') ?? '';
  const minPrice = Number(params.get('minPrice') ?? 0) || 0;
  const maxPrice = Number(params.get('maxPrice') ?? MAX_PRICE) || MAX_PRICE;

  const categories = useMemo(() => parseCategories(categoryParam), [categoryParam]);

  // The draft is dropped automatically when the URL param changes (back button, category link, reset).
  const [searchDraft, setSearchDraft] = useState({ term: searchParam, param: searchParam });
  const searchTerm = searchDraft.param === searchParam ? searchDraft.term : searchParam;
  const updateSearchTerm = (value) => setSearchDraft({ term: value, param: searchParam });

  // Debounce typing into the shareable ?search= query param.
  useEffect(() => {
    if (searchTerm === searchParam) return undefined;
    const timer = setTimeout(() => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const value = searchTerm.trim();
          if (value) next.set('search', value);
          else next.delete('search');
          return next;
        },
        { replace: true }
      );
    }, SEARCH_DEBOUNCE);
    return () => clearTimeout(timer);
  }, [searchTerm, searchParam, setParams]);

  const setParamValue = (key, value) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === '' || value === null || value === undefined) next.delete(key);
        else next.set(key, String(value));
        return next;
      },
      { replace: true }
    );
  };

  const toggleCategory = (value) => {
    const next = categories.includes(value)
      ? categories.filter((item) => item !== value)
      : [...categories, value];
    setParamValue('category', next.join(','));
  };

  const handleMinPrice = (value) => {
    const next = Math.min(Number(value), maxPrice);
    setParamValue('minPrice', next > 0 ? next : '');
  };

  const handleMaxPrice = (value) => {
    const next = Math.max(Number(value), minPrice);
    setParamValue('maxPrice', next < MAX_PRICE ? next : '');
  };

  const resetFilters = () => setParams({}, { replace: true });

  const vendorFilters = useMemo(
    () => ({ category: categoryParam, city: city.trim(), search: searchParam }),
    [categoryParam, city, searchParam]
  );

  const productFilters = useMemo(
    () => ({
      category: categoryParam,
      search: searchParam,
      minPrice: minPrice > 0 ? minPrice : '',
      maxPrice: maxPrice < MAX_PRICE ? maxPrice : '',
    }),
    [categoryParam, searchParam, minPrice, maxPrice]
  );

  const vendorsQuery = useVendors(vendorFilters, { enabled: type === 'vendors' });
  const productsQuery = useProducts(productFilters, { enabled: type === 'products' });

  const isProducts = type === 'products';
  const activeQuery = isProducts ? productsQuery : vendorsQuery;
  const items = isProducts ? productsQuery.products : vendorsQuery.vendors;
  const total = activeQuery.total;

  return (
    <Layout>
      <div className="explore container">
        <aside className="explore__sidebar">
          <div className="filter-group">
            <h2 className="filter-group__title">Categories</h2>
            {CATEGORIES.map((category) => (
              <label key={category.value} className="checkbox">
                <input
                  type="checkbox"
                  checked={categories.includes(category.value)}
                  onChange={() => toggleCategory(category.value)}
                />
                <span>
                  {category.emoji} {category.label}
                </span>
              </label>
            ))}
          </div>

          {isProducts ? (
            <div className="filter-group">
              <h2 className="filter-group__title">Price range</h2>
              <div className="range-row">
                <span>Min</span>
                <span>{formatPrice(minPrice)}</span>
              </div>
              <input
                className="range"
                type="range"
                min="0"
                max={MAX_PRICE}
                step={PRICE_STEP}
                value={minPrice}
                aria-label="Minimum price"
                onChange={(event) => handleMinPrice(event.target.value)}
              />
              <div className="range-row">
                <span>Max</span>
                <span>{formatPrice(maxPrice)}</span>
              </div>
              <input
                className="range"
                type="range"
                min="0"
                max={MAX_PRICE}
                step={PRICE_STEP}
                value={maxPrice}
                aria-label="Maximum price"
                onChange={(event) => handleMaxPrice(event.target.value)}
              />
            </div>
          ) : (
            <div className="filter-group">
              <label className="filter-group__title" htmlFor="explore-city">
                City
              </label>
              <input
                id="explore-city"
                className="input"
                type="text"
                placeholder="e.g. Lahore"
                value={city}
                onChange={(event) => setParamValue('city', event.target.value)}
              />
            </div>
          )}

          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Clear filters
          </Button>
        </aside>

        <section className="explore__main">
          <div className="explore__toolbar">
            <div className="explore__search">
              <label className="sr-only" htmlFor="explore-search">
                Search
              </label>
              <input
                id="explore-search"
                className="input"
                type="search"
                placeholder={isProducts ? 'Search products…' : 'Search shops…'}
                value={searchTerm}
                onChange={(event) => updateSearchTerm(event.target.value)}
              />
            </div>
            <div className="toggle-group" role="group" aria-label="Result type">
              <button
                type="button"
                className={`toggle-group__item ${!isProducts ? 'toggle-group__item--active' : ''}`.trim()}
                aria-pressed={!isProducts}
                onClick={() => setParamValue('type', '')}
              >
                Vendors
              </button>
              <button
                type="button"
                className={`toggle-group__item ${isProducts ? 'toggle-group__item--active' : ''}`.trim()}
                aria-pressed={isProducts}
                onClick={() => setParamValue('type', 'products')}
              >
                Products
              </button>
            </div>
          </div>

          <p className="results-meta">
            {activeQuery.isLoading
              ? 'Searching…'
              : `${total} ${isProducts ? 'product' : 'vendor'}${total === 1 ? '' : 's'} found`}
          </p>

          {activeQuery.error ? (
            <EmptyState
              icon="⚠️"
              title="Could not load results"
              subtitle="The server did not respond. Check your connection and try again."
              actionLabel="Try again"
              onAction={() => activeQuery.refetch()}
            />
          ) : activeQuery.isLoading ? (
            isProducts ? (
              <ProductGrid isLoading />
            ) : (
              <VendorGrid isLoading />
            )
          ) : items.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No results match those filters"
              subtitle="Try removing a category, widening the price range, or searching a different word."
              actionLabel="Clear filters"
              onAction={resetFilters}
            />
          ) : isProducts ? (
            <ProductGrid products={productsQuery.products} />
          ) : (
            <VendorGrid vendors={vendorsQuery.vendors} />
          )}

          {activeQuery.hasNextPage && !activeQuery.isLoading && !activeQuery.error && (
            <div className="explore__load-more">
              <Button
                variant="secondary"
                loading={activeQuery.isFetchingNextPage}
                onClick={() => activeQuery.fetchNextPage()}
              >
                Load more
              </Button>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
};

export default Explore;