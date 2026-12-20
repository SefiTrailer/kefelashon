import { useState, useEffect, useMemo, useRef, useCallback, useId } from 'react';
import { flushSync } from 'react-dom';
import { ChevronRight, ChevronLeft, Search, X, MessageCircle, Info, Palette, Linkedin, Share2, HelpCircle, Printer, Maximize2, Sparkles, Puzzle, Eye, EyeOff, Check } from 'lucide-react';
import PrintBookletDialog from './components/PrintBookletDialog';
import ShareDialog from './components/ShareDialog';

// ── Themes ────────────────────────────────────────────────────────────────────
const THEMES = [
    {
        id: 'dark',
        label: '🌌 חלל עמוק',
        isLight: false,
        swatches: ['#020617', '#a855f7', '#22d3ee'],
        className: 'theme-dark-purple',
        textClass: 'text-cyan-400',
        pageTextCls: 'text-white',
        bgStyle: 'bg-[radial-gradient(ellipse_at_top,_#1e1b4b_0%,_#090d1f_45%,_#020617_100%)]',
        frameGrad: 'from-pink-500 via-purple-500 to-cyan-500',
        innerBg: 'bg-slate-900',
        titleGrad: 'from-cyan-400 to-purple-400',
        headerBtnSearchCls: 'bg-cyan-500/20 hover:bg-cyan-500/40 border-cyan-400/50 text-cyan-100 shadow-[0_4px_15px_rgba(34,211,238,0.2)] hover:shadow-[0_4px_20px_rgba(34,211,238,0.4)]',
        headerBtnAboutCls: 'bg-purple-500/20 hover:bg-purple-500/40 border-purple-400/50 text-purple-100 shadow-[0_4px_15px_rgba(168,85,247,0.2)] hover:shadow-[0_4px_20px_rgba(168,85,247,0.4)]',
        navBtnCls: 'bg-slate-900 text-cyan-400 border-cyan-500/30',
        sidebarBgCls: 'bg-slate-900/70 border-white/10 shadow-2xl',
        sidebarMutedTextCls: 'text-slate-300',
        sidebarStrongTextCls: 'text-white',
        sidebarAccentTextCls: 'text-purple-300',
        sidebarNameTextCls: 'text-indigo-300',
        sidebarSubBoxCls: 'bg-black/30 border-white/10',
        sidebarFooterNoteCls: 'text-white/65',
        footerBgCls: 'bg-black/50 border-white/10 text-white',
        footerControlBgCls: 'bg-white/5 border-white/10 text-white',
        tagPillCls: 'bg-white/10 hover:bg-white/20 border-white/15 text-white',
        tagMoreBtnCls: 'bg-white/15 hover:bg-white/25 border-white/20 text-white',
        explainBtnCls: 'text-cyan-400 hover:text-cyan-300',
        explainTriggerCls: 'border-cyan-500/35 hover:border-cyan-400 bg-slate-900/70 hover:bg-slate-800/90 text-cyan-50 shadow-[0_4px_12px_rgba(0,0,0,0.5)]',
        explainOverlayCls: 'bg-slate-900/95 border-white/20 text-white',
        explainTextCls: 'text-slate-200',
        menuSurfaceCls: 'bg-slate-900/95 border-white/20 text-white',
        glowClass: 'from-cyan-500/20',
        topicBadgeCls: 'bg-purple-600 border-purple-400',
        themeBtnCls: 'bg-slate-900/85 border-cyan-500/50 text-cyan-300 hover:bg-slate-800',
    },
    {
        id: 'neon',
        label: '💎 טורקיז ניאון',
        isLight: false,
        swatches: ['#031a1e', '#10b981', '#06b6d4'],
        className: 'theme-neon',
        textClass: 'text-emerald-300',
        pageTextCls: 'text-emerald-50',
        bgStyle: 'bg-[radial-gradient(ellipse_at_top,_#042f2e_0%,_#02131d_50%,_#01080f_100%)]',
        frameGrad: 'from-emerald-400 via-cyan-400 to-teal-300',
        innerBg: 'bg-[#031218]',
        titleGrad: 'from-emerald-300 via-cyan-300 to-teal-200',
        headerBtnSearchCls: 'bg-emerald-400/15 hover:bg-emerald-400/30 border-emerald-400/50 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.28)] hover:shadow-[0_0_24px_rgba(16,185,129,0.5)]',
        headerBtnAboutCls: 'bg-cyan-400/15 hover:bg-cyan-400/30 border-cyan-400/50 text-cyan-100 shadow-[0_0_15px_rgba(34,211,238,0.28)] hover:shadow-[0_0_24px_rgba(34,211,238,0.5)]',
        navBtnCls: 'bg-[#031218] text-emerald-300 border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.35)]',
        sidebarBgCls: 'bg-[#041b22]/80 border-emerald-400/20 shadow-2xl',
        sidebarMutedTextCls: 'text-teal-100/85',
        sidebarStrongTextCls: 'text-white',
        sidebarAccentTextCls: 'text-emerald-300',
        sidebarNameTextCls: 'text-cyan-300',
        sidebarSubBoxCls: 'bg-black/35 border-emerald-400/15',
        sidebarFooterNoteCls: 'text-teal-200/70',
        footerBgCls: 'bg-[#020e14]/85 border-emerald-400/20 text-emerald-50',
        footerControlBgCls: 'bg-emerald-400/10 border-emerald-400/20 text-emerald-50',
        tagPillCls: 'bg-emerald-400/10 hover:bg-emerald-400/20 border-emerald-400/25 text-emerald-50',
        tagMoreBtnCls: 'bg-emerald-400/20 hover:bg-emerald-400/30 border-emerald-300/35 text-emerald-100',
        explainBtnCls: 'text-emerald-300 hover:text-emerald-200',
        explainTriggerCls: 'border-emerald-400/40 hover:border-emerald-300 bg-[#041b22]/85 hover:bg-[#062933] text-emerald-100 shadow-[0_4px_12px_rgba(0,0,0,0.5)]',
        explainOverlayCls: 'bg-[#03151b]/95 border-emerald-400/25 text-emerald-50',
        explainTextCls: 'text-teal-100',
        menuSurfaceCls: 'bg-[#041b22]/95 border-emerald-400/25 text-emerald-50',
        glowClass: 'from-emerald-400/15',
        topicBadgeCls: 'bg-teal-600 border-teal-400',
        themeBtnCls: 'bg-[#041b22]/90 border-emerald-400/50 text-emerald-300 hover:bg-[#062a34]',
    },
    {
        id: 'sunset',
        label: '🌅 שקיעה חמה',
        isLight: false,
        swatches: ['#2b0a18', '#f59e0b', '#ec4899'],
        className: 'theme-sunset',
        textClass: 'text-amber-300',
        pageTextCls: 'text-amber-50',
        bgStyle: 'bg-[radial-gradient(ellipse_at_top,_#431407_0%,_#240b1c_50%,_#110617_100%)]',
        frameGrad: 'from-amber-400 via-orange-500 to-pink-500',
        innerBg: 'bg-[#1a0b12]',
        titleGrad: 'from-amber-300 via-orange-300 to-pink-300',
        headerBtnSearchCls: 'bg-amber-500/20 hover:bg-amber-500/40 border-amber-400/50 text-amber-100 shadow-[0_0_15px_rgba(251,191,36,0.3)] hover:shadow-[0_0_25px_rgba(251,191,36,0.5)]',
        headerBtnAboutCls: 'bg-pink-500/20 hover:bg-pink-500/40 border-pink-400/50 text-pink-100 shadow-[0_0_15px_rgba(236,72,153,0.3)] hover:shadow-[0_0_25px_rgba(236,72,153,0.5)]',
        navBtnCls: 'bg-[#1a0b12] text-amber-300 border-amber-400/45',
        sidebarBgCls: 'bg-[#220e17]/80 border-amber-400/20 shadow-2xl',
        sidebarMutedTextCls: 'text-amber-100/85',
        sidebarStrongTextCls: 'text-white',
        sidebarAccentTextCls: 'text-amber-300',
        sidebarNameTextCls: 'text-rose-300',
        sidebarSubBoxCls: 'bg-black/35 border-amber-400/15',
        sidebarFooterNoteCls: 'text-amber-200/70',
        footerBgCls: 'bg-[#14070d]/85 border-amber-400/20 text-amber-50',
        footerControlBgCls: 'bg-amber-400/10 border-amber-400/20 text-amber-50',
        tagPillCls: 'bg-amber-400/10 hover:bg-amber-400/20 border-amber-300/25 text-amber-50',
        tagMoreBtnCls: 'bg-amber-400/20 hover:bg-amber-400/30 border-amber-300/35 text-amber-100',
        explainBtnCls: 'text-amber-300 hover:text-amber-200',
        explainTriggerCls: 'border-amber-400/40 hover:border-amber-300 bg-[#220e17]/85 hover:bg-[#311421] text-amber-100 shadow-[0_4px_12px_rgba(0,0,0,0.5)]',
        explainOverlayCls: 'bg-[#1d0b14]/95 border-amber-400/25 text-amber-50',
        explainTextCls: 'text-amber-50',
        menuSurfaceCls: 'bg-[#220e17]/95 border-amber-400/25 text-amber-50',
        glowClass: 'from-orange-500/20',
        topicBadgeCls: 'bg-fuchsia-600 border-fuchsia-400',
        themeBtnCls: 'bg-[#220e17]/90 border-amber-400/50 text-amber-300 hover:bg-[#361624]',
    },
    {
        id: 'light',
        label: '☀️ אור יום',
        isLight: true,
        swatches: ['#e0f2fe', '#0284c7', '#7c3aed'],
        className: 'theme-light',
        textClass: 'text-indigo-700',
        pageTextCls: 'text-slate-900',
        bgStyle: 'bg-[radial-gradient(ellipse_at_top,_#e0f2fe_0%,_#f1f5f9_50%,_#e2e8f0_100%)]',
        frameGrad: 'from-sky-400 via-indigo-500 to-fuchsia-500',
        innerBg: 'bg-white',
        titleGrad: 'from-indigo-700 to-fuchsia-600',
        headerBtnSearchCls: 'bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-800 shadow-[0_4px_12px_rgba(56,189,248,0.2)]',
        headerBtnAboutCls: 'bg-indigo-100 hover:bg-indigo-200 border-indigo-300 text-indigo-800 shadow-[0_4px_12px_rgba(99,102,241,0.2)]',
        navBtnCls: 'bg-white text-indigo-700 border-indigo-200 shadow-lg',
        sidebarBgCls: 'bg-white/90 border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.12)]',
        sidebarMutedTextCls: 'text-slate-600',
        sidebarStrongTextCls: 'text-slate-900',
        sidebarAccentTextCls: 'text-violet-700',
        sidebarNameTextCls: 'text-indigo-700',
        sidebarSubBoxCls: 'bg-slate-100/90 border-slate-200',
        sidebarFooterNoteCls: 'text-slate-500',
        footerBgCls: 'bg-slate-50/95 border-slate-200 text-slate-800',
        footerControlBgCls: 'bg-slate-200/75 border-slate-300/80 text-slate-800',
        tagPillCls: 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-900',
        tagMoreBtnCls: 'bg-indigo-100 hover:bg-indigo-200 border-indigo-300 text-indigo-900',
        explainBtnCls: 'text-indigo-600 hover:text-indigo-800',
        explainTriggerCls: 'border-indigo-300 hover:border-indigo-500 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 shadow-sm',
        explainOverlayCls: 'bg-white/95 border-indigo-200 text-slate-900',
        explainTextCls: 'text-slate-800',
        menuSurfaceCls: 'bg-white border-slate-200 text-slate-900 shadow-2xl',
        glowClass: 'from-sky-300/20',
        topicBadgeCls: 'bg-indigo-600 border-indigo-400',
        themeBtnCls: 'bg-white/95 border-indigo-300 text-indigo-700 hover:bg-indigo-50',
    },
    {
        id: 'pastel',
        label: '🌸 לבנדר פסטל',
        isLight: true,
        swatches: ['#fce7f3', '#ec4899', '#8b5cf6'],
        className: 'theme-pastel',
        textClass: 'text-purple-700',
        pageTextCls: 'text-indigo-950',
        bgStyle: 'bg-[radial-gradient(ellipse_at_top,_#fce7f3_0%,_#ede9fe_50%,_#e0f2fe_100%)]',
        frameGrad: 'from-pink-400 via-violet-400 to-sky-400',
        innerBg: 'bg-[#fffaff]',
        titleGrad: 'from-pink-600 via-violet-600 to-sky-600',
        headerBtnSearchCls: 'bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-800 shadow-[0_4px_12px_rgba(56,189,248,0.2)]',
        headerBtnAboutCls: 'bg-pink-100 hover:bg-pink-200 border-pink-300 text-pink-800 shadow-[0_4px_12px_rgba(244,114,182,0.2)]',
        navBtnCls: 'bg-white text-violet-700 border-pink-200 shadow-lg',
        sidebarBgCls: 'bg-white/85 border-pink-200/80 shadow-[0_20px_50px_rgba(168,85,247,0.12)]',
        sidebarMutedTextCls: 'text-slate-700',
        sidebarStrongTextCls: 'text-indigo-950',
        sidebarAccentTextCls: 'text-fuchsia-700',
        sidebarNameTextCls: 'text-purple-800',
        sidebarSubBoxCls: 'bg-purple-50/80 border-pink-200/70',
        sidebarFooterNoteCls: 'text-slate-600',
        footerBgCls: 'bg-purple-50/90 border-pink-200/70 text-indigo-950',
        footerControlBgCls: 'bg-white/80 border-purple-200 text-indigo-950',
        tagPillCls: 'bg-pink-100/75 hover:bg-pink-200/80 border-pink-200 text-indigo-950',
        tagMoreBtnCls: 'bg-purple-100 hover:bg-purple-200 border-purple-300 text-purple-950',
        explainBtnCls: 'text-purple-600 hover:text-purple-800',
        explainTriggerCls: 'border-pink-300 hover:border-purple-400 bg-pink-50 hover:bg-pink-100 text-purple-900 shadow-sm',
        explainOverlayCls: 'bg-white/95 border-pink-200 text-indigo-950',
        explainTextCls: 'text-indigo-950',
        menuSurfaceCls: 'bg-white border-pink-200 text-indigo-950 shadow-2xl',
        glowClass: 'from-pink-300/20',
        topicBadgeCls: 'bg-fuchsia-500 border-pink-300',
        themeBtnCls: 'bg-white/90 border-pink-300 text-pink-700 hover:bg-pink-50',
    },
];

const preloadedImageCache = new Map();

function preloadAndDecode(url) {
    if (!url || typeof Image === 'undefined') return;
    if (preloadedImageCache.has(url)) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    preloadedImageCache.set(url, img);
    if (typeof img.decode === 'function') {
        img.decode().catch(() => { });
    }
}

// Single Green/Red Caption Toggle Button with Native Hint Popover Tooltip
const CaptionToggleButton = ({ isRiddleRevealed, onToggle, compact = false, tooltipPlacement = 'above' }) => {
    const tooltipId = useId();
    const anchorName = `--cap-${tooltipId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const tooltipRef = useRef(null);
    const btnRef = useRef(null);
    const closeTimerRef = useRef(null);

    const clearCloseTimer = useCallback(() => {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    }, []);

    const positionFallbackTooltip = useCallback(() => {
        const btn = btnRef.current;
        const tip = tooltipRef.current;
        if (!btn || !tip) return;
        const supportsAnchor =
            typeof CSS !== 'undefined' &&
            CSS.supports &&
            CSS.supports('position-area: block-start') &&
            CSS.supports('anchor-name: --a');
        if (supportsAnchor) {
            tip.style.top = '';
            tip.style.left = '';
            tip.style.position = '';
            tip.style.margin = '';
            return;
        }
        const rect = btn.getBoundingClientRect();
        const tipWidth = Math.min(450, window.innerWidth * 0.92);
        tip.style.position = 'fixed';
        tip.style.margin = '0';
        if (tooltipPlacement === 'side') {
            const leftCandidate = rect.left - tipWidth - 8;
            const clampedLeft = leftCandidate >= 12 ? leftCandidate : Math.min(rect.right + 8, window.innerWidth - tipWidth - 12);
            tip.style.top = `${Math.max(8, rect.top)}px`;
            tip.style.left = `${Math.max(12, clampedLeft)}px`;
        } else {
            const centerX = rect.left + rect.width / 2 - tipWidth / 2;
            const clampedLeft = Math.max(12, Math.min(centerX, window.innerWidth - tipWidth - 12));
            tip.style.top = `${Math.max(6, rect.top - 40)}px`;
            tip.style.left = `${clampedLeft}px`;
        }
    }, [tooltipPlacement]);

    const openTooltip = useCallback(() => {
        clearCloseTimer();
        const tip = tooltipRef.current;
        const btn = btnRef.current;
        if (!tip) return;
        try {
            if (!tip.matches(':popover-open')) {
                positionFallbackTooltip();
                try {
                    tip.showPopover?.({ source: btn });
                } catch {
                    tip.showPopover?.();
                }
            }
        } catch { }
    }, [clearCloseTimer, positionFallbackTooltip]);

    const scheduleCloseTooltip = useCallback(() => {
        clearCloseTimer();
        closeTimerRef.current = setTimeout(() => {
            try {
                if (tooltipRef.current?.matches(':popover-open')) {
                    tooltipRef.current.hidePopover?.();
                }
            } catch { }
        }, 140);
    }, [clearCloseTimer]);

    useEffect(() => {
        return () => clearCloseTimer();
    }, [clearCloseTimer]);

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                aria-pressed={isRiddleRevealed}
                aria-describedby={tooltipId}
                {...{ interestfor: tooltipId }}
                onClick={(e) => {
                    e.stopPropagation();
                    onToggle();
                }}
                onMouseEnter={openTooltip}
                onMouseLeave={scheduleCloseTooltip}
                onFocus={openTooltip}
                onBlur={scheduleCloseTooltip}
                style={{ WebkitTapHighlightColor: 'transparent', anchorName }}
                className={`inline-flex items-center gap-1.5 rounded-full font-bold text-white border transition-all duration-200 hover:scale-105 active:scale-95 shrink-0 whitespace-nowrap ${
                    compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1 text-xs'
                } ${
                    isRiddleRevealed
                        ? 'bg-gradient-to-r from-emerald-500 to-green-500 border-emerald-300/80 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                        : 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-300/80 shadow-[0_0_16px_rgba(244,63,94,0.45)]'
                }`}
            >
                {isRiddleRevealed ? <Eye size={compact ? 12 : 14} /> : <EyeOff size={compact ? 12 : 14} />}
                <span>כיתוב</span>
            </button>
            <div
                ref={tooltipRef}
                id={tooltipId}
                role="tooltip"
                popover="hint"
                dir="rtl"
                onMouseEnter={clearCloseTimer}
                onMouseLeave={scheduleCloseTooltip}
                onClick={(e) => e.stopPropagation()}
                style={{ positionAnchor: anchorName }}
                className={tooltipPlacement === 'side' ? 'caption-tooltip caption-tooltip--side' : 'caption-tooltip'}
            >
                {isRiddleRevealed ? (
                    <>
                        <span className="font-bold text-emerald-300">🟢 כיתוב מוצג</span>
                        <span className="text-slate-200"> — לחצו כאן או ישירות על התמונה להסתרת הכיתוב</span>
                    </>
                ) : (
                    <>
                        <span className="font-bold text-rose-300">🔴 כיתוב מוסתר (חידה)</span>
                        <span className="text-slate-200"> — לחצו כאן או ישירות על התמונה לגילוי הכיתוב</span>
                    </>
                )}
            </div>
        </>
    );
};


// ── Sub-Components ───────────────────────────────────────────────────────────
const TOUR_STEPS = [
    {
        id: 'welcome',
        title: "ברוכים הבאים ל'כפל לשון'! 🎨",
        description: "שמחים לראות אתכם! רוצים סיור קצר של 30 שניות להכיר את כל הכלים והפונקציות באתר?",
        target: null,
    },
    {
        id: 'search',
        title: 'חיפוש וסינון 🔍',
        description: 'תוכלו לחפש תמונות לפי מילים, משחקי מילים, תרמוניקה או תגיות לפי נושאים.',
        target: 'search',
    },
    {
        id: 'sort',
        title: 'מיון הגלריה 🔃',
        description: 'סדרו את הגלריה בסדר כרונולוגי (מהחדש לישן) או בתצוגה אקראית לחוויה מפתיעה.',
        target: 'sort',
    },
    {
        id: 'view-modes',
        title: 'מצבי תצוגה 🖼️',
        description: 'עברו בין תצוגת תמונה יחידה לבין תצוגת רשת (גריד 2x3 או 3x4) לצפייה מרוכזת.',
        target: 'view-modes',
    },
    {
        id: 'single-image',
        title: 'צפייה מורחבת וניתוח 🔍',
        description: 'בלחיצה על תמונה תפתחו מצב צפייה מלא - עם הסבר מפורט על משחק המילים, שיתוף והורדה!',
        target: 'single-image',
    },
];

const SiteTour = ({ isActive, step, setStep, onClose, theme }) => {
    const [targetRect, setTargetRect] = useState(null);

    const currentStepConfig = TOUR_STEPS[step] || TOUR_STEPS[0];

    useEffect(() => {
        if (!isActive || step === 0 || !currentStepConfig.target) {
            setTargetRect(null);
            return;
        }

        const updateRect = () => {
            const els = document.querySelectorAll(`[data-tour="${currentStepConfig.target}"]`);
            let foundEl = null;
            for (let el of els) {
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    foundEl = el;
                    break;
                }
            }

            if (foundEl) {
                const rect = foundEl.getBoundingClientRect();
                setTargetRect({
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    height: rect.height,
                });
            } else {
                setTargetRect(null);
            }
        };

        updateRect();
        const timer = setTimeout(updateRect, 100);
        window.addEventListener('resize', updateRect);
        window.addEventListener('scroll', updateRect, true);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', updateRect);
            window.removeEventListener('scroll', updateRect, true);
        };
    }, [isActive, step, currentStepConfig]);

    if (!isActive) return null;

    if (step === 0) {
        return (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
                <div className="relative w-full max-w-md bg-slate-900 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)] text-right dir-rtl flex flex-col gap-6 animate-in zoom-in-95 duration-300">
                    <button
                        onClick={onClose}
                        className="absolute top-4 left-4 p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                        title="סגור"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex flex-col items-center text-center gap-3">
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${theme.frameGrad} p-0.5 flex items-center justify-center shadow-lg`}>
                            <div className={`w-full h-full ${theme.innerBg} rounded-[0.9rem] flex items-center justify-center text-3xl`}>
                                💡
                            </div>
                        </div>
                        <h2 className={`text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad}`}>
                            {TOUR_STEPS[0].title}
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium">
                            {TOUR_STEPS[0].description}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-2">
                        <button
                            onClick={() => setStep(1)}
                            className={`flex-1 py-3 px-6 rounded-2xl bg-gradient-to-r ${theme.frameGrad} text-white font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-95 text-center text-sm sm:text-base`}
                        >
                            בואו נתחיל! 🚀
                        </button>
                        <button
                            onClick={onClose}
                            className="py-3 px-5 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-300 font-bold transition-all text-center text-sm sm:text-base"
                        >
                            דלג על הסיור
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const padding = 8;
    const isStepLast = step === TOUR_STEPS.length - 1;

    return (
        <div className="fixed inset-0 z-[200] pointer-events-auto">
            {targetRect ? (
                <div
                    className="fixed rounded-2xl transition-all duration-300 pointer-events-none"
                    style={{
                        top: Math.max(0, targetRect.top - padding),
                        left: Math.max(0, targetRect.left - padding),
                        width: targetRect.width + padding * 2,
                        height: targetRect.height + padding * 2,
                        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.75), 0 0 25px rgba(255, 255, 255, 0.4)',
                        border: '2px solid rgba(255, 255, 255, 0.6)',
                    }}
                />
            ) : (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" />
            )}

            <div className="fixed inset-0 z-0" onClick={(e) => e.stopPropagation()} />

            <div
                className="fixed z-10 w-[90vw] max-w-sm bg-slate-900 border border-white/20 rounded-2xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] text-right dir-rtl animate-in fade-in zoom-in-95 duration-200"
                style={
                    targetRect
                        ? {
                              top: targetRect.top + targetRect.height + 20 + 300 < window.innerHeight
                                  ? Math.min(window.innerHeight - 320, targetRect.top + targetRect.height + 16)
                                  : Math.max(16, targetRect.top - 290),
                              right: Math.max(16, Math.min(window.innerWidth - 380, window.innerWidth - targetRect.left - targetRect.width)),
                          }
                        : {
                              top: '50%',
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                          }
                }
            >
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                    <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded-full">
                        צעד {step} מתוך {TOUR_STEPS.length - 1}
                    </span>
                    <button
                        onClick={onClose}
                        className="text-white/40 hover:text-white transition-colors p-1 rounded-lg"
                        title="סגור סיור"
                    >
                        <X size={18} />
                    </button>
                </div>

                <h3 className={`text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad} mb-1`}>
                    {currentStepConfig.title}
                </h3>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed font-medium mb-4">
                    {currentStepConfig.description}
                </p>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <button
                        onClick={onClose}
                        className="text-xs text-slate-400 hover:text-white transition-colors font-medium px-2 py-1"
                    >
                        דלג
                    </button>

                    <div className="flex items-center gap-2">
                        {step > 1 && (
                            <button
                                onClick={() => setStep(step - 1)}
                                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all"
                            >
                                הקודם
                            </button>
                        )}
                        <button
                            onClick={() => {
                                if (isStepLast) {
                                    onClose();
                                } else {
                                    setStep(step + 1);
                                }
                            }}
                            className={`px-4 py-1.5 rounded-xl bg-gradient-to-r ${theme.frameGrad} text-white font-bold text-xs shadow-md transition-all hover:scale-105 active:scale-95`}
                        >
                            {isStepLast ? 'סיום 🚀' : 'הבא'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SingleViewHeader = ({ 
    currentIndex, displayImages, 
    viewMode, setViewMode, theme, setIsSearchOpen, isMobile
}) => {
    return (
        <div className="flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3 border-b border-white/5 bg-black/20 shrink-0 min-h-[50px] sm:min-h-0">
            {/* Index indicator */}
            <div className={`flex items-center gap-1.5 ${theme.textClass} font-bold text-xs sm:text-sm`}>
                <span className="opacity-50 font-medium">תמונה</span>
                <span>{displayImages.length > 0 ? currentIndex + 1 : 0}</span>
                <span className="opacity-30">/</span>
                <span className="opacity-50">{displayImages.length}</span>
            </div>

            {/* Middle: Grid/Single Toggles (Hidden on Mobile) */}
            {!isMobile && (
                <div className="flex items-center gap-1 sm:gap-2" data-tour="view-modes">
                    <button 
                        onClick={() => setViewMode('grid-3x4')}
                        className={`p-1.5 sm:p-2 rounded-lg transition-all ${viewMode === 'grid-3x4' ? `bg-gradient-to-br ${theme.frameGrad} text-white shadow-lg` : 'hover:bg-white/5 text-white/40'}`}
                        title="תצוגת רשת צפופה"
                    >
                        <div className="grid grid-cols-4 grid-rows-3 gap-[2px] w-4 h-4 sm:w-5 sm:h-5">
                            {[...Array(12)].map((_, i) => <div key={i} className="bg-current rounded-[1px] aspect-square"></div>)}
                        </div>
                    </button>
                    <button 
                        onClick={() => setViewMode('grid-2x3')}
                        className={`p-1.5 sm:p-2 rounded-lg transition-all ${viewMode === 'grid-2x3' ? `bg-gradient-to-br ${theme.frameGrad} text-white shadow-lg` : 'hover:bg-white/5 text-white/40'}`}
                        title="תצוגת רשת"
                    >
                        <div className="grid grid-cols-3 grid-rows-2 gap-[2px] w-4 h-4 sm:w-5 sm:h-5">
                            {[...Array(6)].map((_, i) => <div key={i} className="bg-current rounded-[1px] aspect-square"></div>)}
                        </div>
                    </button>
                    <button 
                        onClick={() => setViewMode('single')}
                        className={`p-1.5 sm:p-2 rounded-lg transition-all ${viewMode === 'single' ? `bg-gradient-to-br ${theme.frameGrad} text-white shadow-lg` : 'hover:bg-white/5 text-white/40'}`}
                        title="תצוגת יחיד"
                    >
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-current rounded-sm"></div>
                    </button>
                </div>
            )}

            {/* Left: Search Trigger */}
            <button 
                onClick={() => setIsSearchOpen(true)}
                data-tour="search"
                className={`p-2 rounded-full transition-all hover:scale-110 active:scale-95 ${theme.headerBtnSearchCls} sm:bg-white/5 sm:hover:bg-white/10`}
                title="חפש ביצירות"
            >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
        </div>
    );
};

export default function PublicGallery({ images, metadata }) {
    const [shuffledImages, setShuffledImages] = useState([]);
    const isSelectingResult = useRef(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [hasSeenTooltip, setHasSeenTooltip] = useState(() => localStorage.getItem('kefel-tooltip') === 'true');
    const [showTooltip, setShowTooltip] = useState(false);
    const [sortOrder, setSortOrder] = useState(() => {
        try {
            const saved = localStorage.getItem('kefel-sort-order');
            if (saved && ['newest', 'oldest', 'random'].includes(saved)) {
                return saved;
            }
        } catch {}
        return 'newest';
    });

    useEffect(() => {
        try {
            localStorage.setItem('kefel-sort-order', sortOrder);
        } catch {}
    }, [sortOrder]);
    const [initialDeepLink] = useState(() => {
        if (typeof window === 'undefined') return null;
        const params = new URLSearchParams(window.location.search);
        const imgId = params.get('img')?.trim();
        if (!imgId) return null;
        return {
            shareId: imgId,
            isRiddleMode: params.get('mode') === 'riddle',
        };
    });
    const deepLinkAppliedRef = useRef(false);
    const pendingDeepLinkFileRef = useRef(null);
    const preserveRevealOnNextFileRef = useRef(null);
    const [viewMode, setViewMode] = useState('single'); // 'single', 'grid-2x3', 'grid-3x4'
    const [activeMobileTab, setActiveMobileTab] = useState(() => initialDeepLink ? 'gallery' : 'info');
    const [themeIndex, setThemeIndex] = useState(() => {
        try {
            const saved = localStorage.getItem('kefel-theme');
            const idx = THEMES.findIndex(t => t.id === saved);
            return idx >= 0 ? idx : 0;
        } catch { return 0; }
    });
    const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    // Track reveal/loaded state per specific file/src so navigating to a new image
    // NEVER flashes the next image's captioned answer for even a single frame (including View Transitions).
    const [revealedFile, setRevealedFile] = useState(null);
    const [loadedWithTextSrc, setLoadedWithTextSrc] = useState('');
    const currentFileRef = useRef(null);
    const setIsRiddleRevealed = useCallback((nextVal) => {
        const activeFile = currentFileRef.current;
        setRevealedFile((prev) => {
            const prevBool = Boolean(activeFile && prev === activeFile);
            const resolved = typeof nextVal === 'function' ? nextVal(prevBool) : Boolean(nextVal);
            return resolved && activeFile ? activeFile : null;
        });
    }, []);
    const withTextImgRef = useRef(null);
    const [riddlesOnly, setRiddlesOnly] = useState(false);
    const [navDirection, setNavDirection] = useState('forward');
    const tagsPopoverId = useId();
    const themeMenuRef = useRef(null);
    const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
    const [isShareOpen, setIsShareOpen] = useState(false);
    const fullscreenDialogRef = useRef(null);
    const searchDialogRef = useRef(null);

    const supportsViewTransition = typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

    // Modern Web Guidance: Directional View Transitions API helper (React 19 flushSync)
    const transitionState = useCallback((callback, direction = null) => {
        if (direction) setNavDirection(direction);
        if (supportsViewTransition) {
            try {
                document.startViewTransition({
                    update: () => flushSync(callback),
                    types: direction ? [direction] : [],
                });
                return;
            } catch { }
        }
        callback();
    }, [supportsViewTransition]);

    useEffect(() => {
        if (!isThemeMenuOpen) return;
        const onDocClick = (e) => {
            if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
                setIsThemeMenuOpen(false);
            }
        };
        const onEsc = (e) => {
            if (e.key === 'Escape') setIsThemeMenuOpen(false);
        };
        document.addEventListener('mousedown', onDocClick);
        window.addEventListener('keydown', onEsc);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            window.removeEventListener('keydown', onEsc);
        };
    }, [isThemeMenuOpen]);

    // Modern Web Guidance: Native <dialog> lifecycle synchronization
    useEffect(() => {
        const dialog = fullscreenDialogRef.current;
        if (!dialog) return;
        if (isFullscreen) {
            if (!dialog.open) dialog.showModal();
        } else {
            if (dialog.open) dialog.close();
        }
    }, [isFullscreen]);

    useEffect(() => {
        const dialog = searchDialogRef.current;
        if (!dialog) return;
        if (isSearchOpen) {
            if (!dialog.open) dialog.showModal();
        } else {
            if (dialog.open) dialog.close();
        }
    }, [isSearchOpen]);

    // Site Tour State
    const [hasSeenTour, setHasSeenTour] = useState(() => {
        try { return localStorage.getItem('kefel-tour-seen') === 'true'; } catch { return false; }
    });
    const [isTourActive, setIsTourActive] = useState(() => !hasSeenTour && !initialDeepLink);
    const [tourStep, setTourStep] = useState(0);

    const finishTour = useCallback(() => {
        setIsTourActive(false);
        setTourStep(0);
        try {
            localStorage.setItem('kefel-tour-seen', 'true');
            setHasSeenTour(true);
        } catch {}
    }, []);

    // Sidebar dynamic height measurement
    const sidebarRef = useRef(null);
    const [sidebarH, setSidebarH] = useState(() => {
        if (typeof window !== 'undefined') {
            return Math.max(500, window.innerHeight - (window.innerWidth >= 1024 ? 68 : 0));
        }
        return 700;
    });
    const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);
    
    // Gallery container measurement for adaptive grid
    const galleryRef = useRef(null);
    const [galleryAspectRatio, setGalleryAspectRatio] = useState(1.5);

    useEffect(() => {
        const measure = () => {
            if (sidebarRef.current) {
                const h = sidebarRef.current.getBoundingClientRect().height;
                if (h > 0) setSidebarH(h);
            }
            if (galleryRef.current) {
                const rect = galleryRef.current.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    setGalleryAspectRatio(rect.width / rect.height);
                }
            }
            setIsMobile(window.innerWidth < 1024);
        };
        measure();
        const raf = requestAnimationFrame(measure);
        const t = setTimeout(measure, 100);
        window.addEventListener('resize', measure);
        const ro = new ResizeObserver(measure);
        if (sidebarRef.current) ro.observe(sidebarRef.current);
        if (galleryRef.current) ro.observe(galleryRef.current);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(t);
            window.removeEventListener('resize', measure);
            ro.disconnect();
        };
    }, [shuffledImages.length]);

    const theme = THEMES[themeIndex];

    const setTheme = (idx) => {
        setIsThemeMenuOpen(false);
        transitionState(() => {
            setThemeIndex(idx);
            try { localStorage.setItem('kefel-theme', THEMES[idx].id); } catch { }
        });
    };

    useEffect(() => {
        const sortArray = (arr) => {
            if (sortOrder === 'newest' || sortOrder === 'oldest') {
                return [...arr].sort((a, b) => {
                    const dateA = metadata[a]?.dateMillis || 0;
                    const dateB = metadata[b]?.dateMillis || 0;
                    if (dateA !== dateB) {
                        return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
                    }
                    const extractDate = (filename) => {
                        const match = filename.match(/_(\d{8})_(\d{6})_/);
                        return match ? parseInt(match[1] + match[2], 10) : 0;
                    };
                    const fbA = extractDate(a);
                    const fbB = extractDate(b);
                    if (fbA && fbB) {
                        return sortOrder === 'newest' ? fbB - fbA : fbA - fbB;
                    }
                    return 0;
                });
            } else {
                const shuffled = [...arr];
                for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
                }
                return shuffled;
            }
        };

        if (sortOrder === 'newest' || sortOrder === 'oldest') {
            setShuffledImages(sortArray(images));
        } else {
            const tagged = [];
            const untagged = [];
            images.forEach(img => {
                const hasInfo = metadata[img]?.title || metadata[img]?.explanation;
                if (hasInfo) tagged.push(img);
                else untagged.push(img);
            });
            const sorted = [...sortArray(tagged), ...sortArray(untagged)];
            setShuffledImages(sorted);
        }
    }, [images, metadata, sortOrder]);

    const riddlesCount = useMemo(
        () => images.filter(f => Boolean(metadata[f]?.noTextUrl)).length,
        [images, metadata]
    );

    const filteredImages = useMemo(() => {
        let base = shuffledImages;
        if (riddlesOnly) {
            base = base.filter(file => Boolean(metadata[file]?.noTextUrl));
        }
        if (!searchQuery) return base;
        const query = searchQuery.toLowerCase();
        return base.filter(file => {
            const data = metadata[file];
            if (!data) return false;
            const rawTags = data.tags || data.topic || '';
            const tagsList = Array.isArray(rawTags) ? rawTags : rawTags.split(',').map(t => t.trim()).filter(Boolean);
            const matchesTag = tagsList.some(tag => tag.toLowerCase().includes(query));
            return (data.title && data.title.toLowerCase().includes(query)) || matchesTag;
        });
    }, [searchQuery, riddlesOnly, shuffledImages, metadata]);

    const displayImages = (searchQuery || riddlesOnly) ? filteredImages : shuffledImages;

    const openFullscreen = () => {
        setIsFullscreen(true);
        if (!hasSeenTooltip) {
            setShowTooltip(true);
            setTimeout(() => {
                setShowTooltip(false);
                setHasSeenTooltip(true);
                localStorage.setItem('kefel-tooltip', 'true');
            }, 3000);
        }
    };

    const currentFile = displayImages[currentIndex];
    const fileMetadata = currentFile ? metadata[currentFile] : null;
    const hasNoText = Boolean(fileMetadata?.noTextUrl);

    const getImageSrc = useCallback((file, meta, forceWithText = false) => {
        if (!file) return '';
        const webpFile = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
        if (!forceWithText && meta?.noTextUrl) {
            const encodedNoText = meta.noTextUrl.split('/').map(encodeURIComponent).join('/');
            return `./${encodedNoText}?v=${meta?.dateMillis || ''}`;
        }
        return `./images/${encodeURIComponent(webpFile)}?v=${meta?.dateMillis || ''}`;
    }, []);

    const withTextSrc = currentFile && hasNoText ? getImageSrc(currentFile, fileMetadata, true) : '';
    currentFileRef.current = currentFile || null;
    const isRiddleRevealed = Boolean(currentFile && revealedFile === currentFile);
    const isWithTextLoaded = Boolean(withTextSrc && loadedWithTextSrc === withTextSrc);

    useEffect(() => {
        if (!initialDeepLink || deepLinkAppliedRef.current || shuffledImages.length === 0) return;
        const targetIdx = shuffledImages.findIndex(
            (f) => metadata[f]?.shareId === initialDeepLink.shareId
        );
        deepLinkAppliedRef.current = true;
        if (targetIdx >= 0) {
            const targetFile = shuffledImages[targetIdx];
            const targetHasNoText = Boolean(metadata[targetFile]?.noTextUrl);
            pendingDeepLinkFileRef.current = targetFile;
            if (targetFile !== currentFile) {
                preserveRevealOnNextFileRef.current = {
                    file: targetFile,
                    reveal: targetHasNoText ? !initialDeepLink.isRiddleMode : false,
                };
            }
            setViewMode('single');
            setRiddlesOnly(false);
            setSearchQuery('');
            setCurrentIndex(targetIdx);
            if (targetHasNoText) {
                setRevealedFile(!initialDeepLink.isRiddleMode ? targetFile : null);
            }
            if (isMobile) setActiveMobileTab('gallery');
        }
    }, [initialDeepLink, shuffledImages, metadata, isMobile, currentFile]);

    useEffect(() => {
        const pending = preserveRevealOnNextFileRef.current;
        if (currentFile && pending && pending.file === currentFile) {
            preserveRevealOnNextFileRef.current = null;
            setRevealedFile(pending.reveal ? currentFile : null);
        } else {
            setRevealedFile(null);
        }
        try { document.getElementById(tagsPopoverId)?.hidePopover?.(); } catch { }
    }, [currentFile, tagsPopoverId]);

    // Sync URL query param (?img=<shareId>) after initial navigation or deep-link landing
    const hasNavigatedRef = useRef(false);
    useEffect(() => {
        if (typeof window === 'undefined' || !currentFile) return;
        if (initialDeepLink && !deepLinkAppliedRef.current) return;
        if (pendingDeepLinkFileRef.current) {
            if (currentFile !== pendingDeepLinkFileRef.current) return;
            pendingDeepLinkFileRef.current = null;
            return;
        }
        const shareId = metadata[currentFile]?.shareId;
        if (!shareId) return;
        const url = new URL(window.location.href);
        if (!initialDeepLink && !hasNavigatedRef.current) {
            hasNavigatedRef.current = true;
            return;
        }
        if (url.searchParams.get('img') === shareId) return;
        url.searchParams.set('img', shareId);
        url.searchParams.delete('mode');
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }, [currentFile, metadata, initialDeepLink]);

    useEffect(() => {
        if (!currentFile || !hasNoText) {
            setLoadedWithTextSrc('');
            return;
        }
        const noTextSrc = getImageSrc(currentFile, fileMetadata, false);
        preloadAndDecode(noTextSrc);
        preloadAndDecode(withTextSrc);
        const cached = preloadedImageCache.get(withTextSrc);
        if ((cached && cached.complete && cached.naturalWidth > 0) || (withTextImgRef.current?.complete && withTextImgRef.current?.naturalWidth > 0)) {
            setLoadedWithTextSrc(withTextSrc);
        } else {
            setLoadedWithTextSrc('');
        }
    }, [currentFile, fileMetadata, hasNoText, withTextSrc, getImageSrc]);

    // Windowed progressive preloading based on current active view and user selection order
    useEffect(() => {
        if (!displayImages.length) return;
        const gridSize = getGridSize();
        // Look ahead based on user order: current visible slice, plus next page/items, plus previous
        const lookAhead = viewMode === 'single' ? 4 : gridSize * 2;
        const lookBehind = viewMode === 'single' ? 2 : gridSize;
        
        const indices = [];
        for (let i = Math.max(0, currentIndex - lookBehind); i < Math.min(displayImages.length, currentIndex + lookAhead); i++) {
            indices.push(i);
        }

        // Prioritize current image(s) first, then immediate next
        for (const idx of indices) {
            const f = displayImages[idx];
            const m = metadata[f];
            preloadAndDecode(getImageSrc(f, m, false));
            // Preload the answer/withText counterpart for seamless riddle toggle
            if (m?.noTextUrl) {
                preloadAndDecode(getImageSrc(f, m, true));
            }
        }
    }, [currentIndex, displayImages, metadata, getImageSrc, viewMode, galleryAspectRatio]);

    const getGridSize = () => {
        if (viewMode === 'single') return 1;
        const isSquare = galleryAspectRatio < 1.35;
        if (viewMode === 'grid-3x4') return isSquare ? 9 : 12;
        if (viewMode === 'grid-2x3') return isSquare ? 4 : 6;
        return 1;
    };

    const nextImage = () => {
        const step = getGridSize();
        transitionState(() => {
            if (currentIndex + step < displayImages.length) {
                setCurrentIndex(p => p + step);
                setShowExplanation(false);
            } else if (currentIndex < displayImages.length - 1) {
                setCurrentIndex(displayImages.length - 1);
                setShowExplanation(false);
            }
        }, 'forward');
    };

    const prevImage = () => {
        const step = getGridSize();
        transitionState(() => {
            if (currentIndex - step >= 0) {
                setCurrentIndex(p => p - step);
                setShowExplanation(false);
            } else if (currentIndex > 0) {
                setCurrentIndex(0);
                setIsFullscreen(false);
                setShowExplanation(false);
            }
        }, 'backward');
    };

    const handleQRCodeClick = useCallback(async (e) => {
        if (e) e.stopPropagation();
        const url = window.location.href;
        const qrImagePath = './qrcode.webp';
        try {
            const response = await fetch(qrImagePath);
            const blob = await response.blob();
            const file = new File([blob], 'qrcode.webp', { type: blob.type });
            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'כפלשון - QR Code',
                    text: 'סרקו והצטרפו לגלריית כפלשון!'
                });
                return;
            }
            if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
                try {
                    await navigator.clipboard.write([
                        new ClipboardItem({ [blob.type]: blob })
                    ]);
                    alert('תמונת ה-QR הועתקה ללוח! ניתן להדביק אותה בצ\'אט.');
                    return;
                } catch (clipboardErr) {
                    console.error('Clipboard image copy failed', clipboardErr);
                }
            }
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(url);
                alert('הקישור לאתר הועתק ללוח!');
            }
        } catch (err) {
            console.error('Sharing failed', err);
            if (navigator.clipboard) {
                navigator.clipboard.writeText(url).catch(() => {});
                alert('הקישור לאתר הועתק ללוח!');
            }
        }
    }, []);

    useEffect(() => { 
        if (isSelectingResult.current) {
            isSelectingResult.current = false;
            return;
        }
        if (searchQuery || viewMode !== 'single' || riddlesOnly) {
            setCurrentIndex(0); 
        }
    }, [searchQuery, viewMode, riddlesOnly]);

    const toggleRiddlesOnly = useCallback((goToGalleryOnMobile = false) => {
        transitionState(() => {
            setRiddlesOnly(r => !r);
            setCurrentIndex(0);
            setIsRiddleRevealed(false);
            setShowExplanation(false);
            if (goToGalleryOnMobile && isMobile) {
                setActiveMobileTab('gallery');
            }
        });
    }, [transitionState, isMobile]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 640 && viewMode !== 'single') {
                setViewMode('single');
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [viewMode]);

    const [globalTouchStartX, setGlobalTouchStartX] = useState(0);
    const [globalTouchEndX, setGlobalTouchEndX] = useState(0);

    const onGlobalTouchStart = (e) => {
        setGlobalTouchEndX(0);
        setGlobalTouchStartX(e.targetTouches[0].clientX);
    };
    const onGlobalTouchMove = (e) => setGlobalTouchEndX(e.targetTouches[0].clientX);
    const onGlobalTouchEnd = (e) => {
        if (e.target.closest('.image-swipe-area')) return;
        if (!globalTouchStartX || !globalTouchEndX) return;
        const distance = globalTouchStartX - globalTouchEndX;
        if (distance > 60 && activeMobileTab === 'info') setActiveMobileTab('gallery');
        if (distance < -60 && activeMobileTab === 'gallery') setActiveMobileTab('info');
    };

    const [touchStartX, setTouchStartX] = useState(0);
    const [touchEndX, setTouchEndX] = useState(0);
    const minSwipeDistance = 50;

    const onTouchStart = (e) => {
        setTouchEndX(0);
        setTouchStartX(e.targetTouches[0].clientX);
    };
    const onTouchMove = (e) => setTouchEndX(e.targetTouches[0].clientX);
    const onTouchEnd = () => {
        if (!touchStartX || !touchEndX) return;
        const distance = touchStartX - touchEndX;
        if (distance > minSwipeDistance) nextImage();
        if (distance < -minSwipeDistance) prevImage();
    };

    useEffect(() => {
        const handleWheel = (e) => {
            if (!isFullscreen) return;
            if (e.deltaY > 0) nextImage();
            else if (e.deltaY < 0) prevImage();
        };
        window.addEventListener('wheel', handleWheel);
        return () => window.removeEventListener('wheel', handleWheel);
    }, [isFullscreen, currentIndex, displayImages.length]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isSearchOpen || isPrintDialogOpen || isShareOpen) return;
            if (e.key === 'ArrowLeft') nextImage();
            if (e.key === 'ArrowRight') prevImage();
            if (e.code === 'Space' && viewMode === 'single' && hasNoText) {
                const tag = e.target?.tagName;
                if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON' && tag !== 'A') {
                    e.preventDefault();
                    setIsRiddleRevealed(r => !r);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, displayImages.length, isSearchOpen, isPrintDialogOpen, isShareOpen, viewMode, hasNoText]);

    useEffect(() => {
        const handleClickOutside = () => setIsSortOpen(false);
        if (isSortOpen) window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, [isSortOpen]);

    if (shuffledImages.length === 0) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme.bgStyle}`}>
                <div className={`text-2xl font-bold ${theme.textClass} animate-pulse font-['Fredoka',sans-serif]`}>
                    טוען את הגלריה... 🎨
                </div>
            </div>
        );
    }

    return (
        <div
            className={`h-[100dvh] lg:h-screen lg:overflow-hidden ${theme.bgStyle} ${theme.pageTextCls} font-['Fredoka',sans-serif] flex flex-col items-center ${isMobile ? 'justify-center px-4 pt-4 pb-12' : 'lg:pt-5 lg:pb-12'} relative ${theme.className} overflow-hidden`}
            style={{ letterSpacing: '0.01em' }}
        >
            {/* ── Main Layout Container ── */}
            <div 
                className={`relative w-full max-w-[1460px] px-0 lg:px-6 mx-auto flex flex-col lg:flex-row gap-6 lg:gap-10 xl:gap-12 ${isMobile ? 'items-center justify-center' : 'items-stretch justify-center'} flex-1 min-h-0`}
                onTouchStart={isMobile ? onGlobalTouchStart : undefined}
                onTouchMove={isMobile ? onGlobalTouchMove : undefined}
                onTouchEnd={isMobile ? onGlobalTouchEnd : undefined}
            >
                {/* Mobile Floating Tab Toggle */}
                {isMobile && (
                    <>
                        <div className="fixed top-6 right-6 z-[60] pointer-events-none">
                            <button 
                                onClick={(e) => { e.stopPropagation(); setActiveMobileTab(activeMobileTab === 'info' ? 'gallery' : 'info'); }}
                                className={`${theme.headerBtnAboutCls} px-5 py-2 rounded-full backdrop-blur-md border border-white/20 shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center text-sm font-bold pointer-events-auto`}
                            >
                                {activeMobileTab === 'info' ? 'לגלריה' : 'לדף הראשי'}
                            </button>
                        </div>

                        {/* Mobile Floating Riddles Quick Toggle - Only in Gallery View */}
                        {activeMobileTab === 'gallery' && riddlesCount > 0 && (
                            <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] pointer-events-none">
                                <button
                                    type="button"
                                    aria-pressed={riddlesOnly}
                                    onClick={(e) => { e.stopPropagation(); toggleRiddlesOnly(false); }}
                                    className={`px-3.5 py-2 rounded-full backdrop-blur-md border shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5 text-xs font-bold pointer-events-auto whitespace-nowrap ${
                                        riddlesOnly
                                            ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-amber-200/80'
                                            : 'bg-slate-900/80 text-amber-200 border-amber-400/40'
                                    }`}
                                >
                                    <Puzzle size={14} />
                                    <span>{riddlesOnly ? `חידות (${riddlesCount}) ✕` : 'מצב חידות'}</span>
                                </button>
                            </div>
                        )}
                        
                        {/* Mobile Floating Sort Toggle - Only in Gallery View */}
                        {activeMobileTab === 'gallery' && (
                            <div className="fixed top-6 left-6 z-[60] pointer-events-none">
                                <div className="relative flex flex-col items-start gap-2">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setIsSortOpen(!isSortOpen); }}
                                        data-tour="sort"
                                        className={`${theme.headerBtnSearchCls} w-[100px] h-[38px] rounded-full backdrop-blur-md border border-white/20 shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center text-sm font-bold pointer-events-auto`}
                                    >
                                        מיון: {sortOrder === 'newest' ? 'חדש' : (sortOrder === 'oldest' ? 'ישן' : 'אקראי')}
                                    </button>
                                    
                                    {isSortOpen && (
                                        <div className="absolute top-11 left-0 pointer-events-auto w-32 bg-slate-800/95 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col overflow-hidden">
                                            <div
                                                className={`px-4 py-3 text-sm text-right transition-colors ${sortOrder === 'newest' ? 'text-white font-bold bg-white/10' : 'text-white/70 hover:bg-white/5'}`}
                                                onClick={(e) => { e.stopPropagation(); setSortOrder('newest'); setIsSortOpen(false); }}
                                            >הכי חדש</div>
                                            <div
                                                className={`px-4 py-3 text-sm text-right transition-colors ${sortOrder === 'oldest' ? 'text-white font-bold bg-white/10' : 'text-white/70 hover:bg-white/5'}`}
                                                onClick={(e) => { e.stopPropagation(); setSortOrder('oldest'); setIsSortOpen(false); }}
                                            >הכי ישן</div>
                                            <div
                                                className={`px-4 py-3 text-sm text-right transition-colors ${sortOrder === 'random' ? 'text-white font-bold bg-white/10' : 'text-white/70 hover:bg-white/5'}`}
                                                onClick={(e) => { e.stopPropagation(); setSortOrder('random'); setIsSortOpen(false); }}
                                            >אקראי</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* ── Left/Main: Search + Image Frame ── */}
                <div className={`${!isMobile && viewMode === 'single' ? 'w-fit flex-none' : 'w-full flex-1'} flex-col items-center relative shrink-0 mx-auto lg:mx-0 min-h-0 ${isMobile && activeMobileTab === 'info' ? 'hidden' : 'flex'}`}>
                    {displayImages.length === 0 ? (
                        <div className="text-center bg-white/10 backdrop-blur-lg p-12 rounded-3xl border border-white/20">
                            <span className="text-6xl mb-4 block">😢</span>
                            <h2 className="text-2xl font-bold text-white mb-2">לא מצאנו מה שחיפשת...</h2>
                            <p className={theme.textClass}>נסה מילת חיפוש אחרת!</p>
                        </div>
                    ) : (
                        <div className="w-full relative flex-1 flex flex-col min-h-0">
                            <div
                                className={`relative ${!isMobile ? 'h-full w-auto flex-none' : 'w-full flex-1'} max-w-full max-h-full p-[3px] sm:p-1.5 md:p-[8px] rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.55)] flex flex-col min-h-0 bg-gradient-to-br ${theme.frameGrad} mx-auto`}
                                style={{
                                    willChange: 'transform',
                                    ...(!isMobile && sidebarH
                                        ? {
                                              width: `${sidebarH}px`,
                                              maxWidth: viewMode === 'single' ? 'calc(100vw - 440px)' : '100%',
                                          }
                                        : {}),
                                }}
                            >
                                {/* Nav Arrow - Next (Left side in RTL, centered ON neon border) */}
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                    style={{ left: '4px', WebkitTapHighlightColor: 'transparent' }}
                                    aria-label="התמונה הבאה"
                                    title="התמונה הבאה"
                                    className={`nav-arrow-btn group hidden lg:flex absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-50 w-12 h-12 rounded-full bg-gradient-to-br ${theme.frameGrad} items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.55)] hover:scale-110 active:scale-95 ${currentIndex + getGridSize() >= displayImages.length ? 'opacity-0 pointer-events-none' : ''}`}
                                >
                                    <div className={`w-9 h-9 rounded-full ${theme.innerBg} flex items-center justify-center`}>
                                        <ChevronLeft className={`w-5 h-5 ${theme.textClass} transition-transform duration-200 group-hover:-translate-x-0.5`} />
                                    </div>
                                </button>
                                {/* Nav Arrow - Previous (Right side in RTL, centered ON neon border) */}
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                    style={{ right: '4px', WebkitTapHighlightColor: 'transparent' }}
                                    aria-label="התמונה הקודמת"
                                    title="התמונה הקודמת"
                                    className={`nav-arrow-btn group hidden lg:flex absolute top-1/2 -translate-y-1/2 translate-x-1/2 z-50 w-12 h-12 rounded-full bg-gradient-to-br ${theme.frameGrad} items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.55)] hover:scale-110 active:scale-95 ${currentIndex === 0 ? 'opacity-0 pointer-events-none' : ''}`}
                                >
                                    <div className={`w-9 h-9 rounded-full ${theme.innerBg} flex items-center justify-center`}>
                                        <ChevronRight className={`w-5 h-5 ${theme.textClass} transition-transform duration-200 group-hover:translate-x-0.5`} />
                                    </div>
                                </button>

                                <div className={`relative ${theme.innerBg} rounded-[1.8rem] sm:rounded-[2.2rem] overflow-hidden flex flex-col ${!isMobile ? 'w-full h-full' : 'flex-1 w-full'} min-h-0 mx-auto`}>
                                        {!isMobile && viewMode === 'single' && (
                                            <div className="px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2.5 relative flex-shrink-0 z-20 w-full h-[58px] overflow-hidden">
                                                <div className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r ${theme.frameGrad} opacity-60`} />
                                                {/* Right: Fixed-width slot with Search + Fixed-position Caption button */}
                                                <div className="relative z-10 w-[144px] shrink-0 flex items-center justify-start gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsSearchOpen(true)}
                                                        data-tour="search"
                                                        aria-label="פתח חיפוש"
                                                        className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center shrink-0 ${theme.headerBtnSearchCls} animate-in fade-in duration-300`}
                                                        title="חיפוש"
                                                    >
                                                        <Search size={17} />
                                                    </button>
                                                    {hasNoText && (
                                                        <CaptionToggleButton
                                                            isRiddleRevealed={isRiddleRevealed}
                                                            onToggle={() => setIsRiddleRevealed(r => !r)}
                                                        />
                                                    )}
                                                </div>

                                                {/* Center: Pure Centered Title (never shifts the Caption button) */}
                                                <div className="flex-1 min-w-0 flex items-center justify-center px-2 overflow-hidden">
                                                    {hasNoText && !isRiddleRevealed ? (
                                                        <h2
                                                            className={`inline-flex items-center gap-1.5 px-3.5 py-0.5 rounded-full border max-w-full ${
                                                                theme.isLight
                                                                    ? 'bg-amber-100/90 border-amber-400/60 shadow-sm'
                                                                    : 'bg-amber-400/12 border-amber-400/35 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                                                            }`}
                                                            title="חידת כפלשון — נחשו לפני החשיפה!"
                                                        >
                                                            <span className="text-base sm:text-lg leading-none shrink-0">🧩</span>
                                                            <span className={`text-base sm:text-lg lg:text-[1.28rem] font-['Secular_One',sans-serif] tracking-wide leading-tight truncate text-transparent bg-clip-text bg-gradient-to-r ${
                                                                theme.isLight
                                                                    ? 'from-amber-700 via-orange-600 to-rose-600'
                                                                    : 'from-amber-300 via-orange-400 to-rose-400'
                                                            }`}>
                                                                מה כפל הלשון?
                                                            </span>
                                                        </h2>
                                                    ) : (
                                                        <h2
                                                            className={`text-lg sm:text-xl lg:text-[1.45rem] font-['Varela_Round',sans-serif] text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad} text-center tracking-wide leading-tight truncate`}
                                                            style={{ filter: theme.isLight ? 'none' : 'drop-shadow(0 2px 8px rgba(34,211,238,0.25))' }}
                                                            title={fileMetadata?.title || ''}
                                                        >
                                                            {fileMetadata?.title || ''}
                                                        </h2>
                                                    )}
                                                </div>

                                                {/* Left: Symmetric fixed-width slot for Share + Explain button */}
                                                <div className="relative z-50 w-[144px] flex items-center justify-end gap-1.5 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsShareOpen(true)}
                                                        aria-label="שתף תמונה"
                                                        title="שתף תמונה או חידה"
                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                        className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 ${
                                                            theme.isLight
                                                                ? 'bg-emerald-100 hover:bg-emerald-200 border-emerald-400/70 text-emerald-800 shadow-sm'
                                                                : 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/50 text-emerald-200 shadow-[0_4px_12px_rgba(16,185,129,0.22)]'
                                                        }`}
                                                    >
                                                        <Share2 size={16} aria-hidden="true" />
                                                    </button>
                                                    {fileMetadata?.explanation ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowExplanation(!showExplanation)}
                                                            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-full backdrop-blur-md transition-all border whitespace-nowrap text-xs sm:text-sm font-bold animate-in fade-in duration-300 ${theme.explainTriggerCls}`}
                                                        >
                                                            <span>💡 הסבר</span>
                                                            <ChevronLeft size={16} strokeWidth={2.5} className={`transition-transform duration-300 shrink-0 ${theme.textClass} ${showExplanation ? '-rotate-90' : 'rotate-0'}`} />
                                                        </button>
                                                    ) : <div className="invisible w-9 h-9"></div>}
                                                </div>
                                            </div>
                                        )}

                                        <div className={`relative flex-1 flex flex-col justify-center items-center h-full ${!isMobile && viewMode === 'single' ? 'w-auto' : 'w-full'} min-h-0`}>
                                            {/* Mobile: Consolidated Header Row (Search + Fixed Caption | Title | Explanation) */}
                                            {isMobile && viewMode === 'single' && (
                                                <div className="relative w-full flex items-center justify-between gap-2 px-4 mb-4 mt-14 shrink-0">
                                                    {/* Right: Search + Fixed-position Caption */}
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <button
                                                            onClick={() => setIsSearchOpen(true)}
                                                            className={`w-9 h-9 min-w-[36px] rounded-full backdrop-blur-md flex items-center justify-center ${theme.headerBtnSearchCls} border border-white/10 shrink-0`}
                                                            title="חיפוש"
                                                        >
                                                            <Search size={16} />
                                                        </button>
                                                        {hasNoText && (
                                                            <CaptionToggleButton
                                                                compact
                                                                isRiddleRevealed={isRiddleRevealed}
                                                                onToggle={() => setIsRiddleRevealed(r => !r)}
                                                            />
                                                        )}
                                                    </div>

                                                    {/* Middle: Centered Title */}
                                                    <div className="flex-1 min-w-0 flex items-center justify-center px-1 z-10">
                                                        {fileMetadata && (fileMetadata.title || hasNoText) && (
                                                            hasNoText && !isRiddleRevealed ? (
                                                                <h2 className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border max-w-full ${
                                                                    theme.isLight
                                                                        ? 'bg-amber-100/90 border-amber-400/60 shadow-sm'
                                                                        : 'bg-amber-400/12 border-amber-400/35'
                                                                }`}>
                                                                    <span className="text-sm leading-none shrink-0">🧩</span>
                                                                    <span className={`text-sm sm:text-base font-['Secular_One',sans-serif] tracking-wide truncate text-transparent bg-clip-text bg-gradient-to-r ${
                                                                        theme.isLight
                                                                            ? 'from-amber-700 via-orange-600 to-rose-600'
                                                                            : 'from-amber-300 via-orange-400 to-rose-400'
                                                                    }`}>
                                                                        מה כפל הלשון?
                                                                    </span>
                                                                </h2>
                                                            ) : (
                                                                <h2 className={`text-lg sm:text-xl font-['Varela_Round',sans-serif] font-bold text-center dir-rtl text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad} drop-shadow-md tracking-wide truncate`}>
                                                                    {fileMetadata.title}
                                                                </h2>
                                                            )
                                                        )}
                                                    </div>

                                                    {/* Left: Explanation */}
                                                    <div className="flex flex-col items-center gap-2 shrink-0">
                                                        {fileMetadata && fileMetadata.explanation ? (
                                                            <button 
                                                                onClick={() => setShowExplanation(p => !p)} 
                                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold shadow-lg transition-transform active:scale-95 shrink-0 ${theme.explainTriggerCls}`}
                                                            >
                                                                <span>הסבר</span>
                                                                <Info className={`w-3.5 h-3.5 transition-transform ${showExplanation ? '-rotate-90' : 'rotate-0'}`} />
                                                            </button>
                                                        ) : <div className="w-9" />}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Image Area */}
                                            <div className="relative w-full flex-1 flex flex-col min-h-0" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} data-tour="single-image">
                                                <div 
                                                    ref={galleryRef}
                                                    className={`gallery-artwork-stage relative flex-1 flex flex-col items-center justify-center ${theme.isLight ? 'bg-slate-100/50' : 'bg-white/5'} backdrop-blur-[2px] w-full h-full max-h-full max-w-full overflow-hidden ${viewMode === 'single' ? `lg:px-8 ${hasNoText ? 'cursor-pointer' : 'cursor-zoom-in'}` : ''} min-h-0 mx-auto`} 
                                                    title={viewMode === 'single' ? (hasNoText ? (isRiddleRevealed ? 'לחצו על התמונה כדי להסתיר את הכיתוב' : 'לחצו על התמונה כדי לגלות את הכיתוב') : 'לחץ להגדלה במסך מלא') : undefined}
                                                    onClick={() => {
                                                        if (viewMode !== 'single') return;
                                                        if (hasNoText) setIsRiddleRevealed(r => !r);
                                                        else openFullscreen();
                                                    }}
                                                >
                                                    <div className={`absolute inset-0 bg-gradient-to-t ${theme.glowClass} to-transparent opacity-50 ${theme.isLight ? '' : 'mix-blend-screen'} pointer-events-none`} />
                                                    {viewMode === 'single' ? (
                                                        hasNoText ? (
                                                            <div
                                                                key={currentFile}
                                                                className={`relative w-full h-full z-10 ${!supportsViewTransition ? (navDirection === 'forward' ? 'gallery-fallback-forward' : 'gallery-fallback-backward') : ''}`}
                                                            >
                                                                <img
                                                                    src={getImageSrc(currentFile, fileMetadata, false)}
                                                                    alt="חידת כפלשון"
                                                                    fetchpriority="high"
                                                                    decoding="sync"
                                                                    className="absolute inset-0 m-auto w-full h-full object-contain filter drop-shadow-2xl opacity-100"
                                                                    onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(currentFile)}`; }}
                                                                />
                                                                <img
                                                                    ref={withTextImgRef}
                                                                    src={withTextSrc}
                                                                    alt={fileMetadata?.title || 'תמונה עם כיתוב'}
                                                                    loading="eager"
                                                                    decoding="sync"
                                                                    onLoad={() => setLoadedWithTextSrc(withTextSrc)}
                                                                    className={`absolute inset-0 m-auto w-full h-full object-contain filter drop-shadow-2xl transition-opacity duration-500 ease-in-out ${
                                                                        isRiddleRevealed && isWithTextLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
                                                                    }`}
                                                                    onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(currentFile)}`; }}
                                                                />
                                                            </div>
                                                        ) : (
                                                            <img 
                                                                key={currentFile} 
                                                                src={getImageSrc(currentFile, fileMetadata, false)} 
                                                                alt={fileMetadata?.title || 'תמונה ראשית'} 
                                                                fetchpriority="high"
                                                                decoding="async"
                                                                className={`w-full h-full object-contain filter drop-shadow-2xl relative z-10 ${!supportsViewTransition ? (navDirection === 'forward' ? 'gallery-fallback-forward' : 'gallery-fallback-backward') : ''}`} 
                                                                onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(currentFile)}`; }}
                                                            />
                                                        )
                                                    ) : (
                                                        <div className={`grid gap-2 sm:gap-4 p-2 w-full h-full relative z-10 items-center justify-items-center ${
                                                            viewMode === 'grid-3x4' 
                                                                ? (galleryAspectRatio < 1.35 ? 'grid-cols-3 grid-rows-3' : 'grid-cols-4 grid-rows-3') 
                                                                : (galleryAspectRatio < 1.35 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-3 grid-rows-2')
                                                        }`}>
                                                            {displayImages.slice(currentIndex, currentIndex + getGridSize()).map((file, idx) => {
                                                                const webpFile = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
                                                                const itemMeta = metadata[file];
                                                                const itemHasNoText = Boolean(itemMeta?.noTextUrl);
                                                                const thumbSrc = itemHasNoText
                                                                    ? `./thumbnails-notext/${encodeURIComponent(webpFile)}?v=${itemMeta?.dateMillis || ''}`
                                                                    : `./thumbnails/${encodeURIComponent(webpFile)}?v=${itemMeta?.dateMillis || ''}`;
                                                                return (
                                                                    <div key={file} className="relative aspect-square w-full h-full flex items-center justify-center cursor-zoom-in group" onClick={(e) => { e.stopPropagation(); setCurrentIndex(currentIndex + idx); setViewMode('single'); }}>
                                                                        <img 
                                                                            src={thumbSrc} 
                                                                            alt={itemHasNoText ? 'חידה' : (itemMeta?.title || '')}
                                                                            loading="lazy"
                                                                            decoding="async"
                                                                            className="w-full h-full object-contain filter drop-shadow-md rounded-xl transition-transform group-hover:scale-105" 
                                                                            onError={(ev) => { 
                                                                                ev.currentTarget.src = itemHasNoText 
                                                                                    ? getImageSrc(file, itemMeta, false)
                                                                                    : `./images/${encodeURIComponent(webpFile)}`; 
                                                                            }}
                                                                        />
                                                                        {itemHasNoText && (
                                                                            <span className="absolute top-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-full bg-black/70 text-[10px] font-bold text-white border border-white/20">🧩</span>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Mobile Explanation Overlay */}
                                                {showExplanation && (
                                                    <div className="absolute inset-4 lg:hidden z-50 bg-black/90 backdrop-blur-lg rounded-2xl p-5 border border-white/20 shadow-2xl overflow-y-auto animate-in fade-in zoom-in-95 flex flex-col">
                                                        <button onClick={() => setShowExplanation(false)} className="self-end p-2 bg-white/10 rounded-full text-white mb-2"><X size={20} /></button>
                                                        <div className="flex-1 text-right dir-rtl">
                                                            <h3 className={`text-xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad}`}>ההסבר</h3>
                                                            <p className="text-base text-white/90 leading-relaxed font-medium">{fileMetadata?.explanation}</p>
                                                            <div className="mt-6 pt-3 border-t border-white/10 text-white/40 text-[10px]">
                                                                * ההסבר נוסח ע"י בינה מלאכותית (AI).
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Mobile Nav Bar */}
                                            <div className="lg:hidden flex flex-col gap-2 p-2 sm:p-3 border-t border-white/10 bg-black/20">
                                                <div className="flex items-center justify-center gap-4">
                                                    <button onClick={(e) => { e.stopPropagation(); prevImage(); }} disabled={currentIndex === 0} className={`w-[110px] flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-br ${theme.frameGrad} shadow-lg disabled:opacity-20 shrink-0`}>
                                                        <ChevronRight size={18} /> <span className="text-xs font-bold tracking-tight">הקודם</span>
                                                    </button>
                                                    <div className="w-16 flex items-center justify-center">
                                                        <span className="text-white/50 text-[10px] tabular-nums font-bold">{currentIndex + 1} / {displayImages.length}</span>
                                                    </div>
                                                    <button onClick={(e) => { e.stopPropagation(); nextImage(); }} disabled={currentIndex + getGridSize() >= displayImages.length} className={`w-[110px] flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-br ${theme.frameGrad} shadow-lg disabled:opacity-20 shrink-0`}>
                                                        <span className="text-xs font-bold tracking-tight">הבא</span> <ChevronLeft size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Tag Footer - Strictly Uniform Height with Native Popover Overflow */}
                                        <div className={`backdrop-blur-md border-t px-3 sm:px-4 h-[52px] rounded-b-[1.8rem] sm:rounded-b-[2.2rem] flex items-center justify-between gap-2.5 relative z-30 shrink-0 flex-none ${theme.footerBgCls}`}>
                                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                                {(() => {
                                                    const rawTags = fileMetadata?.tags || fileMetadata?.topic || '';
                                                    const tagsList = Array.isArray(rawTags) ? rawTags : rawTags.split(',').map(t => t.trim()).filter(Boolean);
                                                    if (tagsList.length === 0 || viewMode !== 'single') {
                                                        return (
                                                            <div className="flex flex-nowrap gap-1.5 items-center justify-start min-w-0 overflow-hidden">
                                                                <span className={`text-xs font-bold shrink-0 ${theme.isLight ? 'text-slate-500' : 'text-white/60'}`}>תגיות:</span>
                                                                <span className={`text-xs italic ${theme.isLight ? 'text-slate-400' : 'text-white/30'}`}>אין תגיות</span>
                                                            </div>
                                                        );
                                                    }
                                                    const inlineCap = isMobile ? 2 : (sidebarH < 780 ? 2 : 3);
                                                    const visibleTags = tagsList.slice(0, inlineCap);
                                                    const hiddenCount = tagsList.length - visibleTags.length;

                                                    return (
                                                        <>
                                                            <div className="flex flex-nowrap gap-1.5 items-center justify-start min-w-0 overflow-hidden">
                                                                <span className={`text-xs font-bold shrink-0 ${theme.isLight ? 'text-slate-500' : 'text-white/60'}`}>תגיות:</span>
                                                                {visibleTags.map(tag => (
                                                                    <button
                                                                        key={tag}
                                                                        type="button"
                                                                        onClick={(e) => { e.stopPropagation(); setSearchQuery(searchQuery === tag ? '' : tag); }}
                                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                                        className={`rounded-full text-xs px-2.5 py-0.5 transition-all shadow-sm z-40 relative border shrink-0 whitespace-nowrap truncate max-w-[125px] ${
                                                                            searchQuery === tag
                                                                                ? 'bg-emerald-500/90 hover:bg-emerald-400 border-emerald-400 text-white font-bold drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                                                                                : `${theme.tagPillCls} font-medium`
                                                                        }`}
                                                                        title={searchQuery === tag ? "נקה סינון זה" : tag}
                                                                    >
                                                                        {tag}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                            {hiddenCount > 0 && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        popoverTarget={tagsPopoverId}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                                        aria-label={`הצג עוד ${hiddenCount} תגיות`}
                                                                        title={`כל ${tagsList.length} התגיות`}
                                                                        className={`rounded-full text-xs px-2.5 py-0.5 border font-bold shrink-0 whitespace-nowrap transition-colors ${theme.tagMoreBtnCls}`}
                                                                    >
                                                                        +{hiddenCount}
                                                                    </button>
                                                                    <div
                                                                        id={tagsPopoverId}
                                                                        popover="auto"
                                                                        dir="rtl"
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        className="tags-popover"
                                                                    >
                                                                        <div className="text-xs font-bold text-slate-300 mb-2">
                                                                            כל התגיות ({tagsList.length}):
                                                                        </div>
                                                                        <div className="flex flex-wrap gap-1.5">
                                                                            {tagsList.map(tag => (
                                                                                <button
                                                                                    key={tag}
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setSearchQuery(searchQuery === tag ? '' : tag);
                                                                                        try { document.getElementById(tagsPopoverId)?.hidePopover?.(); } catch { }
                                                                                    }}
                                                                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                                                                    className={`rounded-full text-white text-xs px-2.5 py-1 transition-colors border whitespace-nowrap ${
                                                                                        searchQuery === tag
                                                                                            ? 'bg-emerald-500/80 hover:bg-emerald-400 border-emerald-400 font-bold'
                                                                                            : 'bg-white/10 hover:bg-white/20 border-white/15 font-medium'
                                                                                    }`}
                                                                                >
                                                                                    {tag}
                                                                                </button>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                </>
                                                            )}
                                                        </>
                                                    );
                                                })()}
                                            </div>

                                            {/* Mobile Share Trigger inside Tag Footer (empty space on mobile) */}
                                            {viewMode === 'single' && currentFile && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setIsShareOpen(true); }}
                                                    aria-label="שתף תמונה"
                                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                                    className={`inline-flex sm:hidden items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold shrink-0 whitespace-nowrap transition-transform active:scale-95 ${
                                                        theme.isLight
                                                            ? 'bg-emerald-100 hover:bg-emerald-200 border-emerald-400/70 text-emerald-800 shadow-sm'
                                                            : 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/50 text-emerald-200'
                                                    }`}
                                                >
                                                    <Share2 size={14} aria-hidden="true" />
                                                    <span>שתף</span>
                                                </button>
                                            )}

                                            <div className={`hidden sm:flex items-center gap-3 shrink-0 px-2 py-1.5 rounded-xl border z-40 relative ${theme.footerControlBgCls}`}>
                                                {/* View Mode Icons */}
                                                {/* Search Icon visible in Grid mode */}
                                                {viewMode !== 'single' && (
                                                    <button
                                                        onClick={() => setIsSearchOpen(true)}
                                                        data-tour="search"
                                                        className={`p-1.5 rounded-lg transition-colors duration-300 mr-2 ${theme.isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-800' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                                                        title="חיפוש"
                                                    >
                                                        <Search size={18} />
                                                    </button>
                                                )}

                                                <div className={`flex items-center gap-1 border-l pl-3 ${theme.isLight ? 'border-slate-300' : 'border-white/20'}`} data-tour="view-modes">
                                                    {viewMode === 'single' && (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => { e.stopPropagation(); openFullscreen(); }}
                                                            aria-label="תצוגה במסך מלא"
                                                            title="תצוגה במסך מלא"
                                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                                            className={`p-1 rounded transition-colors ml-1 ${theme.isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/80' : 'text-white/70 hover:text-white hover:bg-white/15'}`}
                                                        >
                                                            <Maximize2 size={17} />
                                                        </button>
                                                    )}
                                                    <button onClick={() => setViewMode('single')} className={`p-1 rounded transition-colors ${viewMode === 'single' ? (theme.isLight ? 'bg-indigo-600 text-white' : 'bg-white/20 text-white') : (theme.isLight ? 'text-slate-500 hover:text-slate-900' : 'text-white/50 hover:text-white')}`} title="תמונה אחת">
                                                        <div className="w-5 h-5 border-[2px] border-current rounded-sm"></div>
                                                    </button>
                                                    <button onClick={() => setViewMode('grid-2x3')} className={`p-1 rounded transition-colors ${viewMode === 'grid-2x3' ? (theme.isLight ? 'bg-indigo-600 text-white' : 'bg-white/20 text-white') : (theme.isLight ? 'text-slate-500 hover:text-slate-900' : 'text-white/50 hover:text-white')}`} title={`רשת ${galleryAspectRatio < 1.35 ? '2x2' : '2x3'}`}>
                                                        <div className={`w-5 h-5 grid ${galleryAspectRatio < 1.35 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-3 grid-rows-2'} gap-[2px]`}>
                                                            <div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div>
                                                            {galleryAspectRatio >= 1.35 && <div className="bg-current rounded-[1px] aspect-square"></div>}
                                                            <div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div>
                                                            {galleryAspectRatio >= 1.35 && <div className="bg-current rounded-[1px] aspect-square"></div>}
                                                        </div>
                                                    </button>
                                                    <button onClick={() => setViewMode('grid-3x4')} className={`p-1 rounded transition-colors ${viewMode === 'grid-3x4' ? (theme.isLight ? 'bg-indigo-600 text-white' : 'bg-white/20 text-white') : (theme.isLight ? 'text-slate-500 hover:text-slate-900' : 'text-white/50 hover:text-white')}`} title={`רשת ${galleryAspectRatio < 1.35 ? '3x3' : '3x4'}`}>
                                                        <div className={`w-5 h-5 grid ${galleryAspectRatio < 1.35 ? 'grid-cols-3 grid-rows-3' : 'grid-cols-4 grid-rows-3'} gap-[1px]`}>
                                                            <div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div>
                                                            {galleryAspectRatio >= 1.35 && <div className="bg-current rounded-[1px] aspect-square"></div>}
                                                            <div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div>
                                                            {galleryAspectRatio >= 1.35 && <div className="bg-current rounded-[1px] aspect-square"></div>}
                                                            <div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div><div className="bg-current rounded-[1px] aspect-square"></div>
                                                            {galleryAspectRatio >= 1.35 && <div className="bg-current rounded-[1px] aspect-square"></div>}
                                                        </div>
                                                    </button>
                                                </div>

                                                <div
                                                    className="flex items-center gap-2 relative cursor-pointer"
                                                    data-tour="sort"
                                                    onWheel={(e) => {
                                                        e.preventDefault();
                                                        if (e.deltaY > 0) setSortOrder('random');
                                                        else setSortOrder('newest');
                                                    }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIsSortOpen(!isSortOpen);
                                                    }}
                                                >
                                                    <span className={`text-sm font-bold pointer-events-none ${theme.isLight ? 'text-slate-600' : 'text-white/70'}`}>מיון:</span>
                                                    <div className={`relative flex items-center bg-transparent text-sm font-medium pr-1 pl-6 transition-colors z-10 w-[110px] justify-start whitespace-nowrap ${theme.isLight ? 'text-slate-900 hover:text-indigo-700' : 'text-white hover:text-white/80'}`}>
                                                        <span>{sortOrder === 'newest' ? 'הכי חדש' : (sortOrder === 'oldest' ? 'הכי ישן' : 'אקראי')}</span>
                                                        <div className={`absolute left-1 text-[10px] transition-transform ${theme.isLight ? 'text-slate-500' : 'text-white/50'} ${isSortOpen ? 'rotate-180' : ''}`}>▼</div>

                                                        {/* Upwards Dropdown Menu (Click based) */}
                                                        {isSortOpen && (
                                                            <div className={`absolute bottom-full left-0 mb-2 w-32 backdrop-blur-md rounded-xl border shadow-[0_5px_20px_rgba(0,0,0,0.4)] animate-in fade-in zoom-in-95 duration-200 z-50 flex flex-col overflow-hidden origin-bottom ${theme.menuSurfaceCls}`}>
                                                                <div
                                                                    className={`px-4 py-2.5 text-sm text-right transition-colors ${sortOrder === 'newest' ? (theme.isLight ? 'text-indigo-700 font-bold bg-indigo-50' : 'text-white font-bold bg-white/10') : (theme.isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-white/70 hover:bg-white/5')}`}
                                                                    onClick={(e) => { e.stopPropagation(); setSortOrder('newest'); setIsSortOpen(false); }}
                                                                >הכי חדש</div>
                                                                <div
                                                                    className={`px-4 py-2.5 text-sm text-right transition-colors ${sortOrder === 'oldest' ? (theme.isLight ? 'text-indigo-700 font-bold bg-indigo-50' : 'text-white font-bold bg-white/10') : (theme.isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-white/70 hover:bg-white/5')}`}
                                                                    onClick={(e) => { e.stopPropagation(); setSortOrder('oldest'); setIsSortOpen(false); }}
                                                                >הכי ישן</div>
                                                                <div
                                                                    className={`px-4 py-2.5 text-sm text-right transition-colors ${sortOrder === 'random' ? (theme.isLight ? 'text-indigo-700 font-bold bg-indigo-50' : 'text-white font-bold bg-white/10') : (theme.isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-white/70 hover:bg-white/5')}`}
                                                                    onClick={(e) => { e.stopPropagation(); setSortOrder('random'); setIsSortOpen(false); }}
                                                                >אקראי</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                {!isMobile && (
                    <div ref={sidebarRef} className={`w-full lg:w-[310px] xl:w-[355px] shrink-0 mt-0 lg:mt-0 flex flex-col backdrop-blur-xl border rounded-[2.5rem] relative min-h-0 lg:self-stretch transition-colors duration-300 ${theme.sidebarBgCls}`}>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none rounded-[2.5rem]" />

                        {/* Desktop Floating Explanation View */}
                        {showExplanation && (
                            <div className={`hidden lg:flex absolute inset-0 z-[100] backdrop-blur-3xl rounded-[2.5rem] p-6 lg:p-8 border shadow-[0_0_40px_rgba(0,0,0,0.4)] animate-in fade-in zoom-in-95 duration-200 flex-col overflow-y-auto ${theme.explainOverlayCls}`}>
                                <button onClick={() => setShowExplanation(false)} className={`self-end p-2 rounded-full transition-colors mb-4 shrink-0 ${theme.isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-800' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
                                    <X size={20} />
                                </button>
                                <div className="text-center pb-4 flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className={`text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad}`}>ההסבר</h3>
                                        <p className={`text-lg md:text-xl ${theme.explainTextCls} leading-relaxed mx-auto font-medium text-right dir-rtl`}>
                                            {fileMetadata?.explanation}
                                        </p>
                                    </div>
                                    <div className={`mt-8 pt-4 border-t text-xs sm:text-sm font-medium text-right dir-rtl ${theme.isLight ? 'border-slate-200 text-slate-500' : 'border-white/10 text-white/40'}`}>
                                        * ההסבר נוסח ע"י בינה מלאכותית (AI) ועלול להכיל אי דיוקים.
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col items-center justify-between flex-1 w-full lg:overflow-hidden no-scrollbar" style={{ height: '100%', padding: `${sidebarH * 0.024}px ${sidebarH * 0.028}px` }}>
                            <div className="flex flex-col items-center w-full flex-1 justify-center">
                                <div className="flex flex-col items-center justify-around w-full flex-1 text-right dir-rtl">
                                    <div className="flex justify-center w-full shrink-0">
                                        <img src="./logo.webp" alt="כפלשון" className="object-contain drop-shadow-[0_0_32px_rgba(236,72,153,0.7)] transition-transform hover:scale-105" style={{ height: `${sidebarH * 0.185}px`, maxHeight: '136px' }} onError={(e) => { e.target.onerror = null; e.target.src = './logo.png'; }} />
                                    </div>
                                    <div className={`flex flex-col items-center w-full shrink-0 ${theme.sidebarMutedTextCls}`} style={{ gap: `${sidebarH * 0.008}px` }}>
                                        <div className="leading-relaxed text-center font-medium" style={{ fontSize: `${sidebarH * 0.022}px` }}>
                                            ברוכים הבאים ל<strong className={`mx-1 drop-shadow-sm ${theme.sidebarStrongTextCls}`}>'כפלשון'</strong>!
                                            <br />
                                            <span>
                                                <span className="mr-[3px]">{shuffledImages.length}</span> איורים דיגיטליים ויצירות AI הממחישים ביטויים, כפל לשון ומשחקי מילים בעברית – להעלות חיוך ולחגוג את השפה.
                                            </span>
                                            <br />
                                            <span className={`font-semibold flex items-center justify-center gap-1.5 ${theme.sidebarAccentTextCls}`} style={{ marginTop: `${sidebarH * 0.006}px`, fontSize: `${sidebarH * 0.022}px` }}>הכל ביצירת מוחי הקודח... 😊</span>
                                            <span className={`flex items-center justify-center gap-2 font-bold ${theme.sidebarNameTextCls}`} style={{ marginTop: `${sidebarH * 0.006}px`, fontSize: `${sidebarH * 0.022}px` }}>
                                                ספי רייכקינד
                                                <a href="https://www.linkedin.com/in/sefi-riechkind-679b67136" target="_blank" rel="noreferrer" className="text-[#0077b5] hover:text-white hover:bg-[#0077b5] transition-all hover:scale-110 drop-shadow-md border border-[#0077b5] rounded-lg flex items-center justify-center bg-white/10 shrink-0" style={{ width: `${sidebarH * 0.036}px`, height: `${sidebarH * 0.036}px` }} title="לינקדאין">
                                                    <Linkedin style={{ width: `${sidebarH * 0.021}px`, height: `${sidebarH * 0.021}px` }} fill="currentColor" strokeWidth={1} className="shrink-0" />
                                                </a>
                                            </span>
                                        </div>
                                        {/* 2-Column Interactive Tools Grid (Riddles Mode + PDF Booklet) */}
                                        <div className="grid grid-cols-2 gap-2 w-full mt-2 px-1">
                                            {riddlesCount > 0 && (
                                                <button
                                                    type="button"
                                                    aria-pressed={riddlesOnly}
                                                    onClick={() => toggleRiddlesOnly(false)}
                                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                                    className={`group flex flex-col justify-between rounded-2xl p-2.5 text-right transition-all hover:scale-[1.03] active:scale-[0.98] border ${
                                                        riddlesOnly
                                                            ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-pink-500 text-slate-950 border-amber-200/80 shadow-[0_6px_22px_rgba(251,191,36,0.4)]'
                                                            : theme.isLight
                                                                ? 'bg-gradient-to-br from-fuchsia-100 via-purple-100 to-amber-100 hover:from-fuchsia-200 hover:to-amber-200 text-slate-900 border-amber-400/70 shadow-sm'
                                                                : 'bg-gradient-to-br from-fuchsia-600/30 via-purple-600/30 to-amber-500/30 hover:from-fuchsia-500/40 hover:to-amber-400/40 text-white border-amber-400/50 shadow-[0_6px_18px_rgba(245,158,11,0.18)]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between w-full gap-1 mb-1">
                                                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:rotate-12 ${
                                                            riddlesOnly
                                                                ? 'bg-slate-950/15 text-slate-950'
                                                                : theme.isLight ? 'bg-amber-500/25 text-amber-900' : 'bg-amber-400/20 text-amber-300'
                                                        }`}>
                                                            {riddlesOnly ? <Sparkles size={15} /> : <Puzzle size={15} />}
                                                        </span>
                                                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
                                                            riddlesOnly
                                                                ? 'bg-slate-950/20 text-slate-950'
                                                                : theme.isLight ? 'bg-amber-500/20 border border-amber-500/40 text-amber-900' : 'bg-amber-400/25 border border-amber-300/40 text-amber-200'
                                                        }`}>
                                                            {riddlesOnly ? 'הצג הכל ✕' : riddlesCount}
                                                        </span>
                                                    </div>
                                                    <div className="leading-tight">
                                                        <div className="font-bold text-xs truncate">
                                                            {riddlesOnly ? 'חידות פעיל' : 'מצב חידות'}
                                                        </div>
                                                        <div className={`text-[10px] font-medium truncate ${
                                                            riddlesOnly ? 'text-slate-900/80' : theme.isLight ? 'text-slate-700' : 'text-amber-100/80'
                                                        }`}>
                                                            {riddlesOnly ? `${riddlesCount} תמונות ניחוש` : 'ללא כיתוב'}
                                                        </div>
                                                    </div>
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setIsPrintDialogOpen(true)}
                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                                className={`group flex flex-col justify-between rounded-2xl p-2.5 text-right transition-all hover:scale-[1.03] active:scale-[0.98] border ${
                                                    riddlesCount === 0 ? 'col-span-2' : ''
                                                } ${
                                                    theme.isLight
                                                        ? 'bg-gradient-to-br from-sky-100 via-indigo-100 to-cyan-100 hover:from-sky-200 hover:to-cyan-200 text-slate-900 border-sky-400/70 shadow-sm'
                                                        : 'bg-gradient-to-br from-sky-600/30 via-indigo-600/30 to-cyan-500/30 hover:from-sky-500/40 hover:to-cyan-400/40 text-white border-sky-400/45 shadow-[0_6px_18px_rgba(56,189,248,0.18)]'
                                                }`}
                                                title="הדפס חוברת PDF לפי נושא"
                                                aria-label="הפק חוברת PDF להדפסה"
                                            >
                                                <div className="flex items-center justify-between w-full gap-1 mb-1">
                                                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:-rotate-6 ${
                                                        theme.isLight ? 'bg-sky-500/25 text-sky-900' : 'bg-sky-400/20 text-sky-300'
                                                    }`}>
                                                        <Printer size={15} />
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                                                        theme.isLight ? 'bg-sky-500/20 border border-sky-500/40 text-sky-900' : 'bg-sky-400/20 border border-sky-300/35 text-sky-200'
                                                    }`}>
                                                        PDF
                                                    </span>
                                                </div>
                                                <div className="leading-tight">
                                                    <div className="font-bold text-xs truncate">חוברת PDF</div>
                                                    <div className={`text-[10px] font-medium truncate ${theme.isLight ? 'text-slate-700' : 'text-sky-100/80'}`}>
                                                        הדפסה לפי נושא
                                                    </div>
                                                </div>
                                            </button>
                                        </div>
                                        <div className="w-full mt-1.5 px-1">
                                            <a href="https://links.payboxapp.com/pKXjNclWz1b" target="_blank" rel="noreferrer" className="flex items-center justify-between w-full rounded-2xl overflow-hidden transition-all hover:scale-[1.03] hover:brightness-110 shadow-[0_6px_24px_rgba(0,174,239,0.5)] border border-[#00d4ff]/30" style={{ background: 'linear-gradient(135deg, #0096CC 0%, #00AEEF 50%, #00C8F0 100%)', boxShadow: '0 6px 24px rgba(0,174,239,0.5), inset 0 1px 0 rgba(255,255,255,0.25)', padding: `${Math.max(9, sidebarH * 0.012)}px ${Math.max(14, sidebarH * 0.02)}px` }}>
                                                <div className="flex flex-col items-center text-center leading-tight flex-1">
                                                    <span className="text-white font-bold" style={{ fontSize: `${Math.max(13, sidebarH * 0.019)}px` }}>תנו טיפ בפייבוקס 💙</span>
                                                    <span className="text-white/80 font-medium" style={{ fontSize: `${Math.max(10, sidebarH * 0.014)}px` }}>האתר חינמי - תמכו בו!</span>
                                                </div>
                                                <img src="./paybox-logo.webp" alt="Paybox" className="h-7 w-auto shrink-0 brightness-0 invert" onError={(e) => { e.target.onerror = null; e.target.src = './paybox-logo.png'; }} />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className={`flex flex-col items-center w-full shrink-0 ${theme.sidebarMutedTextCls}`} style={{ gap: `${sidebarH * 0.008}px` }}>
                                <div className={`flex flex-row justify-center items-center rounded-3xl border shadow-inner w-full ${theme.sidebarSubBoxCls}`} style={{ gap: `${sidebarH * 0.02}px`, padding: `${sidebarH * 0.016}px` }}>
                                    <div className="relative group cursor-pointer rounded-2xl shadow-lg bg-white overflow-hidden shrink-0 flex items-center justify-center border-[3px] border-white/80 transition-all duration-500 hover:scale-[1.03]" style={{ width: `${sidebarH * 0.195}px`, height: `${sidebarH * 0.195}px` }} onClick={handleQRCodeClick}>
                                        <img src="./qrcode.webp" alt="QR Code" className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110" onError={(e) => { e.target.onerror = null; e.target.src = './qrcode.png'; }} />
                                        <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white backdrop-blur-sm z-10">
                                            <Share2 size={28} className="mb-2 text-pink-400" />
                                            <span className="text-[11px] font-bold text-center leading-tight px-2">לשיתוף האתר<br />לחץ כאן</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col justify-between shrink-0" style={{ height: `${sidebarH * 0.195}px` }}>
                                        <a href="https://whatsapp.com/channel/0029VajNwaPL2AU0jdlgxa20" target="_blank" rel="noreferrer" className="group flex flex-col items-center justify-center text-[#128C7E] border-[2.5px] border-[#128C7E] rounded-xl hover:bg-[#128C7E] hover:text-white transition-all" style={{ width: `${sidebarH * 0.088}px`, height: `${sidebarH * 0.09}px` }}>
                                            <MessageCircle style={{ width: `${sidebarH * 0.036}px`, height: `${sidebarH * 0.036}px` }} strokeWidth={1.5} />
                                            <span className="font-bold" style={{ fontSize: `${sidebarH * 0.016}px` }}>ערוץ</span>
                                        </a>
                                        <a href="https://chat.whatsapp.com/LN6nwJ8cYiLHaj5uhTum9P" target="_blank" rel="noreferrer" className="group flex flex-col items-center justify-center text-[#25D366] border-[2.5px] border-[#25D366] rounded-xl hover:bg-[#25D366] hover:text-white transition-all" style={{ width: `${sidebarH * 0.088}px`, height: `${sidebarH * 0.09}px` }}>
                                            <MessageCircle style={{ width: `${sidebarH * 0.036}px`, height: `${sidebarH * 0.036}px` }} strokeWidth={1.5} />
                                            <span className="font-bold" style={{ fontSize: `${sidebarH * 0.016}px` }}>קבוצה</span>
                                        </a>
                                    </div>
                                </div>
                                <p className={`italic font-medium px-2 text-center leading-snug ${theme.sidebarFooterNoteCls}`} style={{ fontSize: `${sidebarH * 0.0175}px`, marginTop: `${sidebarH * 0.004}px` }}>
                                    אם יש לכם רעיון ליצירה, אל תהססו ליצור בעצמכם!<br />
                                    עזרה תמיד תינתן... צרו קשר באישי 
                                    <a 
                                      href="https://wa.me/972527125698" 
                                      target="_blank" 
                                      rel="noreferrer"
                                      className="inline-flex align-middle mr-1.5 text-[#25D366] hover:scale-110 transition-transform"
                                    >
                                      <MessageCircle size={Math.max(14, sidebarH * 0.022)} fill="currentColor" stroke="white" strokeWidth={1} />
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Mobile: Dynamic Tabs Section */}
                {isMobile && (
                    <div ref={sidebarRef} className={`w-full shrink-0 flex flex-col backdrop-blur-xl border rounded-3xl relative h-full max-h-full min-h-0 overflow-y-auto no-scrollbar transition-colors duration-300 ${theme.sidebarBgCls} ${activeMobileTab === 'gallery' ? 'hidden' : 'flex'}`}>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none rounded-3xl" />
                        <div className="flex flex-col items-center justify-between flex-1 w-full p-3 min-h-full gap-2.5">
                            <div className="flex flex-col items-center w-full flex-1 justify-center min-h-0">
                                <div className={`flex flex-col items-center justify-center gap-2.5 sm:gap-3 flex-1 border rounded-3xl p-3.5 sm:p-4 shadow-xl w-full text-right dir-rtl ${theme.sidebarSubBoxCls}`}>
                                    <img src="./logo.webp" alt="כפלשון" className="h-[clamp(72px,12vh,98px)] object-contain drop-shadow-[0_0_20px_rgba(236,72,153,0.4)] shrink-0" onError={(e) => { e.target.onerror = null; e.target.src = './logo.png'; }} />
                                    <div className={`leading-snug text-center font-medium text-[clamp(14.5px,4vw,17px)] ${theme.sidebarMutedTextCls}`}>
                                        ברוכים הבאים ל<strong className={`mx-1 drop-shadow-sm ${theme.sidebarStrongTextCls}`}>'כפלשון'</strong>!
                                        <br />
                                        <span>
                                            <span className="mr-[3px]">{shuffledImages.length}</span> איורים דיגיטליים ויצירות AI הממחישים ביטויים, כפל לשון ומשחקי מילים בעברית – להעלות חיוך ולחגוג את השפה.
                                        </span>
                                        <span className={`font-semibold flex items-center justify-center gap-1.5 mt-1 text-[clamp(14px,3.8vw,16px)] ${theme.sidebarAccentTextCls}`}>הכל ביצירת מוחי הקודח... 😊</span>
                                        <span className={`flex items-center justify-center gap-2 font-bold mt-1 text-[clamp(14.5px,4vw,17px)] ${theme.sidebarNameTextCls}`}>
                                            ספי רייכקינד
                                            <a href="https://www.linkedin.com/in/sefi-riechkind-679b67136" target="_blank" rel="noreferrer" className="text-[#0077b5] hover:text-white hover:bg-[#0077b5] transition-all hover:scale-110 drop-shadow-md border border-[#0077b5] rounded-lg flex items-center justify-center bg-white/10 w-7 h-7 shrink-0" title="לינקדאין">
                                                <Linkedin size={16} fill="currentColor" strokeWidth={1} />
                                            </a>
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2.5 w-full">
                                        {riddlesCount > 0 && (
                                            <button
                                                type="button"
                                                aria-pressed={riddlesOnly}
                                                onClick={() => toggleRiddlesOnly(true)}
                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                                className={`flex flex-col justify-between rounded-2xl p-2.5 text-right transition-all active:scale-[0.98] border ${
                                                    riddlesOnly
                                                        ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-pink-500 text-slate-950 border-amber-200/80 shadow-lg'
                                                        : theme.isLight
                                                            ? 'bg-gradient-to-br from-fuchsia-100 via-purple-100 to-amber-100 text-slate-900 border-amber-400/70 shadow-sm'
                                                            : 'bg-gradient-to-br from-fuchsia-600/30 via-purple-600/30 to-amber-500/30 text-white border-amber-400/50 shadow-lg'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between w-full mb-1">
                                                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                                                        riddlesOnly ? 'bg-slate-950/15 text-slate-950' : theme.isLight ? 'bg-amber-500/25 text-amber-900' : 'bg-amber-400/20 text-amber-300'
                                                    }`}>
                                                        {riddlesOnly ? <Sparkles size={15} /> : <Puzzle size={15} />}
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                                                        riddlesOnly ? 'bg-slate-950/20 text-slate-950' : theme.isLight ? 'bg-amber-500/20 text-amber-900' : 'bg-amber-400/25 text-amber-200'
                                                    }`}>
                                                        {riddlesOnly ? 'הצג הכל ✕' : riddlesCount}
                                                    </span>
                                                </div>
                                                <div className="leading-tight">
                                                    <div className="font-bold text-sm truncate">{riddlesOnly ? 'חידות פעיל' : 'מצב חידות'}</div>
                                                    <div className={`text-[11px] truncate ${riddlesOnly ? 'text-slate-900/80' : theme.isLight ? 'text-slate-700' : 'text-amber-100/85'}`}>ללא כיתוב</div>
                                                </div>
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setIsPrintDialogOpen(true)}
                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                            className={`flex flex-col justify-between rounded-2xl p-2.5 text-right transition-all active:scale-[0.98] border ${
                                                riddlesCount === 0 ? 'col-span-2' : ''
                                            } ${
                                                theme.isLight
                                                    ? 'bg-gradient-to-br from-sky-100 via-indigo-100 to-cyan-100 text-slate-900 border-sky-400/70 shadow-sm'
                                                    : 'bg-gradient-to-br from-sky-600/30 via-indigo-600/30 to-cyan-500/30 text-white border-sky-400/45 shadow-lg'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between w-full mb-1">
                                                <span className={`w-7 h-7 rounded-xl flex items-center justify-center ${theme.isLight ? 'bg-sky-500/25 text-sky-900' : 'bg-sky-400/20 text-sky-300'}`}>
                                                    <Printer size={15} />
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${theme.isLight ? 'bg-sky-500/20 text-sky-900' : 'bg-sky-400/20 text-sky-200'}`}>
                                                    PDF
                                                </span>
                                            </div>
                                            <div className="leading-tight">
                                                <div className="font-bold text-sm truncate">חוברת PDF</div>
                                                <div className={`text-[11px] truncate ${theme.isLight ? 'text-slate-700' : 'text-sky-100/85'}`}>הדפסה לפי נושא</div>
                                            </div>
                                        </button>
                                    </div>
                                    <div className="w-full">
                                        <a href="https://links.payboxapp.com/pKXjNclWz1b" target="_blank" rel="noreferrer" className="flex items-center justify-between w-full rounded-2xl overflow-hidden shadow-lg px-3.5 py-2.5" style={{ background: 'linear-gradient(135deg, #0096CC 0%, #00AEEF 50%, #00C8F0 100%)' }}>
                                            <div className="flex flex-col items-center text-center leading-tight flex-1">
                                                <span className="text-white font-bold text-[15px]">תנו טיפ בפייבוקס 💙</span>
                                                <span className="text-white/85 font-medium text-[11px]">האתר חינמי - תמכו בו!</span>
                                            </div>
                                            <img src="./paybox-logo.webp" alt="Paybox" className="h-7 w-auto shrink-0 brightness-0 invert" onError={(e) => { e.target.onerror = null; e.target.src = './paybox-logo.png'; }} />
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className={`flex flex-col items-center w-full shrink-0 gap-2 ${theme.sidebarMutedTextCls}`}>
                                <div className="flex flex-row items-stretch justify-center gap-2.5 w-full h-[clamp(96px,13.5vh,118px)]">
                                    <div className="relative group cursor-pointer rounded-2xl shadow-lg bg-white overflow-hidden h-full aspect-square shrink-0 flex items-center justify-center border-2 border-white/80 p-1" onClick={handleQRCodeClick}>
                                        <img src="./qrcode.webp" alt="QR Code" className="w-full h-full object-contain" onError={(e) => { e.target.onerror = null; e.target.src = './qrcode.png'; }} />
                                        <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white backdrop-blur-sm z-10">
                                            <Share2 size={20} className="mb-0.5 text-pink-400" />
                                            <span className="text-[10px] font-bold text-center leading-tight">לשיתוף לחץ כאן</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 flex-1 h-full">
                                        <a href="https://whatsapp.com/channel/0029VajNwaPL2AU0jdlgxa20" target="_blank" rel="noreferrer" className="group flex items-center justify-center gap-2 flex-1 text-[#128C7E] border-2 border-[#128C7E] rounded-2xl px-3">
                                            <MessageCircle size={22} strokeWidth={1.75} />
                                            <span className="font-bold text-sm">ערוץ וואטסאפ</span>
                                        </a>
                                        <a href="https://chat.whatsapp.com/LN6nwJ8cYiLHaj5uhTum9P" target="_blank" rel="noreferrer" className="group flex items-center justify-center gap-2 flex-1 text-[#25D366] border-2 border-[#25D366] rounded-2xl px-3">
                                            <MessageCircle size={22} strokeWidth={1.75} />
                                            <span className="font-bold text-sm">קבוצת וואטסאפ</span>
                                        </a>
                                    </div>
                                </div>
                                <p className={`italic font-medium px-2 text-center leading-snug text-xs ${theme.sidebarFooterNoteCls}`}>
                                    אם יש לכם רעיון ליצירה, אל תהססו ליצור בעצמכם!<br />
                                    עזרה תמיד תינתן... צרו קשר באישי 
                                    <a 
                                      href="https://wa.me/972527125698" 
                                      target="_blank" 
                                      rel="noreferrer"
                                      className="inline-flex align-middle mr-1 text-[#25D366] hover:scale-110 transition-transform"
                                    >
                                      <MessageCircle size={15} fill="currentColor" stroke="white" strokeWidth={1} />
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Theme Palette Switcher & Tour Re-trigger */}
            <div ref={themeMenuRef} className="fixed bottom-2.5 left-4 sm:left-6 z-50 flex items-center gap-2">
                <button 
                    type="button"
                    aria-expanded={isThemeMenuOpen}
                    onClick={() => setIsThemeMenuOpen(o => !o)} 
                    className={`${theme.themeBtnCls} ${isMobile ? 'p-2' : 'px-2.5 py-1.5'} rounded-full shadow-2xl transition-transform hover:scale-105 border-2 flex items-center gap-1.5 font-bold text-xs`}
                    title="צבעי האתר"
                    aria-label="שנה צבעי האתר"
                >
                    <span
                        className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                        style={{ background: `linear-gradient(135deg, ${theme.swatches[0]}, ${theme.swatches[1]}, ${theme.swatches[2]})` }}
                    />
                    <Palette size={16} />
                    {!isMobile && <span>צבעים</span>}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setTourStep(0);
                        setIsTourActive(true);
                    }}
                    className={`${theme.themeBtnCls} ${isMobile ? 'p-2' : 'px-2.5 py-1.5'} rounded-full shadow-2xl transition-transform hover:scale-105 border-2 flex items-center gap-1.5 font-bold text-xs`}
                    title="הדרכה על האתר"
                    aria-label="הפעל סיור באתר"
                >
                    <HelpCircle size={17} />
                    {!isMobile && <span>סיור באתר</span>}
                </button>
                {isThemeMenuOpen && (
                    <div className={`absolute bottom-full left-0 mb-3 backdrop-blur-xl border rounded-2xl p-2 w-48 shadow-2xl flex flex-col gap-1 animate-in fade-in slide-in-from-bottom-2 ${theme.menuSurfaceCls}`}>
                        <div className={`text-[11px] font-bold px-2.5 py-1 ${theme.isLight ? 'text-slate-500' : 'text-white/55'}`}>
                            בחירת ערכת צבעים
                        </div>
                        {THEMES.map((t, i) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setTheme(i)}
                                className={`flex items-center justify-between gap-2 text-right px-2.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                                    themeIndex === i
                                        ? (theme.isLight ? 'bg-indigo-100 text-indigo-900' : 'bg-white/20 text-white')
                                        : (theme.isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/75 hover:bg-white/10 hover:text-white')
                                }`}
                            >
                                <span className="flex items-center gap-2 min-w-0">
                                    <span
                                        className="w-5 h-3.5 rounded-full border border-black/20 shrink-0 shadow-sm"
                                        style={{ background: `linear-gradient(135deg, ${t.swatches[0]} 0%, ${t.swatches[1]} 55%, ${t.swatches[2]} 100%)` }}
                                    />
                                    <span className="truncate">{t.label}</span>
                                </span>
                                {themeIndex === i && <Check size={14} className="shrink-0" />}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Fullscreen Modal (Native <dialog>) */}
            <dialog
                ref={fullscreenDialogRef}
                onCancel={(e) => {
                    e.preventDefault();
                    setIsFullscreen(false);
                }}
                onClick={(e) => {
                    if (e.target === e.currentTarget) setIsFullscreen(false);
                }}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                className="hidden open:flex fixed inset-0 w-full h-full max-w-none max-h-none p-0 m-0 bg-transparent border-none outline-none items-center justify-center backdrop:bg-black/95 backdrop:backdrop-blur-md z-[100]"
            >
                {isFullscreen && (
                    <div className="relative w-full h-full flex items-center justify-center p-4" onClick={() => setIsFullscreen(false)}>
                        <button
                            type="button"
                            aria-label="סגור תצוגת מסך מלא"
                            onClick={() => setIsFullscreen(false)}
                            className="absolute top-4 right-4 p-2 bg-white/10 rounded-full text-white z-[110] hover:bg-white/20 transition-colors"
                        >
                            <X size={28} />
                        </button>
                        <button
                            type="button"
                            aria-label="שתף תמונה"
                            title="שתף תמונה או חידה"
                            onClick={(e) => { e.stopPropagation(); setIsShareOpen(true); }}
                            className="absolute top-4 left-4 flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 rounded-full text-emerald-100 text-sm font-bold z-[110] transition-colors"
                        >
                            <Share2 size={18} aria-hidden="true" />
                            <span className="hidden sm:inline">שתף</span>
                        </button>
                        {hasNoText && (
                            <div
                                className="absolute top-4 left-1/2 -translate-x-1/2 z-[110]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <CaptionToggleButton
                                    tooltipPlacement="side"
                                    isRiddleRevealed={isRiddleRevealed}
                                    onToggle={() => setIsRiddleRevealed(r => !r)}
                                />
                            </div>
                        )}
                        {hasNoText ? (
                            <div
                                key={currentFile}
                                className="relative w-full h-full max-h-[90vh] max-w-[90vw] flex items-center justify-center cursor-pointer"
                                title={isRiddleRevealed ? 'לחצו על התמונה כדי להסתיר את הכיתוב' : 'לחצו על התמונה כדי לגלות את הכיתוב'}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsRiddleRevealed(r => !r);
                                }}
                            >
                                <img
                                    src={getImageSrc(currentFile, fileMetadata, false)}
                                    alt="חידה בהגדלה מלאה"
                                    fetchpriority="high"
                                    decoding="sync"
                                    className="absolute inset-0 m-auto max-h-full max-w-full object-contain shadow-2xl rounded-lg opacity-100"
                                    onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(currentFile)}`; }}
                                />
                                <img
                                    src={withTextSrc}
                                    alt={metadata[currentFile]?.title || 'תמונה בהגדלה מלאה'}
                                    loading="eager"
                                    decoding="sync"
                                    onLoad={() => setLoadedWithTextSrc(withTextSrc)}
                                    className={`absolute inset-0 m-auto max-h-full max-w-full object-contain shadow-2xl rounded-lg transition-opacity duration-500 ease-in-out ${
                                        isRiddleRevealed && isWithTextLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
                                    }`}
                                    onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(currentFile)}`; }}
                                />
                            </div>
                        ) : (
                            <img
                                src={getImageSrc(currentFile, fileMetadata, false)}
                                alt={metadata[currentFile]?.title || 'תמונה בהגדלה מלאה'}
                                fetchpriority="high"
                                decoding="async"
                                className="max-h-full max-w-full object-contain shadow-2xl rounded-lg cursor-default"
                                onClick={(e) => e.stopPropagation()}
                                onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(currentFile)}`; }}
                            />
                        )}
                        <button
                            type="button"
                            aria-label="התמונה הבאה"
                            onClick={(e) => { e.stopPropagation(); nextImage(); }}
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 rounded-full text-white hidden lg:block hover:bg-white/20 transition-colors"
                        >
                            <ChevronLeft size={40} />
                        </button>
                        <button
                            type="button"
                            aria-label="התמונה הקודמת"
                            onClick={(e) => { e.stopPropagation(); prevImage(); }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 rounded-full text-white hidden lg:block hover:bg-white/20 transition-colors"
                        >
                            <ChevronRight size={40} />
                        </button>
                    </div>
                )}
            </dialog>

            {/* Search Modal (Native <dialog>) */}
            <dialog
                ref={searchDialogRef}
                onCancel={(e) => {
                    e.preventDefault();
                    setIsSearchOpen(false);
                    setSearchQuery('');
                }}
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        setIsSearchOpen(false);
                        setSearchQuery('');
                    }
                }}
                className="hidden open:flex fixed inset-0 w-full h-full max-w-none max-h-none p-4 pt-20 m-0 bg-transparent border-none outline-none items-start justify-center backdrop:bg-black/80 backdrop:backdrop-blur-sm z-[100]"
            >
                {isSearchOpen && (
                    <div className="relative w-full max-w-xl bg-slate-900 border border-white/10 rounded-3xl p-4 shadow-2xl animate-in fade-in slide-in-from-top-4 flex flex-col max-h-[70vh]" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-3 bg-slate-800 rounded-2xl px-4 py-3">
                            <Search size={22} className="text-slate-400" />
                            <input
                                type="text"
                                autoFocus
                                placeholder="חפש..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-transparent text-white w-full outline-none text-right font-bold"
                                dir="rtl"
                            />
                        </div>
                        <div className="mt-4 flex-1 overflow-y-auto space-y-2 no-scrollbar">
                            {filteredImages.length > 0 ? filteredImages.slice(0, 40).map(file => {
                                const webpFile = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
                                return (
                                    <button
                                        key={file}
                                        type="button"
                                        onClick={() => {
                                            isSelectingResult.current = true;
                                            transitionState(() => setCurrentIndex(shuffledImages.indexOf(file)));
                                            setIsSearchOpen(false);
                                            setSearchQuery('');
                                        }}
                                        className="flex items-center gap-3 w-full p-2 hover:bg-white/5 rounded-xl transition-all border border-transparent hover:border-white/5"
                                    >
                                        <div className="flex-1 text-right"><div className="text-white font-bold text-sm truncate">{metadata[file]?.title || file}</div></div>
                                        <img 
                                            src={`./thumbnails/${encodeURIComponent(webpFile)}`} 
                                            alt={metadata[file]?.title || ''}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-12 h-12 rounded-lg object-cover bg-white/5" 
                                            onError={(ev) => { ev.currentTarget.src = `./images/${encodeURIComponent(webpFile)}`; }}
                                        />
                                    </button>
                                );
                            }) : searchQuery && <div className="text-center py-10 opacity-50">לא נמצאו תוצאות</div>}
                        </div>
                    </div>
                )}
            </dialog>
            {/* Printable PDF Booklet Dialog */}
            <PrintBookletDialog
                isOpen={isPrintDialogOpen}
                onClose={() => setIsPrintDialogOpen(false)}
                images={images}
                metadata={metadata}
                initialTopic={searchQuery}
                theme={theme}
            />
            {/* Direct Share Dialog (WhatsApp preview card + clean image share) */}
            <ShareDialog
                isOpen={isShareOpen}
                onClose={() => setIsShareOpen(false)}
                file={currentFile}
                meta={fileMetadata}
                hasNoText={hasNoText}
                isRiddleRevealed={isRiddleRevealed}
                getImageSrc={getImageSrc}
                theme={theme}
            />
            {/* Guided Tour Component */}
            <SiteTour
                isActive={isTourActive}
                step={tourStep}
                setStep={setTourStep}
                onClose={finishTour}
                theme={theme}
            />
        </div>
    );
}
