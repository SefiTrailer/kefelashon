export const SITE_URL = 'https://kefelashon.co.il';
export const SITE_NAME = 'כפלשון';
export const SITE_TAGLINE = 'משחקי מילים בעברית';

export function getCanonicalShareUrl(meta, isRiddle = false) {
    const shareId = meta?.shareId;
    if (!shareId) return `${SITE_URL}/`;
    return `${SITE_URL}/p/${shareId}/${isRiddle ? 'riddle/' : ''}`;
}

export function buildShareMessage({ title, shareUrl, isRiddle = false }) {
    if (isRiddle) {
        return [
            '🧩 מצליחים לגלות מה כפל הלשון?',
            'לפתרון ולהסבר באתר:',
            shareUrl,
            '',
            `${SITE_NAME} — ${SITE_TAGLINE}`,
        ].join('\n');
    }

    const safeTitle = String(title || '').trim();
    const lines = safeTitle ? [`*${safeTitle}*`, shareUrl] : [shareUrl];
    lines.push('', `${SITE_NAME} — ${SITE_TAGLINE}`);
    return lines.join('\n');
}

export function getWhatsAppShareUrl(message) {
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function isIosDevice() {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function canShareImageFiles() {
    if (typeof navigator === 'undefined') return false;
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
        return false;
    }
    try {
        const probe = new File([new Uint8Array([0])], 'probe.jpg', { type: 'image/jpeg' });
        return navigator.canShare({ files: [probe] });
    } catch {
        return false;
    }
}

export function canCopyImageToClipboard() {
    return (
        typeof navigator !== 'undefined' &&
        Boolean(navigator.clipboard?.write) &&
        typeof ClipboardItem !== 'undefined'
    );
}

export function sanitizeDownloadName(title, isRiddle = false) {
    const raw = isRiddle
        ? 'כפלשון-חידה'
        : String(title || 'כפלשון').replace(/[<>:"/\\|?*]/g, '');
    const base = Array.from(raw)
        .filter((ch) => ch.charCodeAt(0) >= 32)
        .join('')
        .trim() || 'כפלשון';
    return `${base.slice(0, 80)}.jpg`;
}

function legacyCopyText(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
        return document.execCommand('copy');
    } finally {
        field.remove();
        previousFocus?.focus?.({ preventScroll: true });
    }
}

export async function copyTextToClipboard(text) {
    if (!text) return false;
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return legacyCopyText(text);
    }
}

/**
 * Loads the clean original image and re-encodes it via Canvas to JPEG or PNG
 * (without adding any overlay or watermark, keeping the image as-is).
 */
export async function renderCleanImageBlob(imgUrl, mimeType = 'image/jpeg', quality = 0.92) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('לא ניתן לטעון את התמונה לשיתוף'));
        img.src = imgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (mimeType === 'image/jpeg') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('המרת התמונה נכשלה'))),
            mimeType,
            mimeType === 'image/jpeg' ? quality : undefined
        );
    });
    return blob;
}

export async function copyImageToClipboard(imgUrl) {
    if (!canCopyImageToClipboard()) return false;
    const pngBlob = await renderCleanImageBlob(imgUrl, 'image/png');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    return true;
}

export async function shareCleanImageFile({ imgUrl, title, shareUrl, isRiddle = false }) {
    if (!canShareImageFiles()) {
        return { status: 'unsupported', copiedCaptionForIos: false };
    }

    const message = buildShareMessage({ title, shareUrl, isRiddle });
    const filename = sanitizeDownloadName(title, isRiddle);
    const jpegBlob = await renderCleanImageBlob(imgUrl, 'image/jpeg', 0.92);
    const file = new File([jpegBlob], filename, { type: 'image/jpeg' });

    if (!navigator.canShare({ files: [file] })) {
        return { status: 'unsupported', copiedCaptionForIos: false };
    }

    // iOS WhatsApp often strips text/url when sharing a file — pre-copy so the user never loses the link.
    let copiedCaptionForIos = false;
    if (isIosDevice()) {
        copiedCaptionForIos = await copyTextToClipboard(message).catch(() => false);
    }

    try {
        await navigator.share({
            files: [file],
            title: isRiddle ? `🧩 מה כפל הלשון? | ${SITE_NAME}` : `${title || SITE_NAME} | ${SITE_NAME}`,
            text: message,
        });
        return { status: 'shared', copiedCaptionForIos };
    } catch (err) {
        if (err?.name === 'AbortError') {
            return { status: 'aborted', copiedCaptionForIos };
        }
        return { status: 'error', copiedCaptionForIos, error: err };
    }
}

export async function downloadCleanImage({ imgUrl, title, isRiddle = false }) {
    const jpegBlob = await renderCleanImageBlob(imgUrl, 'image/jpeg', 0.92);
    const objectUrl = URL.createObjectURL(jpegBlob);
    try {
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = sanitizeDownloadName(title, isRiddle);
        document.body.appendChild(a);
        a.click();
        a.remove();
    } finally {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
}
