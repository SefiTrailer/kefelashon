import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

function run(cmd, desc) {
    console.log(`\n========================================`);
    console.log(`[PIPELINE] ${desc}...`);
    console.log(`Command: ${cmd}`);
    console.log(`========================================`);
    try {
        execSync(cmd, { stdio: 'inherit' });
        return true;
    } catch (err) {
        console.error(`[PIPELINE ERROR] Failed during "${desc}":`, err.message);
        return false;
    }
}

async function main() {
    const batchSize = process.argv[2] || '5';
    const session = process.argv[3] || 'pro';

    console.log(`Starting Supervised Deterministic Pipeline (Batch: ${batchSize}, Session: ${session})`);

    // 1. Run batch cleaner
    run(`node scripts/clean-gallery-batch.mjs --limit ${batchSize} --session ${session}`, 'Cleaning gallery batch');

    // 2. Live sync catalog (converts new PNGs to images-notext/*.webp and builds/deploys)
    run('node scripts/live-sync-riddles.mjs', 'Live sync catalog & dual-branch deploy');

    // 3. Optimize images in images-notext
    run('node scripts/optimize-notext-images.mjs', 'Optimizing WebP images');

    // 4. Generate thumbnails from images-notext
    run('node scripts/generate-notext-thumbnails.mjs', 'Generating WebP thumbnails');

    // 5. Commit any new thumbnails / optimized images to main and deploy to gh-pages if changed
    try {
        const status = execSync('git status --porcelain app/public/thumbnails-notext app/public/images-notext', { encoding: 'utf-8' }).trim();
        if (status) {
            console.log('[PIPELINE] Detected updated thumbnails or optimized assets, committing...');
            execSync('git add app/public/thumbnails-notext app/public/images-notext', { stdio: 'inherit' });
            execSync('git commit -m "Update thumbnails and optimized notext assets [pipeline auto]"', { stdio: 'inherit' });
            execSync('git push origin main', { stdio: 'inherit' });
            // Build and deploy to gh-pages
            execSync('npm run build', { cwd: 'app', stdio: 'inherit' });
            execSync('node -e "import(\'./scripts/live-sync-riddles.mjs\').then(m => m.checkAndDeployIncremental())"', { stdio: 'inherit' });
        }
    } catch (e) {
        console.log('[PIPELINE] Thumbnail push step note:', e.message);
    }

    console.log('\n[PIPELINE] Finished run cycle.');
}

main().catch(console.error);
