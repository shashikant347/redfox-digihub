import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';

const act = ({ isActive }) => (isActive ? 'act' : undefined);

export default function Header({ brand, services, scrolled, onOpenMenu, menuOpen, copy = {} }) {
  return (
    <header className={scrolled ? 'sh' : undefined}>
      <Logo brand={brand} />
      <nav className="tabs" aria-label="Main">
        <NavLink to="/" end className={act}>{copy.navHome}</NavLink>
        <NavLink to="/about" className={act}>{copy.navAbout}</NavLink>
        <div className="dd">
          <NavLink to="/services" className={act}>{copy.navServices} ▾</NavLink>
          <div className="menu">
            {services.map((s) => (
              <Link key={s.id} to={`/services/${s.id}`}>{s.title}</Link>
            ))}
            <Link className="menu-all" to="/services">{copy.navMenuAll}</Link>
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
