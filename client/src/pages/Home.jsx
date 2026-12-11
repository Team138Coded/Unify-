import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import VendorGrid from '../components/vendor/VendorGrid';
import ProductCard from '../components/product/ProductCard';
import ProductCardSkeleton from '../components/product/ProductCardSkeleton';
import EmptyState from '../components/ui/EmptyState';
import Reveal from '../components/ui/Reveal';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import useProducts from '../hooks/useProducts';
import api from '../lib/api';

const CATEGORY_MEDIA = {
  food: { image: '/categories/food.jpg', cue: 'Home kitchens, tiffin and fresh bakes' },
  clothing: { image: '/categories/clothing.jpg', cue: 'Stitched, altered and made to order' },
  embroidery: { image: '/categories/embroidery.jpg', cue: 'Hand-stitched kurtis and dupattas' },
  clay: { image: '/categories/clay.jpg', cue: 'Terracotta, stoneware and planters' },
  freelance: { image: '/categories/freelance.jpg', cue: 'Logos, branding and social kits' },
  crafts: { image: '/categories/crafts.jpg', cue: 'Beads, brass and handmade gifts' },
};

const StepIcon = ({ name }) => {
  if (name === 'browse') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 9h16l-1.4 9.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 9Z" />
        <path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2" />
      </svg>
    );
  }
  if (name === 'talk') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20 12.5c0 3.6-3.6 6.5-8 6.5a9.6 9.6 0 0 1-2.6-.35L5 21l1.1-3.6A6.2 6.2 0 0 1 4 12.5C4 8.9 7.6 6 12 6s8 2.9 8 6.5Z" />
        <path d="M8.5 12.5h7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3.5 10.5 12 4l8.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19v-8.5Z" />
      <path d="M9.5 20.5v-6h5v6" />
    </svg>
  );
};

const STEPS = [
  {
    icon: 'browse',
    title: 'Wander the neighbourhood',
    text: 'Skim real shops from home kitchens, sewing rooms and small studios near you.',
  },
  {
    icon: 'talk',
    title: 'Talk to the maker',
    text: 'Ask about fabric, spice level or delivery. You message the person who made it.',
  },
  {
    icon: 'home',
    title: 'Get it to your door',
    text: 'Pick up nearby or have it delivered. Pay the price you agreed on, in PKR.',
  },
];

const TICKER_ITEMS = [
  'Home-Cooked Food',
  'Hand Embroidery',
  'Terracotta Clay',
  'Bespoke Clothing',
  'Local Freelancers',
  'Handmade Crafts',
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

const TickerGroup = ({ hidden = false }) => (
  <div className="craft-ticker__group" aria-hidden={hidden || undefined}>
    {TICKER_ITEMS.map((item) => (
      <span className="craft-ticker__item" key={item}>
        {item}
      </span>
    ))}
  </div>
);

const Home = () => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const tickerRef = useRef(null);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const { products, isLoading: productsLoading } = useProducts({ limit: 4 });

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const { data } = await api.get('/recommendations');
        setVendors(data.vendors);
        setIsLoading(false);
      } catch (err) {
        console.error(err);
        setIsLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  // Deep links such as /#how-it-works are not auto-scrolled by the router.
  useEffect(() => {
    if (window.location.hash !== '#how-it-works') return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // The fixed backdrop and the storefront panel drift at different depths.
  // A capturing document listener catches the scroll even when the wheel acts
  // on html or body instead of window.
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      if (backdropRef.current) {
        backdropRef.current.style.transform = `translate3d(0, ${-scrollTop * 0.22}px, 0)`;
      }
      if (panelRef.current) {
        panelRef.current.style.transform = `translate3d(0, ${-scrollTop * 0.12}px, 0)`;
      }
    };

    onScroll();
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, []);

  // One requestAnimationFrame loop drives the scroll-linked backdrop colour and
  // the velocity-reactive craft ticker.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const track = tickerRef.current;

    const paintScroll = () => {
      const rect = root.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const progress = span > 0 ? Math.min(Math.max(-rect.top / span, 0), 1) : 1;
      root.style.backgroundColor = backdropColor(progress);
      root.style.setProperty('--scroll-y', String(Number(window.scrollY.toFixed(1))));
      root.style.setProperty('--scroll-progress', progress.toFixed(4));
    };

    if (reduceMotion) {
      const onScroll = () => paintScroll();
      paintScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }

    let frame = 0;
    let lastScroll = window.scrollY;
    let velocity = 0;
    let offset = 0;

    const render = () => {
      const scrollY = window.scrollY;

      paintScroll();

      if (track) {
        const delta = scrollY - lastScroll;
        velocity += (delta - velocity) * 0.12;
        lastScroll = scrollY;

        // Base drift plus a damped kick from scroll velocity.
        offset += 0.42 + Math.min(Math.abs(velocity) * 0.6, 7);
        const half = track.scrollWidth / 2;
        if (half > 0) offset %= half;
        track.style.transform = `translate3d(${-offset.toFixed(1)}px, 0, 0)`;
      }

      frame = window.requestAnimationFrame(render);
    };

    frame = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const liveVendor = vendors[0] ?? null;

  return (
    <Layout>
      <div className="home-scroll" ref={scrollRef}>
        <div className="home-backdrop" aria-hidden="true">
          <svg
            ref={backdropRef}
            className="home-backdrop__art"
            viewBox="0 0 1440 1600"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <defs>
              <radialGradient id="home-backdrop-glow" cx="50%" cy="16%" r="72%">
                <stop offset="0%" stopColor="#E8B954" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#E5B85C" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#FAF9F6" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1440" height="1600" fill="url(#home-backdrop-glow)" />
            <g stroke="#14452B" strokeOpacity="0.1" strokeWidth="1.4">
              <path d="M370 1600V700a350 350 0 0 1 700 0v900" />
              <path d="M470 1600V720a250 250 0 0 1 500 0v880" />
              <path d="M570 1600V740a150 150 0 0 1 300 0v860" />
              <path d="M670 1600V760a50 50 0 0 1 100 0v840" />
            </g>
            <g stroke="#E5B85C" strokeOpacity="0.28" strokeWidth="1.2">
              <path d="M60 1560V1180a160 160 0 0 1 320 0v380" />
              <path d="M1120 1560V1200a160 160 0 0 1 320 0v360" />
            </g>
          </svg>
        </div>

        <section className="home-hero">
          <div className="home-hero__accents" aria-hidden="true">
            <svg className="accent accent--arch" viewBox="0 0 400 400" fill="none">
              <path d="M30 380V180a170 170 0 0 1 340 0v200" stroke="currentColor" strokeWidth="1.5" />
              <path d="M100 380V190a100 100 0 0 1 200 0v190" stroke="currentColor" strokeWidth="1.5" />
              <path d="M30 60h340" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <svg className="accent accent--stripes" viewBox="0 0 96 300" fill="none">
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

            <div className="home-hero__visual">
              <aside ref={panelRef} className="market-panel" aria-label="A storefront awning">
                <div className="market-panel__art">
                  <svg viewBox="0 0 320 280" role="img" aria-label="A striped awning set inside an arch">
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
                    <g>
                      <path d="M52 84h216l18 52H34z" fill="var(--color-accent)" />
                      <path
                        d="M98 84l-8 52M160 84v52M222 84l8 52"
                        stroke="var(--color-bg-sage)"
                        strokeWidth="7"
                      />
                    </g>
                    <g>
                      {[0, 1, 2, 3, 4, 5, 6, 7].map((scallop) => (
                        <circle
                          key={scallop}
                          cx={44 + scallop * 33}
                          cy="136"
                          r="16"
                          fill="var(--color-accent)"
                        />
                      ))}
                    </g>
                    <g>
                      <path d="M34 244h252" stroke="var(--color-primary)" strokeWidth="2" />
                      <circle cx="160" cy="212" r="3" fill="var(--color-accent)" />
                    </g>
                  </svg>
                </div>
                <div className="market-panel__foot">
                  <div className="market-panel__stat">
                    <span>Made by</span>
                    <strong>Home makers</strong>
                  </div>
                  <div className="market-panel__stat">
                    <span>Open</span>
                    <strong>Every day</strong>
                  </div>
                </div>
              </aside>

              {liveVendor && (
                <Link to={`/vendor/${liveVendor._id}`} className="hero-vendor-card">
                  <span className="hero-vendor-card__thumb">
                    {liveVendor.coverImage ? (
                      <img
                        src={liveVendor.coverImage}
                        alt={liveVendor.shopName}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="hero-vendor-card__fallback">
                        {categoryLabel(liveVendor.category)}
                      </span>
                    )}
                  </span>
                  <span className="hero-vendor-card__body">
                    <span className="hero-vendor-card__label">
                      <span className="hero-vendor-card__pulse" aria-hidden="true" />
                      Open today
                    </span>
                    <strong className="hero-vendor-card__name">{liveVendor.shopName}</strong>
                    <span className="hero-vendor-card__meta">
                      {liveVendor.city} · {categoryLabel(liveVendor.category)}
                    </span>
                  </span>
                  <span className="hero-vendor-card__arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              )}
            </div>
          </div>
        </section>

        <div className="awning-divider" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, index) => (
            <span className="awning-divider__scallop" key={index} />
          ))}
        </div>

        <div className="craft-ticker" aria-label="What people make on Unify">
          <div className="craft-ticker__track" ref={tickerRef}>
            <TickerGroup />
            <TickerGroup hidden />
          </div>
        </div>

        <section className="home-section home-section--categories">
          <div className="container">
            <Reveal className="section__head">
              <h2 className="section__title">What people make around you</h2>
              <p className="section__subtitle">
                Six kinds of small business, each run by a real person. Pick the one you need.
              </p>
            </Reveal>
            <div className="category-grid">
              {CATEGORIES.map((category, index) => {
                const media = CATEGORY_MEDIA[category.value];
                return (
                  <Reveal
                    as={Link}
                    key={category.value}
                    to={`/explore?category=${category.value}`}
                    className="category-card"
                    delay={index * 60}
                  >
                    <span className="category-card__media">
                      <img
                        className="category-card__img"
                        src={media.image}
                        alt=""
                        loading="lazy"
                        width="800"
                        height="600"
                      />
                    </span>
                    <span className="category-card__body">
                      <span className="category-card__name">{category.label}</span>
                      <span className="category-card__cue">{media.cue}</span>
                      <span className="category-card__hint">Browse vendors</span>
                    </span>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <Reveal className="section__head section__head--row">
              <div className="section__head-copy">
                <h2 className="section__title">Featured vendors</h2>
                <p className="section__subtitle">The shops buyers keep coming back to.</p>
              </div>
              <Link to="/explore" className="section__link">
                View all vendors
              </Link>
            </Reveal>
            {!isLoading && vendors.length === 0 ? (
              <EmptyState
                title="No vendors yet"
                subtitle="Shops will appear here as soon as sellers join Unify."
                actionLabel="Explore products"
                onAction={() => navigate('/explore?type=products')}
              />
            ) : (
              <VendorGrid vendors={vendors} isLoading={isLoading} reveal />
            )}

            <div className="fresh-strip">
              <div className="fresh-strip__head">
                <div className="fresh-strip__copy">
                  <h3 className="fresh-strip__title">Fresh from local kitchens &amp; studios</h3>
                  <p className="fresh-strip__subtitle">
                    Newly listed items from makers near you, priced in PKR.
                  </p>
                </div>
                <Link to="/explore?type=products" className="section__link">
                  See all products
                </Link>
              </div>
              <div className="fresh-strip__grid">
                {productsLoading
                  ? Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)
                  : products
                      .slice(0, 4)
                      .map((product) => <ProductCard key={product._id} product={product} />)}
              </div>
            </div>
          </div>
        </section>

        <section className="home-band home-band--forest" id="how-it-works">
          <div className="home-band__decor" aria-hidden="true">
            <svg viewBox="0 0 400 400" fill="none">
              <path d="M30 400V180a170 170 0 0 1 340 0v220" stroke="currentColor" strokeWidth="1.4" />
              <path d="M105 400V195a95 95 0 0 1 190 0v205" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
          <div className="container">
            <Reveal className="section__head section__head--forest">
              <span className="band__eyebrow">The Unify way</span>
              <h2 className="section__title">How it works</h2>
              <p className="section__subtitle">
                Three small steps, the same way you would shop at a weekend market.
              </p>
            </Reveal>
            <div className="steps steps--forest">
              {STEPS.map((step, index) => (
                <Reveal key={step.title} className="step step--forest" delay={index * 90}>
                  <span className="step__icon" aria-hidden="true">
                    <StepIcon name={step.icon} />
                  </span>
                  <h3 className="step__title">{step.title}</h3>
                  <p className="step__text">{step.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <Reveal className="home-cta">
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
            </Reveal>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Home;
