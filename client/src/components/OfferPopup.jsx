import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../api/config.js';

export default function OfferPopup({ items = [] }) {
  const [popup, setPopup] = useState(null);
  const [dismissedCount, setDismissedCount] = useState(0);
  const shown = useRef(new Set());
  useEffect(() => {
    const now = Date.now();
    const eligible = items.find((item) => {
      if (!item.active || shown.current.has(item.id) || (item.startsAt && Date.parse(item.startsAt) > now) || (item.endsAt && Date.parse(item.endsAt) <= now)) return false;
      try { if (sessionStorage.getItem(`rf-popup-${item.id}`)) return false; } catch { /* storage may be blocked */ }
      return true;
    });
    if (!eligible) return;
    const timer = window.setTimeout(() => setPopup(eligible), 1200);
    return () => window.clearTimeout(timer);
  }, [items, dismissedCount]);

  useEffect(() => {
    if (!popup) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [popup]);

  function close() {
    if (!popup) return;
    shown.current.add(popup.id);
    try { sessionStorage.setItem(`rf-popup-${popup.id}`, '1'); } catch { /* storage may be blocked */ }
    setPopup(null);
    setDismissedCount((count) => count + 1);
  }
  if (!popup) return null;
  const action = popup.buttonUrl?.startsWith('/')
    ? <Link className="btn" to={popup.buttonUrl} onClick={close}>{popup.buttonText || 'Learn more'}</Link>
    : popup.buttonUrl
      ? <a className="btn" href={popup.buttonUrl} target="_blank" rel="noreferrer" onClick={close}>{popup.buttonText || 'Learn more'}</a>
      : null;
  return (
    <div className="offer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section className="offer-popup" role="dialog" aria-modal="true" aria-labelledby="offer-title">
        <button className="offer-close" type="button" onClick={close} aria-label="Close offer">×</button>
        {popup.image && <img src={assetUrl(popup.image)} alt="" />}
        <div className="offer-copy"><span className="tag">Special offer</span><h2 id="offer-title">{popup.title}</h2>
          {popup.body && <p>{popup.body}</p>}{action}
        </div>
      </section>
    </div>
  );
}
