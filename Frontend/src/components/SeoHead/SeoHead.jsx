import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { buildJsonLdGraph, getRouteSeo, OG_IMAGE_META } from '../../data/seoConfig';

function upsertMeta(attrName, attrValue, content) {
  if (content === undefined || content === null || content === '') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', String(content));
}

function upsertLink(rel, href, extraAttrs = {}) {
  const selectorParts = [`link[rel="${rel}"]`];
  if (extraAttrs.hreflang) {
    selectorParts.push(`[hreflang="${extraAttrs.hreflang}"]`);
  }
  let el = document.head.querySelector(selectorParts.join(''));
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    Object.entries(extraAttrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const SeoHead = () => {
  const { pathname } = useLocation();
  const [serviceOverride, setServiceOverride] = useState(null);

  useEffect(() => {
    setServiceOverride(null);
  }, [pathname]);

  useEffect(() => {
    const handleOverride = (event) => {
      setServiceOverride(event?.detail || null);
    };
    window.addEventListener('gv-seo-override', handleOverride);
    return () => window.removeEventListener('gv-seo-override', handleOverride);
  }, []);

  useEffect(() => {
    const seo = getRouteSeo(pathname, serviceOverride);
    const jsonLd = buildJsonLdGraph(pathname, serviceOverride);

    document.title = seo.title;
    document.documentElement.lang = 'en-AU';

    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'keywords', seo.keywords);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('name', 'geo.region', 'AU-ACT');
    upsertMeta('name', 'geo.placename', 'Canberra, Australia');
    upsertMeta('name', 'geo.position', '-35.2809;149.1300');
    upsertMeta('name', 'ICBM', '-35.2809, 149.1300');

    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:locale', 'en_AU');
    upsertMeta('property', 'og:site_name', 'GenVaani');
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:image', seo.ogImage);
    upsertMeta('property', 'og:image:type', OG_IMAGE_META.type);
    if (seo.ogImage === OG_IMAGE_META.url) {
      upsertMeta('property', 'og:image:width', OG_IMAGE_META.width);
      upsertMeta('property', 'og:image:height', OG_IMAGE_META.height);
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', seo.ogImage);

    upsertLink('canonical', seo.canonicalUrl);
    upsertLink('alternate', seo.canonicalUrl, { hreflang: 'en-AU' });
    upsertLink('alternate', seo.canonicalUrl, { hreflang: 'x-default' });

    let scriptEl = document.getElementById('gv-structured-data');
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.id = 'gv-structured-data';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(jsonLd);
  }, [pathname, serviceOverride]);

  return null;
};

export default SeoHead;
