import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function generateNotextThumbnails() {
  const notextDir = 'app/public/images-notext';
  const thumbDir = 'app/public/thumbnails-notext';
  
  if (!fs.existsSync(thumbDir)) fs.mkdirSync(thumbDir, { recursive: true });
  
  const files = fs.readdirSync(notextDir).filter(f => f.endsWith('.webp'));
  let count = 0;
  for (const f of files) {
    const dest = path.join(thumbDir, f);
    if (!fs.existsSync(dest)) {
      const src = path.join(notextDir, f);
      await sharp(src).resize({ width: 300, height: 300, fit: 'inside' }).webp({ quality: 80 }).toFile(dest);
      count++;
    }
  }
  console.log(`Generated ${count} notext thumbnails in thumbnails-notext/`);
}

generateNotextThumbnails().catch(console.error);
