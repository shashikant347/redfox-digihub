import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Drawer({ services, open, onClose, copy = {} }) {
  useEffect(() => {
    document.body.classList.toggle('open', open);
    return () => document.body.classList.remove('open');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div className="scrim" id="scrim" onClick={onClose} />
      <aside className="drawer" id="drawer" aria-label="Site menu" aria-hidden={!open}>
        <button className="close close-icon" id="close" type="button" onClick={onClose} aria-label={copy.navClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <h4>{copy.navWelcome}</h4>
        <Link to="/" onClick={onClose}>{copy.navHome}</Link>
        <Link to="/about" onClick={onClose}>{copy.navAbout}</Link>
        <Link to="/services" onClick={onClose}>{copy.navServices}</Link>
        <Link to="/work" onClick={onClose}>{copy.navOurWork}</Link>
        <Link to="/process" onClick={onClose}>{copy.navProcess}</Link>
        <Link to="/faq" onClick={onClose}>{copy.navFaq}</Link>
        <Link to="/contact" onClick={onClose}>{copy.navContact}</Link>
        <Link to="/blog" onClick={onClose}>{copy.navBlog}</Link>
        <h4>{copy.navServices}</h4>
        {services.map((s) => (
          <Link key={s.id} className="s" to={`/services/${s.id}`} onClick={onClose}>{s.title}</Link>
        ))}
        <Link className="btn" to="/contact" onClick={onClose}>{copy.getQuote}</Link>
      </aside>
    </>
  );
}
