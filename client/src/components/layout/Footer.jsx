import Brand from './Brand';

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => (
  <footer className="footer">
    <div className="footer__inner container">
      <div>
        <div className="footer__brand">
          <Brand size="sm" />
        </div>
        <p className="footer__tagline">Discover local. Buy local.</p>
      </div>
      <p className="footer__copy">© {CURRENT_YEAR} Unify. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
