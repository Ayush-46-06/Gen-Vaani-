import fs from 'fs';
import path from 'path';
import { SITE_URL } from './src/data/seoConfig.js';

const INDEXNOW_KEY = '8f4c2a19e6b34d719c0a5e8f1b2d6403';
const sitemapPath = path.resolve('dist', 'sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error('dist/sitemap.xml not found. Run "npm run build" first.');
  process.exit(1);
}

const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = Array.from(sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);

if (urlList.length === 0) {
  console.error('No <loc> URLs found in dist/sitemap.xml.');
  process.exit(1);
}

const host = new URL(SITE_URL).host;
const payload = {
  host,
  key: INDEXNOW_KEY,
  keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
  urlList,
};

console.log(`Submitting ${urlList.length} URLs for ${host} to IndexNow...`);

try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (res.ok) {
    console.log(`✓ IndexNow accepted (${res.status}): ${urlList.length} URLs queued for Bing / DuckDuckGo / AI Search.`);
  } else {
    console.error(`IndexNow responded with HTTP ${res.status}: ${text}`);
    process.exit(1);
  }
} catch (err) {
  console.error('IndexNow submission failed:', err.message);
  process.exit(1);
}
