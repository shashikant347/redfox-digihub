import { Link } from 'react-router-dom';

export default function FindUs({ brand, cta = true, copy = {} }) {
  return (
    <section className="xc find">
      <div className="find-box rvx">
        <div>
          <span className="tag">{copy.findTag}</span>
          <h2>{copy.findTitle}</h2>
          <p className="lead">{copy.findLead}</p>
          <div className="cta">
            <a className="btn" href={brand.mapUrl} target="_blank" rel="noopener noreferrer">{copy.openMaps}</a>
            {cta && <Link className="btn ghost" to="/contact">{copy.sendMessage}</Link>}
          </div>
        </div>
        <address>
          <b>{brand.name} {brand.tagline}</b>
          <b>Registered Office:</b>
          <span>{brand.address}</span>
          {brand.branchAddress && <><b>Branch Office</b><span>{brand.branchAddress}</span></>}
          <a href={brand.phoneHref}>{brand.phone}</a>
          <span>{brand.email}</span>
          <span>{brand.website}</span>
        </address>
      </div>
    </section>
  );
}
