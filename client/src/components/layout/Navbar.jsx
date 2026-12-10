import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Brand from './Brand';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  // One rAF-throttled scroll listener drives both the glass state and the
  // 2px reading-progress line pinned to the bottom of the sticky bar.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(Math.max(scrollY / scrollable, 0), 1) : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      setScrolled(scrollY > 40);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`.trim()}>
      <div className="navbar__inner container">
        <Link to="/" className="navbar__logo" onClick={closeMenu} aria-label="Unify home">
          <Brand />
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>

        <nav className={`navbar__links ${open ? 'navbar__links--open' : ''}`.trim()}>
          <NavLink
            to="/explore"
            className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()}
            onClick={closeMenu}
          >
            Explore
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()}
            onClick={closeMenu}
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()}
            onClick={closeMenu}
          >
            Contact
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()}
                onClick={closeMenu}
              >
                Dashboard
              </NavLink>
              <span className="navbar__user">Hi, {user?.name?.split(' ')[0] || 'there'}</span>
              <button type="button" className="navbar__logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="navbar__link" onClick={closeMenu}>
                Login
              </NavLink>
              <Link to="/register" className="btn btn--primary btn--sm" onClick={closeMenu}>
                <span>Register</span>
              </Link>
            </>
          )}
        </nav>
      </div>
      <span className="navbar__progress" ref={progressRef} aria-hidden="true" />
    </header>
  );
};

export default Navbar;
