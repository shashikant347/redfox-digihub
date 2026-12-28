import PageHead from '../components/PageHead.jsx';
import Process from '../components/Process.jsx';
import InfoCards from '../components/InfoCards.jsx';
import FindUs from '../components/FindUs.jsx';
import CtaBand from '../components/CtaBand.jsx';
import useSeo from '../hooks/useSeo.js';
import { assetUrl } from '../api/config.js';

export default function ProcessPage({ content }) {
  useSeo(content, 'process');
  const { images, process, brand, pages } = content;
  return (
    <main>
      <PageHead crumb="Process" title={pages.process.title} lead={pages.process.lead} />
      <div className="pg-split">
        <Process steps={process} heading={false} copy={pages.process} />
        <figure className="pg-fig pg-fig-side rvx">
          <img src={assetUrl(images.process.src)} alt={images.process.alt} loading="lazy" />
        </figure>
      </div>
      <div className="pg-need">
        <figure className="pg-need-art"><img src="/images/need-from-you.svg" alt="Creative brief checklist illustration" loading="lazy" /></figure>
        <InfoCards {...content.extra.needFromYou} variant="checks" />
      </div>
      <InfoCards {...content.extra.included} dark />
      <CtaBand motto={brand.motto} title={pages.cta.title} buttonLabel={pages.shared.ctaButton} />
    </main>
  );
}
