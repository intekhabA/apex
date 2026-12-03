import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const distSsrDir = path.resolve(__dirname, '../dist-ssr');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[generate-routes] Error: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const ssrEntryCandidates = [
  path.join(distSsrDir, 'entry-server.js'),
  path.join(distSsrDir, 'entry-server.mjs'),
];
const ssrEntryPath = ssrEntryCandidates.find((p) => fs.existsSync(p));
if (!ssrEntryPath) {
  console.error('[generate-routes] Error: dist-ssr/entry-server.js not found. Run vite build --ssr first.');
  process.exit(1);
}

const { render } = await import(pathToFileURL(ssrEntryPath).href);
const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const routeUrls = [
  '/',
  '/features',
  '/solutions',
  '/pricing',
  '/faq',
  '/security',
  '/contact',
  '/verify',
  '/verify/demo',
];

for (const urlPath of routeUrls) {
  const { html: appHtml, meta, jsonLd } = render(urlPath);
  let customizedHtml = baseHtml;

  // Replace Title
  customizedHtml = customizedHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`
  );
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="title" content="${escapeHtmlAttr(meta.title)}" />`
  );

  // Replace Description
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  // Replace Keywords
  if (meta.keywords) {
    customizedHtml = customizedHtml.replace(
      /<meta\s+name="keywords"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`
    );
  }

  // Replace Canonical Link
  customizedHtml = customizedHtml.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(meta.canonical)}" />`
  );

  // Replace Open Graph URL, Title & Description
  customizedHtml = customizedHtml.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(meta.canonical)}" />`
  );
  customizedHtml = customizedHtml.replace(
    /<meta\s+property="og:title"[\s\S]*?content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  customizedHtml = customizedHtml.replace(
    /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  // Replace Twitter URL, Title & Description
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${escapeHtmlAttr(meta.canonical)}" />`
  );
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="twitter:title"[\s\S]*?content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  customizedHtml = customizedHtml.replace(
    /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  // Replace JSON-LD script block
  customizedHtml = customizedHtml.replace(
    /<script\s+id="trustmylab-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="trustmylab-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  );

  // Inject pre-rendered semantic React HTML into #root
  customizedHtml = customizedHtml.replace(
    /<div id="root"><\/div>/i,
    `<div id="root" data-prerendered-path="${escapeHtmlAttr(urlPath)}">${appHtml}</div>`
  );

  if (urlPath === '/') {
    fs.writeFileSync(indexHtmlPath, customizedHtml, 'utf8');
    console.log('[generate-routes] Pre-rendered canonical static root: / (dist/index.html)');
    continue;
  }

  const relPath = urlPath.replace(/^\/+/, '');

  // 1. Write file as dist/<route>.html (for Nginx $uri.html matching)
  const routeHtmlFile = path.join(distDir, `${relPath}.html`);
  fs.mkdirSync(path.dirname(routeHtmlFile), { recursive: true });
  fs.writeFileSync(routeHtmlFile, customizedHtml, 'utf8');

  // 2. Write file as dist/<route>/index.html (for Nginx $uri/ matching)
  const routeDir = path.join(distDir, relPath);
  fs.mkdirSync(routeDir, { recursive: true });
  fs.writeFileSync(path.join(routeDir, 'index.html'), customizedHtml, 'utf8');

  console.log(`[generate-routes] Pre-rendered canonical static route for: ${urlPath}`);
}

// Clean temporary SSR bundle output
fs.rmSync(distSsrDir, { recursive: true, force: true });

console.log('[generate-routes] Successfully generated SSR pre-rendered SEO-ready route shells.');
