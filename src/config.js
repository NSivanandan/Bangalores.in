/**
 * Single source of truth for site-wide configuration.
 * Edit here to change navigation, dock, contact details, or featured content.
 */
/* Exactly 5 top-level tool categories. Fine-grained `group:` tags from the
   importer map onto these via GROUP_TO_CATEGORY so every tool has one home. */
const TOOL_CATEGORIES = [
  { id: 'bills-property', label: 'Bills & Property', blurb: 'BESCOM bills, BBMP tax, home loans and property ROI.', groups: ['bills-tax', 'property'] },
  { id: 'money', label: 'Money & Career', blurb: 'Salaries, budgets, investments, loans and planning.', groups: ['money'] },
  { id: 'business', label: 'Business & Ops', blurb: 'Pricing, inventory, marketing ROI, payroll and growth.', groups: ['business'] },
  { id: 'work-creative', label: 'Work & Creative', blurb: 'SEO, timers, flashcards, converters, cards and design.', groups: ['productivity', 'creative'] },
  { id: 'health-fun', label: 'Health & Fun', blurb: 'BMI, dosha, stress, sleep, quizzes and love games.', groups: ['wellness', 'fun'] }
];
const GROUP_TO_CATEGORY = Object.fromEntries(
  TOOL_CATEGORIES.flatMap(c => c.groups.map(g => [g, c.id]))
);

const ARTICLE_CATEGORIES = [
  { id: 'history', label: 'History', blurb: 'Heritage sites, palace mysteries and Bengaluru’s past.' },
  { id: 'civic', label: 'Civic', blurb: 'Metro, startups, markets and city life.' },
  { id: 'culture', label: 'Culture', blurb: 'Food markets, nightlife and local traditions.' },
  { id: 'lifestyle', label: 'Lifestyle', blurb: 'Neighborhoods and living in Bengaluru.' },
  { id: 'about', label: 'About', blurb: 'About Bangalore Vibe, Shaynly and contact details.' }
];

const AUTHOR_PROFILES = [
  { id: 'linkedin', label: 'LinkedIn', handle: 'in/sivanandan-n-shaynly', url: 'https://www.linkedin.com/in/sivanandan-n-shaynly/' },
  { id: 'github', label: 'GitHub', handle: '@NSivanandan', url: 'https://github.com/NSivanandan' },
  { id: 'website', label: 'Shaynly', handle: 'shaynly.com', url: 'https://shaynly.com' },
  { id: 'facebook', label: 'Facebook', handle: 'Bangalores.in', url: 'https://www.facebook.com/Bangalores.in/' },
  { id: 'instagram', label: 'Instagram', handle: '@shaynly_bb', url: 'https://www.instagram.com/shaynly_bb/' },
  { id: 'youtube', label: 'YouTube', handle: '@shaynly', url: 'https://www.youtube.com/@shaynly' },
  { id: 'slideshare', label: 'SlideShare', handle: 'SivanandanN1', url: 'https://www.slideshare.net/SivanandanN1' },
  { id: 'quora', label: 'Quora', handle: 'shaynly.quora.com', url: 'https://shaynly.quora.com/' },
  { id: 'pinterest', label: 'Pinterest', handle: 'Shaynly_Business_Marketing', url: 'https://in.pinterest.com/Shaynly_Business_Marketing/' }
];
const DIRECT_LINKEDIN = AUTHOR_PROFILES.find(p => p.id === 'linkedin').url;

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
    google: 's0esWBmnyP4_uAlwHQWKMUxVqkFWLVEuYKlPmuPbW6c', // Search Console verification
    bing: '' // Optional: set Bing Webmaster msvalidate.01 token to emit its meta tag
  },
  description: 'Fast, free Bengaluru civic calculators and live tools — BESCOM bills, BBMP property tax, cost of living, salaries, ROI and more. Instant, private, zero sign-up.',
  author: 'Sivanandan N',
  canonicalOrigin: 'https://bangalores.in',
  authorRole: 'Founder, Shaynly · Creator of Bangalore Vibe',
  authorLocation: 'Bengaluru, India',
  authorCanonical: '/author/sivanandan-n/',
  authorAlias: '/author/bangalores-in/',
  /* The only two direct contact channels shown on /contact-us/. */
  contactLinkedIn: DIRECT_LINKEDIN,
  contactWhatsApp: '+919894446685',
  contactWhatsAppUrl: 'https://wa.me/919894446685',
  authorProfiles: AUTHOR_PROFILES,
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
    { label: 'Tools', href: '/tools/', menu: 'tools' },
    { label: 'Articles', href: '/articles/', menu: 'articles' },
    { label: 'About', href: '/about-us/' }
  ],
  dock: [
    { label: 'Home', href: '/', icon: 'home' },
    { label: 'Tools', href: '/tools/', icon: 'categories' },
    { label: 'Articles', href: '/articles/', icon: 'guide' },
    { label: 'About', href: '/about-us/', icon: 'about' }
  ],
  /* 5 tool categories + 5 article categories; every category gets an archive page. */
  categories: [
    { id: 'all', label: 'All' },
    ...TOOL_CATEGORIES,
    ...ARTICLE_CATEGORIES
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
  /* The 5 tool categories used by the menu, home filters, /tools/ listing and
     same-category "Related on Bangalore Vibe" suggestions. */
  toolGroups: [
    { id: 'all', label: 'All tools' },
    ...TOOL_CATEGORIES
  ],
  groupToCategory: GROUP_TO_CATEGORY,
  /* Editorial depth for the 5 tool-category archive hubs. Each hub gets unique
     Bengaluru-specific guidance, a "Start here" featured block and native FAQs
     that automatically feed FAQPage JSON-LD via extractFaqs(). */
  toolHubContent: {
    'bills-property': {
      featured: ['bangalore-electricity-bill-calculator', 'bengaluru-bbmp-property-tax-calculator', 'rent-vs-buy-calculator'],
      intro: 'Bengaluru household bills and property decisions follow city-specific rules that generic calculators often miss. Electricity bills depend on BESCOM LT-2(a) slab tariffs, monthly consumption and the Gruha Jyoti free-unit entitlement; BBMP property tax uses annual rental value, zone, building age and occupancy; and home-loan EMIs interact with prepayments, registration charges and maintenance. Use these Bangalore Vibe utilities to estimate a BESCOM bill before it arrives, check your BBMP tax liability, model a loan EMI, compare renting against buying in Bengaluru neighbourhoods, and project long-term property ROI. Every calculation runs locally in your browser — no bill, assessment number or income figure is uploaded.',
      faqs: [
        { q: 'How are BESCOM domestic electricity bills calculated in Bengaluru?', a: 'BESCOM LT-2(a) domestic bills apply sliding slab rates to monthly units consumed, plus fixed charges, electricity duty and applicable subsidies. The Bangalore Vibe BESCOM calculator estimates slab-wise cost and shows how the Gruha Jyoti 200-unit free entitlement changes the payable amount. Slabs and tariffs should be cross-checked against the latest BESCOM notification.' },
        { q: 'What factors decide BBMP property tax in Bengaluru?', a: 'Bengaluru property tax (still widely called BBMP tax; now administered by the five city corporations under the Greater Bengaluru Authority) is computed from the annual rental value of the property, adjusted for zone, building age, carpet area and occupancy. The BBMP Property Tax Calculator estimates the base tax and early-payment rebate before you check your dues on bbmptax.karnataka.gov.in.' },
        { q: 'Is it better to rent or buy a home in Bengaluru?', a: 'It depends on your horizon, down payment, loan interest, expected rent growth and property appreciation. The Rent vs Buy Calculator and Property Investment ROI Calculator model those variables side by side so you can compare total cash outlay rather than just monthly EMI versus rent.' }
      ]
    },
    'money': {
      featured: ['bangalore-cost-of-living-comparison-calculator', 'bangalore-it-job-salary-estimator', 'bangalore-financial-goal-planner'],
      intro: 'Money decisions in Bengaluru have a local texture: IT compensation packages mix fixed pay, bonuses and equity; living costs swing sharply between Indiranagar, Whitefield and BTM Layout; and SIP, loan and emergency-fund planning must account for real Bengaluru rents and commute budgets. This hub brings together calculators for CTC and take-home pay, city-to-city cost-of-living comparison, financial goals, SIP growth, loan prepayment, AdSense revenue and startup runway. Each tool is transparent about its assumptions and runs entirely client-side, so salary slips, bank figures and business numbers never leave your device. Start with a flagship calculator below, then use the connected tools to stress-test the same decision from another angle.',
      faqs: [
        { q: 'How is take-home salary estimated from a Bengaluru CTC?', a: 'Start with fixed annual CTC, subtract employee PF, gratuity and applicable income tax under the regime you choose, then add bonuses or ESOPs separately. The Bangalore IT Job Salary Estimator and Employee CTC Cost Estimator show both the employee and employer view of the same package.' },
        { q: 'Which tool compares Bengaluru living costs with another city?', a: 'The Bengaluru Cost of Living Comparison Calculator benchmarks rent, groceries, transport, utilities, lifestyle and services against a second city so you can see the monthly gap and potential savings.' },
        { q: 'Are my salary and investment inputs stored anywhere?', a: 'No. Every money calculator on Bangalore Vibe executes in your browser using client-side JavaScript. There is no account, no server submission and no analytics payload containing your financial inputs.' }
      ]
    },
    'business': {
      featured: ['marketing-roi-analyzer', 'breakeven-calculator', 'working-capital-loan-calculator'],
      intro: 'Running a business in Bengaluru means balancing payroll, marketing spend, inventory and cash flow in a fast-moving local market. These operations calculators help founders, finance teams and agencies price products, compute break-even volume, model economic order quantity and inventory holding cost, estimate working-capital loan needs, check business-loan eligibility, forecast overtime and PTO accrual, and measure marketing or equipment ROI. Rather than replacing a chartered accountant, the tools give you a fast, auditable first pass so you can discuss numbers with your team or lender with confidence. All assumptions are visible on the page, and every input stays inside your browser session.',
      faqs: [
        { q: 'How do I calculate break-even for a Bengaluru business?', a: 'Divide total fixed monthly costs (rent, salaries, software, utilities) by the contribution margin per unit — selling price minus variable cost. The Break-even Calculator also shows the monthly sales needed to hit a target profit.' },
        { q: 'What is working capital and when does a loan help?', a: 'Working capital funds the gap between paying suppliers and receiving customer payments. The Working Capital Loan Calculator estimates the shortfall from receivables, inventory and payables cycles so you can size a facility realistically.' },
        { q: 'Can these tools evaluate marketing spend for a local startup?', a: 'Yes. The Marketing ROI Analyzer and B2B Marketing Budget Calculator let you model lead volume, conversion rate, average deal value and CAC before committing budget to channels.' }
      ]
    },
    'work-creative': {
      featured: ['bangalore-it-resume-builder', 'faq-schema-generator', 'visiting-card-maker'],
      intro: 'Bengaluru professionals, creators and small studios need lightweight workspace utilities that work instantly without sign-up. This hub covers SEO and publishing tools (FAQPage schema generator, XML sitemap generator, Markdown-to-HTML converter, SEO checklists), career and identity tools (IT resume builder, visiting card maker, branded UPI QR generator, email signature designer), and everyday productivity aids (Pomodoro timer, flashcards, habit tracker, typing-speed test, timezone overlap finder, colour palette generator). Each utility produces clean, exportable output you can paste into a CMS, share with a client or download directly. They are deliberately browser-only: no resume draft, client card or content outline is stored on our servers.',
      faqs: [
        { q: 'Which tools help a Bengaluru IT professional prepare a job application?', a: 'Use the Bangalore IT Resume Builder to structure roles and projects, the LinkedIn SEO Checklist to tighten your profile, and the Timezone Overlap Finder to schedule interviews with overseas teams.' },
        { q: 'Can I generate valid FAQPage JSON-LD for my website?', a: 'Yes. The FAQ Schema Generator builds clean application/ld+json markup from your question-and-answer pairs, ready to paste into a page or WordPress Custom HTML block.' },
        { q: 'Do I need to install anything or create an account?', a: 'No. Every tool in this category runs on static HTML and vanilla JavaScript in your browser, with no account, upload or backend processing.' }
      ]
    },
    'health-fun': {
      featured: ['bmi-calculator', 'bmr-tdee-calculator', 'stress-level-calculator'],
      intro: 'Wellness and light entertainment for Bengaluru routines — from desk-job fitness and monsoon sleep patterns to weekend quizzes with friends. Calculate BMI using Asian-Indian cutoffs as well as WHO bands, estimate BMR and daily calorie needs, assess Ayurvedic dosha tendencies, review stress and sleep-anxiety scores, check sun-exposure guidelines for Vitamin D, and train for a running pace. When you need a break, the FLAMES calculator, love-language quiz, name numerology and He Loves Me, He Loves Me Not daisy game are instant and shareable. These tools are educational, not medical advice — consult a qualified clinician for diagnosis or treatment. Inputs are processed locally and never transmitted.',
      faqs: [
        { q: 'Why does the BMI calculator use Asian-Indian cutoffs?', a: 'Indian adults tend to face metabolic risk at lower BMI values than the WHO general thresholds, so the tool shows both WHO bands and Asian-Indian cutoffs alongside a healthy weight range for your height.' },
        { q: 'How accurate are BMR and TDEE estimates?', a: 'They are population-level estimates based on age, height, weight, sex and activity level. Use them as a starting point and adjust with real-world tracking; they are not a clinical prescription.' },
        { q: 'Are quiz and wellness inputs private?', a: 'Yes. All answers, scores and results are computed in your browser. Nothing is saved to a database or shared with third parties.' }
      ]
    }
  }
};
