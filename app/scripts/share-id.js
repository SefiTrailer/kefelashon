import crypto from 'crypto';

export const SITE_URL = 'https://kefelashon.co.il';
export const SITE_NAME = 'כפלשון';
export const SITE_TAGLINE = 'משחקי מילים ומשמעות כפולה בעברית';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/**
 * Computes a deterministic, collision-resistant, URL-safe 10-char ASCII ID
 * from an image filename (extension-blind, NFC-normalized).
 */
export function computeShareId(filename) {
    const base = String(filename || '')
        .replace(/\.(jpg|jpeg|png|webp)$/i, '')
        .normalize('NFC');
    return crypto.createHash('sha256').update(base).digest('hex').slice(0, 10);
}

/**
 * Returns the canonical public share URL whose static HTML serves OG tags
 * for WhatsApp / social crawlers and redirects real browsers into the SPA.
 */
export function getSharePageUrl(shareId, isRiddle = false) {
    if (!shareId) return `${SITE_URL}/`;
    return `${SITE_URL}/p/${shareId}/${isRiddle ? 'riddle/' : ''}`;
}
