import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Brand from './Brand';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="navbar">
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
    </header>
  );
};

export default Navbar;
