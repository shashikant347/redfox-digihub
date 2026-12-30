import fs from 'node:fs/promises';
import { config } from '../config.js';
import { Service, WorkItem, Setting } from '../models/index.js';
import { buildPages, buildSeo, SEO_PAGES, DEFAULT_MEDIA, defaultPageValues, defaultSeoValue } from './pageDefaults.js';

let cache = null;
let cacheAt = 0;
const LEGACY_BLOG = [
  { id: 'a-memorable-brand-is-more-than-a-logo', category: 'Branding', title: 'A memorable brand is more than a logo', summary: 'The small choices that help a business look consistent, feel distinct and earn trust at every touchpoint.', body: '', date: '', image: '', published: true },
  { id: 'what-makes-a-business-website-work-hard', category: 'Websites', title: 'What makes a business website work hard?', summary: 'A practical look at clear messaging, useful structure and the details that help visitors take the next step.', body: '', date: '', image: '', published: true },
  { id: 'build-a-content-plan-you-can-actually-keep', category: 'Marketing', title: 'Build a content plan you can actually keep', summary: 'A simple way to turn your goals, customer questions and everyday expertise into steady content.', body: '', date: '', image: '', published: true },
  { id: 'make-your-product-photos-feel-like-your-brand', category: 'Photography and Videography', title: 'Make your product photos feel like your brand', summary: 'How thoughtful styling and consistent visuals can make your products easier to recognise and remember.', body: '', date: '', image: '', published: true },
  { id: 'short-form-video-that-tells-a-clear-story', category: 'Social media', title: 'Short-form video that tells a clear story', summary: 'Start with one useful idea, shape it into a simple story and make every second count.', body: '', date: '', image: '', published: true },
  { id: 'when-is-it-time-to-refresh-your-brand', category: 'Business growth', title: 'When is it time to refresh your brand?', summary: 'A few signs that your identity or website may no longer reflect the business you have become.', body: '', date: '', image: '', published: true },
];
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
function fillMissing(defaultValue, savedValue) {
  if (savedValue === null || savedValue === undefined) return defaultValue;
  if (Array.isArray(defaultValue)) return Array.isArray(savedValue) ? savedValue : defaultValue;
  if (!isRecord(defaultValue) || !isRecord(savedValue)) return savedValue;
  const out = { ...defaultValue };
  for (const [key, value] of Object.entries(savedValue)) {
    out[key] = Object.hasOwn(defaultValue, key) ? fillMissing(defaultValue[key], value) : value;
  }
  return out;
}
export const invalidateContent = () => {
  cache = null;
  cacheAt = 0;
};

export function publicService(s) {
  const d = s.detail || {};
  return {
    id: s.slug,
    title: s.title,
    text: s.text,
    points: s.points || [],
    image: s.image,
    seoTitle: s.seoTitle || '',
    seoDescription: s.seoDescription || '',
    detail: {
      headline: d.headline || '',
      intro: d.intro || '',
      benefits: d.benefits || [],
      deliverables: d.deliverables || [],
      steps: d.steps || [],
      forWho: d.forWho || [],
      faqs: d.faqs || [],
    },
  };
}

/** Builds the same JSON shape the React site always used, now from MySQL. */
export async function getContent() {
  if (cache && Date.now() - cacheAt < 15000) return cache;
  const [services, work, s] = await Promise.all([Service.list(), WorkItem.list(), Setting.all()]);
  const now = Date.now();
  cache = {
    brand: s.brand || {},
    services: services.map(publicService),
    checklist: s.checklist || [],
    stats: s.stats || [],
    why: s.why || [],
    process: s.process || [],
    workFilters: s.workFilters || [],
    work: work.map((w, i) => ({
      id: String(w._id),
      category: w.category,
      kind: w.kind,
      title: w.title,
      image: w.image || '',
      tone: `t${(i % 6) + 1}`, // colour style of tiles that have no photo
    })),
    blog: Array.isArray(s.blog) ? s.blog.filter((post) => post.published !== false) : [],
    popups: Array.isArray(s.popups) ? s.popups.filter((popup) => popup.active === true && (!popup.startsAt || Date.parse(popup.startsAt) <= now) && (!popup.endsAt || Date.parse(popup.endsAt) > now)) : [],
    media: s.media || DEFAULT_MEDIA,
    faq: s.faq || [],
    images: s.images || {},
    about: s.about || {},
    extra: s.extra || {},
    pages: buildPages(s.pages),
    seo: buildSeo(s.seo),
  };
  cacheAt = Date.now();
  return cache;
}

/** Service names accepted by the quote form (service titles + "Multiple services"). */
export async function getServiceOptions() {
  const content = await getContent();
  return [...content.services.map((s) => s.title), content.pages.contact.multipleServices];
}

/** First start: copy data/content.json into MySQL. Runs only once. */
export async function seedIfEmpty() {
  const seed = JSON.parse(await fs.readFile(config.seedFile, 'utf-8'));

  if (!(await Setting.has('_seeded'))) {
    if ((await Service.count()) === 0) {
      await Service.insertMany(
        seed.services.map((s, i) => ({
          slug: s.id,
          title: s.title,
          text: s.text,
          points: s.points,
          image: s.image,
          detail: s.detail,
          order: i,
        }))
      );
    }
    if ((await WorkItem.count()) === 0) {
      await WorkItem.insertMany(
        seed.work.map((w, i) => ({ title: w.title, category: w.category, kind: w.kind, image: w.image || "", order: i }))
      );
    }
    const keys = ['brand', 'faq', 'checklist', 'stats', 'why', 'process', 'workFilters', 'images', 'about', 'extra'];
    for (const key of keys) {
      await Setting.setIfMissing(key, seed[key] ?? null);
    }
    await Setting.set('_seeded', true);
    console.log('Seeded MySQL from data/content.json');
  }

  // Preserve the original hard-coded articles when moving an existing database to editable Blog content.
  await Setting.setIfMissing('blog', seed.blog ?? LEGACY_BLOG);
  await Setting.setIfMissing('popups', []);
  await Setting.setIfMissing('media', DEFAULT_MEDIA);
  await Setting.setIfMissing('inquiryEmails', [config.smtp.to].filter(Boolean));

  // Backfill missing seeded sections/nested defaults in older databases without replacing saved values.
  if (!(await Setting.has('_seed_settings_v2'))) {
    const keys = ['brand', 'faq', 'checklist', 'stats', 'why', 'process', 'workFilters', 'images', 'about', 'extra'];
    for (const key of keys) {
      const current = await Setting.get(key);
      await Setting.set(key, fillMissing(seed[key] ?? null, current));
    }
    await Setting.set('_seed_settings_v2', true);
    invalidateContent();
  }

  // Move page/SEO defaults out of source-only fallbacks and into MySQL once, preserving existing edits.
  if (!(await Setting.has('_site_copy_migration_v1'))) {
    const storedPages = (await Setting.get('pages')) || {};
    const pages = { ...defaultPageValues(), ...storedPages };
    const storedSeo = (await Setting.get('seo')) || {};
    const defaultSeo = defaultSeoValue();
    const seo = {
      siteName: storedSeo.siteName || defaultSeo.siteName,
      pages: Object.fromEntries(SEO_PAGES.map(({ key }) => [key, {
        ...defaultSeo.pages[key],
        ...(storedSeo.pages?.[key] || {}),
      }])),
    };
    await Setting.set('pages', pages);
    await Setting.set('seo', seo);
    await Setting.set('_site_copy_migration_v1', true);
    invalidateContent();
  }

  // Rename the print design service in databases already seeded from older content.
  if (!(await Setting.has('_design_print_title_v1'))) {
    const service = (await Service.list()).find((item) => item.slug === 'graphics-design-print');
    if (service) {
      await Service.update(service._id, {
        title: 'Design & Print',
        text: service.text,
        points: service.points,
        image: service.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: service.detail,
      });
    }
    await Setting.set('_design_print_title_v1', true);
    invalidateContent();
  }
  // Shorten the brand naming service title in databases already seeded from older content.
  if (!(await Setting.has('_brand_naming_title_v1'))) {
    const service = (await Service.list()).find((item) => item.slug === 'brand-naming-logo');
    if (service) {
      await Service.update(service._id, {
        title: 'Brand Naming & Logo',
        text: service.text,
        points: service.points,
        image: service.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: service.detail,
      });
    }
    await Setting.set('_brand_naming_title_v1', true);
    invalidateContent();
  }
  // Apply shorter service titles to databases already seeded from older content.
  if (!(await Setting.has('_service_titles_short_v1'))) {
    const titleUpdates = new Map([
      ['business-startup-brand-build', 'Startup & Brand Build'],
      ['company-profile-content-writing', 'Profile & Content'],
      ['product-development-brand-launch', 'Product Design & Launch'],
      ['digital-online-google-business-setup', 'Online Business Setup'],
      ['digital-branding-online-marketing', 'Digital Branding & Marketing'],
      ['business-development-lead-tracking', 'Business Lead Tracking'],
      ['ecommerce-marketplace-management', 'SEO & Marketplace'],
    ]);
    for (const service of await Service.list()) {
      const title = titleUpdates.get(service.slug);
      if (!title) continue;
      await Service.update(service._id, {
        title,
        text: service.text,
        points: service.points,
        image: service.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: service.detail,
      });
    }
    await Setting.set('_service_titles_short_v1', true);
    invalidateContent();
  }
  // Remove the retired Trademark & Company Registration service from existing databases.
  if (!(await Setting.has('_remove_trademark_service_v1'))) {
    const service = (await Service.list()).find((item) => item.slug === 'trademark-company-registration');
    if (service) await Service.remove(service._id);
    await Setting.set('_remove_trademark_service_v1', true);
    invalidateContent();
  }
  // Refresh an older saved home SEO title that used the previous Studio wording.
  if (!(await Setting.has('_home_title_online_v1'))) {
    const seo = (await Setting.get('seo')) || {};
    const title = seo.pages?.home?.title;
    if (typeof title === 'string' && /\bstudio\b/i.test(title)) {
      seo.pages = { ...(seo.pages || {}), home: { ...seo.pages.home, title: title.replace(/\bstudio\b/gi, 'online') } };
      await Setting.set('seo', seo);
    }
    await Setting.set('_home_title_online_v1', true);
    invalidateContent();
  }
  // Apply the first approved REDFOX web-content document to seeded databases.
  if (!(await Setting.has('_web_content_a_v1'))) {
    const pages = (await Setting.get('pages')) || {};
    await Setting.set('pages', {
      ...pages,
      'home.chip': 'Advertising & Marketing',
      'home.title1': 'Concept. Build.',
      'home.titleAccent': 'Grow.',
      'home.text': 'We are a leading, innovative advertising and marketing firm. We bring fresh, inspiring ideas and exceptional solutions capable of elevating your brand and business to new heights.',
      'services.lead': 'Choose one or several services. We are ready to collaborate with you to align our solutions with your needs and budget.',
      'about.storyTag': 'Our story',
      'about.storyTitle': 'Creative ideas with practical impact',
    });

    const about = (await Setting.get('about')) || {};
    await Setting.set('about', {
      ...about,
      title: 'About REDFOX',
      lead: 'Since beginning our creative journey in 2011, we have remained committed to delivering innovative, unique and high-quality solutions that accelerate your brand’s digital transformation.',
      story: [
        'In today’s digital era, we bring online and offline branding together through creative concept design, modern technology, AI-powered assets, business websites, e-commerce platforms and app design.',
        'Our creative approach goes beyond conventional boundaries to meet each brand’s needs. We develop original, distinctive concepts and hold every project to a high standard.',
        'The REDFOX team focuses on exceptional work and impactful creative results through a practical, hands-on approach.',
      ],
      quote: 'Fresh ideas. Practical work. Creative results.',
    });
    await Setting.set('checklist', [
      'Research and planning',
      'Business ideas and concepts',
      'Impactful promotion and outreach',
      'Customized solutions for brand growth',
      'Clear and transparent collaboration',
    ]);

    const documentServiceUpdates = [
      {
        slug: 'brand-naming-logo',
        title: 'Brand Naming & Logo',
        text: 'We develop fresh, distinctive brand names and customized logos that bring your vision to life and make your business recognizable.',
        points: ['Brand name options', 'Primary and alternate logo designs', 'Distinct visual typography', 'Memorable slogans'],
        detail: {
          headline: 'A distinctive name and logo for your brand',
          intro: 'Your logo gives your business a unique identity. A customized logo can tell your story at a glance and create a memorable look across app icons, packaging and storefronts.',
          benefits: [
            { title: 'Stand apart', text: 'Distinctive naming and design help customers recognize your business.' },
            { title: 'Tell your story', text: 'A considered visual identity communicates what your brand stands for.' },
            { title: 'Stay consistent', text: 'Use your identity across digital, print and physical touchpoints.' },
          ],
          deliverables: ['Brand name options', 'Primary and alternate logo designs', 'Distinct visual typography identity', 'Fresh, memorable slogans'],
          steps: [
            { title: 'Discover', text: 'We learn about your vision, objectives and audience.' },
            { title: 'Explore', text: 'We develop naming and visual directions for your review.' },
            { title: 'Refine', text: 'We improve the selected direction with your feedback.' },
            { title: 'Deliver', text: 'We prepare the final identity files for use across your brand.' },
          ],
          forWho: ['New businesses', 'Businesses refreshing their identity', 'Founders preparing to launch'],
          faqs: [
            { q: 'What is included in Brand Naming & Logo?', a: 'The scope can include name options, logo concepts, typography and slogans, based on the requirements we agree together.' },
            { q: 'Can the logo work across print and digital?', a: 'Yes. We prepare the agreed logo files for the places your business needs to use them.' },
            { q: 'How do we get started?', a: 'Tell us about your business, audience and goals. We will recommend a practical scope.' },
          ],
        },
      },
      {
        slug: 'concept-creative',
        title: 'Concept & Creative',
        text: 'We develop original concepts that build brand awareness, support promotion and help your products stand out.',
        points: ['Product and packaging design', 'Eye-catching compositions and taglines', 'Creative brand promotion', 'Distinctive product naming options'],
        detail: {
          headline: 'Fresh concepts built around your business',
          intro: 'We create original concepts that strengthen brand awareness and support product sales. Our team looks for gaps in your current branding and turns business challenges into opportunities through thoughtful creative work.',
          benefits: [
            { title: 'Find a direction', text: 'Explore creative routes shaped around your brand and audience.' },
            { title: 'Make an impact', text: 'Use distinctive design and messages to make your brand more memorable.' },
            { title: 'Move into action', text: 'Turn selected concepts into practical designs and campaign materials.' },
          ],
          deliverables: ['Product and packaging design', 'Compositions and taglines', 'Brand promotion concepts', 'Product naming options'],
          steps: [
            { title: 'Understand', text: 'We learn about your brand, product and audience.' },
            { title: 'Explore', text: 'We develop original creative directions for your goals.' },
            { title: 'Refine', text: 'We improve the selected concept using your feedback.' },
            { title: 'Prepare', text: 'We ready the approved direction for design or production.' },
          ],
          forWho: ['Brands planning a campaign', 'Businesses launching a product', 'Teams refreshing their creative'],
          faqs: [
            { q: 'What does Concept & Creative include?', a: 'It can include product and packaging design, compositions, taglines, promotion ideas and product naming, based on your brief.' },
            { q: 'Can you work with our existing brand?', a: 'Yes. We can build new concepts around your current identity and business goals.' },
            { q: 'How do we get started?', a: 'Share your brief, audience and objectives. We will suggest a clear creative scope.' },
          ],
        },
      },
      {
        slug: 'digital-branding-online-marketing',
        title: 'Digital Branding & Marketing',
        text: 'We strengthen your online presence with consistent visual design, useful content and digital campaigns that engage customers.',
        points: ['Online platform development', 'Strategic campaign planning', 'Social media content design', 'Management and operations'],
        detail: {
          headline: 'Build a clear, consistent presence online',
          intro: 'We shape your online identity through visual style, voice, story and promises. Creative content and digital campaigns help attract customers, promote products and offers, build trust and reach beyond your local market.',
          benefits: [
            { title: 'Stay consistent', text: 'Connect your visual identity and message across online channels.' },
            { title: 'Reach customers', text: 'Use relevant content and campaigns to engage a wider audience.' },
            { title: 'Support sales', text: 'Promote your products and offers with clear, creative communication.' },
          ],
          deliverables: ['Online platform development', 'Strategic campaign planning', 'Social media content design', 'Digital channel management'],
          steps: [
            { title: 'Discover', text: 'We learn about your business, audience and current online presence.' },
            { title: 'Plan', text: 'We agree on channels, content and campaign priorities.' },
            { title: 'Create', text: 'We prepare visual content and campaign materials.' },
            { title: 'Manage', text: 'We support agreed operations and review what to improve next.' },
          ],
          forWho: ['Brands building awareness', 'Businesses promoting products and offers', 'Teams growing beyond their local market'],
          faqs: [
            { q: 'What is included in digital branding and marketing?', a: 'The scope may include platform development, campaign planning, social content and agreed channel operations.' },
            { q: 'Can you help our business reach customers outside our city?', a: 'Yes. We can plan digital communication for the markets and audiences you want to reach.' },
            { q: 'How do we get started?', a: 'Tell us about your business, customers and goals. We will recommend a plan that fits your needs.' },
          ],
        },
      },
    ];
    for (const update of documentServiceUpdates) {
      const service = (await Service.list()).find((item) => item.slug === update.slug);
      if (service) await Service.update(service._id, {
        title: update.title,
        text: update.text,
        points: update.points,
        image: service.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: update.detail,
      });
    }
    await Setting.set('_web_content_a_v1', true);
    invalidateContent();
  }
  // Add the expanded service catalogue to databases seeded before these services were added.
  if (!(await Setting.has('_expanded_services_v1'))) {
    const existing = new Set((await Service.list()).map((service) => service.slug));
    const firstOrder = (await Service.lastOrder()) + 1;
    const additions = seed.services
      .filter((service) => !existing.has(service.id))
      .map((service, i) => ({
        slug: service.id,
        title: service.title,
        text: service.text,
        points: service.points,
        image: service.image,
        detail: service.detail,
        order: firstOrder + i,
      }));
    if (additions.length) await Service.insertMany(additions);
    await Setting.set('_expanded_services_v1', true);
    invalidateContent();
    console.log('Added expanded service catalogue');
  }
  // Fill in detail content for expanded services added to existing databases.
  if (!(await Setting.has('_service_pages_v1'))) {
    const services = await Service.list();
    for (const service of services) {
      const seeded = seed.services.find((item) => item.id === service.slug);
      if (!seeded || !seeded.detail?.headline) continue;
      const detail = service.detail || {};
      if (detail.headline && detail.benefits?.length && detail.deliverables?.length) continue;
      await Service.update(service._id, {
        title: service.title,
        text: seeded.text,
        points: seeded.points,
        image: service.image || seeded.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: seeded.detail,
      });
    }
    await Setting.set('_service_pages_v1', true);
    invalidateContent();
    console.log('Added service page details');
  }
  // Replace seed illustrations with the downloaded service photography in existing databases.
  if (!(await Setting.has('_service_photos_v1'))) {
    const services = await Service.list();
    for (const service of services) {
      const seeded = seed.services.find((item) => item.id === service.slug);
      if (!seeded?.image || (service.image && !service.image.startsWith('/images/service-'))) continue;
      await Service.update(service._id, {
        title: service.title,
        text: service.text,
        points: service.points,
        image: seeded.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: service.detail,
      });
    }
    await Setting.set('_service_photos_v1', true);
    invalidateContent();
    console.log('Updated service photography');
  }
  // Add portfolio categories and sample concepts for the expanded service catalogue.
  if (!(await Setting.has('_work_services_v1'))) {
    const currentFilters = (await Setting.get('workFilters')) || [];
    const allFilter = currentFilters.find((filter) => filter.key === 'all') || { key: 'all', label: 'All' };
    const filterKeys = new Set(currentFilters.map((filter) => filter.key));
    const filters = [allFilter, ...currentFilters.filter((filter) => filter.key !== 'all')];
    for (const filter of seed.workFilters) {
      if (filter.key !== 'all' && !filterKeys.has(filter.key)) filters.push(filter);
    }
    await Setting.set('workFilters', filters);

    const currentWork = await WorkItem.list();
    const workTitles = new Set(currentWork.map((item) => item.title));
    let order = (await WorkItem.lastOrder()) + 1;
    for (const item of seed.work) {
      if (!workTitles.has(item.title)) {
        await WorkItem.create({ ...item, order: order++ });
      }
    }
    await Setting.set('_work_services_v1', true);
    invalidateContent();
    console.log('Added service categories and sample work items');
  }
  // Add relevant photos to existing Work cards and About team cards.
  if (!(await Setting.has('_project_photo_sections_v1'))) {
    const workByTitle = new Map(seed.work.map((item) => [item.title, item]));
    for (const item of await WorkItem.list()) {
      const seeded = workByTitle.get(item.title);
      if (!seeded?.image || (item.image && !item.image.startsWith('/images/service-'))) continue;
      await WorkItem.update(item._id, {
        title: item.title,
        category: item.category,
        kind: item.kind,
        image: seeded.image,
      });
    }

    const about = (await Setting.get('about')) || {};
    const team = about.team || [];
    about.team = team.map((person) => {
      const seeded = seed.about?.team?.find((item) => item.role === person.role);
      if (!seeded?.image || (person.image && !person.image.startsWith('/images/team-'))) return person;
      return { ...person, image: seeded.image };
    });
    await Setting.set('about', about);
    await Setting.set('_project_photo_sections_v1', true);
    invalidateContent();
    console.log('Added photography to work and about sections');
  }
  // Replace two small page illustrations with relevant photography in existing databases.
  if (!(await Setting.has('_project_brand_photos_v1'))) {
    const images = (await Setting.get('images')) || {};
    for (const key of ['aboutHero', 'contact']) {
      const seeded = seed.images?.[key];
      const current = images[key] || {};
      if (seeded?.src && (!current.src || current.src === `/images/${key === 'aboutHero' ? 'about-hero' : 'contact'}.svg`)) {
        images[key] = seeded;
      }
    }
    await Setting.set('images', images);
    await Setting.set('_project_brand_photos_v1', true);
    invalidateContent();
    console.log('Added photography to About and Contact pages');
  }
  // Merge the retired Photography & Videography service into Photo, Video & Reel.
  if (!(await Setting.has('_merge_photography_service_v1'))) {
    const services = await Service.list();
    const target = services.find((service) => service.slug === 'Photo, Video & Reel');
    const retired = services.find((service) => service.slug === 'photography-videography');
    const seeded = seed.services.find((service) => service.id === 'Photo, Video & Reel');
    if (target && retired && seeded) {
      const points = [...new Set([...(target.points || []), ...(retired.points || [])])];
      const deliverables = [...new Set([...(target.detail?.deliverables || []), ...(retired.detail?.deliverables || [])])];
      await Service.update(target._id, {
        title: target.title,
        text: seeded.text,
        points,
        image: target.image || seeded.image,
        seoTitle: target.seoTitle,
        seoDescription: target.seoDescription,
        detail: { ...seeded.detail, ...target.detail, deliverables },
      });
      await Service.remove(retired._id);
    }
    for (const item of await WorkItem.list()) {
      if (item.category === 'photography-videography') {
        await WorkItem.update(item._id, { ...item, category: 'photo', kind: 'Photo, Video & Reel' });
      }
    }
    const filters = (await Setting.get('workFilters')) || [];
    await Setting.set('workFilters', filters.filter((filter) => filter.key !== 'photography-videography'));
    await Setting.set('_merge_photography_service_v1', true);
    invalidateContent();
    console.log('Merged Photography & Videography into Photo, Video & Reel');
  }
  // Restore the original Contact illustration for databases that received the temporary photo.
  if (!(await Setting.has('_contact_illustration_v1'))) {
    const images = (await Setting.get('images')) || {};
    if (images.contact?.src === '/images/photo-business-planning.jpg') {
      images.contact = seed.images.contact;
      await Setting.set('images', images);
    }
    await Setting.set('_contact_illustration_v1', true);
    invalidateContent();
  }
  // Clean up legacy Photography service rows regardless of their historical slug.
  if (!(await Setting.has('_remove_legacy_photography_v2'))) {
    const services = await Service.list();
    const target = services.find((service) => service.title.toLowerCase() === 'photo, video & reel');
    const retired = services.filter((service) => /photograph/i.test(service.title) && service._id !== target?._id);
    const seeded = seed.services.find((service) => service.title === 'Photo, Video & Reel');
    if (target && seeded) {
      const points = [...new Set([...(target.points || []), ...retired.flatMap((service) => service.points || [])])];
      const deliverables = [...new Set([...(target.detail?.deliverables || []), ...retired.flatMap((service) => service.detail?.deliverables || [])])];
      await Service.update(target._id, {
        title: target.title,
        text: seeded.text,
        points,
        image: target.image || seeded.image,
        seoTitle: target.seoTitle,
        seoDescription: target.seoDescription,
        detail: { ...seeded.detail, ...target.detail, deliverables },
      });
    }
    for (const service of retired) await Service.remove(service._id);
    for (const item of await WorkItem.list()) {
      if (/photograph/i.test(item.category) || /photography & videography/i.test(item.kind)) {
        await WorkItem.update(item._id, { ...item, category: 'photo', kind: 'Photo, Video & Reel' });
      }
    }
    const filters = (await Setting.get('workFilters')) || [];
    await Setting.set('workFilters', filters.filter((filter) => !/photograph/i.test(filter.key) && !/photograph/i.test(filter.label)));
    await Setting.set('_remove_legacy_photography_v2', true);
    invalidateContent();
    console.log('Removed legacy Photography services');
  }
  // Give every service card its own stock photo while preserving uploaded admin images.
  if (!(await Setting.has('_unique_service_photos_v1'))) {
    const services = await Service.list();
    for (const service of services) {
      const seeded = seed.services.find((item) => item.id === service.slug);
      if (!seeded?.image) continue;
      if (service.image && !service.image.startsWith('/images/photo-') && !service.image.startsWith('/images/service-')) continue;
      await Service.update(service._id, {
        title: service.title,
        text: seeded.text,
        points: service.points,
        image: seeded.image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: service.detail,
      });
    }
    await Setting.set('_unique_service_photos_v1', true);
    invalidateContent();
    console.log('Assigned distinct photos to service cards');
  }
  // One-time migration: refresh the industries list for databases seeded before these categories were added.
  if (!(await Setting.has('_industries_v1'))) {
    const extra = (await Setting.get('extra')) || {};
    extra.industries = {
      ...seed.extra.industries,
      ...(extra.industries || {}),
      items: seed.extra.industries.items,
    };
    await Setting.set('extra', extra);
    await Setting.set('_industries_v1', true);
    invalidateContent();
    console.log('Updated industries list');
  }
  // Keep only the 12 ordered services approved in REDFOX ONLINE WEB CONTENT A.
  if (!(await Setting.has('_doc_a_services_v1'))) {
    const current = await Service.list();
    const allowed = new Set(seed.services.map((service) => service.id));
    for (const service of current) {
      if (!allowed.has(service.slug)) await Service.remove(service._id);
    }
    const remaining = await Service.list();
    const bySlug = new Map(remaining.map((service) => [service.slug, service]));
    const orderedIds = [];
    for (const [order, seeded] of seed.services.entries()) {
      const existing = bySlug.get(seeded.id);
      if (existing) {
        await Service.update(existing._id, {
          title: seeded.title,
          text: seeded.text,
          points: seeded.points,
          image: existing.image || seeded.image,
          seoTitle: seeded.seoTitle || seeded.title,
          seoDescription: seeded.seoDescription || seeded.text,
          detail: seeded.detail,
        });
        orderedIds.push(existing._id);
      } else {
        const created = await Service.create({
          slug: seeded.id,
          title: seeded.title,
          text: seeded.text,
          points: seeded.points,
          image: seeded.image,
          seoTitle: seeded.seoTitle || seeded.title,
          seoDescription: seeded.seoDescription || seeded.text,
          detail: seeded.detail,
          order,
        });
        orderedIds.push(created._id);
      }
    }
    await Service.reorder(orderedIds);
    const seo = (await Setting.get('seo')) || {};
    const seoPages = seo.pages || {};
    const oldServicesDescription = 'Brand design, web development, web design, digital marketing, Photo, Video & Reel and graphic design from one team.';
    if (seoPages.services?.description === oldServicesDescription) {
      seoPages.services = {
        ...seoPages.services,
        description: 'Explore 12 services, including brand naming, creative, digital marketing, web development, e-commerce, SEO, photography, content, advertising and software.',
      };
      await Setting.set('seo', { ...seo, pages: seoPages });
    }
    const pageCopy = (await Setting.get('pages')) || {};
    if (typeof pageCopy['home.text'] === 'string' && pageCopy['home.text'].includes('Photo, Video & Reel')) {
      pageCopy['home.text'] = pageCopy['home.text'].replace('Photo, Video & Reel', 'photography and videography');
      await Setting.set('pages', pageCopy);
    }
    const aboutCopy = (await Setting.get('about')) || {};
    if (Array.isArray(aboutCopy.team)) {
      const team = aboutCopy.team.map((person) => person.role === 'Photo, Video & Reel'
        ? { ...person, role: 'Photography and Videography' }
        : person);
      if (team.some((person, index) => person !== aboutCopy.team[index])) {
        await Setting.set('about', { ...aboutCopy, team });
      }
    }
    const whyCopy = (await Setting.get('why')) || [];
    const updatedWhy = whyCopy.map((item) => typeof item.text === 'string' && item.text.includes('Photo, Video & Reel')
      ? { ...item, text: item.text.replace('Photo, Video & Reel', 'photography and videography') }
      : item);
    if (updatedWhy.some((item, index) => item !== whyCopy[index])) await Setting.set('why', updatedWhy);
    await Setting.set('_doc_a_services_v1', true);
    invalidateContent();
    console.log('Updated services to the approved 12-service list');
  }
  // Keep one public work sample for each approved service, in the same order.
  if (!(await Setting.has('_doc_a_work_v1'))) {
    const categoryAliases = new Map([
      ['brand-naming-logo', ['brand-naming-logo']],
      ['concept-creative', ['concept-creative']],
      ['digital-branding-online-marketing', ['digital-branding-online-marketing']],
      ['web-development', ['business-website-software', 'web-development']],
      ['ecommerce-app', ['ecommerce-app']],
      ['ecommerce-marketplace-management', ['ecommerce-marketplace-management']],
      ['Photo, Video & Reel', ['photo', 'Photo, Video & Reel']],
      ['company-profile-content-writing', ['company-profile-content-writing']],
      ['graphics-design-print', ['graphics-design-print']],
      ['tvc-videos-reels', ['tvc-videos-reels']],
      ['digital-online-google-business-setup', ['digital-online-google-business-setup']],
      ['apis-ai-solutions', ['apis-ai-solutions']],
    ]);
    const currentWork = await WorkItem.list();
    const used = new Set();
    const orderedWorkIds = [];
    for (const [order, service] of seed.services.entries()) {
      const seeded = seed.work.find((item) => item.category === service.id);
      let item = seeded && currentWork.find((work) => work.title === seeded.title && !used.has(work._id));
      item ||= currentWork.find((work) => categoryAliases.get(service.id)?.includes(work.category) && !used.has(work._id));
      if (item) {
        await WorkItem.update(item._id, { ...item, category: service.id, kind: service.title });
      } else if (seeded) {
        item = await WorkItem.create({ ...seeded, order });
      }
      if (item) {
        used.add(item._id);
        orderedWorkIds.push(item._id);
      }
    }
    await WorkItem.reorder(orderedWorkIds);
    await Setting.set('workFilters', seed.workFilters);
    await Setting.set('_doc_a_work_v1', true);
    invalidateContent();
    console.log('Limited public work to the approved 12 services');
  }
  if (!(await Setting.has("_office_address_noida_v1"))) {
    const brand = (await Setting.get("brand")) || {};
    await Setting.set("brand", { ...brand, address: "Sec. 66, Noida, Uttar Pradesh, India", mapUrl: "https://www.google.com/maps/search/?api=1&query=Sec.+66%2C+Noida%2C+Uttar+Pradesh%2C+India" });
    const faq = (await Setting.get("faq")) || [];
    await Setting.set("faq", faq.map((item) => typeof item.a === "string" ? { ...item, a: item.a.replace("Rajendra Nagar, Patna, Bihar", "Sec. 66, Noida, Uttar Pradesh") } : item));
    await Setting.set("_office_address_noida_v1", true);
    invalidateContent();
  }
  if (!(await Setting.has('_office_addresses_dual_v1'))) {
    const brand = (await Setting.get('brand')) || {};
    const mainAddress = 'Rajendra Nagar, Patna, Bihar, India';
    const branchAddress = 'Sec. 66, Noida, Uttar Pradesh, India';
    await Setting.set('brand', {
      ...brand,
      address: mainAddress,
      branchAddress,
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rajendra+Nagar%2C+Patna%2C+Bihar%2C+India',
    });
    const faq = (await Setting.get('faq')) || [];
    await Setting.set('faq', faq.map((item) => typeof item.a === 'string' && item.a.includes('Sec. 66, Noida, Uttar Pradesh')
      ? { ...item, a: 'Registered Office: Rajendra Nagar, Patna, Bihar, India. Branch Office: Sec. 66, Noida, Uttar Pradesh, India. You can visit us, call us, or send your brief online through the quote form.' }
      : item));
    await Setting.set('_office_addresses_dual_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_office_labels_regd_v1'))) {
    const brand = (await Setting.get('brand')) || {};
    await Setting.set('brand', {
      ...brand,
      address: 'Rajendra Nagar, Patna, Bihar, India',
      branchAddress: 'Sec. 66, Noida, Uttar Pradesh, India',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rajendra+Nagar%2C+Patna%2C+Bihar%2C+India',
    });
    const faq = (await Setting.get('faq')) || [];
    await Setting.set('faq', faq.map((item) => typeof item.a === 'string' && item.a.includes('Rajendra Nagar, Patna, Bihar')
      ? { ...item, a: item.a.replace(/Our main office is at Rajendra Nagar, Patna, Bihar, and our branch office is at M50, Sector 66, Noida, Uttar Pradesh\.|Regd\. Office: Rajendra Nagar, Patna, Bihar, India\. Branch Office: Sec\. 66, Noida, Uttar Pradesh, India\./, 'Registered Office: Rajendra Nagar, Patna, Bihar, India. Branch Office: Sec. 66, Noida, Uttar Pradesh, India.') }
      : item));
    await Setting.set('_office_labels_regd_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_about_reference_copy_v1'))) {
    const about = (await Setting.get('about')) || {};
    await Setting.set('about', {
      ...about,
      title: 'Creative Ideas. Fresh Designs.',
      lead: "In today's digital era, we bring together advanced resources for both online and offline branding solutions, ranging from creative concept design, cutting-edge technology, and AI-driven assets to business websites, e-commerce platforms, app design, and brand/product listings.",
      learnMore: [
        'Our creative approach is defined by our willingness to go beyond conventional boundaries to meet the unique needs of every brand.',
        'We believe in crafting original, distinct, and unique concepts, while ensuring that every project adheres to the highest standards of quality. The REDFOX team has always focused on delivering exceptional results and impactful creative output through a practical and proactive approach.',
      ],
      story: [
        'We began our creative journey in 2011 in Patna, Bihar. As we continuously refined our services and offerings, we expanded in 2021 by establishing a second branch in Noida, Uttar Pradesh.',
        'Our team, a blend of seasoned experts and young, creative, and technical talent, sets us apart from any other agency.',
        "Team REDFOX is committed to shaping your brand's digital presence to align with your business goals. We provide innovative, unique, and high-quality online solutions, powered by advanced technology, to drive your growth.",
        'We transform the ordinary into the extraordinary and elevate the good to something even better.',
      ],
      quote: '',
    });
    const pages = (await Setting.get('pages')) || {};
    await Setting.set('pages', {
      ...pages,
      'about.eyebrow': 'Since 2011 | Patna, India',
      'about.learnMoreTag': 'Learn More',
      'about.learnMoreTitle': 'Out of The Box and Beyond the Limits',
      'about.storyTag': 'Our Story',
      'about.storyTitle': "Brand's Trusted Creative Partner",
      'about.findTag': 'Find us',
      'about.findTitle': 'Visit Our Office in Patna & Noida',
    });
    const brand = (await Setting.get('brand')) || {};
    await Setting.set('brand', {
      ...brand,
      address: 'Rajendra Nagar, Patna, Bihar, India',
      branchAddress: 'Sector 66, Noida, Uttar Pradesh, India',
      mapUrl: 'https://www.google.com/maps/place/REDFOX+ONLINE/@25.6073698,85.1597513,18z',
    });
    await Setting.set('_about_reference_copy_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_about_eyebrow_patna_bullet_v1'))) {
    const pages = (await Setting.get('pages')) || {};
    await Setting.set('pages', { ...pages, 'about.eyebrow': 'Since 2011 - Patna, India' });
    await Setting.set('_about_eyebrow_patna_bullet_v1', true);
    invalidateContent();
  }  if (!(await Setting.has('_home_about_reference_copy_v1'))) {
    const pages = (await Setting.get('pages')) || {};
    await Setting.set('pages', {
      ...pages,
      'home.aboutTag': 'Learn More',
      'home.aboutTitle': 'Out of The Box and Beyond the Limits',
    });
    await Setting.set('_home_about_reference_copy_v1', true);
    invalidateContent();
  }  if (!(await Setting.has('_registered_office_label_v1'))) {
    const faq = (await Setting.get('faq')) || [];
    await Setting.set('faq', faq.map((item) => typeof item.a === 'string'
      ? { ...item, a: item.a.replace(/^Regd\. Office:/, 'Registered Office:') }
      : item));
    await Setting.set('_registered_office_label_v1', true);
    invalidateContent();
  }  if (!(await Setting.has('_about_story_punctuation_v1'))) {
    const about = (await Setting.get('about')) || {};
    const story = Array.isArray(about.story) ? [...about.story] : [];
    story[1] = 'Our team, a blend of seasoned experts and young, creative, and technical talent, sets us apart from any other agency.';
    await Setting.set('about', { ...about, story });
    await Setting.set('_about_story_punctuation_v1', true);
    invalidateContent();
  }  if (!(await Setting.has('_about_safe_punctuation_v1'))) {
    const about = (await Setting.get('about')) || {};
    await Setting.set('about', {
      ...about,
      lead: "In today's digital era, we bring together advanced resources for both online and offline branding solutions, ranging from creative concept design, cutting-edge technology, and AI-driven assets to business websites, e-commerce platforms, app design, and brand/product listings.",
      story: [
        'We began our creative journey in 2011 in Patna, Bihar. As we continuously refined our services and offerings, we expanded in 2021 by establishing a second branch in Noida, Uttar Pradesh.',
        'Our team, a blend of seasoned experts and young, creative, and technical talent, sets us apart from any other agency.',
        "Team REDFOX is committed to shaping your brand's digital presence to align with your business goals. We provide innovative, unique, and high-quality online solutions, powered by advanced technology, to drive your growth.",
        'We transform the ordinary into the extraordinary and elevate the good to something even better.',
      ],
    });
    const pages = (await Setting.get('pages')) || {};
    await Setting.set('pages', {
      ...pages,
      'about.eyebrow': 'Since 2011 - Patna, India',
      'about.storyTitle': "Brand's Trusted Creative Partner",
    });
    await Setting.set('_about_safe_punctuation_v1', true);
    invalidateContent();
  }  if (!(await Setting.has('_service_cover_svgs_v1'))) {
    const imageBySlug = new Map([
      ['brand-naming-logo', '/images/service-cover-01-brand-naming-logo.svg'],
      ['concept-creative', '/images/service-cover-02-concept-creativity.svg'],
      ['digital-branding-online-marketing', '/images/service-cover-03-digital-branding-marketing.svg'],
      ['web-development', '/images/service-cover-04-web-design-development.svg'],
      ['ecommerce-app', '/images/service-cover-05-ecommerce-apps.svg'],
      ['ecommerce-marketplace-management', '/images/service-cover-06-seo-marketplaces.svg'],
      ['Photo, Video & Reel', '/images/service-cover-07-photography-videography.svg'],
      ['company-profile-content-writing', '/images/service-cover-08-brand-profiles-content.svg'],
      ['graphics-design-print', '/images/service-cover-09-graphics-design-print.svg'],
      ['tvc-videos-reels', '/images/service-cover-10-video-audio-advertising.svg'],
      ['digital-online-google-business-setup', '/images/service-cover-11-google-meta-business-setup.svg'],
      ['apis-ai-solutions', '/images/service-cover-12-apis-ai-software.svg']
    ]);
    for (const service of await Service.list()) {
      const image = imageBySlug.get(service.slug);
      if (!image) continue;
      await Service.update(service._id, {
        title: service.title,
        text: service.text,
        points: service.points,
        image,
        seoTitle: service.seoTitle,
        seoDescription: service.seoDescription,
        detail: service.detail,
      });
    }
    await Setting.set('_service_cover_svgs_v1', true);
    invalidateContent();
  }

  if (!(await Setting.has('_about_hero_service_cover_v1'))) {
    const images = (await Setting.get('images')) || {};
    await Setting.set('images', {
      ...images,
      aboutHero: {
        ...(images.aboutHero || {}),
        src: '/images/service-cover-01-brand-naming-logo.svg',
        alt: 'Brand identity materials representing REDFOX brand naming and logo design',
      },
    });
    await Setting.set('_about_hero_service_cover_v1', true);
    invalidateContent();
  }

  if (!(await Setting.has('_about_hero_fox_svg_v1'))) {
    const images = (await Setting.get('images')) || {};
    await Setting.set('images', {
      ...images,
      aboutHero: {
        ...(images.aboutHero || {}),
        src: '/images/about-us-fox.svg',
        alt: 'REDFOX fox illustration for the About Us page.',
      },
    });
    await Setting.set('_about_hero_fox_svg_v1', true);
    invalidateContent();
  }

  if (!(await Setting.has('_home_review_note_footer_locations_v1'))) {
    const pages = (await Setting.get('pages')) || {};
    const footer = pages['home.reviewNoteFooter'];
    if (footer === ['REDFOX ', String.fromCharCode(183), ' NOIDA'].join('')) {
      await Setting.set('pages', { ...pages, 'home.reviewNoteFooter': 'REDFOX - PATNA & NOIDA' });
    }
    await Setting.set('_home_review_note_footer_locations_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_home_video_brand_case_v1'))) {
    const pages = (await Setting.get('pages')) || {};
    const videoTag = pages['home.videoTag'];
    if (typeof videoTag === 'string') {
      await Setting.set('pages', { ...pages, 'home.videoTag': videoTag.replace(/Red\s*Fox/gi, 'REDFOX') });
    }
    await Setting.set('_home_video_brand_case_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_home_feedback_brand_case_v1'))) {
    const pages = (await Setting.get('pages')) || {};
    const reviewLead = pages['home.reviewLead'];
    if (typeof reviewLead === 'string') {
      await Setting.set('pages', { ...pages, 'home.reviewLead': reviewLead.replace(/Red\s*Fox/gi, 'REDFOX') });
    }
    await Setting.set('_home_feedback_brand_case_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_work_primary_filters_v1'))) {
    await Setting.set('workFilters', [
      { key: 'all', label: 'All' },
      { key: 'brand-naming-logo', label: 'Logo Design' },
      { key: 'concept-creative', label: 'Brand Design' },
      { key: 'digital-branding-online-marketing', label: 'Digital Branding' },
      { key: 'web-development', label: 'Web Design' },
      { key: 'ecommerce-app', label: 'E-commerce & App Design' },
    ]);
    await Setting.set('_work_primary_filters_v1', true);
    invalidateContent();
  }
  if (!(await Setting.has('_about_photography_svg_fallback_v1'))) {
    const about = (await Setting.get('about')) || {};
    const team = (about.team || []).map((person) => {
      const role = String(person.role || '').toLowerCase();
      return role.includes('photograph') || role.includes('photo, video')
        ? { ...person, image: '/images/team-photography.svg' }
        : person;
    });
    await Setting.set('about', { ...about, team });
    await Setting.set('_about_photography_svg_fallback_v1', true);
    invalidateContent();
  }

}
