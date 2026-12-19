/**
 * update-public-data.mjs
 * Lightweight alternative to prepare-public.js:
 * Regenerates app/public/public-data.json from data.json
 * WITHOUT recompressing images (assumes they're already processed).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { computeShareId } from './scripts/share-id.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../data.json');
const PUBLIC_IMAGES_DIR = path.resolve(__dirname, 'public/images');
const PUBLIC_NOTEXT_DIR = path.resolve(__dirname, 'public/images-notext');
const PUBLIC_DATA_FILE = path.resolve(__dirname, 'public/public-data.json');

const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));

// Map available text-free images by base name
const noTextMap = new Map();
if (fs.existsSync(PUBLIC_NOTEXT_DIR)) {
    for (const f of fs.readdirSync(PUBLIC_NOTEXT_DIR)) {
        if (/\.(webp|png|jpg|jpeg)$/i.test(f)) {
            const base = f.replace(/\.(webp|png|jpg|jpeg)$/i, '');
            noTextMap.set(base, `images-notext/${f}`);
        }
    }
}

// Get all images already in public/images
const allPublicFiles = fs.existsSync(PUBLIC_IMAGES_DIR)
    ? fs.readdirSync(PUBLIC_IMAGES_DIR).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))
    : [];

// Prioritize WebP: Group by base name and pick .webp if exists
const imageGroups = {};
for (const f of allPublicFiles) {
    const base = f.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const ext = path.extname(f).toLowerCase();
    if (!imageGroups[base] || ext === '.webp') {
        imageGroups[base] = f;
    }
}
const publicImages = Object.values(imageGroups);

const publicFiles = [];
const publicData = {};
const fileStats = {};

for (const filename of publicImages) {
    const base = filename.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    
    // Try to find metadata using various possible original extensions
    const metaKey = data[filename]
        ? filename
        : data[base + '.png']
            ? base + '.png'
            : data[base + '.jpg']
                ? base + '.jpg'
                : data[base + '.jpeg']
                    ? base + '.jpeg'
                    : null;

    const meta = metaKey ? data[metaKey] : null;

    publicFiles.push(filename);

    if (meta && meta.title && meta.explanation) {
        let dateMillis = meta.createdAt;
        if (!dateMillis) {
            const match = filename.match(/_(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})_/);
            if (match) {
                const dateStr = match[1] + '-' + match[2] + '-' + match[3] + 'T' + match[4] + ':' + match[5] + ':' + match[6] + 'Z';
                dateMillis = new Date(dateStr).getTime();
            } else {
                try { dateMillis = fs.statSync(path.join(PUBLIC_IMAGES_DIR, filename))?.mtimeMs || 0; }
                catch { dateMillis = 0; }
            }
        }
        const baseNoSuffix = base.replace(/\s+1$/, '').trim();
        // Only match exact base name, or baseNoSuffix IF there is no conflicting separate source file
        let noTextUrl = noTextMap.get(base) || null;
        if (!noTextUrl && base !== baseNoSuffix && !data[baseNoSuffix + '.webp'] && !data[baseNoSuffix + '.png'] && !data[baseNoSuffix + '.jpg']) {
            noTextUrl = noTextMap.get(baseNoSuffix) || null;
        }
        publicData[filename] = {
            ...meta,
            dateMillis,
            shareId: computeShareId(filename),
            ...(noTextUrl ? { noTextUrl } : {})
        };
        try { fileStats[filename] = fs.statSync(path.join(PUBLIC_IMAGES_DIR, filename)).size; } catch { fileStats[filename] = 0; }
    }
}

// Sort: newest first
publicFiles.sort((a, b) => {
    const timeA = publicData[a]?.dateMillis || 0;
    const timeB = publicData[b]?.dateMillis || 0;
    if (timeA !== timeB) return timeB - timeA;
    return b.localeCompare(a);
});

fs.writeFileSync(PUBLIC_DATA_FILE, JSON.stringify({ files: publicFiles, data: publicData, fileStats }, null, 2));
console.log(`Updated public-data.json: ${publicFiles.length} images, ${Object.keys(publicData).length} tagged.`);
