import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../api/config.js';

/** preview = home page version: 3 tiles, no filter, link to the full Work page. */
const WORK_FILTERS = [
  { key: 'logo-design', label: 'Logo Design', categories: ['brand-naming-logo'] },
  { key: 'brand-design', label: 'Brand Design', categories: ['concept-creative', 'company-profile-content-writing', 'graphics-design-print'] },
  { key: 'digital-branding', label: 'Digital Branding', categories: ['digital-branding-online-marketing'] },
  { key: 'web-design', label: 'Web Design', categories: ['web-development'] },
  { key: 'ecommerce-app-design', label: 'E-commerce & App Design', categories: ['ecommerce-app'] },
];


export default function Work({ filters = [], items, preview = false, heading = true, tag, title, lead }) {
  const availableCategories = new Set(filters.map((item) => item.key));
  const visibleFilters = [
    { key: 'all', label: 'All', categories: [] },
    ...WORK_FILTERS.filter((item) => item.categories.some((category) => availableCategories.has(category))),
  ];
  const [filter, setFilter] = useState('all');
  const activeCategories = visibleFilters.find((item) => item.key === filter)?.categories || [];
  const shown = preview ? items.slice(0, 3) : items;

  return (
    <section id="work">
      {heading && (
        <>
          <span className="tag">{tag}</span>
          <h2>{title}</h2>
          <p className="lead">{lead}</p>
        </>
      )}
      {!preview && (
        <div className="fil" id="f">
          {visibleFilters.map((f) => (
            <button key={f.key} type="button" className={filter === f.key ? 'on' : undefined} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
      )}
      <div className="work">
        {shown.map((w) => (
          <div
            key={w.id}
            className={`tile ${w.tone || 't1'}${w.image ? ' has-img' : ''}`}
            style={w.image ? { backgroundImage: `url(${assetUrl(w.image)})` } : undefined}
            hidden={!preview && filter !== 'all' && !activeCategories.includes(w.category)}
          >
            <div>
              <small>{w.kind}</small>
              <h3>{w.title}</h3>
            </div>
          </div>
        ))}
      </div>
      {preview ? (
        <div className="cta" style={{ marginTop: 32 }}>
          <Link className="btn ghost" to="/work">See all work</Link>
        </div>
      ) : (
        <p className="note">Sample concepts for illustration. Ask us for real project examples.</p>
      )}
    </section>
  );
}




