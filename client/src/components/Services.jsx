import { useRef } from 'react';
import { Link } from 'react-router-dom';
import useDragScroll from '../hooks/useDragScroll.js';
import { assetUrl } from '../api/config.js';

/** Home page service carousel. */
export default function Services({ services, copy = {} }) {
  const scrollRef = useRef(null);
  const { dragging, scrollByStep } = useDragScroll(scrollRef);

  return (
    <section id="services">
      <h2>{copy.servicesTitle}</h2>
      <p className="lead">{copy.servicesLead}</p>
      <div className="arr">
        <button type="button" id="pv" aria-label="Previous service" onClick={() => scrollByStep(-1)}>←</button>
        <button type="button" id="nx" aria-label="Next service" onClick={() => scrollByStep(1)}>→</button>
      </div>
      <div className={dragging ? 'scr dg' : 'scr'} id="scr" ref={scrollRef}>
        {services.map((s) => (
          <div className="sc" key={s.id}>
            <div className="sc-visual" aria-hidden="true">
              <img src={assetUrl(s.image)} alt="" loading="lazy" />
            </div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <Link className="svc-more" to={`/services/${s.id}`}>{copy.serviceLearnMore} <span aria-hidden="true">→</span></Link>
          </div>
        ))}
      </div>
      <div className="cta" style={{ marginTop: 12 }}>
        <Link className="btn ghost" to="/services">{copy.allServices}</Link>
      </div>
    </section>
  );
}
