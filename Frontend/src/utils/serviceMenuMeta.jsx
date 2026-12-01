import React from 'react';

const BANNER_FALLBACKS = {
  design: '/banners/category-design.jpg',
  code: '/banners/category-development.jpg',
  growth: '/banners/category-marketing.jpg',
  it: '/banners/category-it.jpg',
};

export function getCategoryVisualMeta(category) {
  const iconKey = String(category?.icon || '').trim().toLowerCase();
  const name = String(category?.name || '').toLowerCase();

  if (
    iconKey === 'design' ||
    name.includes('design') ||
    name.includes('creative') ||
    name.includes('brand')
  ) {
    return {
      key: 'design',
      tagline: category?.tagline || 'Build memorable brands and experiences.',
      bannerImage: category?.bannerImage || BANNER_FALLBACKS.design,
      badgeClass: 'badge-cyan',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="13.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="8.5" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="6.5" cy="12.5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z" />
        </svg>
      ),
    };
  }

  if (
    iconKey === 'code' ||
    name.includes('dev') ||
    name.includes('tech') ||
    name.includes('product') ||
    name.includes('software')
  ) {
    return {
      key: 'code',
      tagline: category?.tagline || 'Build powerful digital solutions.',
      bannerImage: category?.bannerImage || BANNER_FALLBACKS.code,
      badgeClass: 'badge-blue',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="8 7 3 12 8 17" />
          <polyline points="16 7 21 12 16 17" />
          <line x1="14" y1="5" x2="10" y2="19" />
        </svg>
      ),
    };
  }

  if (
    iconKey === 'growth' ||
    name.includes('marketing') ||
    name.includes('growth') ||
    name.includes('ads') ||
    name.includes('seo')
  ) {
    return {
      key: 'growth',
      tagline: category?.tagline || 'Reach audiences and drive growth.',
      bannerImage: category?.bannerImage || BANNER_FALLBACKS.growth,
      badgeClass: 'badge-sky',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      ),
    };
  }

  if (
    iconKey === 'it' ||
    name.includes('it') ||
    name.includes('business') ||
    name.includes('cloud')
  ) {
    return {
      key: 'it',
      tagline: category?.tagline || 'Keep your business connected and productive.',
      bannerImage: category?.bannerImage || BANNER_FALLBACKS.it,
      badgeClass: 'badge-royal',
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M2 20h20" />
        </svg>
      ),
    };
  }

  return {
    key: 'grid',
    tagline: category?.tagline || 'Tailored digital solutions for your business.',
    bannerImage: category?.bannerImage || BANNER_FALLBACKS.code,
    badgeClass: 'badge-blue',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  };
}

const GoogleGIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const MetaInfinityIcon = () => (
  <svg viewBox="0 0 24 16" width="16" height="12" fill="none" stroke="#0081FB" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5.5 3.5C3.2 3.5 1.8 5.4 1.8 8s1.4 4.5 3.7 4.5c2 0 3.5-1.8 6.5-4.5 3-2.7 4.5-4.5 6.5-4.5 2.3 0 3.7 1.9 3.7 4.5s-1.4 4.5-3.7 4.5c-2 0-3.5-1.8-6.5-4.5-3-2.7-4.5-4.5-6.5-4.5z" />
  </svg>
);

const MicrosoftSquaresIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <rect x="2" y="2" width="9" height="9" fill="#F25022" rx="1" />
    <rect x="13" y="2" width="9" height="9" fill="#7FBA00" rx="1" />
    <rect x="2" y="13" width="9" height="9" fill="#00A4EF" rx="1" />
    <rect x="13" y="13" width="9" height="9" fill="#FFB900" rx="1" />
  </svg>
);

export function getServiceRowIcon(service) {
  const slug = String(service?.slug || '').toLowerCase();
  const title = String(service?.title || '').toLowerCase();
  const rawIcon = String(service?.icon || '').trim();

  // Branded & curated service icons
  if (slug.includes('google-ads') || (title.includes('google') && title.includes('meta'))) {
    return (
      <span className="gvn-dual-brand-icon">
        <GoogleGIcon />
        <MetaInfinityIcon />
      </span>
    );
  }

  if (slug.includes('microsoft-365') || title.includes('microsoft 365')) {
    return <MicrosoftSquaresIcon />;
  }

  if (slug.includes('google-workspace') || title.includes('google workspace')) {
    return <GoogleGIcon />;
  }

  if (slug.includes('local-seo') || title.includes('local seo') || title.includes('google business')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="#0ea5e9" aria-hidden="true">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
      </svg>
    );
  }

  if (slug.includes('ui-ux') || title.includes('ui & ux') || title.includes('ui/ux')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
        <circle cx="9.5" cy="10" r="1.2" fill="#0ea5e9" stroke="none" />
        <path d="M12.5 9h4M12.5 11.5h3" stroke="#0ea5e9" />
      </svg>
    );
  }

  if (slug.includes('branding') || slug.includes('custom-software') || title.includes('brand') || title.includes('api')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 3 21 8 12 13 3 8 12 3" />
        <polyline points="3 13 12 18 21 13" />
        <polyline points="3 17.5 12 22 21 17.5" stroke="#0ea5e9" />
      </svg>
    );
  }

  if (slug.includes('creative-design') || title.includes('creative')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <polygon points="10 8.5 15.5 11 10 13.5 10 8.5" fill="#0ea5e9" stroke="none" />
        <line x1="8" y1="21" x2="16" y2="21" />
      </svg>
    );
  }

  if (slug === 'website-design' || title === 'website design') {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="9" x2="9" y2="20" stroke="#0ea5e9" />
      </svg>
    );
  }

  if (slug.includes('website-development') || title.includes('website dev')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="11" rx="2" />
        <path d="M2 19h20" stroke="#0ea5e9" />
      </svg>
    );
  }

  if (slug.includes('application') || title.includes('application')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" stroke="#0ea5e9" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="#0ea5e9" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
      </svg>
    );
  }

  if (slug === 'digital-marketing' || title === 'digital marketing') {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="5" y1="20" x2="5" y2="14" />
        <line x1="10" y1="20" x2="10" y2="11" stroke="#0ea5e9" />
        <line x1="15" y1="20" x2="15" y2="8" />
        <polyline points="4 10 11 6 19 4" stroke="#0ea5e9" />
      </svg>
    );
  }

  if (slug.includes('social-media') || title.includes('social media')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#0ea5e9" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="2.8" fill="#ffffff" />
        <circle cx="6" cy="12" r="2.8" fill="#ffffff" />
        <circle cx="18" cy="19" r="2.8" fill="#ffffff" />
        <line x1="8.6" y1="10.7" x2="15.4" y2="6.3" stroke="#1e40af" />
        <line x1="8.6" y1="13.3" x2="15.4" y2="17.7" stroke="#1e40af" />
      </svg>
    );
  }

  if (slug.includes('email') || title.includes('email')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <polyline points="3 7 12 13 21 7" stroke="#0ea5e9" />
      </svg>
    );
  }

  if (slug.includes('it-support') || title.includes('it support')) {
    return (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 13a8 8 0 0 1 16 0" />
        <rect x="3" y="13" width="3.5" height="5" rx="1.5" stroke="#0ea5e9" />
        <rect x="17.5" y="13" width="3.5" height="5" rx="1.5" stroke="#0ea5e9" />
        <path d="M20 18a3 3 0 0 1-3 3h-3" />
      </svg>
    );
  }

  // Fallback for custom admin-created services (image URL or clean icon)
  if (/^(\/|https?:\/\/)/i.test(rawIcon)) {
    return <img src={rawIcon} alt="" style={{ width: 17, height: 17, objectFit: 'contain' }} />;
  }

  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1e40af" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2z" />
      <circle cx="12" cy="12" r="2.5" fill="#0ea5e9" stroke="none" />
    </svg>
  );
}
