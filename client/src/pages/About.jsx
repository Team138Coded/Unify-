import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Reveal from '../components/ui/Reveal';

const VALUES = [
  {
    title: 'Zero Middleman Markup',
    text: 'Makers set their own PKR prices and keep them. Unify is built for discovery, not for taking a cut out of someone’s kitchen table.',
  },
  {
    title: 'Verified Local Crafts',
    text: 'Every shop is tied to a real person, a real city and a category. You know who made it before you ever send a message.',
  },
  {
    title: 'Fair PKR Pricing',
    text: 'Prices are listed in rupees, not converted or quietly inflated. What you see is what the maker asked for.',
  },
];

const About = () => (
  <Layout>
    <div className="about">
      <section className="about-hero">
        <div className="about-hero__decor" aria-hidden="true">
          <svg viewBox="0 0 420 420" fill="none">
            <path d="M30 400V190a180 180 0 0 1 360 0v210" stroke="currentColor" strokeWidth="1.4" />
            <path d="M110 400V200a100 100 0 0 1 200 0v200" stroke="currentColor" strokeWidth="1.2" />
            <path d="M30 70h360" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>

        <div className="container about-hero__grid">
          <div className="about-hero__copy">
            <span className="hero__eyebrow">Our story</span>
            <h1 className="about-hero__title">
              The market was always here. <span>It just wasn’t online.</span>
            </h1>
            <p className="about-hero__lede">
              Pakistan is full of extraordinary makers working from home kitchens, spare bedrooms and
              small studios. Their customers usually find them by luck — a cousin’s recommendation, an
              Instagram DM, a stall at a weekend exhibition. Unify exists to make that discovery
              deliberate.
            </p>
            <div className="about-hero__actions">
              <Link to="/explore" className="btn btn--primary btn--lg">
                <span>Explore the market</span>
              </Link>
              <Link to="/register?role=vendor" className="btn btn--secondary btn--lg">
                <span>Open your shop</span>
              </Link>
            </div>
          </div>

          <aside className="about-note">
            <span className="about-note__label">The gap we close</span>
            <p className="about-note__text">
              Pakistan’s home-based economy runs on word of mouth. Great work stays hidden because
              there is no shared place to browse it, compare it and trust it.
            </p>
            <dl className="about-stats">
              <div>
                <dt>Categories</dt>
                <dd>06</dd>
              </div>
              <div>
                <dt>Cities served</dt>
                <dd>05</dd>
              </div>
              <div>
                <dt>Middleman markup</dt>
                <dd>0%</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="about-story">
        <div className="container about-story__grid">
          <Reveal className="about-story__lead">
            <span className="band__eyebrow band__eyebrow--dark">Why Unify</span>
            <h2 className="about-story__title">
              A storefront for the people who make things at home.
            </h2>
          </Reveal>
          <div className="about-story__body">
            <Reveal as="p" delay={60}>
              Most marketplaces are built for warehouses and bulk sellers. The people we kept meeting
              were different: a home cook in Wah Cantt with a waiting list, an embroiderer in Lahore
              whose work travels by WhatsApp photo, a clay artist in Multan who has never had a product
              page. They did not need a logistics giant. They needed a front door.
            </Reveal>
            <Reveal as="p" delay={120}>
              Unify gives every maker a clean, honest storefront: a shop name, a city, a category, a
              description and products priced in PKR. Buyers can browse by craft or city, read who is
              behind the work, and start a conversation directly. No layers, no invented commissions,
              no pretending the seller is a brand.
            </Reveal>
            <Reveal as="p" delay={180}>
              We are starting with six categories and five cities, and growing deliberately. The goal
              is not to list everything. It is to make the local market legible — so the next hidden
              gem is one search away instead of one lucky introduction away.
            </Reveal>
          </div>
        </div>
      </section>

      <section className="about-values">
        <div className="container">
          <Reveal className="section__head">
            <span className="band__eyebrow band__eyebrow--dark">What we stand for</span>
            <h2 className="section__title">Three values, every order.</h2>
            <p className="section__subtitle">
              Simple rules that keep the marketplace honest for buyers and makers alike.
            </p>
          </Reveal>

          <div className="value-grid">
            {VALUES.map((value, index) => (
              <Reveal key={value.title} className="value-card" delay={index * 80}>
                <span className="value-card__index">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="value-card__title">{value.title}</h3>
                <p className="value-card__text">{value.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="container about-cta__inner">
          <Reveal className="about-cta__copy">
            <span className="band__eyebrow">Join the market</span>
            <h2 className="about-cta__title">Shop local, or become the local find.</h2>
            <p className="about-cta__text">
              Browse makers near you, or open a storefront for the work you already do from home.
            </p>
          </Reveal>
          <Reveal className="about-cta__actions" delay={120}>
            <Link to="/register?role=buyer" className="btn btn--light btn--lg">
              <span>Join as a buyer</span>
            </Link>
            <Link to="/register?role=vendor" className="btn btn--outline-light btn--lg">
              <span>Join as a vendor</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  </Layout>
);

export default About;
