import { servicesData } from './servicesData.js';

const envSiteUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  (typeof process !== 'undefined' && process.env && process.env.VITE_SITE_URL) ||
  'https://genvaani.com.au';

export const SITE_URL = String(envSiteUrl).replace(/\/+$/, '');
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-genvaani.jpg`;
export const OG_IMAGE_META = {
  url: DEFAULT_OG_IMAGE,
  width: 2100,
  height: 1200,
  type: 'image/jpeg',
};
export const FAVICON_META = {
  url: `${SITE_URL}/favicon.png`,
  width: 1500,
  height: 1500,
  type: 'image/png',
};

export const BRAND_INFO = {
  name: 'GenVaani',
  alternateNames: ['Gen-Vaani', 'GenVaani Australia', 'Gen-Vaani Australia'],
  tagline: 'Your Voice, Always Heard',
  description:
    'GenVaani (Gen-Vaani) is a Canberra, Australia digital engineering, IT support, digital marketing, and creative agency helping Australian businesses build high-converting websites, reliable IT systems, and measurable growth.',
  email: 'hello@genvaani.com.au',
  phones: ['+61 426 650 425', '+61 451 178 619'],
  address: {
    locality: 'Canberra',
    region: 'ACT',
    countryCode: 'AU',
    countryName: 'Australia',
  },
  geo: {
    latitude: -35.2809,
    longitude: 149.13,
  },
  areaServed: [
    { type: 'City', name: 'Canberra' },
    { type: 'AdministrativeArea', name: 'Australian Capital Territory' },
    { type: 'City', name: 'Sydney' },
    { type: 'City', name: 'Melbourne' },
    { type: 'City', name: 'Brisbane' },
    { type: 'City', name: 'Perth' },
    { type: 'City', name: 'Adelaide' },
    { type: 'Country', name: 'Australia' },
  ],
  knowsAbout: [
    'Website Development',
    'Web Application Development',
    'Custom Software & API Integration',
    'Business IT Support',
    'Microsoft 365 Setup & Administration',
    'Google Workspace Setup & Migration',
    'Business Email Solutions (SPF, DKIM, DMARC)',
    'Digital Marketing',
    'Local SEO & Google Business Profile Optimization',
    'Google Ads & Meta Ads Management',
    'UI & UX Design',
    'Branding & Identity Design',
  ],
  openingHours: {
    daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '18:00',
  },
  socialLinks: [
    'https://www.instagram.com/genvaani.australia/',
    'https://www.linkedin.com/in/gen-vaani-australia-243348424/',
    'https://www.facebook.com/people/GenVaani/61584871261698/',
    'https://www.tiktok.com/@genvaani.australia',
  ],
};

export const HOME_FAQS = [
  {
    question: 'What is GenVaani and what services do you offer in Australia?',
    answer:
      'GenVaani (Gen-Vaani) is a Canberra, Australia digital technology and consulting agency offering Website Development, Custom Software & APIs, Business IT Support (Microsoft 365, Google Workspace, Business Email Solutions), Digital Marketing (Google & Meta Ads, Local SEO, Social Media, Email Marketing), and UI/UX & Brand Design for businesses across Australia.',
  },
  {
    question: 'Do you provide website development and IT support in Canberra and across Australia?',
    answer:
      'Yes. Headquartered in Canberra, ACT, GenVaani delivers custom website development, web applications, and managed IT support—including Microsoft 365 setup, Google Workspace migration, and general IT helpdesk—for organisations in Canberra, Sydney, Melbourne, Brisbane, and Australia-wide.',
  },
  {
    question: 'How does GenVaani help businesses grow with Digital Marketing and Local SEO?',
    answer:
      'We combine conversion-focused web engineering with Google & Meta Ads, Local SEO & Google Business Profile optimisation, Social Media Management, and high-deliverability Email Marketing tailored for Australian markets.',
  },
  {
    question: 'Is GenVaani secure and can you integrate with existing business systems?',
    answer:
      'Yes. Security is built in across every build with HTTPS/TLS, role-based access control, SPF/DKIM/DMARC email authentication, and seamless API integrations with CRMs, accounting tools, Microsoft 365, and Google Workspace.',
  },
];

const SERVICE_SEO_TITLES = {
  'ui-ux-design': 'UI & UX Design',
  'branding-identity': 'Branding & Identity',
  'creative-design': 'Creative Design & Media',
  'website-design': 'Website Design',
  'website-development': 'Website Development',
  'application-development': 'Application Development',
  'custom-software': 'Custom Software & APIs',
  'digital-marketing': 'Digital Marketing',
  'google-ads-meta-ads': 'Google & Meta Ads',
  'local-seo': 'Local SEO & Google Business',
  'social-media-management': 'Social Media Management',
  'email-marketing': 'Email Marketing',
  'general-it-support': 'General IT Support',
  'microsoft-365-setup': 'Microsoft 365 Setup',
  'google-workspace-setup': 'Google Workspace Setup',
  'business-email-solutions': 'Business Email Solutions',
};

function normalizePath(pathname = '/') {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned || '/';
}

export function getRouteSeo(pathname = '/', serviceOverride = null) {
  const path = normalizePath(pathname);

  if (path.startsWith('/admin')) {
    return {
      title: 'Admin Console | GenVaani',
      description: 'GenVaani administrative portal.',
      keywords: 'GenVaani admin',
      canonicalUrl: `${SITE_URL}${path}`,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'noindex, nofollow',
      breadcrumbs: [],
    };
  }

  if (path === '/') {
    return {
      title: 'GenVaani | Website Development, IT Support & Digital Marketing in Canberra, Australia',
      description:
        'GenVaani (Gen-Vaani) in Canberra, Australia delivers custom Website Development, reliable Business IT Support (Microsoft 365 & Google Workspace), Digital Marketing, Local SEO, and UI/UX Design.',
      keywords:
        'GenVaani, Gen-Vaani, GenVaani Australia, Website Development Australia, Website Development Canberra, IT Support Canberra, Business IT Solutions Australia, Digital Marketing Australia, Local SEO Canberra, Microsoft 365 Setup Australia, Google Workspace Setup',
      canonicalUrl: `${SITE_URL}/`,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      breadcrumbs: [{ name: 'Home', url: `${SITE_URL}/` }],
      faqs: HOME_FAQS,
    };
  }

  if (path === '/about') {
    return {
      title: 'About GenVaani | Canberra, Australia Website Development, IT Support & Marketing Agency',
      description:
        'Learn about GenVaani (Gen-Vaani), a Canberra, Australia digital engineering, IT solutions, and growth agency helping Australian businesses scale online.',
      keywords:
        'About GenVaani, Gen-Vaani Australia, Canberra digital agency, Australian web development team, Canberra IT support',
      canonicalUrl: `${SITE_URL}/about`,
      ogType: 'website',
      pageType: 'AboutPage',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'About Us', url: `${SITE_URL}/about` },
      ],
    };
  }

  if (path === '/portfolio') {
    return {
      title: 'Portfolio & Case Studies | GenVaani — Website Development & Apps in Australia',
      description:
        'Explore GenVaani client work across custom website development, web & mobile applications, UI/UX design, and digital marketing in Australia.',
      keywords:
        'GenVaani portfolio, website development case studies Australia, Canberra web design portfolio, custom software showcase',
      canonicalUrl: `${SITE_URL}/portfolio`,
      ogType: 'website',
      pageType: 'CollectionPage',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Portfolio', url: `${SITE_URL}/portfolio` },
      ],
    };
  }

  if (path === '/pricing') {
    return {
      title: 'Pricing & Packages | Website Development, IT Support & Digital Marketing — GenVaani Australia',
      description:
        'Transparent pricing from GenVaani Australia for Website Development, Application Development, Business IT Support, Microsoft 365 Setup, Google Workspace, SEO, and Digital Marketing.',
      keywords:
        'GenVaani pricing, website development cost Australia, IT support packages Canberra, digital marketing pricing Australia',
      canonicalUrl: `${SITE_URL}/pricing`,
      ogType: 'website',
      pageType: 'WebPage',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Pricing', url: `${SITE_URL}/pricing` },
      ],
    };
  }

  if (path === '/contact' || path === '/contact-us') {
    return {
      title: 'Contact & Book a Call | GenVaani — Canberra, Australia',
      description:
        'Book a free 30-minute consultation with GenVaani in Canberra, Australia for Website Development, IT Support, or Digital Marketing. Call +61 426 650 425 or email hello@genvaani.com.au.',
      keywords:
        'Contact GenVaani, book consultation Canberra, Australia web development quote, IT support Canberra contact',
      canonicalUrl: `${SITE_URL}/contact`,
      ogType: 'website',
      pageType: 'ContactPage',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Contact', url: `${SITE_URL}/contact` },
      ],
    };
  }

  if (path.startsWith('/services/') || path.startsWith('/service/')) {
    const slug = path.split('/')[2] || 'website-development';
    const svc = serviceOverride || servicesData[slug] || servicesData['website-development'];
    const serviceTitle =
      svc?.title ||
      SERVICE_SEO_TITLES[slug] ||
      `${svc?.titleLine1 || ''} ${svc?.titleLine2 || ''}`.trim() ||
      'Digital Service';
    const categoryName = svc?.category || 'Digital Solutions';
    const canonicalPath = `/services/${slug}`;
    const svcDesc =
      svc?.subtitle ||
      svc?.description ||
      `${serviceTitle} services in Canberra and across Australia by GenVaani.`;

    return {
      title: `${serviceTitle} in Canberra, Australia | GenVaani`,
      description: `${svcDesc} Delivered by GenVaani (Gen-Vaani) in Canberra, Australia.`,
      keywords: `GenVaani ${serviceTitle}, ${serviceTitle} Australia, ${serviceTitle} Canberra, ${categoryName} Australia, Gen-Vaani`,
      canonicalUrl: `${SITE_URL}${canonicalPath}`,
      ogType: 'website',
      pageType: 'ItemPage',
      ogImage: svc?.heroImage || DEFAULT_OG_IMAGE,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: categoryName, url: `${SITE_URL}/#services` },
        { name: serviceTitle, url: `${SITE_URL}${canonicalPath}` },
      ],
      service: {
        slug,
        title: serviceTitle,
        category: categoryName,
        description: svcDesc,
        packages: svc?.pricing?.packages || [],
      },
      faqs: Array.isArray(svc?.faqs)
        ? svc.faqs.map((f) => ({ question: f.q, answer: f.a }))
        : [],
    };
  }

  if (path === '/terms' || path === '/terms-of-service' || path === '/legal') {
    return {
      title: 'Terms of Service | GenVaani Australia',
      description: 'GenVaani Terms of Service, client ownership guarantees, and service level agreements.',
      keywords: 'GenVaani terms of service',
      canonicalUrl: `${SITE_URL}/terms-of-service`,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Terms of Service', url: `${SITE_URL}/terms-of-service` },
      ],
    };
  }

  if (path === '/privacy' || path === '/privacy-policy') {
    return {
      title: 'Privacy Policy | GenVaani Australia',
      description: 'How GenVaani protects client data, privacy rights, and Australian & global compliance.',
      keywords: 'GenVaani privacy policy',
      canonicalUrl: `${SITE_URL}/privacy-policy`,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Privacy Policy', url: `${SITE_URL}/privacy-policy` },
      ],
    };
  }

  if (path === '/cookies' || path === '/cookie-policy') {
    return {
      title: 'Cookie Policy | GenVaani Australia',
      description: 'GenVaani Cookie Policy and browser preference controls.',
      keywords: 'GenVaani cookie policy',
      canonicalUrl: `${SITE_URL}/cookie-policy`,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Cookie Policy', url: `${SITE_URL}/cookie-policy` },
      ],
    };
  }

  return {
    title: 'GenVaani | Website Development, IT Support & Digital Marketing in Canberra, Australia',
    description: BRAND_INFO.description,
    keywords:
      'GenVaani, Gen-Vaani, Website Development Australia, IT Support Australia, Digital Marketing Australia, Canberra',
    canonicalUrl: `${SITE_URL}${path}`,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    robots: 'index, follow',
    breadcrumbs: [{ name: 'Home', url: `${SITE_URL}/` }],
  };
}

export function buildJsonLdGraph(pathname = '/', serviceOverride = null) {
  const seo = getRouteSeo(pathname, serviceOverride);
  const orgId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;

  const offerCatalogItems = Object.entries(SERVICE_SEO_TITLES).map(([slug, title]) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: title,
      url: `${SITE_URL}/services/${slug}`,
      areaServed: 'Australia',
    },
  }));

  const graph = [
    {
      '@type': ['Organization', 'ProfessionalService', 'LocalBusiness'],
      '@id': orgId,
      name: BRAND_INFO.name,
      alternateName: BRAND_INFO.alternateNames,
      slogan: BRAND_INFO.tagline,
      description: BRAND_INFO.description,
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: FAVICON_META.url,
        width: FAVICON_META.width,
        height: FAVICON_META.height,
      },
      image: {
        '@type': 'ImageObject',
        url: OG_IMAGE_META.url,
        width: OG_IMAGE_META.width,
        height: OG_IMAGE_META.height,
      },
      email: BRAND_INFO.email,
      telephone: BRAND_INFO.phones[0],
      address: {
        '@type': 'PostalAddress',
        addressLocality: BRAND_INFO.address.locality,
        addressRegion: BRAND_INFO.address.region,
        addressCountry: BRAND_INFO.address.countryCode,
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: BRAND_INFO.geo.latitude,
        longitude: BRAND_INFO.geo.longitude,
      },
      areaServed: BRAND_INFO.areaServed.map((place) => ({
        '@type': place.type,
        name: place.name,
      })),
      knowsAbout: BRAND_INFO.knowsAbout,
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: BRAND_INFO.openingHours.daysOfWeek,
          opens: BRAND_INFO.openingHours.opens,
          closes: BRAND_INFO.openingHours.closes,
        },
      ],
      currenciesAccepted: 'AUD',
      paymentAccepted: 'Bank Transfer, Credit Card, Invoice',
      contactPoint: BRAND_INFO.phones.map((phone) => ({
        '@type': 'ContactPoint',
        telephone: phone,
        contactType: 'customer support',
        email: BRAND_INFO.email,
        areaServed: 'AU',
        availableLanguage: ['English'],
      })),
      sameAs: BRAND_INFO.socialLinks,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'GenVaani Digital, IT & Marketing Services',
        itemListElement: offerCatalogItems,
      },
      priceRange: '$$',
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: BRAND_INFO.name,
      alternateName: BRAND_INFO.alternateNames,
      url: `${SITE_URL}/`,
      inLanguage: 'en-AU',
      publisher: { '@id': orgId },
    },
    {
      '@type': seo.pageType || 'WebPage',
      '@id': `${seo.canonicalUrl}#webpage`,
      url: seo.canonicalUrl,
      name: seo.title,
      description: seo.description,
      inLanguage: 'en-AU',
      isPartOf: { '@id': websiteId },
      about: { '@id': orgId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: seo.ogImage || DEFAULT_OG_IMAGE,
      },
    },
  ];

  if (Array.isArray(seo.breadcrumbs) && seo.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: seo.breadcrumbs.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: item.url,
      })),
    });
  }

  if (seo.service) {
    const validOffers = (seo.service.packages || []).map((pkg) => {
      const rawPrice = String(pkg.price || '').replace(/[^0-9.]/g, '');
      const offer = {
        '@type': 'Offer',
        name: pkg.name,
        description: pkg.desc,
        url: seo.canonicalUrl,
        priceCurrency: 'AUD',
        availability: 'https://schema.org/InStock',
        eligibleRegion: {
          '@type': 'Country',
          name: 'Australia',
        },
      };
      if (rawPrice) {
        offer.price = rawPrice;
      }
      return offer;
    });

    graph.push({
      '@type': 'Service',
      name: seo.service.title,
      serviceType: seo.service.category,
      description: seo.service.description,
      url: seo.canonicalUrl,
      mainEntityOfPage: { '@id': `${seo.canonicalUrl}#webpage` },
      provider: { '@id': orgId },
      areaServed: {
        '@type': 'Country',
        name: 'Australia',
      },
      offers: validOffers,
    });
  }

  if (Array.isArray(seo.faqs) && seo.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: seo.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
