import Hero from '../components/Hero.jsx';
import Marquee from '../components/Marquee.jsx';
import AboutIntro from '../components/AboutIntro.jsx';
import Services from '../components/Services.jsx';
import Why from '../components/Why.jsx';
import Work from '../components/Work.jsx';
import Band from '../components/Band.jsx';
import InfoCards from '../components/InfoCards.jsx';
import FindUs from '../components/FindUs.jsx';
import CtaBand from '../components/CtaBand.jsx';
import VideoShowcase from '../components/VideoShowcase.jsx';
import Reviews from '../components/Reviews.jsx';
import useSeo from '../hooks/useSeo.js';

export default function Home({ content }) {
  useSeo(content, 'home');
  const { brand, services, extra, pages } = content;
  return (
    <main>
      <Hero p={pages.home} />
      <Marquee words={services.map((s) => s.title)} repeat={4} />
      <AboutIntro checklist={content.checklist} stats={content.stats} about={content.about} copy={pages.home} />
      <Services services={services} copy={pages.home} />
      <Why items={content.why} {...pages.why} />
      <InfoCards {...extra.approach} />
      <Work filters={content.workFilters} items={content.work} preview {...pages.work} allButton={pages.shared.seeAllWork} />
      <Reviews whatsapp={brand.whatsapp} copy={pages.home} />
      <VideoShowcase channel={brand.social?.find((item) => item.id === 'youtube')?.url} social={brand.social} media={content.media} copy={pages.home} />
      <InfoCards {...extra.industries} variant="chips" />
      <Band title={pages.band.title} buttonLabel={pages.shared.bandButton} />
      <Marquee words={[pages.home.marqueeLine]} repeat={8} className="mq sun rev" />
      <CtaBand motto={brand.motto} title={pages.cta.title} buttonLabel={pages.shared.ctaButton} />
    </main>
  );
}
