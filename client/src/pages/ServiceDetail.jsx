import { Link, Navigate, useParams } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb.jsx';
import InfoCards from '../components/InfoCards.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import Band from '../components/Band.jsx';
import NotFound from './NotFound.jsx';
import useSeo from '../hooks/useSeo.js';
import { assetUrl } from '../api/config.js';

export default function ServiceDetail({ content }) {
  const { id } = useParams();
  const { services, brand, pages } = content;
  if (id === 'photography' || id === 'photography-videography') return <Navigate to="/services/Photo%2C%20Video%20%26%20Reel" replace />;
  const idx = services.findIndex((s) => s.id === id);
  const s = services[idx];
  useSeo(content, 'services', s);
  if (!s) return <NotFound />;

  const d = s.detail;
  const prev = services[(idx - 1 + services.length) % services.length];
  const next = services[(idx + 1) % services.length];
  const others = services.filter((x) => x.id !== s.id).slice(0, 3);
  const quote = `/contact?service=${encodeURIComponent(s.title)}`;
  const serviceText = (value) => value.replaceAll('{service}', s.title);

  return (
    <main>
      <section className="ab-hero sd-hero">
        <div className="ab-hero-copy">
          <Breadcrumb current={s.title} trail={[{ label: 'Services', to: '/services' }]} />
          <span className="sd-kicker rvx">{s.title}</span>
          <h1 className="rvx">{d.headline}</h1>
          <p className="lead rvx">{d.intro}</p>
          <div className="cta rvx">
            <Link className="btn" to={quote}>{serviceText(pages.service.quoteButton)}</Link>
            <Link className="btn ghost" to="/process">{pages.service.processButton}</Link>
          </div>
        </div>
        <figure className="pg-fig ab-hero-fig sd-hero-art rvx">
          <img src={assetUrl(s.image)} alt="" loading="eager" />
          <figcaption className="sd-art-caption">
            <span>REDFOX / {s.title}</span>
            <strong>{d.deliverables?.[0] || s.points?.[0] || s.title}</strong>
          </figcaption>
        </figure>
      </section>

      <section className="sd-quick">
        <ul className="sd-points">
          {s.points.map((pt) => (<li className="rvx" key={pt}>{pt}</li>))}
        </ul>
      </section>

      <InfoCards tag={pages.service.benefitsTag} title={serviceText(pages.service.benefitsTitle)} items={d.benefits} />

      <div className="dark">
        <section className="xc xc-sec sd-deliver">
          <span className="tag">{pages.service.deliverablesTag}</span>
          <h2>{serviceText(pages.service.deliverablesTitle)}</h2>
          <p className="lead">{pages.service.deliverablesLead}</p>
          <ul className="chk sd-list">
            {d.deliverables.map((it) => (<li key={it}>{it}</li>))}
          </ul>
        </section>
      </div>

      <section className="xc xc-sec">
        <span className="tag">{pages.service.stepsTag}</span>
        <h2>{serviceText(pages.service.stepsTitle)}</h2>
        <ol className="sd-steps">
          {d.steps.map((st, i) => (
            <li className="rvx" key={st.title}>
              <span>{i + 1}</span>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <InfoCards tag={pages.service.audienceTag} title={serviceText(pages.service.audienceTitle)} items={d.forWho} variant="chips" />

      <section className="xc xc-sec sd-faq">
        <span className="tag">{pages.service.faqTag}</span>
        <h2>{serviceText(pages.service.faqTitle)}</h2>
        {d.faqs.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <section className="xc xc-sec">
        <span className="tag">{pages.service.otherTag}</span>
        <h2>{pages.service.otherTitle}</h2>
        <div className="svc-grid svc-grid-3">
          {others.map((o) => (<ServiceCard key={o.id} service={o} compact copy={pages.shared} />))}
        </div>
        <nav className="sd-pager" aria-label="More services">
          <Link to={`/services/${prev.id}`}><small>← Previous</small>{prev.title}</Link>
          <Link to="/services" className="sd-all">{pages.home.allServices}</Link>
          <Link to={`/services/${next.id}`}><small>Next →</small>{next.title}</Link>
        </nav>
      </section>

      <Band title={serviceText(pages.band.serviceTitle)} buttonLabel={pages.shared.bandButton} />
    </main>
  );
}
