import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import VendorGrid from '../components/vendor/VendorGrid';
import AmbientDots from '../components/ui/AmbientDots';
import EmptyState from '../components/ui/EmptyState';
import Reveal from '../components/ui/Reveal';
import { CATEGORIES } from '../lib/categories';
import api from '../lib/api';

const STEPS = [
  { title: 'Browse categories', text: 'Pick the crafts you love — food, clothing, embroidery, clay and more.' },
  { title: 'Find a vendor', text: 'Read shop profiles, check what they sell, and compare cities and prices.' },
  { title: 'Place your order', text: 'Message the seller directly and get it delivered or pick it up nearby.' },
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

  // The fixed architectural backdrop and the market panel drift at different
  // depths. A capturing document listener catches the scroll even when the
  // wheel acts on html or body instead of window.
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

    // Publish the scroll position as CSS custom properties. The backdrop, the
    // hero accents, the band decor and the speckle field all read these values,
    // so their parallax runs in CSS instead of a per-element JS write.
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
            <g stroke="#CFC0A4" strokeOpacity="0.3" strokeWidth="1">
              {[160, 320, 480, 640, 800, 960, 1120, 1280].map((x) => (
                <path key={`v-${x}`} d={`M${x} 0v1600`} />
              ))}
              {[120, 400, 680, 960, 1240, 1520].map((y) => (
                <path key={`h-${y}`} d={`M0 ${y}h1440`} />
              ))}
            </g>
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

        <AmbientDots />

        <section className="home-hero">
          <div className="home-hero__accents" aria-hidden="true">
            <svg
              className="accent accent--arch"
              viewBox="0 0 400 400"
              fill="none"
            >
              <path d="M30 380V180a170 170 0 0 1 340 0v200" stroke="currentColor" strokeWidth="1.5" />
              <path d="M100 380V190a100 100 0 0 1 200 0v190" stroke="currentColor" strokeWidth="1.5" />
              <path d="M30 60h340" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <svg
              className="accent accent--stripes"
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
            <span className="accent accent--rule" />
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
              <aside ref={panelRef} className="market-panel" aria-label="Unify market">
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
                    <span>Vendors</span>
                    <strong>Local &amp; independent</strong>
                  </div>
                  <div className="market-panel__stat">
                    <span>Open</span>
                    <strong>Every day</strong>
                  </div>
                </div>
              </aside>

              <div className="hero-live-wrap">
                <Reveal className="hero-live" delay={420}>
                  <span className="hero-live__pulse" aria-hidden="true" />
                  <span className="hero-live__text">
                    <strong>100%</strong> Home-Based Makers
                  </span>
                </Reveal>
              </div>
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
          <div className="craft-decor" aria-hidden="true">
            <svg className="craft-arch" viewBox="0 0 400 400" fill="none">
              <path d="M20 390V180a180 180 0 0 1 360 0v210" stroke="currentColor" strokeWidth="1.4" />
              <path d="M92 390V190a108 108 0 0 1 216 0v200" stroke="currentColor" strokeWidth="1.2" />
              <path d="M162 390V206a38 38 0 0 1 76 0v184" stroke="currentColor" strokeWidth="1" />
              <path d="M20 54h360" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span className="craft-stamp craft-stamp--categories">
              <span>CRFT · 01</span>
              <span>33.77° N · 72.75° E</span>
            </span>
          </div>
          <div className="container">
            <Reveal className="section__head">
              <h2 className="section__title">Featured categories</h2>
              <p className="section__subtitle">
                Six kinds of small businesses, one place to discover them.
              </p>
            </Reveal>
            <div className="category-grid">
              {CATEGORIES.map((category, index) => (
                <Reveal
                  as={Link}
                  key={category.value}
                  to={`/explore?category=${category.value}`}
                  className="category-card"
                  delay={index * 60}
                >
                  <span className="category-card__index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="category-card__name">{category.label}</span>
                  <span className="category-card__hint">Browse vendors</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="container">
            <Reveal className="section__head section__head--row">
              <div className="section__head-copy">
                <h2 className="section__title">Top vendors right now</h2>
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
          </div>
        </section>

        <section className="home-band home-band--forest" id="how-it-works">
          <div className="home-band__decor" aria-hidden="true">
            <svg viewBox="0 0 400 400" fill="none">
              <path d="M30 400V180a170 170 0 0 1 340 0v220" stroke="currentColor" strokeWidth="1.4" />
              <path d="M105 400V195a95 95 0 0 1 190 0v205" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
          <span className="craft-stamp craft-stamp--forest">
            <span>EST. 2026</span>
            <span>WAH CANTT · ISLAMABAD</span>
          </span>
          <div className="container">
            <Reveal className="section__head section__head--forest">
              <span className="band__eyebrow">The Unify way</span>
              <h2 className="section__title">How it works</h2>
              <p className="section__subtitle">Three steps from discovery to delivery.</p>
            </Reveal>
            <div className="steps steps--forest">
              {STEPS.map((step, index) => (
                <Reveal key={step.title} className="step step--forest" delay={index * 90}>
                  <span className="step__number">{String(index + 1).padStart(2, '0')}</span>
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
