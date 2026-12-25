/**
 * Single source of truth for site-wide configuration.
 * Edit here to change navigation, dock, contact details, or featured content.
 */
export const SITE = {
  name: 'Bangalore Vibe',
  org: 'Shaynly',
  baseUrl: 'https://bangalores.in',
  inLanguage: 'en-IN',
  /* Cloudflare / AdSense configuration. Auto Ads are live with the verified
     publisher; ads.enabled: false turns all ad tags off temporarily. */
  ads: {
    enabled: true,
    client: 'ca-pub-4453876229797223',
    publisherId: 'pub-4453876229797223', // ads.txt
    /* Leave empty when using Auto Ads only. Fill with real numeric slot IDs
       (and optionally remove the Auto Ads script) to place manual ad units. */
    slots: {
      homeTop: '',
      homeMid: '',
      articleTop: '',
      articleMid: '',
      sidebar: ''
    }
  },
  verification: {
    google: 's0esWBmnyP4_uAlwHQWKMUxVqkFWLVEuYKlPmuPbW6c' // Search Console verification
  },
  description: 'Fast, free Bengaluru civic calculators and live tools — BESCOM bills, BBMP property tax, cost of living, salaries, ROI and more. Instant, private, zero sign-up.',
  author: 'Sivanandan N',
  canonicalOrigin: 'https://bangalores.in',
  contactEmail: 'contact@bangalores.in',
  partnerEmail: 'contact@shaynly.com',
  authorRole: 'Founder, Shaynly · Creator of Bangalore Vibe',
  authorLocation: 'Bengaluru, India',
  authorCanonical: '/author/sivanandan-n/',
  authorAlias: '/author/bangalores-in/',
  authorProfiles: [
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/sivanandan-n-shaynly', url: 'https://www.linkedin.com/in/sivanandan-n-shaynly/' },
    { id: 'github', label: 'GitHub', handle: '@NSivanandan', url: 'https://github.com/NSivanandan' },
    { id: 'website', label: 'Shaynly', handle: 'shaynly.com', url: 'https://shaynly.com' },
    { id: 'facebook', label: 'Facebook', handle: 'Bangalores.in', url: 'https://www.facebook.com/Bangalores.in/' },
    { id: 'instagram', label: 'Instagram', handle: '@shaynly_bb', url: 'https://www.instagram.com/shaynly_bb/' },
    { id: 'youtube', label: 'YouTube', handle: '@shaynly', url: 'https://www.youtube.com/@shaynly' },
    { id: 'slideshare', label: 'SlideShare', handle: 'SivanandanN1', url: 'https://www.slideshare.net/SivanandanN1' },
    { id: 'quora', label: 'Quora', handle: 'shaynly.quora.com', url: 'https://shaynly.quora.com/' },
    { id: 'pinterest', label: 'Pinterest', handle: 'Shaynly_Business_Marketing', url: 'https://in.pinterest.com/Shaynly_Business_Marketing/' }
  ],
  authorExpertise: [
    'AI-Native Growth Systems', 'SEO · AEO · GEO', 'Lean Six Sigma',
    'Healthcare & B2B Marketing', 'Brand Strategy', 'Predictive Analytics',
    'Client-Side Web Utilities', 'Zero-Latency Static Engineering'
  ],
  authorTimeline: [
    { year: '2018 — Present', role: 'Founder & Head of Growth', org: 'Shaynly', detail: 'Bengaluru consultancy for AI-driven brand marketing, search visibility and digital transformation; 100+ free browser-based business utilities.' },
    { year: '2020 — 2022', role: 'Head of Revenue Operations / Business Strategy / Global Marketing Director', org: 'Shaynly & Ferticare', detail: 'Led cross-functional teams, built brands from the ground up and unified marketing, attribution and operational governance.' },
    { year: '2013 — 2020', role: 'Team Lead · Process Trainer · QA Specialist', org: 'Omega Healthcare Management Services', detail: 'Quality assurance, process training and team leadership across healthcare operations in Bengaluru.' },
    { year: '2011 — 2013', role: 'Healthcare Analyst · Account Manager', org: 'Healthcare & B2B Services', detail: 'Analytical and client-facing foundations in healthcare data and account management.' }
  ],
  authorEducation: [
    { year: '2008 — 2011', title: 'Master of Computer Applications (MCA), Computer Science', org: 'KSR Institute for Engineering and Technology, Namakkal' },
    { year: '2006 — 2008', title: 'Higher Secondary (Computer Science & Biology)', org: 'Stanes Anglo Indian Higher Secondary School, Coonoor, Nilgiris' }
  ],
  authorRecommendations: [
    { name: 'Marsha Jane Orr', role: 'Earth Explorer · KIDS Adventure & Survival Packs', quote: 'Sivanandan provides excellent strategic leadership, marketing expertise and overall project insight. Each deliverable is professionally produced, strategic and on target — a professional who operates with integrity and competence, engaging both wisdom and heart.' },
    { name: 'Anna Rooney', role: 'EIA / ESIA', quote: 'He brings together precision, generosity and depth in a way that is rare to see online. Whether discussing AI, digital transformation or SEO strategy, his insights are practical, clear and drawn from real experience — and he actively helps others grow.' }
  ],
  tagline: 'Sharp civic tools, built to float.',
  heroSub: 'Zero-bloat Bengaluru utilities served from the edge. Estimate BESCOM bills, calculate BBMP property tax, compare living costs, benchmark salaries and model property ROI on any device — free, instant and private.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Tools', href: '/tools/' },
    { label: 'Guides', href: '/guides/' },
    { label: 'Archive', href: '/archive/' },
    { label: 'About', href: '/about-us/' }
  ],
  dock: [
    { label: 'Home', href: '/', icon: 'home' },
    { label: 'Tools', href: '/tools/', icon: 'tool' },
    { label: 'Guides', href: '/guides/', icon: 'guide' },
    { label: 'Archive', href: '/archive/', icon: 'archive' },
    { label: 'About', href: '/about-us/', icon: 'about' }
  ],
  categories: [
    { id: 'all', label: 'All' },
    { id: 'tools', label: 'Tools' },
    { id: 'history', label: 'History' },
    { id: 'civic', label: 'Civic' },
    { id: 'culture', label: 'Culture' },
    { id: 'lifestyle', label: 'Lifestyle' },
    { id: 'about', label: 'About' }
  ],
  /* Tools highlighted in the home bento. Add any new tool slug here to promote it. */
  featuredSlugs: [
    'bangalore-electricity-bill-calculator',
    'bengaluru-bbmp-property-tax-calculator',
    'bangalore-cost-of-living-comparison-calculator',
    'bangalore-it-job-salary-estimator',
    'property-investment-calculator-estimate-your-roi',
    'visiting-card-maker',
    'bangalore-home-loan-emi-calculator',
    'startup-runway-calculator'
  ],
  /* Ordered rules used by scripts/import-tools.js to assign `group:` to new tools. */
  toolGroupRules: [
    ['bills-tax', /bescom|electricity|property.?tax|bbmp|gst|invoice|branded.?bill|water.?bill|subsidy/i],
    ['wellness', /dosha|ayurved|stress|sun.?exposure|vitamin.?d|running.?pace|fitness|health|bmi|bmr|tdee|sleep|anxiety|calorie|nutrition/i],
    ['productivity', /schema|checklist|timezone|typing.?speed|seo|productivity|dev|markdown|sitemap|pomodoro|flashcard|habit.?tracker|converter/i],
    ['creative', /meme|qr|visiting.?card|business.?card|palette|color|email.?signature|resume|logo|gradient/i],
    ['fun', /flames|love|quiz|numerology|daisy|game/i],
    ['business', /b2b|business|pricing|eoq|economic.?order|equipment.?roi|inventory|holding.?cost|overtime|pto.?accrual|working.?capital|marketing.?roi|business.?growth/i],
    ['property', /home.?loan|emi|rent.?vs|roi|property.?invest|real.?estate|mortgage/i],
    ['money', /salary|ctc|cost.?of.?living|marketing|adsense|breakeven|runway|loan|financial|budget|invest/i]
  ],
  /* Locally vendored browser libraries for standalone tools. Reference by key in
     a page's frontmatter `vendor:` line so page JS sees the globals before init. */
  vendorLibs: {
    qrcode: '/assets/vendor/qrcode.min.js',
    html2canvas: '/assets/vendor/html2canvas.min.js',
    jspdf: '/assets/vendor/jspdf.umd.min.js'
  },
  /* Groups used by the home tool catalog filter. Assign `group:` in src/content/<slug>.html. */
  toolGroups: [
    { id: 'all', label: 'All tools' },
    { id: 'bills-tax', label: 'Bills & Tax' },
    { id: 'money', label: 'Money & Career' },
    { id: 'property', label: 'Property' },
    { id: 'creative', label: 'Design & Creative' },
    { id: 'fun', label: 'Fun & Quizzes' },
    { id: 'wellness', label: 'Health & Fitness' },
    { id: 'productivity', label: 'Work & Dev' },
    { id: 'business', label: 'Business & Ops' }
  ]
};
