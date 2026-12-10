import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from '../components/layout/Layout';
import VendorGrid from '../components/vendor/VendorGrid';
import EmptyState from '../components/ui/EmptyState';
import { CATEGORIES } from '../lib/categories';
import api from '../lib/api';

const STEPS = [
  { title: 'Browse categories', text: 'Pick the crafts you love — food, clothing, embroidery, clay and more.' },
  { title: 'Find a vendor', text: 'Read shop profiles, check what they sell, and compare cities and prices.' },
  { title: 'Place your order', text: 'Message the seller directly and get it delivered or pick it up nearby.' },
];

const Home = () => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const { data } = await api.get('/api/recommendations');
        setVendors(data.vendors);
        setIsLoading(false);
      } catch (err) {
        console.error(err);
        setIsLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  return (
    <Layout>
      <section className="hero">
        <div className="hero__inner container">
          <span className="hero__eyebrow">Local vendors, nationwide</span>
          <h1 className="hero__title">Find the hidden gems in your city</h1>
          <p className="hero__subtitle">
            Unify connects you with home-based makers, home kitchens and freelancers around the
            corner — people whose shops you would never find in a mall.
          </p>
          <div className="hero__actions">
            <Link to="/explore" className="btn btn--primary btn--lg">
              <span>Explore vendors</span>
            </Link>
            <Link to="/register?role=vendor" className="btn btn--secondary btn--lg">
              <span>Sell on Unify</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section__title">Featured categories</h2>
          <p className="section__subtitle">Six kinds of small businesses, one place to discover them.</p>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <Link
              key={category.value}
              to={`/explore?category=${category.value}`}
              className="card category-card"
            >
              <span className="category-card__icon" aria-hidden="true">
                {category.emoji}
              </span>
              <span className="category-card__name">{category.label}</span>
              <span className="category-card__hint">Browse vendors</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section__title">Top vendors right now</h2>
          <p className="section__subtitle">The shops buyers keep coming back to.</p>
        </div>
        {!isLoading && vendors.length === 0 ? (
          <EmptyState
            icon="🏪"
            title="No vendors yet"
            subtitle="Shops will appear here as soon as sellers join Unify."
            actionLabel="Explore products"
            onAction={() => navigate('/explore?type=products')}
          />
        ) : (
          <VendorGrid vendors={vendors} isLoading={isLoading} />
        )}
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section__title">How it works</h2>
          <p className="section__subtitle">Three steps from discovery to delivery.</p>
        </div>
        <div className="steps">
          {STEPS.map((step, index) => (
            <div key={step.title} className="card step">
              <span className="step__number">{index + 1}</span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.text}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Home;