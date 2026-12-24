// Everything you are likely to edit lives in this file.
// Leave a value as "" if you don't have it yet.

// While true, missing details show as dashed "To add" notes.
// Set to false before launch: anything still missing is then hidden.
export const showPlaceholders = false;

export const site = {
  name: 'EPICDEV',
  url: '', // e.g. "https://epicdev.in", used for SEO tags and the sitemap
  title: 'EPICDEV | Web design, development and SEO studio',
  description:
    'EPICDEV is an independent studio that designs and builds websites, web apps and search-ready digital products for growing businesses.',
  founder: 'Shobat',
  founderBio: '', // one or two sentences in your own voice
  founderPhoto: '', // e.g. "/shobat.jpg" (put the file in /public). Empty = a placeholder
  email: '',
  phone: '', // shown as typed, e.g. "+91 98765 43210"
  // Full addresses, e.g. "https://www.instagram.com/yourname". Instagram also shows as a button in Contact
  socials: { LinkedIn: '', Instagram: '', GitHub: '' },
  // Google Apps Script address that saves enquiries to a Google Sheet, see README.md.
  // Looks like "https://script.google.com/macros/s/.../exec"
  formEndpoint: 'https://script.google.com/macros/s/AKfycbx6YcGKE1pQnbFL2uMqi3d_M-JuYyJ_mm6AhPd3Ats8X3zQR49DwQ6F2Vwb7sXnEHQx/exec',
  // The 3D character, in /public/models. Empty = a contour-line head
  avatarModel: '/models/dragon.glb',
};

export const services = [
  {
    name: 'Website Development',
    tag: 'Fast, search-ready websites on clean code.',
    desc: 'Marketing sites and business websites designed and built from scratch, responsive on every screen and easy for your team to update.',
    items: ['Responsive marketing websites', 'CMS setup and training', 'Core Web Vitals tuning', 'Analytics and tracking setup'],
  },
  {
    name: 'Custom Web Applications',
    tag: 'Portals, dashboards and tools shaped around your workflow.',
    desc: 'When off-the-shelf software gets in the way, we scope and build web apps that fit how your team and customers actually work.',
    items: ['Product scoping and roadmap', 'Dashboards and admin panels', 'APIs and third-party integrations', 'Authentication and user roles'],
  },
  {
    name: 'UI/UX Design',
    tag: 'Interfaces people understand at first glance.',
    desc: 'Research-led interface design: clear journeys, considered type and a design system developers can build from without guesswork.',
    items: ['User research and journeys', 'Wireframes and prototypes', 'Visual design systems', 'Usability reviews'],
  },
  {
    name: 'SEO Optimization',
    tag: 'Get found on Google and in AI search answers.',
    desc: 'Technical fixes, content strategy and structured data, so search engines and AI assistants can find, understand and cite your pages.',
    items: ['Technical SEO audit', 'Keyword and content strategy', 'On-page and schema markup', 'Search Console reporting'],
  },
  {
    name: 'Digital Marketing',
    tag: 'Campaigns that bring the right people in.',
    desc: 'Social, paid and content campaigns planned around your goals, with reporting that shows what is working and what to change.',
    items: ['Social media strategy', 'Paid ads setup and management', 'Content and email campaigns', 'Monthly performance reports'],
  },
  {
    name: 'Website Maintenance',
    tag: 'Updates, backups and monitoring, handled.',
    desc: 'Ongoing care so your site stays secure, fast and current after launch, with a clear plan for updates and quick fixes.',
    items: ['Security and software updates', 'Uptime monitoring', 'Backups and recovery', 'Content edits on request'],
  },
];

// Add a project by copying the block below. The first one is the featured case.
export const projects = [
  {
    name: 'JAVION',
    category: 'Retail website',
    sector: 'Home appliances and electricals, Amritsar',
    url: 'https://javion.in',
    overview:
      'A product website for Javion Electronics, an appliance and electricals store in Amritsar. Shoppers can browse by category and see products with current prices and discounts.',
    services: '',
    technologies: '',
    year: '',
    problem: '',
    solution: '',
    approach: '',
    // Put screenshots in /public/work, then e.g. "/work/javion-home.jpg"
    images: { home: '', product: '', mobile: '' },
  },
];

// Set to true once you have checked that every tool below is one you use.
export const toolsConfirmed = false;
export const expertise = [
  { name: 'Frontend development', short: 'Frontend', tools: 'JavaScript / React / Next.js / Three.js / CSS' },
  { name: 'Backend development', short: 'Backend', tools: 'Node.js / REST APIs / Databases / Authentication' },
  { name: 'UI/UX design', short: 'UI/UX', tools: 'Figma / Wireframes / Prototypes / Design systems' },
  { name: 'Search engine optimization', short: 'SEO', tools: 'Search Console / Technical audits / Schema / AI search' },
  { name: 'Digital marketing', short: 'Marketing', tools: 'Meta Ads / Google Ads / GA4 / Content strategy' },
  { name: 'Performance optimization', short: 'Speed', tools: 'Core Web Vitals / Image delivery / Caching / Accessibility' },
];

export const process = [
  { name: 'Discovery and research', desc: 'We learn your business, audience and competitors, and agree what success looks like.', out: 'Project brief' },
  { name: 'Strategy and planning', desc: 'Sitemap, content plan, SEO groundwork and a realistic timeline.', out: 'Roadmap and sitemap' },
  { name: 'UI/UX design', desc: 'Wireframes first, then high-fidelity screens and a clickable prototype.', out: 'Prototype' },
  { name: 'Development', desc: 'Clean, responsive code with a CMS your team can use, built in stages you can review.', out: 'Staging site' },
  { name: 'Testing and optimization', desc: 'Cross-device checks, accessibility, speed and SEO tuning before go-live.', out: 'QA report' },
  { name: 'Launch and support', desc: 'Go-live, analytics setup and an ongoing plan for updates and growth.', out: 'Live site and care plan' },
];

export const reasons = [
  { name: 'Design-focused development', desc: 'The person who designs your site understands how it gets built, so nothing is lost between mockup and code.' },
  { name: 'Business goals first', desc: 'Every decision ties back to what you need the site to do: enquiries, sales or trust.' },
  { name: 'SEO and speed built in', desc: 'Search structure and performance are part of the build, not an add-on after launch.' },
  { name: 'Direct contact, real support', desc: 'You talk to the people doing the work, and we stay on after launch.' },
];
