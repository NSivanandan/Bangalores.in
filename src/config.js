/**
 * Single source of truth for site-wide configuration.
 * Edit here to change navigation, dock, contact details, or featured content.
 */
export const SITE = {
  name: 'Bangalore Vibe',
  org: 'Shaynly',
  baseUrl: 'https://bangalores.in',
  inLanguage: 'en-IN',
  description: 'Fast, free Bengaluru civic calculators and live tools — BESCOM bills, BBMP property tax, cost of living, salaries, ROI and more, built with zero bloat.',
  author: 'Sivanandan N',
  canonicalOrigin: 'https://bangalores.in',
  contactEmail: 'contact@bangalores.in',
  partnerEmail: 'contact@shaynly.com',
  authorRole: 'Founder, Shaynly · Creator of Bangalore Vibe',
  authorLocation: 'Bengaluru, India',
  authorProfiles: [
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/sivanandan-n-shaynly', url: 'https://www.linkedin.com/in/sivanandan-n-shaynly/' },
    { id: 'github', label: 'GitHub', handle: '@NSivanandan', url: 'https://github.com/NSivanandan' },
    { id: 'facebook', label: 'Facebook', handle: 'Bangalores.in', url: 'https://www.facebook.com/Bangalores.in/' },
    { id: 'instagram', label: 'Instagram', handle: '@shaynly_bb', url: 'https://www.instagram.com/shaynly_bb/' },
    { id: 'youtube', label: 'YouTube', handle: '@shaynly', url: 'https://www.youtube.com/@shaynly' },
    { id: 'website', label: 'Shaynly', handle: 'shaynly.com', url: 'https://shaynly.com' }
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
    'visiting-card-maker'
  ],
  /* Groups used by the home tool catalog filter. Assign `group:` in src/content/<slug>.html. */
  toolGroups: [
    { id: 'all', label: 'All tools' },
    { id: 'bills-tax', label: 'Bills & Tax' },
    { id: 'money', label: 'Money & Career' },
    { id: 'property', label: 'Property' },
    { id: 'creative', label: 'Design & Creative' },
    { id: 'fun', label: 'Fun & Quizzes' }
  ]
};
