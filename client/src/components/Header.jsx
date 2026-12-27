import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import Logo from './Logo.jsx';

const act = ({ isActive }) => (isActive ? 'act' : undefined);

export default function Header({ brand, services, scrolled, onOpenMenu, menuOpen, copy = {} }) {
  const location = useLocation();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [dismissedUntilLeave, setDismissedUntilLeave] = useState(false);
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    setServicesOpen(false);
    setDismissedUntilLeave(true);
  }, [location.pathname]);

  return (
    <header className={scrolled ? 'sh' : undefined}>
      <Logo brand={brand} />
      <nav className="tabs" aria-label="Main">
        <NavLink to="/" end className={act}>{copy.navHome}</NavLink>
        <NavLink to="/about" className={act}>{copy.navAbout}</NavLink>
        <div
          className={`dd${servicesOpen ? ' dd-open' : ''}`}
          onMouseEnter={() => { if (!dismissedUntilLeave) setServicesOpen(true); }}
          onMouseLeave={() => { setDismissedUntilLeave(false); setServicesOpen(false); }}
          onFocus={() => { if (!dismissedUntilLeave) setServicesOpen(true); }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setServicesOpen(false); }}
        >
          <NavLink to="/services" className={act}>{copy.navServices} ▾</NavLink>
          <div className="menu">
            {services.map((s) => (
              <Link key={s.id} to={`/services/${s.id}`} onClick={() => { setServicesOpen(false); setDismissedUntilLeave(true); }}>{s.title}</Link>
            ))}
            <Link className="menu-all" to="/services" onClick={() => { setServicesOpen(false); setDismissedUntilLeave(true); }}>{copy.navMenuAll}</Link>
          </div>
        </div>
        <NavLink to="/work" className={act}>{copy.navWork}</NavLink>
        <NavLink to="/process" className={act}>{copy.navProcess}</NavLink>
        <NavLink to="/faq" className={act}>{copy.navFaq}</NavLink>
        <NavLink to="/contact" className={act}>{copy.navContact}</NavLink>
        <NavLink to="/blog" className={act}>{copy.navBlog}</NavLink>
      </nav>
      <div className="right">
        <Link className="btn" to="/contact">{copy.getQuote}</Link>
        <button className="burger" id="open" type="button" aria-label={copy.navOpen} aria-expanded={menuOpen} onClick={onOpenMenu}>
          <i />{copy.navMenu}
        </button>
      </div>
    </header>
  );
}
