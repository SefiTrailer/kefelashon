import { useState, useEffect, useRef, useId, useCallback } from 'react';
import {
    X,
    Share2,
    MessageCircle,
    Link2,
    Check,
    Copy,
    Download,
    Puzzle,
    Lightbulb,
    Smartphone,
    AlertCircle,
} from 'lucide-react';
import {
    SITE_NAME,
    SITE_TAGLINE,
    getCanonicalShareUrl,
    buildShareMessage,
    getWhatsAppShareUrl,
    canShareImageFiles,
    canCopyImageToClipboard,
    copyTextToClipboard,
    copyImageToClipboard,
    shareCleanImageFile,
    downloadCleanImage,
} from '../utils/share';

let lastLiveAnnouncement = '';

function makeUniqueAnnouncement(msg) {
    // VoiceOver skips identical consecutive messages in the same live region; append NBSP to force re-announce.
    const next = msg === lastLiveAnnouncement ? `${msg}\u00A0` : msg;
    lastLiveAnnouncement = next;
    return next;
}

export default function ShareDialog({
    isOpen,
    onClose,
    file,
    meta,
    hasNoText,
    isRiddleRevealed,
    getImageSrc,
    theme,
}) {
    const dialogRef = useRef(null);
    const headingId = useId();
    const linkStatusTimerRef = useRef(null);
    const imgStatusTimerRef = useRef(null);

    const [shareMode, setShareMode] = useState('full'); // 'riddle' | 'full'
    const [linkState, setLinkState] = useState('idle'); // 'idle' | 'copied' | 'failed'
    const [linkMsg, setLinkMsg] = useState('');
    const [imgState, setImgState] = useState('idle'); // 'idle' | 'working' | 'copied' | 'failed'
    const [imgMsg, setImgMsg] = useState('');
    const [nativeShareBusy, setNativeShareBusy] = useState(false);
    const [nativeShareTip, setNativeShareTip] = useState('');
    const [downloadBusy, setDownloadBusy] = useState(false);

    const supportsNativeFileShare = canShareImageFiles();
    const supportsCopyImage = canCopyImageToClipboard();

    // Initialize share mode to match whatever the user is currently viewing whenever dialog opens.
    useEffect(() => {
        if (isOpen) {
            setShareMode(hasNoText && !isRiddleRevealed ? 'riddle' : 'full');
            setLinkState('idle');
            setLinkMsg('');
            setImgState('idle');
            setImgMsg('');
            setNativeShareTip('');
        }
    }, [isOpen, file, hasNoText, isRiddleRevealed]);

    // Native <dialog> modal lifecycle synchronization
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (isOpen) {
            if (!dialog.open) dialog.showModal();
        } else {
            if (dialog.open) dialog.close();
        }
    }, [isOpen]);

    // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g., Safari)
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
        let pressedOutside = false;
        const isOutside = (e) => {
            const rect = dialog.getBoundingClientRect();
            return (
                e.clientX < rect.left ||
                e.clientX > rect.right ||
                e.clientY < rect.top ||
                e.clientY > rect.bottom
            );
        };
        const onPointerDown = (e) => {
            pressedOutside = isOutside(e);
        };
        const onPointerUp = (e) => {
            if (pressedOutside && isOutside(e)) {
                dialog.close();
            }
            pressedOutside = false;
        };
        dialog.addEventListener('pointerdown', onPointerDown);
        dialog.addEventListener('pointerup', onPointerUp);
        return () => {
            dialog.removeEventListener('pointerdown', onPointerDown);
            dialog.removeEventListener('pointerup', onPointerUp);
        };
    }, []);

    useEffect(() => {
        return () => {
            clearTimeout(linkStatusTimerRef.current);
            clearTimeout(imgStatusTimerRef.current);
        };
    }, []);

    const isRiddleShare = hasNoText && shareMode === 'riddle';
    const hasShareId = Boolean(meta?.shareId);
    const shareUrl = getCanonicalShareUrl(meta, isRiddleShare);
    const activeImageSrc = file ? getImageSrc(file, meta, hasNoText ? !isRiddleShare : true) : '';
    const title = meta?.title || '';
    const shareMessage = buildShareMessage({ title, shareUrl, isRiddle: isRiddleShare });
    const waHref = getWhatsAppShareUrl(shareMessage);

    const previewTitle = isRiddleShare ? '🧩 מה כפל הלשון?' : (title || SITE_NAME);
    const previewDesc = isRiddleShare
        ? 'מצליחים לגלות את משחק המילים? לחצו כדי לגלות את התשובה וההסבר באתר כפלשון!'
        : (meta?.explanation || SITE_TAGLINE);

    const showLinkFeedback = useCallback((ok) => {
        clearTimeout(linkStatusTimerRef.current);
        setLinkState(ok ? 'copied' : 'failed');
        setLinkMsg('');
        const text = makeUniqueAnnouncement(ok ? 'הקישור הועתק' : 'ההעתקה נכשלה');
        requestAnimationFrame(() => setLinkMsg(text));
        linkStatusTimerRef.current = setTimeout(() => {
            setLinkState('idle');
            setLinkMsg('');
        }, 2200);
    }, []);

    const showImgFeedback = useCallback((ok, customError = null) => {
        clearTimeout(imgStatusTimerRef.current);
        setImgState(ok ? 'copied' : 'failed');
        setImgMsg('');
        const text = makeUniqueAnnouncement(ok ? 'התמונה הועתקה' : (customError || 'ההעתקה נכשלה'));
        requestAnimationFrame(() => setImgMsg(text));
        imgStatusTimerRef.current = setTimeout(() => {
            setImgState('idle');
            setImgMsg('');
        }, 2400);
    }, []);

    const handleCopyLink = async () => {
        const ok = await copyTextToClipboard(shareUrl);
        showLinkFeedback(ok);
    };

    const handleCopyImage = async () => {
        if (!activeImageSrc) return;
        setImgState('working');
        try {
            const ok = await copyImageToClipboard(activeImageSrc);
            showImgFeedback(ok);
        } catch {
            showImgFeedback(false);
        }
    };

    const handleNativeShare = async () => {
        if (!activeImageSrc || nativeShareBusy) return;
        setNativeShareBusy(true);
        setNativeShareTip('');
        try {
            const result = await shareCleanImageFile({
                imgUrl: activeImageSrc,
                title,
                shareUrl,
                isRiddle: isRiddleShare,
            });
            if (result.status === 'shared' && result.copiedCaptionForIos) {
                setNativeShareTip('התמונה שותפה! באייפון וואטסאפ עשוי להשמיט כיתוב — הקישור כבר הועתק ללוח להדבקה.');
            } else if (result.status === 'error') {
                setNativeShareTip('לא ניתן היה לפתוח את שיתוף הקובץ. נסו את כפתור "שיתוף קישור לווטסאפ".');
            }
        } catch {
            setNativeShareTip('לא ניתן היה להכין את התמונה לשיתוף. נסו את כפתור "שיתוף קישור לווטסאפ".');
        } finally {
            setNativeShareBusy(false);
        }
    };

    const handleDownload = async () => {
        if (!activeImageSrc || downloadBusy) return;
        setDownloadBusy(true);
        try {
            await downloadCleanImage({
                imgUrl: activeImageSrc,
                title,
                isRiddle: isRiddleShare,
            });
        } catch {
            setNativeShareTip('הורדת התמונה נכשלה.');
        } finally {
            setDownloadBusy(false);
        }
    };

    const surfaceCls = theme.isLight
        ? 'bg-white border-slate-200 text-slate-900 shadow-[0_24px_70px_rgba(15,23,42,0.28)]'
        : 'bg-slate-900/95 border-white/15 text-white shadow-[0_24px_70px_rgba(0,0,0,0.75)]';

    const subtleBoxCls = theme.isLight
        ? 'bg-slate-100 border-slate-200 text-slate-700'
        : 'bg-black/35 border-white/10 text-slate-200';

    const secondaryBtnCls = theme.isLight
        ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900'
        : 'bg-white/10 hover:bg-white/15 border-white/15 text-white';

    return (
        <dialog
            ref={dialogRef}
            closedby="any"
            aria-labelledby={headingId}
            onClose={() => onClose()}
            className="hidden open:flex w-[min(94vw,460px)] max-h-[90dvh] rounded-[1.75rem] p-0 m-auto bg-transparent border-none outline-none flex-col overflow-hidden backdrop:bg-black/75 backdrop:backdrop-blur-sm"
            dir="rtl"
        >
          <div className={`w-full max-h-[90dvh] rounded-[1.75rem] border backdrop-blur-xl flex flex-col overflow-hidden ${surfaceCls}`}>
            {/* Header */}
            <div className={`flex items-center justify-between px-5 py-3.5 border-b shrink-0 ${theme.isLight ? 'border-slate-200' : 'border-white/10'}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-9 h-9 rounded-xl bg-gradient-to-br ${theme.frameGrad} text-white flex items-center justify-center shrink-0 shadow-md`}>
                        <Share2 size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <h1 id={headingId} className="text-lg font-extrabold leading-tight truncate">
                            שיתוף ישיר
                        </h1>
                        <p className={`text-xs truncate ${theme.isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            קישור ישיר עם תצוגה מקדימה ממותגת
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => dialogRef.current?.close()}
                    aria-label="סגור חלון שיתוף"
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${theme.isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}
                >
                    <X size={20} aria-hidden="true" />
                </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-3.5">
                {/* Riddle vs Full Toggle (only for images with no-text version) */}
                {hasNoText && (
                    <div
                        role="group"
                        aria-label="בחירת גרסה לשיתוף"
                        className={`grid grid-cols-2 gap-1.5 p-1 rounded-2xl border ${subtleBoxCls}`}
                    >
                        <button
                            type="button"
                            aria-pressed={isRiddleShare}
                            onClick={() => { setShareMode('riddle'); setNativeShareTip(''); }}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                                isRiddleShare
                                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
                                    : theme.isLight ? 'text-slate-700 hover:bg-white' : 'text-white/75 hover:bg-white/10'
                            }`}
                        >
                            <Puzzle size={15} aria-hidden="true" />
                            <span>חידה (ללא כיתוב)</span>
                        </button>
                        <button
                            type="button"
                            aria-pressed={!isRiddleShare}
                            onClick={() => { setShareMode('full'); setNativeShareTip(''); }}
                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                                !isRiddleShare
                                    ? `bg-gradient-to-r ${theme.frameGrad} text-white shadow-md`
                                    : theme.isLight ? 'text-slate-700 hover:bg-white' : 'text-white/75 hover:bg-white/10'
                            }`}
                        >
                            <Lightbulb size={15} aria-hidden="true" />
                            <span>עם התשובה</span>
                        </button>
                    </div>
                )}

                {/* WhatsApp-style link preview card (matches the 1200x630 generated OG image) */}
                <div className="rounded-2xl overflow-hidden border border-emerald-500/30 bg-[#0b141a] text-white shadow-lg">
                    <div dir="ltr" className="aspect-[1200/630] relative flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#060b16] via-[#111827] to-[#1e1b4b] overflow-hidden">
                        {/* Left visual: Branding logo + domain (matches generated 1200x630 OG card) */}
                        <div dir="rtl" className="flex flex-col items-center justify-center gap-2 w-[45%] shrink-0">
                            <img
                                src="./logo.webp"
                                alt=""
                                className="w-full max-w-[140px] h-auto object-contain drop-shadow-lg"
                            />
                            <span
                                dir="ltr"
                                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-cyan-400/50 text-cyan-100 whitespace-nowrap"
                            >
                                kefelashon.co.il
                            </span>
                            {isRiddleShare && (
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-900/80 border border-amber-400/80 text-amber-200 whitespace-nowrap">
                                    מה כפל הלשון?
                                </span>
                            )}
                        </div>
                        {/* Artwork side: clean, uncropped square image */}
                        <div className="h-full aspect-square p-[2px] rounded-xl bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 shrink-0 shadow-xl">
                            {activeImageSrc && (
                                <img
                                    src={activeImageSrc}
                                    alt={isRiddleShare ? 'תצוגה מקדימה של חידת כפלשון' : (title || 'תצוגה מקדימה')}
                                    className="w-full h-full object-contain rounded-[10px] bg-slate-950"
                                />
                            )}
                        </div>
                    </div>
                    <div className="px-3.5 py-2.5 bg-[#1f2c34] border-t border-white/5 text-right">
                        <div className="text-sm font-bold text-slate-100 truncate">
                            {previewTitle}
                        </div>
                        <div className="text-[11px] text-slate-300/90 line-clamp-2 leading-snug mt-0.5">
                            {previewDesc}
                        </div>
                        <div dir="ltr" className="text-[10px] text-emerald-300/90 mt-1 text-right font-medium truncate">
                            {shareUrl.replace(/^https?:\/\//, '')}
                        </div>
                    </div>
                </div>

                {!hasShareId && (
                    <p className={`text-[11px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${theme.isLight ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-amber-500/10 border-amber-400/30 text-amber-200'}`}>
                        <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
                        <span>לתמונה זו טרם הוגדרו כותרת והסבר מלאים, ולכן הקישור יפנה לדף הראשי של האתר.</span>
                    </p>
                )}

                {/* Primary WhatsApp Share Link */}
                <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    autoFocus
                    className="flex items-center justify-center gap-2.5 w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#1fb858] text-slate-950 font-extrabold text-sm sm:text-[15px] shadow-[0_8px_22px_rgba(37,211,102,0.35)] transition-all hover:scale-[1.01] active:scale-[0.98]"
                >
                    <MessageCircle size={20} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                    <span>שיתוף לווטסאפ (קישור + תצוגה מקדימה)</span>
                </a>

                {/* Direct image file share via Web Share API (primarily mobile) */}
                {supportsNativeFileShare && (
                    <button
                        type="button"
                        onClick={handleNativeShare}
                        disabled={nativeShareBusy}
                        className={`flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-2xl border font-bold text-sm transition-all active:scale-[0.98] disabled:opacity-60 ${secondaryBtnCls}`}
                    >
                        <Smartphone size={18} aria-hidden="true" />
                        <span>{nativeShareBusy ? 'מכין תמונה לשיתוף...' : 'שתף את קובץ התמונה ישירות + קישור'}</span>
                    </button>
                )}

                {nativeShareTip && (
                    <p
                        role="status"
                        className={`text-xs leading-snug rounded-xl px-3 py-2 border ${
                            theme.isLight ? 'bg-sky-50 border-sky-200 text-sky-900' : 'bg-cyan-500/10 border-cyan-400/30 text-cyan-100'
                        }`}
                    >
                        {nativeShareTip}
                    </p>
                )}

                {/* Secondary actions row: Copy Link / Copy Image / Download */}
                <div className={`grid gap-2 ${supportsCopyImage ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    {/* Copy Link (accessible live status outside button) */}
                    <div className="relative flex flex-col">
                        <button
                            type="button"
                            onClick={handleCopyLink}
                            data-copied={linkState === 'copied' ? '' : undefined}
                            data-failed={linkState === 'failed' ? '' : undefined}
                            className={`copy-action-btn flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl border text-xs font-bold transition-colors min-h-[60px] ${
                                linkState === 'copied'
                                    ? theme.isLight
                                        ? 'bg-emerald-100 border-emerald-500/60 text-emerald-800'
                                        : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                                    : linkState === 'failed'
                                        ? theme.isLight
                                            ? 'bg-rose-100 border-rose-500/60 text-rose-800'
                                            : 'bg-rose-500/20 border-rose-400/60 text-rose-300'
                                        : secondaryBtnCls
                            }`}
                        >
                            {linkState === 'copied'
                                ? <Check size={18} aria-hidden="true" />
                                : <Link2 size={18} aria-hidden="true" />}
                            <span>{linkState === 'copied' ? 'הועתק!' : linkState === 'failed' ? 'נכשל' : 'העתק קישור'}</span>
                        </button>
                        <span className="copy-sr-status" role="status">{linkMsg}</span>
                    </div>

                    {/* Copy Image (PNG ClipboardItem for WhatsApp Web Ctrl+V) */}
                    {supportsCopyImage && (
                        <div className="relative flex flex-col">
                            <button
                                type="button"
                                onClick={handleCopyImage}
                                data-copied={imgState === 'copied' ? '' : undefined}
                                data-failed={imgState === 'failed' ? '' : undefined}
                                className={`copy-action-btn flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl border text-xs font-bold transition-colors min-h-[60px] ${
                                    imgState === 'copied'
                                        ? theme.isLight
                                            ? 'bg-emerald-100 border-emerald-500/60 text-emerald-800'
                                            : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                                        : imgState === 'failed'
                                            ? theme.isLight
                                                ? 'bg-rose-100 border-rose-500/60 text-rose-800'
                                                : 'bg-rose-500/20 border-rose-400/60 text-rose-300'
                                            : secondaryBtnCls
                                }`}
                            >
                                {imgState === 'copied'
                                    ? <Check size={18} aria-hidden="true" />
                                    : <Copy size={18} aria-hidden="true" />}
                                <span>
                                    {imgState === 'working'
                                        ? 'מעתיק...'
                                        : imgState === 'copied'
                                            ? 'הועתקה!'
                                            : imgState === 'failed'
                                                ? 'נכשל'
                                                : 'העתק תמונה'}
                                </span>
                            </button>
                            <span className="copy-sr-status" role="status">{imgMsg}</span>
                        </div>
                    )}

                    {/* Download clean image */}
                    <button
                        type="button"
                        onClick={handleDownload}
                        disabled={downloadBusy}
                        className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl border text-xs font-bold transition-colors min-h-[60px] disabled:opacity-60 ${secondaryBtnCls}`}
                    >
                        <Download size={18} aria-hidden="true" />
                        <span>{downloadBusy ? 'מוריד...' : 'הורד תמונה'}</span>
                    </button>
                </div>

                {/* Compact message preview */}
                <details className={`rounded-xl border px-3 py-2 text-xs ${subtleBoxCls}`}>
                    <summary className="cursor-pointer font-bold select-none">
                        טקסט ההודעה שיישלח
                    </summary>
                    <pre className="mt-2 whitespace-pre-wrap break-words font-sans leading-relaxed opacity-90 text-right">
                        {shareMessage}
                    </pre>
                </details>
            </div>
          </div>
        </dialog>
    );
}
