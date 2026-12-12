import { useState, useEffect, useMemo, useRef } from 'react';
import {
    Printer,
    X,
    Sparkles,
    BookOpen,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    RotateCcw,
    Search,
    Layers,
    ArrowRight,
    ArrowLeft,
    Check,
} from 'lucide-react';

const TAGS_PER_PAGE = 8;
const PICKER_IMAGES_PER_PAGE_DESKTOP = 6;
const PICKER_IMAGES_PER_PAGE_MOBILE = 4;
const IMAGES_PER_STEP2_PAGE = 8;

function parseAllTags(meta) {
    if (!meta) return [];
    const seen = new Set();
    const out = [];
    for (const source of [meta.topic, meta.tags]) {
        if (!source) continue;
        const parts = Array.isArray(source)
            ? source.map(t => String(t).trim())
            : String(source).split(',').map(t => t.trim());
        for (const p of parts) {
            if (p && !seen.has(p)) {
                seen.add(p);
                out.push(p);
            }
        }
    }
    return out;
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function getPreviewSrc(file, meta, printMode) {
    const webpName = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
    if (printMode === 'notext' && meta?.noTextUrl) {
        return `./${meta.noTextUrl.split('/').map(encodeURIComponent).join('/')}`;
    }
    return `./images/${encodeURIComponent(webpName)}`;
}

export default function PrintBookletDialog({ isOpen, onClose, images, metadata, initialTopic = '', theme }) {
    const dialogRef = useRef(null);

    const tagStats = useMemo(() => {
        const map = new Map();
        let totalWithNoText = 0;
        for (const file of images) {
            const meta = metadata[file];
            if (!meta) continue;
            const hasNoText = Boolean(meta.noTextUrl);
            if (hasNoText) totalWithNoText++;
            const tags = parseAllTags(meta);
            for (const t of tags) {
                if (!map.has(t)) map.set(t, { name: t, total: 0, noTextCount: 0 });
                const entry = map.get(t);
                entry.total++;
                if (hasNoText) entry.noTextCount++;
            }
        }
        const sorted = Array.from(map.values()).sort((a, b) => {
            if (b.noTextCount !== a.noTextCount) return b.noTextCount - a.noTextCount;
            return b.total - a.total;
        });
        return {
            tags: sorted,
            totalAll: images.length,
            totalWithNoText,
        };
    }, [images, metadata]);

    const defaultTopic = useMemo(() => {
        if (initialTopic && tagStats.tags.some(t => t.name === initialTopic)) {
            return initialTopic;
        }
        const hanukkah = tagStats.tags.find(t => t.name === 'חנוכה');
        if (hanukkah) return 'חנוכה';
        return tagStats.tags[0]?.name || '__ALL__';
    }, [initialTopic, tagStats.tags]);

    const [step, setStep] = useState(1); // 1 | 2 | 3
    const [mobileSubStep, setMobileSubStep] = useState('settings'); // 'settings' | 'images' (mobile step 1)
    const [activeFilterTag, setActiveFilterTag] = useState(defaultTopic);
    const [filterSearch, setFilterSearch] = useState('');
    const [tagPage, setTagPage] = useState(0);
    const [pickerPage, setPickerPage] = useState(0);
    const [isMobileScreen, setIsMobileScreen] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.innerWidth < 640;
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleResize = () => {
            setIsMobileScreen(window.innerWidth < 640);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const pickerPageSize = isMobileScreen ? PICKER_IMAGES_PER_PAGE_MOBILE : PICKER_IMAGES_PER_PAGE_DESKTOP;
    const [printMode, setPrintMode] = useState('notext'); // 'notext' | 'withtext'
    const [onlyWithNoText, setOnlyWithNoText] = useState(true);
    const [includeAnswers, setIncludeAnswers] = useState(true);
    const [perPage, setPerPage] = useState(4); // 1 | 2 | 4
    const [customTitle, setCustomTitle] = useState('');
    const [orderedFiles, setOrderedFiles] = useState([]);
    const [orderPage, setOrderPage] = useState(0);
    const [previewPageIndex, setPreviewPageIndex] = useState(0);

    // Initialize default selection when modal opens
    useEffect(() => {
        if (!isOpen) return;
        setStep(1);
        setMobileSubStep('settings');
        setActiveFilterTag(defaultTopic);
        setFilterSearch('');
        setTagPage(0);
        setPickerPage(0);
        setOrderPage(0);
        setPreviewPageIndex(0);

        const initialFiles = images.filter(file => {
            const meta = metadata[file];
            if (!meta) return false;
            if (defaultTopic !== '__ALL__' && !parseAllTags(meta).includes(defaultTopic)) return false;
            if (printMode === 'notext' && onlyWithNoText && !meta.noTextUrl) return false;
            return true;
        });
        setOrderedFiles(initialFiles);
    }, [isOpen, defaultTopic]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (isOpen) {
            if (!dialog.open) dialog.showModal();
        } else if (dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    // Remove unavailable items if user enables "only images with clean no-text version"
    useEffect(() => {
        if (printMode === 'notext' && onlyWithNoText) {
            setOrderedFiles(prev => prev.filter(f => Boolean(metadata[f]?.noTextUrl)));
        }
    }, [printMode, onlyWithNoText, metadata]);

    const filteredTags = useMemo(() => {
        const q = filterSearch.trim().toLowerCase();
        if (!q) return tagStats.tags;
        return tagStats.tags.filter(t => t.name.toLowerCase().includes(q));
    }, [tagStats.tags, filterSearch]);

    const totalTagPages = Math.max(1, Math.ceil(filteredTags.length / TAGS_PER_PAGE));
    useEffect(() => {
        setTagPage(0);
    }, [filterSearch]);

    const visibleTagSlice = useMemo(() => {
        const start = tagPage * TAGS_PER_PAGE;
        return filteredTags.slice(start, start + TAGS_PER_PAGE);
    }, [filteredTags, tagPage]);

    // Candidates shown in Step 1 right/left image picker
    const browseCandidates = useMemo(() => {
        const q = filterSearch.trim().toLowerCase();
        return images.filter(file => {
            const meta = metadata[file];
            if (!meta) return false;
            const tags = parseAllTags(meta);
            if (activeFilterTag !== '__ALL__' && !tags.includes(activeFilterTag)) {
                return false;
            }
            if (printMode === 'notext' && onlyWithNoText && !meta.noTextUrl) {
                return false;
            }
            if (q) {
                const title = String(meta.title || file).toLowerCase();
                const inTags = tags.some(t => t.toLowerCase().includes(q));
                if (!title.includes(q) && !inTags) return false;
            }
            return true;
        });
    }, [images, metadata, activeFilterTag, filterSearch, printMode, onlyWithNoText]);

    const totalPickerPages = Math.max(1, Math.ceil(browseCandidates.length / pickerPageSize));
    useEffect(() => {
        setPickerPage(0);
    }, [activeFilterTag, filterSearch, printMode, onlyWithNoText]);

    useEffect(() => {
        if (pickerPage >= totalPickerPages) {
            setPickerPage(Math.max(0, totalPickerPages - 1));
        }
    }, [totalPickerPages, pickerPage]);

    const visiblePickerSlice = useMemo(() => {
        const start = pickerPage * pickerPageSize;
        return browseCandidates.slice(start, start + pickerPageSize);
    }, [browseCandidates, pickerPage, pickerPageSize]);

    const selectedOrderMap = useMemo(() => {
        const map = new Map();
        orderedFiles.forEach((f, idx) => map.set(f, idx));
        return map;
    }, [orderedFiles]);

    const toggleFileSelection = (file) => {
        setOrderedFiles(prev => (
            prev.includes(file) ? prev.filter(f => f !== file) : [...prev, file]
        ));
    };

    const selectAllInBrowse = () => {
        setOrderedFiles(prev => {
            const existing = new Set(prev);
            const added = browseCandidates.filter(f => !existing.has(f));
            return [...prev, ...added];
        });
    };

    const clearAllSelected = () => {
        setOrderedFiles([]);
    };

    const totalOrderPages = Math.max(1, Math.ceil(orderedFiles.length / IMAGES_PER_STEP2_PAGE));
    useEffect(() => {
        setOrderPage(p => Math.min(p, Math.max(0, totalOrderPages - 1)));
    }, [totalOrderPages]);

    const hasAnswersPage = printMode === 'notext' || includeAnswers;
    const imagePagesCount = Math.max(1, Math.ceil(orderedFiles.length / perPage));
    const totalPreviewPages = orderedFiles.length === 0 ? 1 : imagePagesCount + (hasAnswersPage ? 1 : 0);

    useEffect(() => {
        setPreviewPageIndex(p => Math.min(p, Math.max(0, totalPreviewPages - 1)));
    }, [totalPreviewPages]);

    const moveFile = (idx, delta) => {
        const target = idx + delta;
        if (target < 0 || target >= orderedFiles.length) return;
        setOrderedFiles(prev => {
            const next = [...prev];
            [next[idx], next[target]] = [next[target], next[idx]];
            return next;
        });
        const newPage = Math.floor(target / IMAGES_PER_STEP2_PAGE);
        if (newPage !== orderPage) setOrderPage(newPage);
    };

    const removeFile = (file) => {
        setOrderedFiles(prev => prev.filter(f => f !== file));
    };

    const resetToActiveTopic = () => {
        const resetList = images.filter(file => {
            const meta = metadata[file];
            if (!meta) return false;
            if (activeFilterTag !== '__ALL__' && !parseAllTags(meta).includes(activeFilterTag)) return false;
            if (printMode === 'notext' && onlyWithNoText && !meta.noTextUrl) return false;
            return true;
        });
        setOrderedFiles(resetList);
        setOrderPage(0);
    };

    const topicLabel = useMemo(() => {
        if (activeFilterTag !== '__ALL__') return activeFilterTag;
        return 'מבחר אישי';
    }, [activeFilterTag]);

    const effectiveTitle = customTitle.trim() || `חוברת חידות כפלשון — ${topicLabel}`;

    const handlePrint = () => {
        if (orderedFiles.length === 0) return;
        const baseHref = new URL('./', window.location.href).href;

        const cardsHtml = orderedFiles.map((file, idx) => {
            const meta = metadata[file] || {};
            const webpName = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
            const imgPath = (printMode === 'notext' && meta.noTextUrl)
                ? meta.noTextUrl.split('/').map(encodeURIComponent).join('/')
                : `images/${encodeURIComponent(webpName)}`;
            const titleText = escapeHtml(meta.title || file);

            return `
                <article class="card">
                    <div class="card-num">#${idx + 1}</div>
                    <div class="card-img-wrap">
                        <img src="${imgPath}" alt="חידה ${idx + 1}" />
                    </div>
                    ${printMode === 'notext'
                        ? `<div class="guess-line"><span>הניחוש שלי:</span><span class="dots"></span></div>`
                        : `<div class="card-title">${titleText}</div>`
                    }
                </article>
            `;
        }).join('');

        const answersHtml = hasAnswersPage ? `
            <section class="answers-section">
                <header class="answers-header">
                    <img src="logo.webp" alt="כפלשון" class="mini-logo" onerror="this.src='logo.png'" />
                    <div>
                        <h2>🏆 דף הפתרונות וההסברים — ${escapeHtml(topicLabel)}</h2>
                        <p>עצור! 🛑 אסור להציץ לפני שפיצחתם את החידות (או שהתייאשתם ממש 😉)</p>
                    </div>
                </header>
                <div class="answers-grid">
                    ${orderedFiles.map((file, idx) => {
                        const meta = metadata[file] || {};
                        const webpName = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
                        return `
                            <div class="answer-item">
                                <div class="answer-thumb-wrap">
                                    <span class="answer-num">${idx + 1}</span>
                                    <img src="images/${encodeURIComponent(webpName)}" alt="${escapeHtml(meta.title || '')}" />
                                </div>
                                <div class="answer-body">
                                    <h3>${escapeHtml(meta.title || file)}</h3>
                                    <p>${escapeHtml(meta.explanation || 'משחק מילים ויזואלי של כפלשון.')}</p>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </section>
        ` : '';

        const html = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8" />
<base href="${escapeHtml(baseHref)}" />
<title>${escapeHtml(effectiveTitle)}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;800;900&display=swap');
  @page {
    size: A4 portrait;
    margin: 10mm;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    font-family: 'Rubik', 'Segoe UI', Arial, sans-serif;
    background: #fffdf7;
    color: #1e1b4b;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .no-print-bar {
    position: sticky;
    top: 10px;
    z-index: 999;
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-bottom: 16px;
  }
  .print-btn {
    background: linear-gradient(135deg, #ec4899, #8b5cf6);
    color: #fff;
    border: none;
    border-radius: 999px;
    padding: 10px 24px;
    font-family: inherit;
    font-size: 15px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 6px 20px rgba(139, 92, 246, 0.35);
  }
  .booklet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    border-radius: 20px;
    background: linear-gradient(135deg, #fdf2f8 0%, #ede9fe 50%, #ecfeff 100%);
    border: 3px solid #a855f7;
    box-shadow: 0 4px 0 #c084fc;
    margin-bottom: 14px;
  }
  .header-brand {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .header-logo {
    height: 60px;
    width: auto;
    object-fit: contain;
    filter: drop-shadow(0 3px 6px rgba(0,0,0,0.15));
  }
  .header-titles h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 900;
    color: #4c1d95;
  }
  .header-titles .funny-tag {
    display: inline-block;
    margin-top: 4px;
    font-size: 12px;
    font-weight: 700;
    color: #be185d;
    background: #fce7f3;
    border: 1.5px dashed #f472b6;
    padding: 2px 10px;
    border-radius: 999px;
  }
  .header-meta {
    text-align: left;
    font-size: 12px;
    font-weight: 700;
    color: #4338ca;
    background: #ffffff;
    border: 2px solid #c7d2fe;
    border-radius: 14px;
    padding: 8px 12px;
    white-space: nowrap;
  }
  .cards-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
  }
  .cards-grid.per-page-1 {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .cards-grid.per-page-2 {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .card {
    position: relative;
    background: #ffffff;
    border: 2.5px solid #ddd6fe;
    border-radius: 18px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    break-inside: avoid;
    page-break-inside: avoid;
    box-shadow: 0 3px 0 #ede9fe;
  }
  .cards-grid.per-page-1 .card {
    padding: 14px;
    margin-bottom: 14px;
    break-after: page;
    page-break-after: always;
  }
  .cards-grid.per-page-1 .card:last-child {
    break-after: auto;
    page-break-after: auto;
    margin-bottom: 0;
  }
  .card-num {
    position: absolute;
    top: 8px;
    right: 8px;
    background: linear-gradient(135deg, #f59e0b, #ec4899);
    color: #fff;
    font-weight: 900;
    font-size: 14px;
    padding: 3px 10px;
    border-radius: 999px;
    border: 2px solid #fff;
    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    z-index: 2;
  }
  .card-img-wrap {
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 12px;
    overflow: hidden;
    background: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cards-grid.per-page-1 .card-img-wrap {
    aspect-ratio: auto;
    height: 195mm;
    max-height: 75vh;
  }
  .cards-grid.per-page-1 .card:first-child .card-img-wrap {
    height: 162mm;
    max-height: 62vh;
  }
  .cards-grid.per-page-2 .card-img-wrap {
    aspect-ratio: auto;
    height: 98mm;
  }
  .cards-grid.per-page-2 .card:nth-child(-n+2) .card-img-wrap {
    height: 82mm;
  }
  .card-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .guess-line {
    width: 100%;
    margin-top: 8px;
    padding-top: 6px;
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-size: 13px;
    font-weight: 700;
    color: #6b21a8;
  }
  .guess-line .dots {
    flex: 1;
    border-bottom: 2px dotted #a855f7;
    height: 12px;
  }
  .card-title {
    margin-top: 8px;
    font-size: 16px;
    font-weight: 800;
    color: #1e1b4b;
    text-align: center;
  }
  .answers-section {
    page-break-before: always;
    break-before: page;
    padding-top: 4px;
  }
  .answers-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 16px;
    background: linear-gradient(135deg, #fef3c7, #fce7f3);
    border: 2.5px solid #f59e0b;
    margin-bottom: 14px;
  }
  .mini-logo {
    height: 44px;
    width: auto;
  }
  .answers-header h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 900;
    color: #92400e;
  }
  .answers-header p {
    margin: 2px 0 0;
    font-size: 12px;
    font-weight: 700;
    color: #b45309;
  }
  .answers-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .answer-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 14px;
    padding: 8px 12px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .answer-thumb-wrap {
    position: relative;
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    border-radius: 10px;
    overflow: hidden;
    border: 1.5px solid #cbd5e1;
    background: #f8fafc;
  }
  .answer-thumb-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .answer-num {
    position: absolute;
    top: 2px;
    right: 2px;
    background: #4f46e5;
    color: #fff;
    font-size: 10px;
    font-weight: 900;
    padding: 1px 5px;
    border-radius: 6px;
  }
  .answer-body h3 {
    margin: 0 0 3px;
    font-size: 14px;
    font-weight: 800;
    color: #312e81;
  }
  .answer-body p {
    margin: 0;
    font-size: 12px;
    line-height: 1.45;
    color: #334155;
  }
  .footer-note {
    margin-top: 16px;
    text-align: center;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
  }
  @media print {
    body { padding: 0; background: #fff; }
    .no-print-bar { display: none !important; }
    .cards-grid.per-page-1 .card { margin-bottom: 0; }
  }
</style>
</head>
<body>
  <div class="no-print-bar">
    <button class="print-btn" onclick="window.print()">🖨️ הדפס / שמור כ-PDF</button>
  </div>
  <header class="booklet-header">
    <div class="header-brand">
      <img src="logo.webp" alt="כפלשון" class="header-logo" onerror="this.src='logo.png'" />
      <div class="header-titles">
        <h1>${escapeHtml(effectiveTitle)}</h1>
        <span class="funny-tag">⚠️ אזהרה: עלול לגרום להתקפי שנינות ולצחוק בלתי נשלט! 🧠😂</span>
      </div>
    </div>
    <div class="header-meta">
      <div>נושא מרכזי: ${escapeHtml(topicLabel)}</div>
      <div>${orderedFiles.length} תמונות (${perPage} בעמוד) ${printMode === 'notext' ? '• מצב חידות' : '• עם כיתוב'}</div>
      <div>KefeLashon.co.il</div>
    </div>
  </header>

  <main class="cards-grid per-page-${perPage}">
    ${cardsHtml}
  </main>

  ${answersHtml}

  <footer class="footer-note">
    נוצר באהבה ובחיוך באתר כפלשון • KefeLashon.co.il • @SEFITRAILER
  </footer>

  <script>
    window.addEventListener('load', () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
        img.onload = res; img.onerror = res;
      }))).then(() => {
        setTimeout(() => window.print(), 350);
      });
    });
  </script>
</body>
</html>`;

        const win = window.open('', '_blank', 'width=960,height=800');
        if (!win) {
            alert('הדפדפן חסם חלון קופץ. נא לאפשר חלונות קופצים כדי לפתוח את תצוגת ההדפסה.');
            return;
        }
        win.document.open();
        win.document.write(html);
        win.document.close();
    };

    const isAnswersPreviewPage = hasAnswersPage && orderedFiles.length > 0 && previewPageIndex === imagePagesCount;
    const previewSliceStart = previewPageIndex * perPage;
    const previewSlice = orderedFiles.slice(previewSliceStart, previewSliceStart + perPage);
    const step2Start = orderPage * IMAGES_PER_STEP2_PAGE;
    const step2Slice = orderedFiles.slice(step2Start, step2Start + IMAGES_PER_STEP2_PAGE);

    return (
        <dialog
            ref={dialogRef}
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className="hidden open:flex fixed inset-0 w-full h-full max-w-none max-h-none p-3 sm:p-4 m-0 bg-transparent border-none outline-none items-center justify-center backdrop:bg-black/85 backdrop:backdrop-blur-md z-[120]"
        >
            {isOpen && (
                <div
                    className="w-full max-w-4xl h-[92dvh] sm:h-[min(90dvh,680px)] overflow-hidden bg-slate-900 border border-white/15 rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-2xl text-white flex flex-col gap-2 sm:gap-2.5"
                    dir="rtl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-2 shrink-0">
                        <div className="flex items-center gap-2">
                            <Printer className="text-pink-400 shrink-0" size={20} />
                            <div>
                                <h2 className="text-base sm:text-lg font-bold leading-tight">הפקת חוברת PDF להדפסה</h2>
                                <p className="text-[11px] text-slate-400">הכל במסך אחד ללא גלילה — סינון נושאים ותגיות, בחירת תמונות ספציפיות, סידור והדפסה</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="סגור חלון הדפסה"
                            style={{ WebkitTapHighlightColor: 'transparent' }}
                            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* 3-Step Wizard Stepper */}
                    <nav aria-label="שלבי יצירת חוברת הדפסה" className="grid grid-cols-3 gap-2 shrink-0">
                        {[
                            { num: 1, label: 'בחירה וסינון', sub: `${orderedFiles.length} נבחרו` },
                            { num: 2, label: 'סידור תמונות', sub: `${orderedFiles.length} להדפסה` },
                            { num: 3, label: 'פריסה ו-PDF', sub: `${perPage} בעמוד` },
                        ].map(item => {
                            const active = step === item.num;
                            const disabled = item.num > 1 && orderedFiles.length === 0;
                            return (
                                <button
                                    key={item.num}
                                    type="button"
                                    disabled={disabled}
                                    aria-current={active ? 'step' : undefined}
                                    onClick={() => setStep(item.num)}
                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-right transition-colors disabled:opacity-40 disabled:pointer-events-none ${
                                        active
                                            ? 'bg-pink-500/20 border-pink-400 text-white'
                                            : 'bg-slate-800/60 border-white/10 text-slate-300 hover:bg-slate-800'
                                    }`}
                                >
                                    <span className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums ${
                                        active ? 'bg-pink-500 text-white' : 'bg-white/10 text-slate-300'
                                    }`}>
                                        {item.num}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold truncate">{item.label}</div>
                                        <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
                                    </div>
                                </button>
                            );
                        })}
                    </nav>

                    {/* STEP 1: Tag/Topic Filter + Specific Image Multi-Select (Responsive) */}
                    {step === 1 && (
                        <div className="flex-1 min-h-0 flex flex-col gap-2 sm:gap-2.5 overflow-hidden">
                            {/* Mobile Sub-step toggle: Settings/Tags vs Image Selection */}
                            <div className="flex sm:hidden items-center p-1 bg-slate-800/80 rounded-xl border border-white/10 shrink-0 gap-1">
                                <button
                                    type="button"
                                    onClick={() => setMobileSubStep('settings')}
                                    className={`flex-1 py-1 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                        mobileSubStep === 'settings'
                                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow'
                                            : 'text-slate-400 hover:text-white'
                                    }`}
                                >
                                    <span>⚙️</span>
                                    <span>א. הגדרות ונושאים</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMobileSubStep('images')}
                                    className={`flex-1 py-1 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                        mobileSubStep === 'images'
                                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow'
                                            : 'text-slate-400 hover:text-white'
                                    }`}
                                >
                                    <span>🖼️</span>
                                    <span>ב. בחירת תמונות</span>
                                    <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full tabular-nums">
                                        {orderedFiles.length}
                                    </span>
                                </button>
                            </div>

                            <div className="flex flex-col md:grid md:grid-cols-[265px_1fr] gap-2 sm:gap-2.5 flex-1 min-h-0 overflow-hidden">
                                {/* Right Panel: Filter Tags & Mode */}
                                <div className={`flex flex-col gap-2 bg-slate-800/40 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-white/10 shrink-0 overflow-hidden ${
                                    mobileSubStep === 'settings' ? 'flex-1 min-h-0' : 'hidden sm:flex sm:flex-1'
                                }`}>
                                    <div className="relative shrink-0">
                                        <Search size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <input
                                            type="text"
                                            value={filterSearch}
                                            onChange={(e) => setFilterSearch(e.target.value)}
                                            placeholder="סנן לפי תגית או שם..."
                                            className="w-full bg-slate-900/90 border border-white/15 rounded-xl pr-8 pl-2.5 py-1.5 text-xs text-white placeholder:text-slate-400 outline-none focus:border-pink-400"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between text-xs text-slate-300 shrink-0">
                                        <span className="font-bold">נושאים ותיוגים:</span>
                                        {totalTagPages > 1 && (
                                            <div className="flex items-center gap-1.5 tabular-nums">
                                                <button
                                                    type="button"
                                                    disabled={tagPage === 0}
                                                    onClick={() => setTagPage(p => Math.max(0, p - 1))}
                                                    aria-label="עמוד תגיות קודם"
                                                    className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white disabled:opacity-30 flex items-center justify-center active:scale-95 transition-all"
                                                >
                                                    <ChevronRight size={15} />
                                                </button>
                                                <span className="font-bold text-white text-xs min-w-[38px] text-center">{tagPage + 1} / {totalTagPages}</span>
                                                <button
                                                    type="button"
                                                    disabled={tagPage >= totalTagPages - 1}
                                                    onClick={() => setTagPage(p => Math.min(totalTagPages - 1, p + 1))}
                                                    aria-label="עמוד תגיות הבא"
                                                    className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white disabled:opacity-30 flex items-center justify-center active:scale-95 transition-all"
                                                >
                                                    <ChevronLeft size={15} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 min-h-0 flex flex-wrap content-start gap-1.5 overflow-y-auto no-scrollbar">
                                        <button
                                            type="button"
                                            aria-pressed={activeFilterTag === '__ALL__'}
                                            onClick={() => setActiveFilterTag('__ALL__')}
                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                            className={`px-2.5 py-1 rounded-full border text-xs transition-colors ${
                                                activeFilterTag === '__ALL__'
                                                    ? 'bg-emerald-500/25 border-emerald-400 text-white font-bold'
                                                    : 'bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-700'
                                            }`}
                                        >
                                            הכל ({tagStats.totalAll})
                                        </button>
                                        {visibleTagSlice.map(t => {
                                            const active = activeFilterTag === t.name;
                                            return (
                                                <button
                                                    key={t.name}
                                                    type="button"
                                                    aria-pressed={active}
                                                    onClick={() => setActiveFilterTag(t.name)}
                                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                                    className={`px-2.5 py-1 rounded-full border text-xs transition-colors flex items-center gap-1.5 ${
                                                        active
                                                            ? 'bg-pink-500/30 border-pink-400 text-white font-bold'
                                                            : 'bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-700'
                                                    }`}
                                                >
                                                    <span className="truncate max-w-[125px]">{t.name}</span>
                                                    <span className="text-[10px] text-slate-300/80 tabular-nums">
                                                        {t.total}{t.noTextCount > 0 ? `·🧩${t.noTextCount}` : ''}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Mode selector */}
                                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 shrink-0">
                                        <button
                                            type="button"
                                            aria-pressed={printMode === 'notext'}
                                            onClick={() => setPrintMode('notext')}
                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                            className={`p-2 rounded-xl border text-center text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                                                printMode === 'notext'
                                                    ? 'bg-pink-500/25 border-pink-400 text-white'
                                                    : 'bg-slate-800/70 border-white/10 text-slate-300'
                                            }`}
                                        >
                                            <Sparkles size={14} className="text-pink-400" />
                                            <span>🧩 חידות</span>
                                        </button>
                                        <button
                                            type="button"
                                            aria-pressed={printMode === 'withtext'}
                                            onClick={() => setPrintMode('withtext')}
                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                            className={`p-2 rounded-xl border text-center text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                                                printMode === 'withtext'
                                                    ? 'bg-cyan-500/25 border-cyan-400 text-white'
                                                    : 'bg-slate-800/70 border-white/10 text-slate-300'
                                            }`}
                                        >
                                            <BookOpen size={14} className="text-cyan-400" />
                                            <span>💬 עם כיתוב</span>
                                        </button>
                                    </div>

                                    {printMode === 'notext' && (
                                        <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200 shrink-0">
                                            <input
                                                type="checkbox"
                                                checked={onlyWithNoText}
                                                onChange={(e) => setOnlyWithNoText(e.target.checked)}
                                                className="w-4 h-4 accent-pink-500 shrink-0"
                                            />
                                            <span className="truncate">רק עם גרסה ללא כיתוב ({tagStats.totalWithNoText})</span>
                                        </label>
                                    )}

                                    {/* Mobile: button to advance to image picking */}
                                    <div className="sm:hidden pt-2 border-t border-white/10 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setMobileSubStep('images')}
                                            className="w-full py-2 px-3 rounded-xl bg-pink-500/30 hover:bg-pink-500/40 border border-pink-400 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                                        >
                                            <span>עבור לבחירת תמונות</span>
                                            <ChevronLeft size={15} />
                                        </button>
                                    </div>
                                </div>

                                {/* Left Panel: Visual Multi-Select Image Picker */}
                                <div className={`flex flex-col gap-1.5 sm:gap-2 bg-slate-950/50 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border border-white/10 flex-1 min-h-0 overflow-hidden ${
                                    mobileSubStep === 'images' ? 'flex' : 'hidden sm:flex'
                                }`}>
                                    <div className="flex flex-wrap items-center justify-between gap-1.5 shrink-0">
                                        <span className="text-xs sm:text-sm font-bold text-slate-200 truncate">
                                            {activeFilterTag === '__ALL__' ? 'כל הגלריה' : activeFilterTag} ({browseCandidates.length})
                                        </span>
                                        <div className="flex items-center gap-1.5 text-xs">
                                            <button
                                                type="button"
                                                disabled={browseCandidates.length === 0}
                                                onClick={selectAllInBrowse}
                                                className="px-2.5 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-bold disabled:opacity-35"
                                            >
                                                + בחר הכל מכאן
                                            </button>
                                            <button
                                                type="button"
                                                disabled={orderedFiles.length === 0}
                                                onClick={clearAllSelected}
                                                className="px-2.5 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 font-bold disabled:opacity-35"
                                            >
                                                נקה בחירה
                                            </button>
                                        </div>
                                    </div>

                                    {browseCandidates.length === 0 ? (
                                        <div className="flex-1 min-h-0 flex items-center justify-center text-xs text-slate-400 text-center px-4">
                                            אין תמונות תואמות לסינון זה. נסו לבטל &quot;רק ללא כיתוב&quot; או לבחור תגית אחרת.
                                        </div>
                                    ) : (
                                        <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 sm:grid-cols-3 sm:grid-rows-2 gap-2 overflow-hidden">
                                            {visiblePickerSlice.map(file => {
                                                const meta = metadata[file] || {};
                                                const selectedPos = selectedOrderMap.get(file);
                                                const isSelected = selectedPos !== undefined;
                                                const src = getPreviewSrc(file, meta, printMode);
                                                return (
                                                    <button
                                                        key={file}
                                                        type="button"
                                                        aria-pressed={isSelected}
                                                        onClick={() => toggleFileSelection(file)}
                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                        className={`h-full flex flex-col gap-1 p-1.5 rounded-xl border text-right transition-colors min-h-0 overflow-hidden ${
                                                            isSelected
                                                                ? 'bg-emerald-500/15 border-emerald-400 shadow-sm'
                                                                : 'bg-slate-800/60 border-white/10 hover:bg-slate-800 opacity-80 hover:opacity-100'
                                                        }`}
                                                    >
                                                        <div className="relative flex-1 min-h-0 w-full rounded-lg overflow-hidden bg-slate-950">
                                                            <img
                                                                src={src}
                                                                alt={meta.title || file}
                                                                loading="lazy"
                                                                decoding="async"
                                                                className="w-full h-full object-contain"
                                                            />
                                                            <span className={`absolute top-1 right-1 px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums flex items-center gap-0.5 ${
                                                                isSelected
                                                                    ? 'bg-emerald-500 text-slate-950'
                                                                    : 'bg-black/75 text-slate-300 border border-white/15'
                                                            }`}>
                                                                {isSelected ? <><Check size={10} /> #{selectedPos + 1}</> : '+'}
                                                            </span>
                                                        </div>
                                                        <div className="text-[11px] font-bold text-white truncate w-full shrink-0" title={meta.title || file}>
                                                            {meta.title || file}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {totalPickerPages > 1 && (
                                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10 shrink-0 tabular-nums">
                                            <button
                                                type="button"
                                                disabled={pickerPage === 0}
                                                onClick={() => setPickerPage(p => Math.max(0, p - 1))}
                                                aria-label="עמוד תמונות קודם"
                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-30 active:scale-95 transition-all"
                                            >
                                                <ChevronRight size={16} />
                                                <span>הקודם</span>
                                            </button>
                                            <span className="text-xs sm:text-sm font-bold text-white bg-slate-800/90 border border-white/15 px-3 py-1 rounded-full">
                                                עמוד {pickerPage + 1} מתוך {totalPickerPages}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={pickerPage >= totalPickerPages - 1}
                                                onClick={() => setPickerPage(p => Math.min(totalPickerPages - 1, p + 1))}
                                                aria-label="עמוד תמונות הבא"
                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-30 active:scale-95 transition-all"
                                            >
                                                <span>הבא</span>
                                                <ChevronLeft size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-white/10 shrink-0">
                                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-400 truncate">
                                    <CheckCircle2 size={17} className="shrink-0" />
                                    <span className="truncate">נבחרו {orderedFiles.length} תמונות להדפסה</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    {mobileSubStep === 'images' && (
                                        <button
                                            type="button"
                                            onClick={() => setMobileSubStep('settings')}
                                            className="sm:hidden px-2.5 py-1.5 rounded-full border border-white/20 text-slate-300 text-xs font-semibold"
                                        >
                                            חזרה להגדרות
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        disabled={orderedFiles.length === 0}
                                        onClick={() => setStep(2)}
                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                        className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all bg-gradient-to-r ${theme?.frameGrad || 'from-pink-500 to-purple-500'} text-white shadow-lg hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none`}
                                    >
                                        <span>המשך לסידור</span>
                                        <ChevronLeft size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Paginated Visual Reorder Grid (zero scroll) */}
                    {step === 2 && (
                        <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-800/40 px-3 py-2 rounded-2xl border border-white/10 shrink-0">
                                <span className="text-xs sm:text-sm font-bold text-slate-200">
                                    סדר ההדפסה ({orderedFiles.length} תמונות):
                                </span>
                                <div className="flex items-center gap-2">
                                    {totalOrderPages > 1 && (
                                        <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
                                            <button
                                                type="button"
                                                disabled={orderPage === 0}
                                                onClick={() => setOrderPage(p => Math.max(0, p - 1))}
                                                aria-label="עמוד סידור קודם"
                                                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white disabled:opacity-30 active:scale-95 transition-all"
                                            >
                                                <ChevronRight size={15} />
                                            </button>
                                            <span className="text-white px-1">{orderPage + 1} / {totalOrderPages}</span>
                                            <button
                                                type="button"
                                                disabled={orderPage >= totalOrderPages - 1}
                                                onClick={() => setOrderPage(p => Math.min(totalOrderPages - 1, p + 1))}
                                                aria-label="עמוד סידור הבא"
                                                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white disabled:opacity-30 active:scale-95 transition-all"
                                            >
                                                <ChevronLeft size={15} />
                                            </button>
                                        </div>
                                    )}
                                    <button
                                        type="button"
                                        onClick={resetToActiveTopic}
                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                        className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium text-slate-200 transition-colors"
                                    >
                                        <RotateCcw size={12} />
                                        <span>טען נושא מחדש</span>
                                    </button>
                                </div>
                            </div>

                            {orderedFiles.length === 0 ? (
                                <div className="flex-1 min-h-0 flex items-center justify-center text-sm text-slate-400">
                                    לא נותרו תמונות להדפסה. חזרו לשלב 1 לבחירה.
                                </div>
                            ) : (
                                <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-4 sm:grid-cols-4 sm:grid-rows-2 gap-2 overflow-hidden">
                                    {step2Slice.map((file, localIdx) => {
                                        const idx = step2Start + localIdx;
                                        const meta = metadata[file] || {};
                                        const thumbSrc = getPreviewSrc(file, meta, printMode);
                                        return (
                                            <div
                                                key={file}
                                                className="flex flex-col gap-1 p-1.5 rounded-2xl bg-slate-800/70 border border-white/10 min-h-0 overflow-hidden"
                                            >
                                                <div className="relative flex-1 min-h-0 w-full rounded-xl overflow-hidden bg-slate-950 outline outline-1 -outline-offset-1 outline-white/10">
                                                    <img
                                                        src={thumbSrc}
                                                        alt={meta.title || file}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-contain"
                                                    />
                                                    <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-black/80 text-amber-300 text-[10px] font-black tabular-nums border border-white/15">
                                                        #{idx + 1}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile(file)}
                                                        aria-label={`הסר את ${meta.title || file} מההדפסה`}
                                                        title="הסר מההדפסה"
                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                        className="absolute top-1 left-1 p-1 rounded-full bg-rose-600/85 hover:bg-rose-500 text-white transition-colors"
                                                    >
                                                        <X size={11} />
                                                    </button>
                                                </div>
                                                <div className="text-[11px] font-bold text-white truncate text-center px-0.5 shrink-0" title={meta.title || file}>
                                                    {meta.title || file}
                                                </div>
                                                <div className="flex items-center justify-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        disabled={idx === 0}
                                                        onClick={() => moveFile(idx, -1)}
                                                        aria-label="הקדם בסדר ההדפסה"
                                                        title="הקדם"
                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                        className="flex-1 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center disabled:opacity-25 disabled:pointer-events-none"
                                                    >
                                                        <ArrowRight size={13} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={idx === orderedFiles.length - 1}
                                                        onClick={() => moveFile(idx, 1)}
                                                        aria-label="אחר בסדר ההדפסה"
                                                        title="הזז קדימה"
                                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                                        className="flex-1 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center disabled:opacity-25 disabled:pointer-events-none"
                                                    >
                                                        <ArrowLeft size={13} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-2 border-t border-white/10 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                    className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 transition-colors"
                                >
                                    <ChevronRight size={15} />
                                    <span>חזרה לבחירה</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={orderedFiles.length === 0}
                                    onClick={() => setStep(3)}
                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                    className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all bg-gradient-to-r ${theme?.frameGrad || 'from-pink-500 to-purple-500'} text-white shadow-lg hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none`}
                                >
                                    <span>המשך לתצוגה מקדימה</span>
                                    <ChevronLeft size={15} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Page Layout + Live A4 Preview + Export PDF (Responsive) */}
                    {step === 3 && (
                        <div className="flex-1 min-h-0 flex flex-col gap-2 sm:gap-2.5 overflow-hidden">
                            <div className="flex flex-col md:grid md:grid-cols-[260px_1fr] gap-2 sm:gap-3 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
                                {/* Print Settings Column */}
                                <div className="flex flex-col gap-2.5 bg-slate-800/40 p-3 rounded-2xl border border-white/10 shrink-0">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-1.5">
                                            <Layers size={14} className="text-amber-400" />
                                            <span>תמונות בכל עמוד A4:</span>
                                        </label>
                                        <div className="grid grid-cols-3 gap-1.5">
                                            {[
                                                { value: 1, label: '1 בעמוד', sub: 'רציף וגדול' },
                                                { value: 2, label: '2 בעמוד', sub: '1×2 גדול' },
                                                { value: 4, label: '4 בעמוד', sub: '2×2 קלאסי' },
                                            ].map(opt => (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    aria-pressed={perPage === opt.value}
                                                    onClick={() => { setPerPage(opt.value); setPreviewPageIndex(0); }}
                                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                                    className={`p-1.5 rounded-xl border text-center transition-colors flex flex-col items-center justify-center ${
                                                        perPage === opt.value
                                                            ? 'bg-amber-500/20 border-amber-400 text-white'
                                                            : 'bg-slate-800/70 border-white/10 text-slate-300 hover:bg-slate-800'
                                                    }`}
                                                >
                                                    <div className="font-bold text-xs">{opt.label}</div>
                                                    <div className="text-[9px] text-slate-300 mt-0.5">{opt.sub}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-slate-300">כותרת החוברת (אופציונלי):</label>
                                        <input
                                            type="text"
                                            value={customTitle}
                                            onChange={(e) => setCustomTitle(e.target.value)}
                                            placeholder={`חוברת חידות — ${topicLabel}`}
                                            className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs sm:text-sm text-white outline-none focus:border-pink-400"
                                        />
                                    </div>

                                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-200">
                                        <input
                                            type="checkbox"
                                            checked={hasAnswersPage}
                                            disabled={printMode === 'notext'}
                                            onChange={(e) => setIncludeAnswers(e.target.checked)}
                                            className="w-4 h-4 accent-pink-500"
                                        />
                                        <span>צרף בסוף דף פתרונות והסברים</span>
                                    </label>

                                    <div className="text-[11px] text-slate-300 bg-slate-900/70 p-2.5 rounded-xl border border-white/10 flex flex-col gap-1 tabular-nums">
                                        <div>📸 תמונות: <strong className="text-white">{orderedFiles.length}</strong></div>
                                        <div>📄 עמודי תמונות: <strong className="text-white">{imagePagesCount}</strong> ({perPage} בעמוד)</div>
                                        {hasAnswersPage && <div>🏆 כולל עמוד פתרונות בסוף</div>}
                                    </div>
                                </div>

                                {/* Live Mini-A4 Page Preview (auto-scales to fit zero-scroll container) */}
                                <div className="h-full min-h-0 flex flex-col items-center gap-2 bg-slate-950/60 p-2.5 rounded-2xl border border-white/10 overflow-hidden">
                                    <div className="w-full flex items-center justify-between gap-2 text-xs font-bold shrink-0">
                                        <button
                                            type="button"
                                            disabled={previewPageIndex === 0}
                                            onClick={() => setPreviewPageIndex(p => Math.max(0, p - 1))}
                                            aria-label="עמוד תצוגה מקדימה קודם"
                                            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 disabled:opacity-30 disabled:pointer-events-none"
                                        >
                                            <ChevronRight size={13} />
                                            <span>קודם</span>
                                        </button>
                                        <span className="text-slate-200 tabular-nums truncate">
                                            {isAnswersPreviewPage
                                                ? `🏆 דף פתרונות (${previewPageIndex + 1} / ${totalPreviewPages})`
                                                : `עמוד ${previewPageIndex + 1} מתוך ${totalPreviewPages}`}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={previewPageIndex >= totalPreviewPages - 1}
                                            onClick={() => setPreviewPageIndex(p => Math.min(totalPreviewPages - 1, p + 1))}
                                            aria-label="עמוד תצוגה מקדימה הבא"
                                            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 disabled:opacity-30 disabled:pointer-events-none"
                                        >
                                            <span>הבא</span>
                                            <ChevronLeft size={13} />
                                        </button>
                                    </div>

                                    {/* Mini A4 Sheet auto-fitted to height */}
                                    <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                                        <div
                                            className="h-full max-h-full aspect-[210/297] max-w-full bg-[#fffdf7] text-slate-900 rounded-xl shadow-2xl border-2 border-purple-200 p-2.5 flex flex-col gap-1.5 overflow-hidden"
                                            dir="rtl"
                                        >
                                            {isAnswersPreviewPage ? (
                                                <>
                                                    <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-gradient-to-l from-amber-100 to-pink-100 border border-amber-400 shrink-0">
                                                        <img src="./logo.webp" alt="כפלשון" className="h-6 w-auto object-contain" onError={(e) => { e.target.onerror = null; e.target.src = './logo.png'; }} />
                                                        <div className="min-w-0">
                                                            <div className="text-[10px] font-black text-amber-900 truncate">🏆 דף הפתרונות וההסברים</div>
                                                            <div className="text-[7px] font-bold text-amber-700 truncate">עצור! אסור להציץ לפני שפיצחתם 😉</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col gap-1 overflow-hidden flex-1">
                                                        {orderedFiles.slice(0, 5).map((file, idx) => {
                                                            const meta = metadata[file] || {};
                                                            const webpName = file.replace(/\.(jpg|jpeg|png)$/i, '.webp');
                                                            return (
                                                                <div key={file} className="flex items-center gap-1.5 p-1 rounded-lg bg-white border border-slate-200">
                                                                    <div className="relative w-7 h-7 rounded overflow-hidden bg-slate-100 shrink-0">
                                                                        <img src={`./images/${encodeURIComponent(webpName)}`} alt="" className="w-full h-full object-cover" />
                                                                        <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[6px] font-bold px-1 rounded-bl">{idx + 1}</span>
                                                                    </div>
                                                                    <div className="min-w-0 flex-1">
                                                                        <div className="text-[8px] font-extrabold text-indigo-950 truncate">{meta.title || file}</div>
                                                                        <div className="text-[6.5px] text-slate-600 line-clamp-2 leading-tight">{meta.explanation || 'משחק מילים של כפלשון'}</div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                        {orderedFiles.length > 5 && (
                                                            <div className="text-center text-[8px] font-bold text-slate-500 mt-auto">
                                                                + עוד {orderedFiles.length - 5} פתרונות בהמשך...
                                                            </div>
                                                        )}
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    {previewPageIndex === 0 && (
                                                        <div className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-l from-pink-50 via-purple-50 to-cyan-50 border border-purple-400 shrink-0">
                                                            <div className="flex items-center gap-1.5 min-w-0">
                                                                <img src="./logo.webp" alt="כפלשון" className="h-5 w-auto object-contain shrink-0" onError={(e) => { e.target.onerror = null; e.target.src = './logo.png'; }} />
                                                                <div className="min-w-0">
                                                                    <div className="text-[9px] font-black text-purple-950 truncate">{effectiveTitle}</div>
                                                                    <div className="text-[6.5px] font-bold text-pink-700 truncate">⚠️ עלול לגרום להתקפי שנינות!</div>
                                                                </div>
                                                            </div>
                                                            <div className="text-[6.5px] font-bold text-indigo-800 bg-white border border-indigo-200 rounded px-1 py-0.5 shrink-0 tabular-nums">
                                                                {orderedFiles.length}
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div className={`flex-1 min-h-0 grid gap-1.5 ${
                                                        perPage === 4 ? 'grid-cols-2 grid-rows-2' : (perPage === 2 ? 'grid-cols-1 grid-rows-2' : 'grid-cols-1 grid-rows-1')
                                                    }`}>
                                                        {previewSlice.map((file, localIdx) => {
                                                            const globalIdx = previewSliceStart + localIdx;
                                                            const meta = metadata[file] || {};
                                                            const src = getPreviewSrc(file, meta, printMode);
                                                            return (
                                                                <div
                                                                    key={file}
                                                                    className="relative bg-white border border-purple-200 rounded-lg p-1 flex flex-col items-center justify-between min-h-0"
                                                                >
                                                                    <span className="absolute top-1 right-1 px-1 py-0.5 rounded-full bg-gradient-to-l from-amber-500 to-pink-500 text-white text-[7px] font-black tabular-nums z-10">
                                                                        #{globalIdx + 1}
                                                                    </span>
                                                                    <div className="w-full flex-1 min-h-0 rounded bg-slate-50 flex items-center justify-center overflow-hidden">
                                                                        <img src={src} alt="" className="w-full h-full object-contain" />
                                                                    </div>
                                                                    {printMode === 'notext' ? (
                                                                        <div className="w-full flex items-baseline gap-1 mt-0.5 text-[6.5px] font-bold text-purple-800 shrink-0">
                                                                            <span>ניחוש:</span>
                                                                            <span className="flex-1 border-b border-dotted border-purple-400" />
                                                                        </div>
                                                                    ) : (
                                                                        <div className="text-[7px] font-extrabold text-indigo-950 truncate w-full text-center mt-0.5 shrink-0">
                                                                            {meta.title || file}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setStep(2)}
                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                    className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 transition-colors"
                                >
                                    <ChevronRight size={15} />
                                    <span>חזרה לסידור</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={orderedFiles.length === 0}
                                    onClick={handlePrint}
                                    style={{ WebkitTapHighlightColor: 'transparent' }}
                                    className={`px-5 py-2 rounded-full font-bold text-xs sm:text-sm flex items-center gap-2 transition-all bg-gradient-to-r ${theme?.frameGrad || 'from-pink-500 to-purple-500'} text-white shadow-lg hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none`}
                                >
                                    <Printer size={17} />
                                    <span>פתח להדפסה / שמור PDF</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </dialog>
    );
}
