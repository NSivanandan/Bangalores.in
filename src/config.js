/**
 * Single source of truth for site-wide configuration.
 * Edit here to change navigation, dock, contact details, or featured content.
 */
export const SITE = {
  name: 'Bangalore Vibe',
  org: 'Shaynly',
  baseUrl: 'https://bangalores.in',
  inLanguage: 'en-IN',
  description: 'Fast, free Bengaluru civic calculators, neighborhood guides, heritage stories and live tools — built with zero bloat.',
  author: 'Sivanandan N',
  canonicalOrigin: 'https://bangalores.in',
  contactEmail: 'contact@bangalores.in',
  partnerEmail: 'contact@shaynly.com',
  tagline: 'Sharp civic tools, built to float.',
  heroSub: 'Zero-bloat Bengaluru utilities and city guides served from the edge. Estimate BESCOM bills, compare living costs, calculate BBMP property tax, and explore heritage layers on any device.',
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
  featuredSlugs: [
    'bangalore-electricity-bill-calculator',
    'bengaluru-bbmp-property-tax-calculator',
    'bangalore-cost-of-living-comparison-calculator',
    'bangalore-it-job-salary-estimator',
    'architectural-marvels-and-royal-mysteries-the-untold-story-of-bangalore-palace',
    'bangalores-rich-history-and-heritage-sites',
    'top-5-fast-developing-areas-in-bangalore',
    'exploring-the-historic-and-interesting-facts-about-indiranagar-bangalore'
  ]
};
