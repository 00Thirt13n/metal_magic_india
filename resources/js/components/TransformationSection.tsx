import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { MotionReveal, RevealSection } from '@/components/RevealSection';

interface TransformationSectionProps {
    beforeImage: string;
    afterImage: string;
}

const TRANSFORMATION_METRICS = [
    { value: '+208 mm', label: 'Walkway Width Reclaimed', sub: 'vs. 360 mm floor wood cabinet' },
    { value: '0 sq ft', label: 'Floor Footprint Used', sub: 'Wall-hung above skirting' },
    { value: '9 Pairs', label: 'Enclosed in 152 mm', sub: 'Up to Men’s UK 11 sneakers' },
    { value: '20 Min', label: 'Flush Wall Installation', sub: '4 concealed rear anchors' },
];

// Auto-sweep: the divider glides between these bounds until the visitor interacts.
const AUTO_MIN_PCT = 10;
const AUTO_MAX_PCT = 90;
const AUTO_PERIOD_MS = 4500;
const AUTO_RESUME_DELAY_MS = 4000;
const AUTO_BLEND_MS = 700;

const usePrefersReducedMotion = (): boolean => {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);
    return reduced;
};

export const TransformationSection: React.FC<TransformationSectionProps> = ({
    beforeImage,
    afterImage,
}) => {
    // 52% default gives immediate visual tension between cluttered wood box and serene wall-mounted steel
    const [splitPct, setSplitPct] = useState<number>(52);
    const [dragging, setDragging] = useState<boolean>(false);
    const [autoPaused, setAutoPaused] = useState<boolean>(false);
    const [inView, setInView] = useState<boolean>(false);
    const prefersReducedMotion = usePrefersReducedMotion();

    const frameRef = useRef<HTMLDivElement | null>(null);
    // Live split value; the auto-sweep writes it straight to the DOM (CSS var) to avoid 60fps re-renders.
    const splitRef = useRef<number>(52);
    const hoverRef = useRef<boolean>(false);
    const focusRef = useRef<boolean>(false);
    const draggingRef = useRef<boolean>(false);
    const resumeTimerRef = useRef<number | undefined>(undefined);

    const applySplit = useCallback((pct: number) => {
        splitRef.current = pct;
        frameRef.current?.style.setProperty('--split', pct.toFixed(2));
    }, []);

    /** User-driven update: keeps DOM, ref and React state in sync. */
    const setSplit = useCallback(
        (pct: number) => {
            applySplit(pct);
            setSplitPct(pct);
        },
        [applySplit],
    );

    const pauseAuto = useCallback(() => {
        window.clearTimeout(resumeTimerRef.current);
        // Sync React state with wherever the sweep left the divider.
        setSplitPct(Math.round(splitRef.current * 10) / 10);
        setAutoPaused(true);
    }, []);

    const scheduleResume = useCallback(() => {
        window.clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = window.setTimeout(() => {
            if (hoverRef.current || focusRef.current || draggingRef.current) return;
            setAutoPaused(false);
        }, AUTO_RESUME_DELAY_MS);
    }, []);

    useEffect(() => () => window.clearTimeout(resumeTimerRef.current), []);

    // Only animate while the stage is on screen.
    useEffect(() => {
        const el = frameRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            { threshold: 0.2 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const autoActive = inView && !autoPaused && !prefersReducedMotion;

    useEffect(() => {
        if (!autoActive) return;

        const mid = (AUTO_MIN_PCT + AUTO_MAX_PCT) / 2;
        const amp = (AUTO_MAX_PCT - AUTO_MIN_PCT) / 2;
        // Start the sine wave at the divider's current position so the sweep continues seamlessly.
        const normalized = Math.max(-1, Math.min(1, (splitRef.current - mid) / amp));
        let phase = Math.asin(normalized);
        // Any gap left by clamping (e.g. user left it at 4%) is eased out over AUTO_BLEND_MS.
        const startOffset = splitRef.current - (mid + amp * normalized);
        const startedAt = performance.now();
        let last = startedAt;
        let raf = 0;

        const tick = (now: number) => {
            phase += (Math.min(64, now - last) / AUTO_PERIOD_MS) * Math.PI * 2;
            last = now;
            const blend = Math.max(0, 1 - (now - startedAt) / AUTO_BLEND_MS);
            applySplit(mid + amp * Math.sin(phase) + startOffset * blend * blend);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(raf);
    }, [autoActive, applySplit]);

    const updateSplitFromClientX = useCallback(
        (clientX: number) => {
            const el = frameRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
            setSplit(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
        },
        [setSplit],
    );

    const endDrag = () => {
        draggingRef.current = false;
        setDragging(false);
        scheduleResume();
    };

    return (
        <RevealSection
            id="the-transformation"
            ariaLabelledby="transformation-heading"
            navTheme="dark"
            className="mm-bg-night text-[#FAFAF8] mm-section border-t border-[var(--border-dark-subtle)]"
        >
            <div className="mm-container">
                {/* Editorial Header */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10 lg:mb-14">
                    <MotionReveal direction="up" className="lg:col-span-7 space-y-4">
                        <span className="editorial-kicker-dark">02 · The Transformation</span>
                        <h2
                            id="transformation-heading"
                            className="type-editorial text-[#FAFAF8]"
                            style={{ maxWidth: '17ch' }}
                        >
                            Six Inches of Steel.{' '}
                            <span className="italic font-normal text-[#F3F0E9]/85">
                                An Entire Entrance Reclaimed.
                            </span>
                        </h2>
                    </MotionReveal>

                    <MotionReveal direction="up" delay={0.08} className="lg:col-span-5 space-y-4">
                        <p className="text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed">
                            Drag across the same sunlit foyer to compare a cluttered floor-standing
                            wooden cabinet against the flush 152 mm Metal Magic 3-Shelf Foyer
                            installation. One quiet vertical plane clears the entire floor line.
                        </p>

                        {/* Quick Snap Preset Buttons */}
                        <div
                            role="group"
                            aria-label="Comparison view presets"
                            className="inline-flex items-center gap-1.5 bg-[#252727] p-1 rounded-[2px] border border-[var(--border-dark-subtle)]"
                        >
                            {[
                                { label: 'Before', pct: 88 },
                                { label: 'Split View', pct: 50 },
                                { label: 'After', pct: 12 },
                            ].map((preset) => {
                                const active = Math.abs(splitPct - preset.pct) < 10;
                                return (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => {
                                            pauseAuto();
                                            setSplit(preset.pct);
                                            scheduleResume();
                                        }}
                                        aria-pressed={active}
                                        className={`px-3.5 py-1.5 rounded-[2px] font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                            active
                                                ? 'bg-[#C4520F] text-[#FAFAF8]'
                                                : 'text-[var(--mm-metallic)] hover:text-[#FAFAF8]'
                                        }`}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
                    </MotionReveal>
                </div>

                {/* Full-Width Interactive Before / After Architectural Slider */}
                <MotionReveal direction="scale" delay={0.1}>
                    <div
                        ref={frameRef}
                        data-testid="before-after-stage"
                        style={{ '--split': splitPct } as React.CSSProperties}
                        onPointerEnter={(e) => {
                            if (e.pointerType !== 'mouse') return;
                            hoverRef.current = true;
                            pauseAuto();
                        }}
                        onPointerLeave={(e) => {
                            if (e.pointerType !== 'mouse') return;
                            hoverRef.current = false;
                            if (!draggingRef.current) scheduleResume();
                        }}
                        onPointerDown={(e) => {
                            pauseAuto();
                            draggingRef.current = true;
                            setDragging(true);
                            e.currentTarget.setPointerCapture?.(e.pointerId);
                            updateSplitFromClientX(e.clientX);
                        }}
                        onPointerMove={(e) => {
                            if (!dragging) return;
                            updateSplitFromClientX(e.clientX);
                        }}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[680px] rounded-[2px] overflow-hidden border border-[var(--border-dark-interactive)] bg-[#252727] select-none touch-pan-y cursor-ew-resize"
                    >
                        {/* AFTER LAYER (Full underneath — Genuine Metal Magic Installation) */}
                        <img
                            src={afterImage}
                            alt="After installing Metal Magic 3-shelf wall-mounted steel shoe cabinet: calm, uncluttered foyer with completely open wooden floor"
                            width={1600}
                            height={900}
                            loading="lazy"
                            draggable={false}
                            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                        />

                        {/* BEFORE LAYER (Clipped dynamically via GPU clip-path from 0 to splitPct) */}
                        <div
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                clipPath: 'inset(0 calc(100% - var(--split) * 1%) 0 0)',
                            }}
                        >
                            <img
                                src={beforeImage}
                                alt="Before Metal Magic: same apartment foyer crowded by a bulky wooden shoe box and scattered footwear across the floor"
                                width={1600}
                                height={900}
                                loading="lazy"
                                draggable={false}
                                className="w-full h-full object-cover object-center"
                            />
                        </div>

                        {/* Top Editorial Corner Badges — compact on mobile to prevent center overlap */}
                        <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-5 sm:left-5 z-10 chip !px-2.5 !py-1 sm:!px-3 sm:!py-1.5 !text-[9px] sm:!text-[10px] bg-[#191B1B]/84 text-[#F3F0E9] border border-white/15 backdrop-blur-sm">
                            <span className="sm:hidden">Before</span>
                            <span className="hidden sm:inline">Before · Bulky Floor Clutter</span>
                        </div>
                        <div className="pointer-events-none absolute top-2.5 right-2.5 sm:top-5 sm:right-5 z-10 chip !px-2.5 !py-1 sm:!px-3 sm:!py-1.5 !text-[9px] sm:!text-[10px] bg-[#C4520F]/92 text-[#FAFAF8] border border-white/20 backdrop-blur-sm">
                            <span className="sm:hidden">After · 152 mm</span>
                            <span className="hidden sm:inline">After · 152 mm Wall-Mounted</span>
                        </div>

                        {/* Vertical Hairline Copper Divider + Tactile Drag Grip */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#FAFAF8] shadow-[0_0_24px_rgba(0,0,0,0.65)]"
                            style={{ left: 'calc(var(--split) * 1%)', transform: 'translateX(-50%)' }}
                        >
                            <div
                                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#191B1B]/95 border-2 border-[#FAFAF8] text-[#FAFAF8] flex items-center justify-center shadow-2xl transition-transform duration-150 ${
                                    dragging ? 'scale-110 border-[#F7A04E]' : ''
                                }`}
                            >
                                <MoveHorizontal className="w-5 h-5" />
                            </div>
                        </div>

                        {/* Native Accessible Keyboard & Screen-Reader Range Input */}
                        <input
                            type="range"
                            min={4}
                            max={96}
                            step={1}
                            value={Math.round(splitPct)}
                            aria-label="Drag to compare before cluttered entryway and after Metal Magic wall-mounted installation"
                            aria-valuetext={`${Math.round(splitPct)} percent showing before clutter, ${100 - Math.round(splitPct)} percent showing after Metal Magic installation`}
                            onFocus={() => {
                                focusRef.current = true;
                                pauseAuto();
                            }}
                            onBlur={() => {
                                focusRef.current = false;
                                scheduleResume();
                            }}
                            onChange={(e) => setSplit(Number(e.target.value))}
                            className="compare-range-input"
                        />
                    </div>
                </MotionReveal>

                {/* Real-World Reclaimed Space Ledger */}
                <dl className="mt-10 lg:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pt-8 border-t border-[var(--border-dark-subtle)]">
                    {TRANSFORMATION_METRICS.map((metric) => (
                        <div key={metric.label} className="space-y-1">
                            <dd className="font-display text-3xl sm:text-4xl font-medium text-[#FAFAF8] leading-none">
                                {metric.value}
                            </dd>
                            <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--mm-copper-light)] pt-1">
                                {metric.label}
                            </dt>
                            <p className="text-xs text-[var(--mm-metallic)]">{metric.sub}</p>
                        </div>
                    ))}
                </dl>
            </div>
        </RevealSection>
    );
};
