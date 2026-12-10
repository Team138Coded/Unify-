import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

// #FAF9F6 → #F3EFE8 → #EAF1EC → #FAF3EE
const BACKDROP_STOPS = [
  [250, 249, 246],
  [243, 239, 232],
  [234, 241, 236],
  [250, 243, 238],
];

const mixChannel = (from, to, t) => Math.round(from + (to - from) * t);

const backdropColor = (progress) => {
  const scaled = progress * (BACKDROP_STOPS.length - 1);
  const index = Math.min(Math.floor(scaled), BACKDROP_STOPS.length - 2);
  const t = scaled - index;
  const from = BACKDROP_STOPS[index];
  const to = BACKDROP_STOPS[index + 1];
  return `rgb(${mixChannel(from[0], to[0], t)}, ${mixChannel(from[1], to[1], t)}, ${mixChannel(from[2], to[2], t)})`;
};

const Home = () => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const scrollRef = useRef(null);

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

  // Scroll-linked backdrop colour plus a lightweight parallax on the geometric accents.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const accents = reduceMotion.matches
      ? []
      : Array.from(root.querySelectorAll('[data-parallax]'));
    let frame = 0;

    const render = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const rect = root.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const progress = span > 0 ? Math.min(Math.max(-rect.top / span, 0), 1) : 1;

      root.style.backgroundColor = backdropColor(progress);

      accents.forEach((node) => {
        const factor = Number(node.dataset.parallax) || 0;
        node.style.transform = `translate3d(0, ${(scrollY * factor).toFixed(1)}px, 0)`;
      });
    };

    const requestRender = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    render();
    window.addEventListener('scroll', requestRender, { passive: true });
    window.addEventListener('resize', requestRender);

    return () => {
      window.removeEventListener('scroll', requestRender);
      window.removeEventListener('resize', requestRender);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <Layout>
      <div className="home-scroll" ref={scrollRef}>
        <section className="home-hero">
          <div className="home-hero__accents" aria-hidden="true">
            <svg
              className="accent accent--arch"
              data-parallax="-0.03"
              viewBox="0 0 400 400"
              fill="none"
            >
              <path d="M30 380V180a170 170 0 0 1 340 0v200" stroke="currentColor" strokeWidth="1.5" />
              <path d="M100 380V190a100 100 0 0 1 200 0v190" stroke="currentColor" strokeWidth="1.5" />
              <path d="M30 60h340" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <svg
              className="accent accent--stripes"
              data-parallax="0.02"
              viewBox="0 0 96 300"
              fill="none"
            >
              {[0, 1, 2, 3].map((stripe) => (
                <rect
                  key={stripe}
                  x={stripe * 24}
                  y="0"
                  width="9"
                  height="300"
                  fill="currentColor"
                />
              ))}
            </svg>
            <span className="accent accent--rule" data-parallax="0.015" />
          </div>

          <div className="home-hero__grid container">
            <div className="home-hero__copy">
              <span className="hero__eyebrow">Local vendors, nationwide</span>
              <h1 className="hero__title">
                Find the <span className="hero__title-accent">hidden gems</span> in your city
              </h1>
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
              <ul className="hero__meta">
                <li>
                  <strong>06</strong> Categories
                </li>
                <li>
                  <strong>PKR</strong> Fair prices
                </li>
                <li>
                  <strong>Local</strong> Makers first
                </li>
              </ul>
            </div>

            <aside className="market-panel" aria-label="Unify market">
              <div className="market-panel__head">
                <span>Market notes — No. 01</span>
                <span className="market-panel__dot" aria-hidden="true" />
              </div>
              <div className="market-panel__art">
                <svg viewBox="0 0 320 280" role="img" aria-label="An awning set inside a geometric arch">
                  <path
                    d="M34 244V132a126 126 0 0 1 252 0v112"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="2"
                  />
                  <path
                    d="M78 244V140a82 82 0 0 1 164 0v104"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="1"
                    opacity="0.45"
                  />
                  <path d="M52 84h216l18 52H34z" fill="var(--color-accent)" />
                  <path
                    d="M98 84l-8 52M160 84v52M222 84l8 52"
                    stroke="var(--color-bg-sage)"
                    strokeWidth="7"
                  />
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((scallop) => (
                    <circle
                      key={scallop}
                      cx={44 + scallop * 33}
                      cy="136"
                      r="16"
                      fill="var(--color-accent)"
                    />
                  ))}
                  <path d="M34 244h252" stroke="var(--color-primary)" strokeWidth="2" />
                  <circle cx="160" cy="212" r="3" fill="var(--color-accent)" />
                </svg>
              </div>
              <div className="market-panel__foot">
                <div className="market-panel__stat">
                  <span>Vendors</span>
                  <strong>Local &amp; independent</strong>
                </div>
                <div className="market-panel__stat">
                  <span>Open</span>
                  <strong>Every day</strong>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <div className="section__head">
              <h2 className="section__title">Featured categories</h2>
              <p className="section__subtitle">
                Six kinds of small businesses, one place to discover them.
              </p>
            </div>
            <div className="category-grid">
              {CATEGORIES.map((category, index) => (
                <Link
                  key={category.value}
                  to={`/explore?category=${category.value}`}
                  className="category-card"
                >
                  <span className="category-card__index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="category-card__name">{category.label}</span>
                  <span className="category-card__hint">Browse vendors</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <div className="section__head section__head--row">
              <div className="section__head-copy">
                <h2 className="section__title">Top vendors right now</h2>
                <p className="section__subtitle">The shops buyers keep coming back to.</p>
              </div>
              <Link to="/explore" className="section__link">
                View all vendors
              </Link>
            </div>
            {!isLoading && vendors.length === 0 ? (
              <EmptyState
                title="No vendors yet"
                subtitle="Shops will appear here as soon as sellers join Unify."
                actionLabel="Explore products"
                onAction={() => navigate('/explore?type=products')}
              />
            ) : (
              <VendorGrid vendors={vendors} isLoading={isLoading} />
            )}
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <div className="section__head">
              <h2 className="section__title">How it works</h2>
              <p className="section__subtitle">Three steps from discovery to delivery.</p>
            </div>
            <div className="steps">
              {STEPS.map((step, index) => (
                <div key={step.title} className="step">
                  <span className="step__number">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="step__title">{step.title}</h3>
                  <p className="step__text">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <div className="home-cta">
              <div className="home-cta__copy">
                <span className="hero__eyebrow">For makers</span>
                <h2 className="home-cta__title">Bring your shop to the market.</h2>
                <p className="home-cta__text">
                  Open a storefront for your kitchen, studio or workshop. Buyers across Pakistan are
                  looking for exactly what you make.
                </p>
              </div>
              <div className="home-cta__actions">
                <Link to="/register?role=vendor" className="btn btn--primary btn--lg">
                  <span>Open your shop</span>
                </Link>
                <Link to="/explore" className="btn btn--ghost btn--lg">
                  <span>Browse vendors</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Home;
