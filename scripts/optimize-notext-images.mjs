import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function optimize() {
  const dir = 'app/public/images-notext';
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.webp'));
  let count = 0;
  let savedBytes = 0;
  
  for (const f of files) {
    const fullPath = path.join(dir, f);
    const stat = fs.statSync(fullPath);
    if (stat.size > 220 * 1024) {
      const origSize = stat.size;
      const fileBuffer = fs.readFileSync(fullPath);
      const buf = await sharp(fileBuffer)
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toBuffer();
      if (buf.length < origSize) {
        fs.writeFileSync(fullPath, buf);
        count++;
        savedBytes += (origSize - buf.length);
        console.log(`Optimized ${f}: ${Math.round(origSize / 1024)}KB -> ${Math.round(buf.length / 1024)}KB`);
      }
    }
  }
  console.log(`Finished: ${count} images optimized, saved ${(savedBytes / (1024 * 1024)).toFixed(1)} MB!`);
}

optimize().catch(console.error);
