export const DEFAULT_SERVICE_CATALOG = [
  // Column 1: Design & Creative
  {
    slug: 'ui-ux-design',
    title: 'UI & UX Design',
    category: 'Design & Creative',
    description: 'Beautiful and engaging interfaces that solve real user problems.',
  },
  {
    slug: 'branding-identity',
    title: 'Branding & Identity',
    category: 'Design & Creative',
    description: 'Logo systems, brand books, typography and visual identity.',
  },
  {
    slug: 'creative-design',
    title: 'Creative Design & Media',
    category: 'Design & Creative',
    description: 'Creative graphics, illustrations and marketing visuals.',
  },
  {
    slug: 'website-design',
    title: 'Website Design',
    category: 'Design & Creative',
    description: 'Conversion-focused, modern website design tailored to your brand.',
  },
  // Column 2: Development & Technology
  {
    slug: 'website-development',
    title: 'Website Development',
    category: 'Development & Technology',
    description: 'High-performance websites built to grow your business.',
  },
  {
    slug: 'application-development',
    title: 'Application Development',
    category: 'Development & Technology',
    description: 'Modern web and mobile applications for your customers.',
  },
  {
    slug: 'custom-software',
    title: 'Custom Software & APIs',
    category: 'Development & Technology',
    description: 'Scalable software, APIs and intelligent integrations.',
  },
  // Column 3: Digital Marketing
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    category: 'Digital Marketing',
    description: 'Content, social media and growth strategies for your brand.',
  },
  {
    slug: 'google-ads-meta-ads',
    title: 'Google & Meta Ads',
    category: 'Digital Marketing',
    description: 'Performance campaigns designed to maximize your ROI.',
  },
  {
    slug: 'local-seo',
    title: 'Local SEO & Google Business',
    category: 'Digital Marketing',
    description: 'Improve your local search rankings and Google Business visibility.',
  },
  {
    slug: 'social-media-management',
    title: 'Social Media Management',
    category: 'Digital Marketing',
    description: 'Consistent content creation, scheduling, and community growth.',
  },
  {
    slug: 'email-marketing',
    title: 'Email Marketing',
    category: 'Digital Marketing',
    description: 'Automated email campaigns, newsletters, and retention funnels.',
  },
  // Column 4: Business IT Solutions
  {
    slug: 'general-it-support',
    title: 'General IT Support',
    category: 'Business IT Solutions',
    description: 'Reliable day-to-day IT helpdesk, troubleshooting, and device care.',
  },
  {
    slug: 'microsoft-365-setup',
    title: 'Microsoft 365 Setup',
    category: 'Business IT Solutions',
    description: 'Seamless Microsoft 365 deployment, Teams, SharePoint, and security.',
  },
  {
    slug: 'google-workspace-setup',
    title: 'Google Workspace Setup',
    category: 'Business IT Solutions',
    description: 'Complete Google Workspace migration, Drive, Meet, and admin setup.',
  },
  {
    slug: 'business-email-solutions',
    title: 'Business Email Solutions',
    category: 'Business IT Solutions',
    description: 'Custom domain business email with SPF, DKIM, and DMARC protection.',
  },
];

export function groupServicesIntoCategories(categories = [], services = []) {
  const activeCategories = (categories || []).filter(
    (category) => category?.isActive !== false
  );

  const columns = activeCategories.map((category) => {
    const categoryName = (category.name || '').trim().toLowerCase();

    return {
      id: category._id || category.id || category.slug || category.name,
      name: category.name,
      slug: category.slug,
      tagline: category.tagline,
      icon: category.icon || category.name,
      bannerImage: category.bannerImage || '',
      services: (services || []).filter(
        (service) =>
          service.isActive !== false &&
          (service.category || '').trim().toLowerCase() === categoryName
      ),
    };
  });

  const assignedSlugs = new Set(
    columns.flatMap((column) => column.services.map((service) => service.slug))
  );

  const unmatched = (services || []).filter(
    (service) => service.isActive !== false && !assignedSlugs.has(service.slug)
  );

  unmatched.forEach((service) => {
    const value = `${service.slug || ''} ${service.title || ''}`.toLowerCase();

    const target =
      columns.find((column) => {
        const categoryName = column.name.toLowerCase();
        if (value.includes('design') || value.includes('brand') || value.includes('creative')) {
          return categoryName.includes('design');
        }
        if (value.includes('web') || value.includes('app') || value.includes('software')) {
          return categoryName.includes('development');
        }
        if (
          value.includes('seo') ||
          value.includes('market') ||
          value.includes('ads') ||
          value.includes('social') ||
          value.includes('email marketing')
        ) {
          return categoryName.includes('marketing');
        }
        if (
          value.includes('it') ||
          value.includes('microsoft') ||
          value.includes('workspace') ||
          value.includes('email')
        ) {
          return categoryName.includes('it') || categoryName.includes('business');
        }
        return false;
      }) || columns[0];

    if (target) {
      target.services.push(service);
    }
  });

  return columns;
}
