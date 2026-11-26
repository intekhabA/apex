import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[generate-routes] Error: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

const routes = [
  /*
  {
    path: 'pricing',
    title: 'Pricing & Transparent ROI Plans — TrustMyLab LIMS',
    description: 'Explore affordable pricing plans for solo clinics, diagnostic centers, and hospital networks. Calculate your laboratory ROI and start a 14-day free trial.',
    canonical: 'https://trustmylab.in/pricing',
    ogTitle: 'Pricing & Transparent ROI Plans — TrustMyLab LIMS',
    ogDescription: 'Explore affordable pricing plans for solo clinics, diagnostic centers, and hospital networks. Calculate your laboratory ROI and start a 14-day free trial.',
  },
  */
  {
    path: 'contact',
    title: 'Contact Clinical Sales & Support — TrustMyLab LIMS',
    description: 'Schedule a tailored demo for your pathology or radiology center. Contact TrustMyLab sales and engineering support in Cyber City, Gurugram.',
    canonical: 'https://trustmylab.in/contact',
    ogTitle: 'Contact Clinical Sales & Support — TrustMyLab LIMS',
    ogDescription: 'Schedule a tailored demo for your pathology or radiology center. Contact TrustMyLab sales and engineering support in Cyber City, Gurugram.',
  },
];

for (const route of routes) {
  let customizedHtml = baseHtml;

  // Replace Title
  customizedHtml = customizedHtml.replace(
    /<title>.*?<\/title>/i,
    `<title>${route.title}</title>`
  );
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="title"\s+content=".*?"\s*\/?>/i,
    `<meta name="title" content="${route.title}" />`
  );

  // Replace Description
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
    `<meta name="description" content="${route.description}" />`
  );

  // Replace Canonical Link
  customizedHtml = customizedHtml.replace(
    /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i,
    `<link rel="canonical" href="${route.canonical}" />`
  );

  // Replace Open Graph URL & Titles
  customizedHtml = customizedHtml.replace(
    /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:url" content="${route.canonical}" />`
  );
  if (route.ogTitle) {
    customizedHtml = customizedHtml.replace(
      /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:title" content="${route.ogTitle}" />`
    );
  }
  if (route.ogDescription) {
    customizedHtml = customizedHtml.replace(
      /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:description" content="${route.ogDescription}" />`
    );
  }

  // Replace Twitter URL & Titles
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="twitter:url"\s+content=".*?"\s*\/?>/i,
    `<meta name="twitter:url" content="${route.canonical}" />`
  );
  if (route.ogTitle) {
    customizedHtml = customizedHtml.replace(
      /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:title" content="${route.ogTitle}" />`
    );
  }
  if (route.ogDescription) {
    customizedHtml = customizedHtml.replace(
      /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:description" content="${route.ogDescription}" />`
    );
  }

  // 1. Write file as dist/<route>.html (for direct $uri.html matching)
  const routeHtmlFile = path.join(distDir, `${route.path}.html`);
  fs.writeFileSync(routeHtmlFile, customizedHtml, 'utf8');

  // 2. Write file as dist/<route>/index.html (for directory $uri/ matching)
  const routeDir = path.join(distDir, route.path);
  if (!fs.existsSync(routeDir)) {
    fs.mkdirSync(routeDir, { recursive: true });
  }
  fs.writeFileSync(path.join(routeDir, 'index.html'), customizedHtml, 'utf8');

  console.log(`[generate-routes] Pre-rendered canonical static route for: /${route.path}`);
}

console.log('[generate-routes] Successfully generated SEO-ready route shells.');
