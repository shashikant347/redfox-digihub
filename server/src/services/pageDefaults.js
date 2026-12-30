// Editable page text and SEO, with the defaults the site always used.
// Empty values saved in the admin fall back to these defaults.
const f = (path, label, def, extra = {}) => ({ path, label, def, ...extra });

export const PAGE_SCHEMA = [
  {
    group: 'Shared buttons and sections',
    fields: [
      f('shared.getQuote', 'Get a quote button', 'Get quote', { max: 40 }),
      f('shared.ourServices', 'Our services button', 'Our services', { max: 40 }),
      f('shared.sendMessage', 'Send message button', 'Send a message', { max: 40 }),
      f('shared.openMaps', 'Open maps button', 'Open in Maps', { max: 40 }),
      f('shared.bandButton', 'Page banner button', 'Get quote', { max: 40 }),
      f('shared.ctaButton', 'Bottom CTA button', 'Get quote', { max: 40 }),
      f('shared.findTag', 'Find us tag', 'Find us', { max: 40 }),
      f('shared.findTitle', 'Find us heading', 'Visit our office in Noida', { max: 120 }),
      f('shared.findLead', 'Find us text', 'Drop in, call or send us your brief online. We are happy to talk about your project.', { area: true, max: 300 }),
      f('shared.officeAddress', 'Office address label', 'Office Address', { max: 50 }),
      f('shared.navHome', 'Home navigation label', 'Home', { max: 40 }),
      f('shared.navAbout', 'About navigation label', 'About', { max: 40 }),
      f('shared.navServices', 'Services navigation label', 'Services', { max: 40 }),
      f('shared.navWork', 'Work navigation label', 'Work', { max: 40 }),
      f('shared.navOurWork', 'Our work menu label', 'Our work', { max: 40 }),
      f('shared.navProcess', 'Process navigation label', 'Process', { max: 40 }),
      f('shared.navFaq', 'FAQ navigation label', 'FAQ', { max: 40 }),
      f('shared.navContact', 'Contact navigation label', 'Contact', { max: 40 }),
      f('shared.navBlog', 'Blog navigation label', 'Blog', { max: 40 }),
      f('shared.navMenuAll', 'Services dropdown link', 'View all services', { max: 60 }),
      f('shared.navWelcome', 'Mobile menu welcome label', 'Welcome', { max: 40 }),
      f('shared.navMenu', 'Mobile menu button label', 'Menu', { max: 40 }),
      f('shared.navOpen', 'Open menu accessibility label', 'Open menu', { max: 60 }),
      f('shared.navClose', 'Close menu accessibility label', 'Close menu', { max: 60 }),
      f('shared.seeAllWork', 'See all work button', 'See all work', { max: 60 }),
    ],
  },
  {
    group: 'Home page sections',
    fields: [
      f('home.aboutTag', 'About block tag', 'Learn More', { max: 40 }),
      f('home.aboutTitle', 'About block heading', 'Out of The Box and Beyond the Limits', { max: 140 }),
      f('home.aboutButton', 'About block button', 'More about us', { max: 40 }),
      f('home.servicesTitle', 'Services carousel heading', 'Services', { max: 100 }),
      f('home.servicesLead', 'Services carousel helper text', 'Swipe, drag or use the arrows.', { area: true, max: 200 }),
      f('home.allServices', 'All services button', 'All services', { max: 40 }),
      f('home.serviceLearnMore', 'Service card link', 'Learn more', { max: 40 }),
      f('home.reviewTag', 'Client feedback tag', 'Client voices', { max: 60 }),
      f('home.reviewTitle', 'Client feedback heading', 'Good work is a team effort.', { max: 140 }),
      f('home.reviewLead', 'Client feedback text', 'We’re making room for honest feedback from the people we work with. Share your experience and help others know what it’s like to work with REDFOX.', { area: true, max: 500 }),
      f('home.reviewButton', 'Client feedback button', 'Share your experience', { max: 60 }),
      f('home.reviewNoteTag', 'Feedback card label', 'A note to our clients', { max: 60 }),
      f('home.reviewNoteTitle', 'Feedback card heading', 'Your words could be featured here.', { max: 140 }),
      f('home.reviewNoteBody', 'Feedback card text', 'Worked with us? Tell us what went well. We’d love to hear from you.', { area: true, max: 300 }),
      f('home.reviewNoteFooter', 'Feedback card footer', 'REDFOX - PATNA & NOIDA', { max: 60 }),
      f('home.videoTag', 'Video section tag', 'REDFOX on screen', { max: 60 }),
      f('home.videoTitle', 'Video section heading (new lines create line breaks)', 'Good work\nlooks better in motion.', { area: true, max: 140 }),
      f('home.videoLead', 'Video section text', 'Meet the people, ideas and services behind the work. Watch our latest videos and quick hits from the studio.', { area: true, max: 400 }),
      f('home.videoChannelButton', 'Video channel button', 'See all videos on YouTube', { max: 80 }),
      f('home.shortsTag', 'Short videos tag', 'Facebook / Instagram / YouTube Shorts / LinkedIn', { max: 100 }),
      f('home.shortsTitle', 'Short videos heading (new lines create line breaks)', 'Big ideas.\nShort stories.', { area: true, max: 100 }),
      f('home.shortsLead', 'Short videos text', 'Quick creative inspiration and REDFOX moments, made for the scroll.', { area: true, max: 300 }),
      f('home.shortsButton', 'Short videos button', 'Explore more Shorts', { max: 60 }),
      f('home.linkedinTitle', 'LinkedIn card heading', 'REDFOX on LinkedIn', { max: 80 }),
      f('home.linkedinText', 'LinkedIn card text', 'Studio updates, ideas and news.', { max: 160 }),
      f('home.marqueeLine', 'Decorative scrolling tagline', 'Design. Build. Grow.', { max: 100 }),
    ],
  },
  {
    group: 'About, process and FAQ sections',
    fields: [
      f('about.eyebrow', 'About page eyebrow', 'Since 2011 - Patna, India', { max: 100 }),
      f('about.learnMoreTag', 'Learn more tag', 'Learn More', { max: 40 }),
      f('about.learnMoreTitle', 'Learn more heading', 'Out of The Box and Beyond the Limits', { max: 140 }),
      f('about.findTag', 'About page find us tag', 'Find us', { max: 40 }),
      f('about.findTitle', 'About page find us heading', 'Visit Our Office in Patna & Noida', { max: 120 }),
      f('about.standForTag', 'Promises tag', 'What we stand for', { max: 60 }),
      f('about.standForTitle', 'Promises heading', 'Four promises we keep on every project', { max: 140 }),
      f('about.standForLead', 'Promises text', 'No surprises. You know the plan, the timeline and the price before we start.', { area: true, max: 300 }),
      f('about.storyButton', 'Story button', 'See how we work', { max: 60 }),
      f('about.processTag', 'About process tag', 'How a project runs', { max: 60 }),
      f('about.processTitle', 'About process heading', 'From first message to results', { max: 140 }),
      f('about.ctaTitle', 'About page CTA heading', 'Tell us about your project', { max: 120 }),
      f('process.stepsTitle', 'Process steps heading', 'How we work', { max: 100 }),
      f('process.stepsLead', 'Process steps text', 'Six steps from first message to results.', { area: true, max: 250 }),
      f('faq.sectionTitle', 'FAQ section heading', 'Questions', { max: 100 }),
      f('faq.sectionLead', 'FAQ section text', 'Quick answers before you get in touch.', { area: true, max: 250 }),
      f('faq.contactButton', 'Contact button', 'Contact us', { max: 50 }),
    ],
  },
  {
    group: 'Contact form and service detail labels',
    fields: [
      f('contact.formTag', 'Quote form tag', 'Get a quote', { max: 50 }),
      f('contact.formTitle', 'Quote form heading', 'Tell us about your project', { max: 120 }),
      f('contact.formLead', 'Quote form helper text', 'Fill in the form and we reply with a plan, timeline and quote.', { area: true, max: 300 }),
      f('contact.nameLabel', 'Name field label', 'Your name', { max: 50 }),
      f('contact.namePlaceholder', 'Name field hint', 'e.g. Rahul Kumar', { max: 100 }),
      f('contact.contactLabel', 'Phone or email label', 'Phone or email', { max: 50 }),
      f('contact.contactPlaceholder', 'Phone or email hint', 'How can we reach you?', { max: 100 }),
      f('contact.serviceLabel', 'Service selection label', 'What do you need?', { max: 80 }),
      f('contact.multipleServices', 'Multiple services option', 'Multiple services', { max: 80 }),
      f('contact.detailsLabel', 'Project details label', 'Project details', { max: 80 }),
      f('contact.detailsPlaceholder', 'Project details hint', 'Tell us about your business, goals, budget and timeline.', { max: 200 }),
      f('contact.submitButton', 'Submit button', 'Send quote request', { max: 60 }),
      f('contact.sendingButton', 'Sending button', 'Sending…', { max: 40 }),
      f('contact.infoTitle', 'Contact information heading', 'Contact', { max: 50 }),
      f('contact.websiteLabel', 'Website contact label', 'Website', { max: 40 }),
      f('contact.phoneLabel', 'Phone contact label', 'Call us', { max: 40 }),
      f('contact.emailLabel', 'Email contact label', 'Email', { max: 40 }),
      f('contact.connectTitle', 'Social links heading', 'Connect with us', { max: 60 }),
      f('service.benefitsTag', 'Service benefits tag', 'Why it matters', { max: 60 }),
      f('service.benefitsTitle', 'Service benefits heading (use {service} for the service name)', 'What {service} does for your business', { max: 140 }),
      f('service.quoteButton', 'Service quote button (use {service} for the service name)', 'Get quote for {service}', { max: 100 }),
      f('service.processButton', 'Service process button', 'How we work', { max: 60 }),
      f('service.deliverablesTag', 'Deliverables tag', 'What you get', { max: 60 }),
      f('service.deliverablesTitle', 'Deliverables heading (use {service} for the service name)', 'Everything included in {service}', { max: 140 }),
      f('service.deliverablesLead', 'Deliverables text', 'Share your goals and we will tailor the deliverables to your needs. These are the items we commonly include.', { area: true, max: 400 }),
      f('service.stepsTag', 'Service process tag', 'How it works', { max: 60 }),
      f('service.stepsTitle', 'Service process heading (use {service} for the service name)', 'Our {service} process', { max: 140 }),
      f('service.audienceTag', 'Ideal client tag', 'Great for', { max: 60 }),
      f('service.audienceTitle', 'Ideal client heading (use {service} for the service name)', 'Who {service} is for', { max: 140 }),
      f('service.faqTag', 'Service FAQ tag', 'Questions', { max: 60 }),
      f('service.faqTitle', 'Service FAQ heading (use {service} for the service name)', '{service} FAQs', { max: 140 }),
      f('service.otherTag', 'Other services tag', 'Keep exploring', { max: 60 }),
      f('service.otherTitle', 'Other services heading', 'Other services you may need', { max: 140 }),
    ],
  },
  {
    group: 'Footer and shared copy',
    fields: [
      f('footer.description', 'Footer description', 'Branding, websites, marketing, photography and videography from one team.', { area: true, max: 250 }),
      f('footer.pagesTitle', 'Footer pages heading', 'Pages', { max: 50 }),
      f('footer.servicesTitle', 'Footer services heading', 'Services', { max: 50 }),
      f('footer.contactTitle', 'Footer contact heading', 'Contact', { max: 50 }),
      f('footer.followTitle', 'Footer social heading', 'Follow us', { max: 50 }),
    ],
  },
  {
    group: 'Not found page', fields: [
      f('notFound.title', 'Page title', 'Page not found', { max: 100 }),
      f('notFound.lead', 'Page text', 'This page does not exist. Go back to the home page or pick a page from the menu.', { area: true, max: 250 }),
      f('notFound.button', 'Home button', 'Back to home', { max: 50 }),
    ]
  },
  {
    group: 'Home: top banner',
    fields: [
      f('home.chip', 'Small tag above the heading', 'creating next', { max: 40 }),
      f('home.title1', 'Heading, line 1', 'Design. Build.', { max: 60 }),
      f('home.titleAccent', 'Heading, line 2 (coloured word)', 'Grow.', { max: 40 }),
      f('home.text', 'Text under the heading', 'Branding, websites, marketing, photography and videography from one team. Tell us what you need and get a quote.', { area: true, max: 300 }),
      f('home.btnPrimary', 'Main button text', 'Get quote', { max: 30 }),
      f('home.btnSecondary', 'Second button text', 'Our services', { max: 30 }),
    ],
  },
  {
    group: 'Home: section headings',
    fields: [
      f('why.tag', '"Why us" small tag', 'Why REDFOX', { max: 40 }),
      f('why.title', '"Why us" heading', 'Built to make your business easy to choose', { max: 120 }),
      f('why.lead', '"Why us" text', 'Everything you need to look good and get found, handled together.', { area: true, max: 300 }),
      f('work.tag', 'Work section small tag', 'Our work', { max: 40 }),
      f('work.title', 'Work section heading', 'What we make for you', { max: 120 }),
      f('work.lead', 'Work section text (also on Work page)', 'Browse by service. These are sample concepts that show our style.', { area: true, max: 300 }),
      f('cta.title', 'Bottom banner heading', 'Let’s build your brand', { max: 120 }),
    ],
  },
  {
    group: 'Banner at the bottom of inner pages',
    fields: [
      f('band.title', 'Banner heading', 'Ready to start your project?', { max: 120 }),
      f('band.serviceTitle', 'Service page banner heading (use {service} for the service name)', 'Ready to start with {service}?', { max: 140 }),
    ],
  },
  {
    group: 'Services page',
    fields: [
      f('services.title', 'Page title', 'Services', { max: 80 }),
      f('services.lead', 'Text under the title', 'Pick one service or combine several. We make it to the budget you set.', { area: true, max: 300 }),
    ],
  },
  {
    group: 'Work page', fields: [
      f('work.pageTitle', 'Page title', 'Our work', { max: 80 }),
      f('work.note', 'Work page note below examples', 'Sample concepts for illustration. Ask us for real project examples.', { area: true, max: 250 }),
    ]
  },
  {
    group: 'Blog page', fields: [
      f('blog.title', 'Page title', 'Ideas for growing brands', { max: 100 }),
      f('blog.lead', 'Text under the title', 'Practical thoughts on branding, websites, marketing and visual storytelling from the REDFOX team.', { area: true, max: 300 }),
      f('blog.emptyMessage', 'Message shown when no published posts exist', 'New articles are coming soon.', { max: 160 }),
    ]
  },
  {
    group: 'Process page',
    fields: [
      f('process.title', 'Page title', 'How we work', { max: 80 }),
      f('process.lead', 'Text under the title', 'Six steps from first message to results.', { area: true, max: 300 }),
    ],
  },
  {
    group: 'FAQ page',
    fields: [
      f('faq.title', 'Page title', 'Questions', { max: 80 }),
      f('faq.lead', 'Text under the title', 'Quick answers before you get in touch.', { area: true, max: 300 }),
      f('faq.moreTitle', 'Bottom heading', 'Still have a question?', { max: 100 }),
      f('faq.moreText', 'Bottom text', 'Send us a message and we will reply.', { max: 200 }),
    ],
  },
  {
    group: 'Contact page',
    fields: [
      f('contact.title', 'Page title', 'Contact us', { max: 80 }),
      f('contact.lead', 'Text under the title', 'Tell us what you need. We reply with a plan, timeline and quote.', { area: true, max: 300 }),
    ],
  },
  {
    group: 'About page headings',
    fields: [
      f('about.storyTag', 'Story small tag', 'Our Story', { max: 40 }),
      f('about.storyTitle', 'Story heading', "Brand's Trusted Creative Partner", { max: 120 }),
      f('about.teamTag', 'Team small tag', 'The team', { max: 40 }),
      f('about.teamTitle', 'Team heading', 'Five skills, one online', { max: 120 }),
      f('about.teamLead', 'Team text', 'Everyone you need for a brand sits in the same team, so work moves faster and looks consistent.', { area: true, max: 300 }),
    ],
  },
];

const nestSet = (obj, path, value) => {
  const keys = path.split('.');
  let o = obj;
  keys.slice(0, -1).forEach((k) => (o = o[k] ??= {}));
  o[keys.at(-1)] = value;
};

/** Stored flat values ({ 'home.chip': '...' }) + defaults => nested object the site uses. */
export function buildPages(stored = {}) {
  const out = {};
  for (const g of PAGE_SCHEMA) for (const fl of g.fields) nestSet(out, fl.path, stored?.[fl.path] || fl.def);
  return out;
}

export const SEO_PAGES = [
  { key: 'home', label: 'Home', title: 'REDFOX — online', description: 'Branding, websites, marketing, photography and videography from one team. Tell us what you need and get a quote.' },
  { key: 'about', label: 'About', title: 'About us', description: 'REDFOX is an advertising and marketing online. Design, development, photography, videography and marketing in one team.' },
  { key: 'services', label: 'Services', title: 'Services', description: 'Explore 12 services, including brand naming, creative, digital marketing, web development, e-commerce, SEO, photography, content, advertising and software.' },
  { key: 'work', label: 'Work', title: 'Our work', description: 'Browse sample concepts for branding, websites, marketing, photography and videography.' },
  { key: 'blog', label: 'Blog', title: 'Ideas for growing brands', description: 'Practical thoughts on branding, websites, marketing and visual storytelling from the REDFOX team.' },
  { key: 'process', label: 'Process', title: 'How we work', description: 'Six clear steps from your first message to results. See how a REDFOX project runs.' },
  { key: 'faq', label: 'FAQ', title: 'Questions', description: 'Quick answers about quotes, timelines, pricing and how we work.' },
  { key: 'contact', label: 'Contact', title: 'Contact us', description: 'Tell us what you need. We reply with a plan, timeline and quote.' },
];

export const DEFAULT_MEDIA = {
  featuredVideoId: 'h4V5lRwVksc',
  videoCards: [
    { title: 'Ideas in motion', kind: 'Brand stories' },
    { title: 'Made for the feed', kind: 'Reels & shorts' },
    { title: 'Built to grow', kind: 'Our services' },
  ],
  shorts: [
    { id: 'ZukQDeW0tjg', title: 'REDFOX Short 01', platform: 'Facebook', socialId: 'facebook' },
    { id: 'Q4yfAqX8LEk', title: 'REDFOX Short 02', platform: 'Instagram', socialId: 'instagram' },
    { id: 'ZiQBTgi8Ivc', title: 'REDFOX Short 03', platform: 'YouTube Shorts', socialId: 'youtube' },
  ],
};

export const defaultPageValues = () => Object.fromEntries(PAGE_SCHEMA.flatMap((group) => group.fields.map((field) => [field.path, field.def])));
export const defaultSeoValue = () => ({ siteName: 'REDFOX', pages: Object.fromEntries(SEO_PAGES.map(({ key, title, description }) => [key, { title, description }])) });

export function buildSeo(stored = {}) {
  const pages = {};
  for (const p of SEO_PAGES) {
    pages[p.key] = {
      title: stored?.pages?.[p.key]?.title || p.title,
      description: stored?.pages?.[p.key]?.description || p.description,
    };
  }
  return { siteName: stored?.siteName || 'REDFOX', pages };
}

