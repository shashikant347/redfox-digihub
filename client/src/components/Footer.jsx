import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import SocialLinks from './SocialLinks.jsx';

export default function Footer({ brand, services, copy = {} }) {
  return (
    <footer>
      <div className="in">
        <div className="cols">
          <div>
            <Logo brand={brand} light />
            <p style={{ marginTop: 16 }}>{copy.description}</p>
          </div>
          <div>
            <h4>{copy.pagesTitle}</h4>
            <Link to="/">{copy.navHome}</Link>
            <Link to="/about">{copy.navAbout}</Link>
            <Link to="/work">{copy.navOurWork}</Link>
            <Link to="/process">{copy.navProcess}</Link>
            <Link to="/faq">{copy.navFaq}</Link>
            <Link to="/contact">{copy.navContact}</Link>
            <Link to="/blog">{copy.navBlog}</Link>
          </div>
          <div>
            <h4>{copy.servicesTitle}</h4>
            {services.map((s) => (
              <Link key={s.id} to={`/services/${s.id}`}>{s.title}</Link>
            ))}
          </div>
          <div>
            <h4>{copy.contactTitle}</h4>
            <p><a href={brand.phoneHref}>{brand.phone}</a></p>
            <p>{brand.website}</p>
            <p>{brand.email}</p>
            <p><small>Registered Office:</small><br /><a href={brand.mapUrl} target="_blank" rel="noopener noreferrer">{brand.address}</a></p>
            {brand.branchAddress && <p><small>Branch Office</small><br />{brand.branchAddress}</p>}
            <h4 style={{ marginTop: 18 }}>{copy.followTitle}</h4>
            <SocialLinks social={brand.social} />
          </div>
        </div>
        <div className="copy">© {brand.name} Advertising &amp; Marketing · {brand.motto}</div>
      </div>
    </footer>
  );
}



