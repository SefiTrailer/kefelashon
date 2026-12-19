import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import {
    SITE_URL,
    SITE_NAME,
    SITE_TAGLINE,
    OG_IMAGE_WIDTH,
    OG_IMAGE_HEIGHT,
    computeShareId,
    getSharePageUrl,
} from './share-id.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(APP_DIR, 'public');
const DIST_DIR = path.join(APP_DIR, 'dist');
const PUBLIC_DATA_FILE = path.join(PUBLIC_DIR, 'public-data.json');
const LOGO_FILE = path.join(PUBLIC_DIR, 'logo.webp');
const CACHE_DIR = path.join(APP_DIR, '.share-cache');
const CACHE_OG_DIR = path.join(CACHE_DIR, 'og');
const CACHE_MANIFEST_FILE = path.join(CACHE_DIR, 'manifest.json');

const GENERATOR_VERSION = 'v1';
const CONCURRENCY = 6;
const MAX_OG_BYTES = 550 * 1024; // WhatsApp strict limit is 600 KB

const args = new Set(process.argv.slice(2));
const SAMPLE_MODE = args.has('--sample');

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function truncateAtWord(text, maxLen = 155) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

async function loadLogoBuffer() {
    const buf = await sharp(LOGO_FILE)
        .resize({ width: 410 })
        .png()
        .toBuffer();
    const meta = await sharp(buf).metadata();
    return { buf, width: meta.width, height: meta.height };
}

/**
 * Generates a 1200x630 JPEG OG preview card:
 * - Soft blurred, darkened backdrop derived from the image itself
 * - Clean, untouched, uncropped artwork on the right inside a subtle neon rounded frame
 * - Kefel Lashon logo + kefelashon.co.il badge on the left (+ riddle badge when isRiddle)
 * - Safe horizontal margins (>=44px) so mobile WhatsApp never clips the artwork or logo
 */
async function generateOgCard(sourcePath, outPath, logo, isRiddle = false) {
    const W = OG_IMAGE_WIDTH;
    const H = OG_IMAGE_HEIGHT;

    const bg = await sharp(sourcePath)
        .resize(W, H, { fit: 'cover', position: 'attention' })
        .blur(34)
        .modulate({ brightness: 0.32, saturation: 1.2 })
        .toBuffer();

    const maxArt = 556;
    const art = await sharp(sourcePath)
        .resize(maxArt, maxArt, { fit: 'inside', withoutEnlargement: false })
        .png()
        .toBuffer();

    const artMeta = await sharp(art).metadata();
    const aw = artMeta.width;
    const ah = artMeta.height;
    const rightMargin = 44;
    const ax = Math.round(W - rightMargin - maxArt + (maxArt - aw) / 2);
    const ay = Math.round((H - ah) / 2);

    const r = 24;
    const mask = Buffer.from(
        `<svg width="${aw}" height="${ah}" xmlns="http://www.w3.org/2000/svg">` +
        `<rect x="0" y="0" width="${aw}" height="${ah}" rx="${r}" ry="${r}" fill="#fff"/>` +
        `</svg>`
    );
    const artRounded = await sharp(art)
        .ensureAlpha()
        .composite([{ input: mask, blend: 'dest-in' }])
        .png()
        .toBuffer();

    const leftZoneWidth = W - rightMargin - maxArt; // ~600px
    const centerX = Math.round(leftZoneWidth / 2);
    const lx = Math.round(centerX - logo.width / 2);
    const ly = isRiddle ? 98 : 132;
    const pillY = ly + logo.height + 26;

    const riddleBadgeSvg = isRiddle
        ? `<rect x="${centerX - 160}" y="${pillY + 64}" width="320" height="48" rx="24" fill="rgba(120,53,15,0.72)" stroke="rgba(251,191,36,0.9)" stroke-width="2.5"/>` +
          `<text x="${centerX}" y="${pillY + 96}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="700" fill="#fef08a" direction="rtl">מה כפל הלשון?</text>`
        : '';

    const overlaySvg = Buffer.from(
        `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">` +
        `<defs>` +
        `<linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">` +
        `<stop offset="0%" stop-color="#020617" stop-opacity="0.72"/>` +
        `<stop offset="52%" stop-color="#090d1f" stop-opacity="0.48"/>` +
        `<stop offset="100%" stop-color="#020617" stop-opacity="0.22"/>` +
        `</linearGradient>` +
        `<linearGradient id="frameGrad" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0%" stop-color="#22d3ee" stop-opacity="0.95"/>` +
        `<stop offset="50%" stop-color="#a855f7" stop-opacity="0.95"/>` +
        `<stop offset="100%" stop-color="#ec4899" stop-opacity="0.95"/>` +
        `</linearGradient>` +
        `</defs>` +
        `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#scrim)"/>` +
        `<rect x="${ax - 3}" y="${ay - 3}" width="${aw + 6}" height="${ah + 6}" rx="${r + 3}" fill="none" stroke="url(#frameGrad)" stroke-width="5"/>` +
        `<rect x="${centerX - 148}" y="${pillY}" width="296" height="48" rx="24" fill="rgba(15,23,42,0.88)" stroke="rgba(34,211,238,0.68)" stroke-width="2.5"/>` +
        `<text x="${centerX}" y="${pillY + 32}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#e0f2fe">kefelashon.co.il</text>` +
        riddleBadgeSvg +
        `</svg>`
    );

    const qualities = [80, 72, 62];
    for (const quality of qualities) {
        const outBuf = await sharp(bg)
            .composite([
                { input: overlaySvg, top: 0, left: 0 },
                { input: artRounded, top: ay, left: ax },
                { input: logo.buf, top: ly, left: lx },
            ])
            .jpeg({ quality, mozjpeg: true })
            .toBuffer();

        if (outBuf.length <= MAX_OG_BYTES || quality === qualities[qualities.length - 1]) {
            fs.writeFileSync(outPath, outBuf);
            return outBuf.length;
        }
    }
    return 0;
}

async function generateHomeOgCard(outPath) {
    const W = OG_IMAGE_WIDTH;
    const H = OG_IMAGE_HEIGHT;

    const logoBuf = await sharp(LOGO_FILE)
        .resize({ width: 520 })
        .png()
        .toBuffer();
    const logoMeta = await sharp(logoBuf).metadata();
    const lx = Math.round((W - logoMeta.width) / 2);
    const ly = 66;
    const pillY = ly + logoMeta.height + 24;

    const bgSvg = Buffer.from(
        `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">` +
        `<defs>` +
        `<radialGradient id="bg" cx="50%" cy="35%" r="80%">` +
        `<stop offset="0%" stop-color="#1e1b4b"/>` +
        `<stop offset="50%" stop-color="#090d1f"/>` +
        `<stop offset="100%" stop-color="#020617"/>` +
        `</radialGradient>` +
        `<radialGradient id="glow1" cx="20%" cy="20%" r="45%">` +
        `<stop offset="0%" stop-color="#ec4899" stop-opacity="0.28"/>` +
        `<stop offset="100%" stop-color="#ec4899" stop-opacity="0"/>` +
        `</radialGradient>` +
        `<radialGradient id="glow2" cx="82%" cy="78%" r="45%">` +
        `<stop offset="0%" stop-color="#22d3ee" stop-opacity="0.28"/>` +
        `<stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>` +
        `</radialGradient>` +
        `</defs>` +
        `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
        `<rect width="${W}" height="${H}" fill="url(#glow1)"/>` +
        `<rect width="${W}" height="${H}" fill="url(#glow2)"/>` +
        `<rect x="${W / 2 - 170}" y="${pillY}" width="340" height="54" rx="27" fill="rgba(15,23,42,0.86)" stroke="rgba(34,211,238,0.7)" stroke-width="2.5"/>` +
        `<text x="${W / 2}" y="${pillY + 36}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="700" fill="#e0f2fe">kefelashon.co.il</text>` +
        `<text x="${W / 2}" y="${pillY + 96}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#e2e8f0" direction="rtl">${SITE_TAGLINE}</text>` +
        `</svg>`
    );

    const outBuf = await sharp(bgSvg)
        .composite([{ input: logoBuf, top: ly, left: lx }])
        .jpeg({ quality: 84, mozjpeg: true })
        .toBuffer();

    fs.writeFileSync(outPath, outBuf);
    return outBuf.length;
}

function buildShareHtml({
    pageUrl,
    redirectUrl,
    ogImageUrl,
    title,
    description,
    imageAlt,
    bodyHeading,
    bodyText,
    ctaLabel,
}) {
    const safePageUrl = escapeHtml(pageUrl);
    const safeRedirectUrl = escapeHtml(redirectUrl);
    const safeOgImageUrl = escapeHtml(ogImageUrl);
    const safeTitle = escapeHtml(title);
    const safeDescription = escapeHtml(description);
    const safeAlt = escapeHtml(imageAlt);
    const safeHeading = escapeHtml(bodyHeading);
    const safeBodyText = escapeHtml(bodyText);
    const safeCta = escapeHtml(ctaLabel);
    const jsRedirect = JSON.stringify(redirectUrl).replace(/</g, '\\u003c');

    return `<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}" />
  <link rel="canonical" href="${safePageUrl}" />
  <link rel="icon" type="image/x-icon" href="/logo.ico" />

  <meta property="og:type" content="article" />
  <meta property="og:locale" content="he_IL" />
  <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:url" content="${safePageUrl}" />
  <meta property="og:image" content="${safeOgImageUrl}" />
  <meta property="og:image:secure_url" content="${safeOgImageUrl}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />
  <meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />
  <meta property="og:image:alt" content="${safeAlt}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDescription}" />
  <meta name="twitter:image" content="${safeOgImageUrl}" />

  <meta http-equiv="refresh" content="0; url=${safeRedirectUrl}" />
  <script>window.location.replace(${jsRedirect});</script>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #090d1f; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; direction: rtl; padding: 1.5rem; }
    .card { max-width: 480px; text-align: center; background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(255,255,255,0.12); border-radius: 1.5rem; padding: 1.5rem; }
    img { max-width: 100%; height: auto; border-radius: 1rem; margin-bottom: 1rem; }
    h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
    p { font-size: 0.95rem; color: #cbd5e1; margin: 0 0 1.25rem; line-height: 1.5; }
    a { display: inline-block; padding: 0.7rem 1.4rem; border-radius: 999px; background: linear-gradient(135deg, #22d3ee, #a855f7); color: #fff; text-decoration: none; font-weight: 700; }
  </style>
</head>
<body>
  <main class="card">
    <img src="${safeOgImageUrl}" alt="${safeAlt}" width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" />
    <h1>${safeHeading}</h1>
    <p>${safeBodyText}</p>
    <a href="${safeRedirectUrl}">${safeCta}</a>
  </main>
</body>
</html>
`;
}

async function runPool(items, concurrency, fn) {
    let index = 0;
    const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
        while (true) {
            const current = index++;
            if (current >= items.length) break;
            await fn(items[current], current);
        }
    });
    await Promise.all(workers);
}

async function main() {
    const startTime = Date.now();
    if (!fs.existsSync(PUBLIC_DATA_FILE)) {
        throw new Error(`public-data.json not found at ${PUBLIC_DATA_FILE}`);
    }
    if (!fs.existsSync(LOGO_FILE)) {
        throw new Error(`logo.webp not found at ${LOGO_FILE}`);
    }

    ensureDir(CACHE_OG_DIR);
    ensureDir(DIST_DIR);
    const distOgDir = path.join(DIST_DIR, 'og');
    const distPagesDir = path.join(DIST_DIR, 'p');
    ensureDir(distOgDir);
    ensureDir(distPagesDir);

    const publicJson = JSON.parse(fs.readFileSync(PUBLIC_DATA_FILE, 'utf-8'));
    const logoStat = fs.statSync(LOGO_FILE);
    const logo = await loadLogoBuffer();

    let cacheManifest = {};
    if (fs.existsSync(CACHE_MANIFEST_FILE)) {
        try {
            cacheManifest = JSON.parse(fs.readFileSync(CACHE_MANIFEST_FILE, 'utf-8'));
        } catch {
            cacheManifest = {};
        }
    }

    // Generate homepage OG image into public/og-home.jpg and dist/og-home.jpg
    const homeOgPublic = path.join(PUBLIC_DIR, 'og-home.jpg');
    const homeOgDist = path.join(DIST_DIR, 'og-home.jpg');
    const homeSig = `${GENERATOR_VERSION}:${logoStat.mtimeMs}:${logoStat.size}`;
    if (!fs.existsSync(homeOgPublic) || cacheManifest.__home__ !== homeSig) {
        const homeBytes = await generateHomeOgCard(homeOgPublic);
        cacheManifest.__home__ = homeSig;
        console.log(`[ShareGen] Generated og-home.jpg (${Math.round(homeBytes / 1024)} KB)`);
    }
    fs.copyFileSync(homeOgPublic, homeOgDist);

    // Collect share jobs and verify zero shareId collisions
    const seenIds = new Set();
    const jobs = [];
    const files = publicJson.files || [];
    const dataMap = publicJson.data || {};

    for (const filename of files) {
        const meta = dataMap[filename];
        if (!meta || !meta.title || !meta.explanation) continue;

        const shareId = meta.shareId || computeShareId(filename);
        if (seenIds.has(shareId)) {
            throw new Error(`shareId collision detected for "${filename}" (${shareId})`);
        }
        seenIds.add(shareId);

        const webpName = filename.replace(/\.(jpg|jpeg|png)$/i, '.webp');
        const fullSrc = path.join(PUBLIC_DIR, 'images', webpName);
        if (fs.existsSync(fullSrc)) {
            jobs.push({
                filename,
                shareId,
                meta,
                isRiddle: false,
                srcPath: fullSrc,
                ogFilename: `${shareId}.jpg`,
            });
        }

        if (meta.noTextUrl) {
            const riddleSrc = path.join(PUBLIC_DIR, meta.noTextUrl);
            if (fs.existsSync(riddleSrc)) {
                jobs.push({
                    filename,
                    shareId,
                    meta,
                    isRiddle: true,
                    srcPath: riddleSrc,
                    ogFilename: `${shareId}-riddle.jpg`,
                });
            }
        }
    }

    const activeJobs = SAMPLE_MODE
        ? [
              jobs.find(j => !j.isRiddle && j.meta.noTextUrl),
              jobs.find(j => j.isRiddle),
          ].filter(Boolean)
        : jobs;

    let generated = 0;
    let cached = 0;
    let failed = 0;
    let totalBytes = 0;
    let maxBytes = 0;

    console.log(
        `[ShareGen] Processing ${activeJobs.length} share pages (${SAMPLE_MODE ? 'sample mode' : `${seenIds.size} unique artworks`})...`
    );

    const newManifest = { __home__: cacheManifest.__home__ };

    await runPool(activeJobs, CONCURRENCY, async (job) => {
        try {
            const stat = fs.statSync(job.srcPath);
            const sig = `${GENERATOR_VERSION}:${logoStat.mtimeMs}:${stat.mtimeMs}:${stat.size}:${job.isRiddle ? 'r' : 'f'}`;
            const cachedOgPath = path.join(CACHE_OG_DIR, job.ogFilename);
            const distOgPath = path.join(distOgDir, job.ogFilename);

            let bytes = 0;
            if (cacheManifest[job.ogFilename] === sig && fs.existsSync(cachedOgPath)) {
                bytes = fs.statSync(cachedOgPath).size;
                cached++;
            } else {
                bytes = await generateOgCard(job.srcPath, cachedOgPath, logo, job.isRiddle);
                generated++;
            }

            newManifest[job.ogFilename] = sig;
            totalBytes += bytes;
            if (bytes > maxBytes) maxBytes = bytes;

            fs.copyFileSync(cachedOgPath, distOgPath);

            const pageUrl = getSharePageUrl(job.shareId, job.isRiddle);
            const ogImageUrl = `${SITE_URL}/og/${job.ogFilename}`;
            const redirectUrl = job.isRiddle
                ? `/?img=${job.shareId}&mode=riddle`
                : `/?img=${job.shareId}`;

            const html = job.isRiddle
                ? buildShareHtml({
                      pageUrl,
                      redirectUrl,
                      ogImageUrl,
                      title: `🧩 מה כפל הלשון? | ${SITE_NAME}`,
                      description: `מצליחים לגלות את משחק המילים? לחצו כאן כדי לגלות את התשובה וההסבר באתר ${SITE_NAME}!`,
                      imageAlt: `חידת ${SITE_NAME}`,
                      bodyHeading: '🧩 מצליחים לגלות מה כפל הלשון?',
                      bodyText: `לחצו כדי לגלות את התשובה וההסבר באתר ${SITE_NAME}.`,
                      ctaLabel: 'לגילוי התשובה באתר כפלשון',
                  })
                : buildShareHtml({
                      pageUrl,
                      redirectUrl,
                      ogImageUrl,
                      title: `${job.meta.title} | ${SITE_NAME}`,
                      description: truncateAtWord(
                          job.meta.explanation || job.meta.funny_caption || SITE_TAGLINE,
                          155
                      ),
                      imageAlt: `${job.meta.title} — ${SITE_NAME}`,
                      bodyHeading: job.meta.title,
                      bodyText: truncateAtWord(job.meta.explanation || SITE_TAGLINE, 220),
                      ctaLabel: 'לצפייה בתמונה באתר כפלשון',
                  });

            const pageDir = job.isRiddle
                ? path.join(distPagesDir, job.shareId, 'riddle')
                : path.join(distPagesDir, job.shareId);
            ensureDir(pageDir);
            fs.writeFileSync(path.join(pageDir, 'index.html'), html, 'utf-8');
        } catch (err) {
            failed++;
            console.error(`[ShareGen] Failed for ${job.filename} (${job.isRiddle ? 'riddle' : 'full'}):`, err.message);
        }
    });

    if (!SAMPLE_MODE) {
        fs.writeFileSync(CACHE_MANIFEST_FILE, JSON.stringify(newManifest, null, 2), 'utf-8');
    }

    const avgKb = activeJobs.length ? Math.round(totalBytes / activeJobs.length / 1024) : 0;
    const maxKb = Math.round(maxBytes / 1024);
    const totalMb = (totalBytes / 1024 / 1024).toFixed(1);
    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log(
        `[ShareGen] Done in ${elapsedSec}s — generated: ${generated}, cached: ${cached}, failed: ${failed}, avg: ${avgKb} KB, max: ${maxKb} KB, total OG: ${totalMb} MB`
    );

    if (maxBytes > 600 * 1024) {
        console.warn(`[ShareGen] WARNING: max OG image (${maxKb} KB) exceeds WhatsApp 600 KB limit!`);
    }
    if (failed > 0) {
        process.exitCode = 1;
    }
}

main().catch((err) => {
    console.error('[ShareGen] Fatal error:', err);
    process.exit(1);
});
