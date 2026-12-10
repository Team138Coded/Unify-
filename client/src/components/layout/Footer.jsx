import { Link } from 'react-router-dom';
import Brand from './Brand';

const CURRENT_YEAR = new Date().getFullYear();

const MARKETPLACE_LINKS = [
  { label: 'Explore Vendors', to: '/explore' },
  { label: 'Browse Products', to: '/explore?type=products' },
  { label: 'Open a Shop', to: '/register?role=vendor' },
];

const COMPANY_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Contact & FAQ', to: '/contact' },
  { label: 'How It Works', to: '/#how-it-works' },
];

const CITIES = ['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Multan'];

const Footer = () => (
  <footer className="footer">
    <div className="footer__inner container">
      <div className="footer__brand-col">
        <Link to="/" className="footer__brand" aria-label="Unify home">
          <Brand size="sm" />
        </Link>
        <p className="footer__mission">
          Unify is a discovery-first market for Pakistan&apos;s home-based makers — home kitchens,
          embroiderers, clay studios, tailors and freelancers. Buy directly from the people who make
          it, in fair PKR prices.
        </p>
        <p className="footer__stamp">Made for local. Built with care.</p>
      </div>

      <nav className="footer__col" aria-label="Marketplace">
        <h2 className="footer__heading">Marketplace</h2>
        <ul className="footer__list">
          {MARKETPLACE_LINKS.map((item) => (
            <li key={item.label}>
              <Link to={item.to} className="footer__link">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="footer__col" aria-label="Company">
        <h2 className="footer__heading">Company</h2>
        <ul className="footer__list">
          {COMPANY_LINKS.map((item) => (
            <li key={item.label}>
              <Link to={item.to} className="footer__link">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="footer__col">
        <h2 className="footer__heading">Cities served</h2>
        <ul className="footer__list footer__list--cities">
          {CITIES.map((city) => (
            <li key={city} className="footer__city">
              <span className="footer__city-dot" aria-hidden="true" />
              {city}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div className="footer__bar">
      <div className="footer__bar-inner container">
        <p className="footer__copy">© {CURRENT_YEAR} Unify. All rights reserved.</p>
        <p className="footer__note">Local vendors, nationwide delivery.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
