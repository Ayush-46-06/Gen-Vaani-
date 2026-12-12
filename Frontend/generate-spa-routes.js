import fs from 'fs';
import path from 'path';
import { servicesData } from './src/data/servicesData.js';
import {
  SITE_URL,
  BRAND_INFO,
  HOME_FAQS,
  DEFAULT_OG_IMAGE,
  getRouteSeo,
  buildJsonLdGraph,
} from './src/data/seoConfig.js';

const baseRoutes = [
  'admin',
  'admin/login',
  'admin/dashboard',
  'admin/register',
  'about',
  'portfolio',
  'pricing',
  'contact',
  'contact-us',
  'terms',
  'terms-of-service',
  'privacy',
  'privacy-policy',
  'cookies',
  'cookie-policy',
  'legal',
  'services',
  'service',
];

const serviceSlugs = Object.keys(servicesData || {});
const dynamicServiceRoutes = [];
serviceSlugs.forEach((slug) => {
  dynamicServiceRoutes.push(`services/${slug}`);
  dynamicServiceRoutes.push(`service/${slug}`);
});

const routes = Array.from(new Set([...baseRoutes, ...dynamicServiceRoutes]));

function escapeHtmlAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaByName(html, name, content) {
  const regex = new RegExp(
    `(<meta\\s+[^>]*name=["']${name}["'][^>]*content=)["'][^"']*["']`,
    'i'
  );
  const safeContent = escapeHtmlAttr(content);
  if (regex.test(html)) {
    return html.replace(regex, (_match, prefix) => `${prefix}"${safeContent}"`);
  }
  return html;
}

function replaceMetaByProperty(html, property, content) {
  const regex = new RegExp(
    `(<meta\\s+[^>]*property=["']${property}["'][^>]*content=)["'][^"']*["']`,
    'i'
  );
  const safeContent = escapeHtmlAttr(content);
  if (regex.test(html)) {
    return html.replace(regex, (_match, prefix) => `${prefix}"${safeContent}"`);
  }
  return html;
}

function buildPreRenderedBodyHtml(routePath, seo) {
  const normalized = !routePath || routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
  if (normalized.startsWith('/admin')) {
    return '<div id="root"></div>';
  }

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/portfolio', label: 'Portfolio' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/contact', label: 'Book a Call' },
    { href: '/services/website-development', label: 'Website Development' },
    { href: '/services/general-it-support', label: 'IT Support' },
    { href: '/services/digital-marketing', label: 'Digital Marketing' },
    { href: '/services/local-seo', label: 'Local SEO' },
  ]
    .map((l) => `<a href="${l.href}" style="color:#7dd3fc;margin-right:16px">${escapeHtmlText(l.label)}</a>`)
    .join('');

  const allServicesHtml = serviceSlugs
    .map((slug) => {
      const s = servicesData[slug];
      const name = `${s?.titleLine1 || ''} ${s?.titleLine2 || ''}`.replace(/\s+/g, ' ').trim() || slug;
      return `<li><a href="/services/${escapeHtmlAttr(slug)}" style="color:#93c5fd">${escapeHtmlText(name)}</a> — ${escapeHtmlText(s?.subtitle || '')}</li>`;
    })
    .join('');

  let mainSection = '';

  if (normalized.startsWith('/services/') || normalized.startsWith('/service/')) {
    const slug = normalized.split('/')[2] || 'website-development';
    const svc = servicesData[slug] || servicesData['website-development'];
    const featuresHtml = (svc?.features || [])
      .map((f) => `<li><strong>${escapeHtmlText(f.title)}:</strong> ${escapeHtmlText(f.desc)}</li>`)
      .join('');
    const packagesHtml = (svc?.pricing?.packages || [])
      .map(
        (p) =>
          `<li><strong>${escapeHtmlText(p.name)} (${escapeHtmlText(p.price || 'Custom')} AUD):</strong> ${escapeHtmlText(p.desc || '')}</li>`
      )
      .join('');
    const faqsHtml = (svc?.faqs || [])
      .map(
        (f) =>
          `<div style="margin-bottom:12px"><h3>${escapeHtmlText(f.q)}</h3><p>${escapeHtmlText(f.a)}</p></div>`
      )
      .join('');

    mainSection = `
      <h1>${escapeHtmlText(seo.service?.title || seo.title)} in Canberra, Australia</h1>
      <p>${escapeHtmlText(seo.description)}</p>
      <section>
        <h2>Key Capabilities</h2>
        <ul>${featuresHtml}</ul>
      </section>
      ${packagesHtml ? `<section><h2>Packages &amp; Pricing (AUD)</h2><ul>${packagesHtml}</ul></section>` : ''}
      ${faqsHtml ? `<section><h2>Frequently Asked Questions</h2>${faqsHtml}</section>` : ''}
    `;
  } else if (normalized === '/') {
    const faqsHtml = HOME_FAQS.map(
      (f) => `<div style="margin-bottom:12px"><h3>${escapeHtmlText(f.question)}</h3><p>${escapeHtmlText(f.answer)}</p></div>`
    ).join('');

    mainSection = `
      <h1>GenVaani (Gen-Vaani) — Website Development, Business IT Support &amp; Digital Marketing in Canberra, Australia</h1>
      <p>${escapeHtmlText(BRAND_INFO.tagline)} — ${escapeHtmlText(BRAND_INFO.description)}</p>
      <section>
        <h2>Our Core Services Across Australia</h2>
        <ul>${allServicesHtml}</ul>
      </section>
      <section>
        <h2>Frequently Asked Questions</h2>
        ${faqsHtml}
      </section>
    `;
  } else {
    mainSection = `
      <h1>${escapeHtmlText(seo.title.split('|')[0].trim())}</h1>
      <p>${escapeHtmlText(seo.description)}</p>
      <section>
        <h2>Explore GenVaani Services in Canberra &amp; Australia</h2>
        <ul>${allServicesHtml}</ul>
      </section>
    `;
  }

  const initialSplash = `
    <div aria-hidden="true" style="position:fixed;inset:0;z-index:999998;background:#02071d;pointer-events:none;overflow:hidden">
      <div style="position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(0,203,240,0.16) 0%,transparent 68%);filter:blur(60px);top:50%;left:42%;transform:translate(-50%,-50%)"></div>
      <div style="position:absolute;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,rgba(224,170,255,0.14) 0%,transparent 68%);filter:blur(60px);top:50%;left:58%;transform:translate(-50%,-50%)"></div>
    </div>
  `.trim();

  const snapshot = `
    ${initialSplash}
    <main style="background:#020b2d;color:#f8fafc;font-family:Inter,system-ui,sans-serif;padding:40px 24px;line-height:1.65;max-width:1080px;margin:0 auto">
      <header style="margin-bottom:24px;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:16px">
        <strong style="font-size:1.25rem">${escapeHtmlText(BRAND_INFO.name)}</strong> — <span>${escapeHtmlText(BRAND_INFO.tagline)}</span>
        <nav aria-label="Primary navigation" style="margin-top:12px">${navLinks}</nav>
      </header>
      ${mainSection}
      <footer style="margin-top:32px;border-top:1px solid rgba(255,255,255,0.12);padding-top:16px;font-size:0.95rem">
        <p><strong>Headquarters:</strong> ${escapeHtmlText(BRAND_INFO.address.locality)}, ${escapeHtmlText(BRAND_INFO.address.region)}, ${escapeHtmlText(BRAND_INFO.address.countryName)}</p>
        <p><strong>Phone:</strong> ${escapeHtmlText(BRAND_INFO.phones.join(' | '))} &bull; <strong>Email:</strong> <a href="mailto:${escapeHtmlAttr(BRAND_INFO.email)}" style="color:#7dd3fc">${escapeHtmlText(BRAND_INFO.email)}</a></p>
        <p><a href="/terms-of-service" style="color:#93c5fd">Terms of Service</a> &bull; <a href="/privacy-policy" style="color:#93c5fd">Privacy Policy</a> &bull; <a href="/cookie-policy" style="color:#93c5fd">Cookie Policy</a></p>
      </footer>
    </main>
  `.trim();

  return `<div id="root">${snapshot}</div>`;
}

function applySeoToHtml(baseHtml, routePath) {
  const seo = getRouteSeo(routePath);
  const graph = buildJsonLdGraph(routePath);
  const safeJsonLd = JSON.stringify(graph).replace(/</g, '\\u003c');
  const safeTitle = escapeHtmlText(seo.title);
  const safeCanonical = escapeHtmlAttr(seo.canonicalUrl);

  let html = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);

  html = replaceMetaByName(html, 'description', seo.description);
  html = replaceMetaByName(html, 'keywords', seo.keywords);
  html = replaceMetaByName(html, 'robots', seo.robots);
  html = replaceMetaByName(html, 'twitter:title', seo.title);
  html = replaceMetaByName(html, 'twitter:description', seo.description);
  html = replaceMetaByName(html, 'twitter:image', seo.ogImage);

  html = replaceMetaByProperty(html, 'og:type', seo.ogType);
  html = replaceMetaByProperty(html, 'og:url', seo.canonicalUrl);
  html = replaceMetaByProperty(html, 'og:title', seo.title);
  html = replaceMetaByProperty(html, 'og:description', seo.description);
  html = replaceMetaByProperty(html, 'og:image', seo.ogImage);

  html = html.replace(
    /(<link\s+rel=["']canonical["']\s+href=)["'][^"']*["']/i,
    (_m, prefix) => `${prefix}"${safeCanonical}"`
  );
  html = html.replace(
    /(<link\s+rel=["']alternate["']\s+hreflang=["']en-AU["']\s+href=)["'][^"']*["']/i,
    (_m, prefix) => `${prefix}"${safeCanonical}"`
  );
  html = html.replace(
    /(<link\s+rel=["']alternate["']\s+hreflang=["']x-default["']\s+href=)["'][^"']*["']/i,
    (_m, prefix) => `${prefix}"${safeCanonical}"`
  );

  html = html.replace(
    /<script\s+type=["']application\/ld\+json["']\s+id=["']gv-structured-data["'][^>]*>[\s\S]*?<\/script>/i,
    () => `<script type="application/ld+json" id="gv-structured-data">${safeJsonLd}</script>`
  );

  const preRenderedRoot = buildPreRenderedBodyHtml(routePath, seo);
  html = html.replace(/<div\s+id=["']root["']\s*><\/div>/i, () => preRenderedRoot);

  return html;
}

function buildSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const highPriorityServices = new Set([
    'website-development',
    'application-development',
    'custom-software',
    'general-it-support',
    'microsoft-365-setup',
    'google-workspace-setup',
    'digital-marketing',
    'local-seo',
  ]);

  const entries = [
    {
      path: '/',
      changefreq: 'weekly',
      priority: '1.0',
      imageUrl: DEFAULT_OG_IMAGE,
      imageTitle: 'GenVaani — Website Development, IT Support & Digital Marketing in Canberra, Australia',
    },
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/portfolio', changefreq: 'weekly', priority: '0.85' },
    { path: '/pricing', changefreq: 'weekly', priority: '0.9' },
    { path: '/contact', changefreq: 'monthly', priority: '0.85' },
    ...serviceSlugs.map((slug) => {
      const svc = servicesData[slug];
      const title = `${svc?.titleLine1 || ''} ${svc?.titleLine2 || ''}`.replace(/\s+/g, ' ').trim();
      const rawImg = svc?.heroImage || DEFAULT_OG_IMAGE;
      const imageUrl = /^https?:\/\//i.test(rawImg)
        ? rawImg
        : `${SITE_URL}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;
      return {
        path: `/services/${slug}`,
        changefreq: 'weekly',
        priority: highPriorityServices.has(slug) ? '0.9' : '0.8',
        imageUrl,
        imageTitle: `${title} in Canberra, Australia — GenVaani`,
      };
    }),
    { path: '/terms-of-service', changefreq: 'yearly', priority: '0.3' },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
    { path: '/cookie-policy', changefreq: 'yearly', priority: '0.3' },
  ];

  const urlsXml = entries
    .map((entry) => {
      const imageBlock = entry.imageUrl
        ? `
    <image:image>
      <image:loc>${escapeHtmlText(entry.imageUrl)}</image:loc>
      <image:title>${escapeHtmlText(entry.imageTitle || BRAND_INFO.name)}</image:title>
    </image:image>`
        : '';
      return `  <url>
    <loc>${escapeHtmlText(`${SITE_URL}${entry.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageBlock}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml}
</urlset>
`;
}

const distDir = path.resolve('dist');
const publicDir = path.resolve('public');
const indexHtmlPath = path.join(distDir, 'index.html');

if (fs.existsSync(indexHtmlPath)) {
  const baseIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const homeHtml = applySeoToHtml(baseIndexHtml, '/');

  // Update root index.html & 404.html with full Home SEO, JSON-LD, and pre-rendered crawler snapshot
  fs.writeFileSync(indexHtmlPath, homeHtml);
  fs.writeFileSync(path.join(distDir, '404.html'), homeHtml);

  // Generate directory entrypoints and direct HTML files with route-specific SEO, JSON-LD, & body content
  routes.forEach((route) => {
    const routeHtml = applySeoToHtml(baseIndexHtml, `/${route}`);

    const targetDir = path.join(distDir, route);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml);

    const targetHtmlFile = path.join(distDir, `${route}.html`);
    const parentDir = path.dirname(targetHtmlFile);
    fs.mkdirSync(parentDir, { recursive: true });
    fs.writeFileSync(targetHtmlFile, routeHtml);
  });

  // Generate sitemap.xml in both dist/ and public/
  const sitemapXml = buildSitemapXml();
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);
  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml);
  }

  // Ensure vercel.json in dist specifies headers & SPA catch-all fallback
  const vercelDistConfig = {
    cleanUrls: true,
    headers: [
      {
        source: '/robots.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [
          { key: 'Content-Type', value: 'application/xml; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/(llms|llms-full)\\.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/.well-known/security.txt',
        headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }],
      },
      {
        source: '/site.webmanifest',
        headers: [{ key: 'Content-Type', value: 'application/manifest+json; charset=utf-8' }],
      },
      {
        source: '/admin',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/admin/(.*)',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ],
    rewrites: [
      {
        source: '/(.*)',
        destination: '/index.html',
      },
    ],
  };
  fs.writeFileSync(path.join(distDir, 'vercel.json'), JSON.stringify(vercelDistConfig, null, 2));

  console.log(
    `✓ Generated ${routes.length} SEO-prerendered SPA route entrypoints & image sitemap.xml in dist/ (${dynamicServiceRoutes.length} service routes)`
  );
} else {
  console.error('dist/index.html not found. Please run vite build first.');
}
