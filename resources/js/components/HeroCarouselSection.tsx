import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play,
    ShieldCheck,
} from 'lucide-react';
import type { FactoryInfo, HeroSlide, ProductFinish, ProductModel } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';
import { useMotionContext } from '@/components/LenisProvider';

interface HeroCarouselSectionProps {
    slides: HeroSlide[];
    models: ProductModel[];
    finishes: ProductFinish[];
    factory: FactoryInfo;
    onSelectSlideConfig: (modelSlug: string, finishSlug?: string) => void;
}

const AUTOPLAY_INTERVAL_MS = 6200;

function buildSrcSet(basePath: string, widths: number[], ext: 'avif' | 'webp'): string {
    return widths.map((w) => `${basePath}-${w}w.${ext} ${w}w`).join(', ');
}

export const HeroCarouselSection: React.FC<HeroCarouselSectionProps> = ({
    slides,
    models,
    finishes,
    factory,
    onSelectSlideConfig,
}) => {
    const { reducedMotion, scrollToTarget } = useMotionContext();

    const sectionRef = useRef<HTMLElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const [activeIdx, setActiveIdx] = useState<number>(0);
    const [userPaused, setUserPaused] = useState<boolean>(false);
    const [interactionPaused, setInteractionPaused] = useState<boolean>(false);
    const [announcement, setAnnouncement] = useState<string>('');
    const [progressKey, setProgressKey] = useState<number>(0);

    // Hot-path refs to follow Modern Web Guidance carousel state & continuous looping without drift
    const currentIdxRef = useRef<number>(0);
    const settledIdxRef = useRef<number>(0);
    const pendingTargetRef = useRef<number | null>(null);
    const pendingStartScrollLeftRef = useRef<number | null>(null);
    const pendingStartedAtRef = useRef<number>(0);
    const queuedStepRef = useRef<number>(0);
    const domOrderTripRef = useRef<boolean>(false);
    const hasInteractedRef = useRef<boolean>(false);
    const scrollRafRef = useRef<number | null>(null);
    const settleTimerRef = useRef<number | null>(null);
    const overflowUnlockRafsRef = useRef<number[]>([]);

    const slideCount = slides.length;
    const isAutoplayActive = !reducedMotion && !userPaused && !interactionPaused && slideCount > 1;

    const slideMetaList = useMemo(() => {
        return slides.map((slide) => {
            const model =
                models.find((m) => m.slug === slide.model_slug) ?? models[1] ?? models[0];
            const finish =
                finishes.find((f) => f.slug === slide.finish_slug) ?? finishes[0];
            const unitPrice = (model?.base_price_inr ?? 5250) + (finish?.price_delta_inr ?? 0);
            return { slide, model, finish, unitPrice };
        });
    }, [finishes, models, slides]);

    const getVisualOrderedSlides = useCallback((): { el: HTMLElement; domIdx: number }[] => {
        const track = trackRef.current;
        if (!track) return [];
        const children = Array.from(track.children) as HTMLElement[];
        return children
            .map((el, domIdx) => ({ el, domIdx }))
            .sort((a, b) => a.el.offsetLeft - b.el.offsetLeft);
    }, []);

    const findNearestDomIndex = useCallback((): number => {
        const track = trackRef.current;
        if (!track || track.children.length === 0) return 0;
        const center = track.scrollLeft + track.clientWidth / 2;
        let bestIdx = 0;
        let bestDist = Infinity;

        for (let i = 0; i < track.children.length; i++) {
            const child = track.children[i] as HTMLElement;
            const childCenter = child.offsetLeft + child.offsetWidth / 2;
            const dist = Math.abs(childCenter - center);
            if (dist < bestDist) {
                bestDist = dist;
                bestIdx = i;
            }
        }
        return bestIdx;
    }, []);

    const getSlideScrollLeft = useCallback((domIdx: number): number => {
        const track = trackRef.current;
        if (!track) return 0;
        const child = track.children[domIdx] as HTMLElement | undefined;
        if (!child) return 0;
        return child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2;
    }, []);

    const clearOverflowUnlockRafs = useCallback(() => {
        overflowUnlockRafsRef.current.forEach((id) => window.cancelAnimationFrame(id));
        overflowUnlockRafsRef.current = [];
    }, []);

    /**
     * Re-parks first/last slides via CSS `order` (--current) with an instant,
     * invisible compensating scroll adjustment so continuous looping never clones DOM nodes.
     */
    const applyCurrentParking = useCallback(
        (targetDomIdx: number | null, lockOverflowForSafari: boolean) => {
            const track = trackRef.current;
            if (!track || slideCount < 3) return;
            const anchorEl = track.children[currentIdxRef.current] as HTMLElement | undefined;
            if (!anchorEl) return;

            const prevProp = track.style.getPropertyValue('--current');
            const nextProp = targetDomIdx === null ? '' : String(targetDomIdx);
            if (prevProp === nextProp) return;

            const beforeLeft = anchorEl.offsetLeft;
            const prevSnap = track.style.scrollSnapType;
            const prevBehavior = track.style.scrollBehavior;

            track.style.scrollSnapType = 'none';
            track.style.scrollBehavior = 'auto';
            if (lockOverflowForSafari) {
                clearOverflowUnlockRafs();
                track.style.overflowX = 'hidden';
            }

            if (targetDomIdx === null) {
                track.style.removeProperty('--current');
            } else {
                track.style.setProperty('--current', String(targetDomIdx));
            }

            const afterLeft = anchorEl.offsetLeft;
            const delta = afterLeft - beforeLeft;
            if (delta !== 0) {
                track.scrollLeft += delta;
            }

            track.style.scrollSnapType = prevSnap;
            track.style.scrollBehavior = prevBehavior;

            if (lockOverflowForSafari) {
                const raf1 = window.requestAnimationFrame(() => {
                    const raf2 = window.requestAnimationFrame(() => {
                        if (trackRef.current) {
                            trackRef.current.style.overflowX = '';
                        }
                    });
                    overflowUnlockRafsRef.current.push(raf2);
                });
                overflowUnlockRafsRef.current.push(raf1);
            }
        },
        [clearOverflowUnlockRafs, slideCount]
    );

    const scrollToDomIndex = useCallback(
        (targetDomIdx: number, behavior: ScrollBehavior) => {
            const track = trackRef.current;
            if (!track) return;
            const child = track.children[targetDomIdx] as HTMLElement | undefined;
            if (!child) return;

            const targetScrollLeft = getSlideScrollLeft(targetDomIdx);
            const delta = targetScrollLeft - track.scrollLeft;

            pendingTargetRef.current = targetDomIdx;
            pendingStartScrollLeftRef.current = track.scrollLeft;
            pendingStartedAtRef.current = performance.now();
            currentIdxRef.current = targetDomIdx;
            setActiveIdx(targetDomIdx);
            setProgressKey((k) => k + 1);

            if (Math.abs(delta) < 1) {
                pendingTargetRef.current = null;
                pendingStartScrollLeftRef.current = null;
                return;
            }

            track.scrollBy({
                left: delta,
                behavior: reducedMotion ? 'auto' : behavior,
            });
        },
        [getSlideScrollLeft, reducedMotion]
    );

    const stepBy = useCallback(
        (direction: -1 | 1, fromUser: boolean) => {
            const track = trackRef.current;
            if (!track || slideCount < 2) return;
            if (fromUser) hasInteractedRef.current = true;

            // If we are mid-trip in DOM order from a marker click, queue and replay after settle
            if (domOrderTripRef.current && pendingTargetRef.current !== null) {
                queuedStepRef.current += direction;
                return;
            }

            const ordered = getVisualOrderedSlides();
            if (ordered.length === 0) return;

            const baseDomIdx =
                pendingTargetRef.current !== null ? pendingTargetRef.current : findNearestDomIndex();
            const currentVisualPos = ordered.findIndex((item) => item.domIdx === baseDomIdx);
            if (currentVisualPos === -1) return;

            let nextVisualPos = currentVisualPos + direction;
            if (nextVisualPos < 0 || nextVisualPos >= ordered.length) {
                // Fallback wrap for < 3 slides
                nextVisualPos = (nextVisualPos + ordered.length) % ordered.length;
            }
            const nextDomIdx = ordered[nextVisualPos].domIdx;
            scrollToDomIndex(nextDomIdx, 'smooth');
        },
        [findNearestDomIndex, getVisualOrderedSlides, scrollToDomIndex, slideCount]
    );

    const goToSlideMarker = useCallback(
        (targetDomIdx: number) => {
            if (targetDomIdx < 0 || targetDomIdx >= slideCount) return;
            hasInteractedRef.current = true;
            const currentNearest = findNearestDomIndex();
            if (targetDomIdx === currentNearest && pendingTargetRef.current === null) return;

            // Reset parking to true DOM order so marker scrolls follow sequence order
            currentIdxRef.current = currentNearest;
            domOrderTripRef.current = true;
            applyCurrentParking(null, false);
            scrollToDomIndex(targetDomIdx, 'smooth');
        },
        [applyCurrentParking, findNearestDomIndex, scrollToDomIndex, slideCount]
    );

    const handleScrollSettled = useCallback(() => {
        const track = trackRef.current;
        if (!track) return;

        // Ignore premature scrollend emitted by a synchronous compensating scroll right before a requested trip moves
        if (pendingTargetRef.current !== null) {
            const nearestNow = findNearestDomIndex();
            const justStarted = performance.now() - pendingStartedAtRef.current < 160;
            const atStartPos =
                pendingStartScrollLeftRef.current !== null &&
                Math.abs(track.scrollLeft - pendingStartScrollLeftRef.current) < 4;
            if (nearestNow !== pendingTargetRef.current && (atStartPos || justStarted)) {
                return;
            }
        }

        const settledDomIdx = findNearestDomIndex();
        currentIdxRef.current = settledDomIdx;
        pendingTargetRef.current = null;
        pendingStartScrollLeftRef.current = null;
        domOrderTripRef.current = false;

        setActiveIdx((prev) => (prev === settledDomIdx ? prev : settledDomIdx));

        const hasQueuedStep = queuedStepRef.current !== 0;
        applyCurrentParking(settledDomIdx, !hasQueuedStep);

        if (settledDomIdx !== settledIdxRef.current) {
            settledIdxRef.current = settledDomIdx;
            if (hasInteractedRef.current) {
                const label = slides[settledDomIdx]?.short_label ?? `Slide ${settledDomIdx + 1}`;
                setAnnouncement(`Slide ${settledDomIdx + 1} of ${slideCount}: ${label}`);
            }
        }

        if (hasQueuedStep) {
            const stepDir: -1 | 1 = queuedStepRef.current > 0 ? 1 : -1;
            queuedStepRef.current = 0;
            stepBy(stepDir, true);
        }
    }, [applyCurrentParking, findNearestDomIndex, slideCount, slides, stepBy]);

    // Initialize sibling-count fallback, initial parking, and native scroll/scrollend listeners
    useEffect(() => {
        const track = trackRef.current;
        if (!track || slideCount === 0) return;

        // Progressive fallback only when CSS sibling-count() is unsupported
        if (typeof CSS !== 'undefined' && !CSS.supports('order: sibling-count()')) {
            track.style.setProperty('--children-count', String(slideCount));
        }

        // Initial load parking (silent — no polite announcement on load)
        currentIdxRef.current = 0;
        settledIdxRef.current = 0;
        if (slideCount >= 3) {
            applyCurrentParking(0, false);
        }

        const supportsScrollEnd = 'onscrollend' in window;

        const onScroll = () => {
            if (pendingTargetRef.current === null) {
                if (scrollRafRef.current === null) {
                    scrollRafRef.current = window.requestAnimationFrame(() => {
                        scrollRafRef.current = null;
                        const nearest = findNearestDomIndex();
                        if (nearest !== currentIdxRef.current) {
                            hasInteractedRef.current = true;
                            currentIdxRef.current = nearest;
                            setActiveIdx(nearest);
                        }
                    });
                }
            }

            if (!supportsScrollEnd) {
                if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
                settleTimerRef.current = window.setTimeout(() => {
                    settleTimerRef.current = null;
                    handleScrollSettled();
                }, 140);
            }
        };

        const onScrollEnd = () => {
            handleScrollSettled();
        };

        track.addEventListener('scroll', onScroll, { passive: true });
        if (supportsScrollEnd) {
            track.addEventListener('scrollend', onScrollEnd);
        }

        return () => {
            track.removeEventListener('scroll', onScroll);
            if (supportsScrollEnd) {
                track.removeEventListener('scrollend', onScrollEnd);
            }
            if (scrollRafRef.current !== null) window.cancelAnimationFrame(scrollRafRef.current);
            if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
            clearOverflowUnlockRafs();
        };
    }, [
        applyCurrentParking,
        clearOverflowUnlockRafs,
        findNearestDomIndex,
        handleScrollSettled,
        slideCount,
    ]);

    // Gentle auto-advance with automatic pause on hover/focus/hidden tab/reduced motion
    useEffect(() => {
        if (!isAutoplayActive) return;

        const timer = window.setInterval(() => {
            if (document.hidden) return;
            stepBy(1, false);
        }, AUTOPLAY_INTERVAL_MS);

        return () => window.clearInterval(timer);
    }, [isAutoplayActive, stepBy, progressKey]);

    const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        // Preserve native keyboard behavior inside interactive children (links, buttons, inputs)
        const target = e.target as HTMLElement;
        if (target !== trackRef.current && target.closest('a, button, input, select, textarea')) {
            return;
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepBy(1, true);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepBy(-1, true);
        } else if (e.key === 'Home') {
            e.preventDefault();
            goToSlideMarker(0);
        } else if (e.key === 'End') {
            e.preventDefault();
            goToSlideMarker(slideCount - 1);
        }
    };

    const handleQuoteSlide = (modelSlug: string, finishSlug?: string) => {
        onSelectSlideConfig(modelSlug, finishSlug);
        scrollToTarget('#quote-form');
    };

    if (slides.length === 0) return null;

    return (
        <section
            ref={sectionRef}
            data-nav-theme="hero-dark"
            aria-roledescription="carousel"
            aria-label="Metal Magic India wall-mounted steel storage showcase"
            onMouseEnter={() => setInteractionPaused(true)}
            onMouseLeave={() => setInteractionPaused(false)}
            onFocusCapture={() => setInteractionPaused(true)}
            onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setInteractionPaused(false);
                }
            }}
            className="relative w-full bg-[#191B1B] text-[#FAFAF8] overflow-x-clip"
        >
            {/* Primary Carousel Stage */}
            <div className="relative w-full">
                {/* Previous / Next Controls placed BEFORE the track in DOM order (Modern Web Guidance) */}
                <div className="pointer-events-none hidden md:flex items-center justify-between absolute inset-x-4 xl:inset-x-7 top-1/2 -translate-y-1/2 z-30">
                    <button
                        type="button"
                        data-direction="previous"
                        data-testid="hero-carousel-prev"
                        aria-label="Previous slide"
                        onClick={() => stepBy(-1, true)}
                        className="pointer-events-auto mm-carousel-arrow w-12 h-12 rounded-[2px] bg-[#191B1B]/72 hover:bg-[#191B1B]/94 border border-white/25 hover:border-[var(--mm-copper-light)] text-[#FAFAF8] inline-flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-lg"
                    >
                        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        data-direction="next"
                        data-testid="hero-carousel-next"
                        aria-label="Next slide"
                        onClick={() => stepBy(1, true)}
                        className="pointer-events-auto mm-carousel-arrow w-12 h-12 rounded-[2px] bg-[#191B1B]/72 hover:bg-[#191B1B]/94 border border-white/25 hover:border-[var(--mm-copper-light)] text-[#FAFAF8] inline-flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-lg"
                    >
                        <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                </div>

                {/* Native Horizontal Scroll-Snap Track */}
                <div
                    ref={trackRef}
                    tabIndex={0}
                    role="group"
                    aria-label="Architectural showcase slides"
                    data-testid="hero-carousel-track"
                    onKeyDown={handleTrackKeyDown}
                    className="mm-hero-carousel-track"
                >
                    {slideMetaList.map(({ slide, model, finish, unitPrice }, idx) => {
                        const isFirst = idx === 0;
                        const avifSrcSet = buildSrcSet(slide.base_path, slide.widths, 'avif');
                        const webpSrcSet = buildSrcSet(slide.base_path, slide.widths, 'webp');
                        const fallbackSrc = `${slide.base_path}-1600w.webp`;

                        return (
                            <article
                                key={slide.id}
                                role="group"
                                aria-roledescription="slide"
                                aria-label={`${idx + 1} of ${slideCount}: ${slide.short_label}`}
                                data-slide-id={slide.id}
                                className="mm-hero-carousel-slide relative flex flex-col md:block md:min-h-[76svh] lg:min-h-[78svh] xl:min-h-[80svh] max-h-[760px] bg-[#191B1B]"
                            >
                                {/* Mobile Header Clearance Spacer */}
                                <div className="h-[72px] shrink-0 md:hidden bg-[#191B1B]" aria-hidden="true" />

                                {/* High-Resolution Multi-Format Responsive Image Stage */}
                                <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-auto md:absolute md:inset-0 bg-[#151717] overflow-hidden">
                                    <picture>
                                        <source
                                            type="image/avif"
                                            srcSet={avifSrcSet}
                                            sizes="100vw"
                                        />
                                        <source
                                            type="image/webp"
                                            srcSet={webpSrcSet}
                                            sizes="100vw"
                                        />
                                        <img
                                            src={fallbackSrc}
                                            alt={slide.alt}
                                            width={1600}
                                            height={900}
                                            fetchPriority={isFirst ? 'high' : 'low'}
                                            loading={isFirst ? 'eager' : 'lazy'}
                                            decoding={isFirst ? 'sync' : 'async'}
                                            draggable={false}
                                            className={`w-full h-full object-cover ${slide.object_position} select-none`}
                                        />
                                    </picture>

                                    {/* Mobile Slide Counter & Badge over Top-Left of Clean Photo */}
                                    <div className="md:hidden absolute top-3 left-3 z-10 inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] bg-[#191B1B]/84 text-[#FAFAF8] border border-white/15 backdrop-blur-sm font-mono-tech text-[10px] uppercase tracking-[0.14em]">
                                        <span className="text-[var(--mm-copper-light)]">{slide.index}</span>
                                        <span aria-hidden="true" className="opacity-35">/</span>
                                        <span>{slide.badge}</span>
                                    </div>

                                    {/* Mobile Quick Price Pill on Bottom-Right of Photo */}
                                    <div className="md:hidden absolute bottom-3 right-3 z-10 px-2.5 py-1.5 rounded-[2px] bg-[#191B1B]/88 text-[#FAFAF8] border border-white/15 backdrop-blur-sm">
                                        <span className="block font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--mm-copper-light)]">
                                            Factory Direct
                                        </span>
                                        <span className="font-mono-tech text-xs font-medium">
                                            {formatInr(unitPrice)}
                                        </span>
                                    </div>

                                    {/* Desktop Directional Editorial Scrim — protects text contrast while leaving cabinet crisp & luminous */}
                                    <div
                                        aria-hidden="true"
                                        className="hidden md:block absolute inset-0 pointer-events-none"
                                        style={{
                                            background:
                                                'linear-gradient(104deg, rgba(19,21,21,0.90) 0%, rgba(19,21,21,0.72) 34%, rgba(19,21,21,0.18) 60%, rgba(19,21,21,0.06) 100%), linear-gradient(180deg, rgba(19,21,21,0.56) 0%, rgba(19,21,21,0) 22%, rgba(19,21,21,0) 70%, rgba(19,21,21,0.76) 100%)',
                                        }}
                                    />
                                </div>

                                {/* Editorial Content Overlay (Desktop) / Grounded Charcoal Architectural Panel (Mobile) */}
                                <div className="relative z-10 flex-1 flex flex-col justify-between md:min-h-[76svh] lg:min-h-[78svh] xl:min-h-[80svh] max-h-[760px] md:pt-[86px] md:pb-12">
                                    <div className="mm-container flex-1 flex flex-col justify-center py-5 sm:py-7 md:py-10 md:pl-14 xl:pl-16">
                                        <div className="max-w-xl lg:max-w-[35rem]">
                                            <div className="editorial-kicker-dark !text-[#E4A17B] mb-3.5 md:mb-5">
                                                <span>{slide.kicker}</span>
                                            </div>

                                            {isFirst ? (
                                                <h1 className="type-hero text-[#FAFAF8]">
                                                    {slide.headline}{' '}
                                                    <span className="italic font-normal text-[#F3F0E9] block sm:inline">
                                                        {slide.headline_emphasis}
                                                    </span>
                                                </h1>
                                            ) : (
                                                <h2 className="type-hero text-[#FAFAF8]">
                                                    {slide.headline}{' '}
                                                    <span className="italic font-normal text-[#F3F0E9] block sm:inline">
                                                        {slide.headline_emphasis}
                                                    </span>
                                                </h2>
                                            )}

                                            <p className="mt-4 md:mt-5 type-lead text-[#FAFAF8] max-w-[38ch]">
                                                {slide.subline}
                                            </p>

                                            {/* Primary Conversion CTAs */}
                                            <div className="mt-6 md:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                                                <Link
                                                    href={
                                                        model
                                                            ? `/products/${model.slug}`
                                                            : '/collection'
                                                    }
                                                    className="btn btn-ivory group py-3.5 px-6 sm:px-7"
                                                >
                                                    <span>
                                                        {isFirst
                                                            ? 'Explore the Collection'
                                                            : `Explore ${model?.name ?? 'Edition'}`}
                                                    </span>
                                                    <ArrowRight
                                                        className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-1"
                                                        aria-hidden="true"
                                                    />
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleQuoteSlide(
                                                            slide.model_slug,
                                                            slide.finish_slug
                                                        )
                                                    }
                                                    className="btn bg-[#191B1B]/72 hover:bg-[#191B1B] text-[#FAFAF8] border border-white/55 hover:border-white py-3.5 px-6 backdrop-blur-sm"
                                                >
                                                    <span>Request Factory Quote</span>
                                                    <ArrowUpRight
                                                        className="w-4 h-4 text-[var(--mm-copper-light)]"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Desktop Floating Architectural Spec Plate (Bottom-Right) */}
                                    {model && (
                                        <Link
                                            href={`/products/${model.slug}`}
                                            className="hidden lg:flex items-center gap-3.5 absolute right-14 xl:right-20 bottom-10 z-20 px-4 py-3 bg-[#191B1B]/88 hover:bg-[#191B1B] backdrop-blur-md border border-white/28 hover:border-[var(--mm-copper-light)] rounded-[2px] text-[#FAFAF8] no-underline group transition-colors shadow-xl"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="w-7 h-7 rounded-full border border-white/30 overflow-hidden grid grid-cols-2 shrink-0"
                                            >
                                                <span
                                                    style={{
                                                        backgroundColor:
                                                            finish?.frame_hex ?? '#F2F1ED',
                                                    }}
                                                />
                                                <span
                                                    style={{
                                                        backgroundColor:
                                                            finish?.door_hex ?? '#414946',
                                                    }}
                                                />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-sm font-medium text-[#FAFAF8] flex items-center gap-2">
                                                    <span>{model.name}</span>
                                                    <span className="opacity-45">·</span>
                                                    <span className="font-mono-tech text-xs text-[var(--mm-copper-light)]">
                                                        {formatInr(unitPrice)}
                                                    </span>
                                                </div>
                                                <div className="font-mono-tech text-[10px] text-[#E6E5E0]">
                                                    {model.pair_capacity} Pairs · {model.depth_mm} mm Depth
                                                </div>
                                            </div>
                                            <ArrowRight
                                                className="w-4 h-4 text-[var(--mm-copper-light)] transition-transform duration-200 group-hover:translate-x-1 shrink-0"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Visually Hidden Polite Live Region for Settled Slide Announcements */}
                <p className="visually-hidden" role="status" aria-live="polite">
                    {announcement}
                </p>
            </div>

            {/* Bottom Carousel Controls, Direct Markers & Architectural Trust Strip */}
            <div className="relative z-20 border-t border-[rgba(243,240,233,0.14)] bg-[#151717]">
                <div className="mm-container py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                    {/* Direct Slide Navigation Markers */}
                    <nav
                        aria-label="Choose a showcase slide"
                        className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 lg:pb-0 scrollbar-none"
                    >
                        {slides.map((slide, idx) => {
                            const isActive = idx === activeIdx;
                            return (
                                <button
                                    key={slide.id}
                                    type="button"
                                    data-testid={`hero-marker-${idx}`}
                                    aria-label={`Go to slide ${idx + 1}: ${slide.short_label}`}
                                    aria-current={isActive ? 'true' : undefined}
                                    onClick={() => goToSlideMarker(idx)}
                                    className={`relative group flex items-center gap-2 px-3 py-2 min-h-[38px] rounded-[2px] border text-left transition-all shrink-0 cursor-pointer overflow-hidden ${
                                        isActive
                                            ? 'bg-[#252727] border-[var(--mm-copper-light)] text-[#FAFAF8]'
                                            : 'bg-[#1D1F1F] border-white/25 text-[#E4E3DE] hover:text-[#FAFAF8] hover:border-white/55'
                                    }`}
                                >
                                    <span
                                        className={`font-mono-tech text-[10px] tracking-[0.14em] ${
                                            isActive
                                                ? 'text-[var(--mm-copper-light)] font-semibold'
                                                : 'text-[#C9CBC7]'
                                        }`}
                                    >
                                        {slide.index}
                                    </span>
                                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] whitespace-nowrap">
                                        {slide.short_label}
                                    </span>

                                    {/* Non-color-only active affordance: bottom progress/accent rail */}
                                    {isActive && (
                                        <span
                                            key={progressKey}
                                            aria-hidden="true"
                                            className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--mm-copper-light)] origin-left ${
                                                isAutoplayActive ? 'mm-carousel-progress-fill' : ''
                                            }`}
                                            style={
                                                isAutoplayActive
                                                    ? ({
                                                          '--carousel-duration': `${AUTOPLAY_INTERVAL_MS}ms`,
                                                      } as React.CSSProperties)
                                                    : undefined
                                            }
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Mobile Prev/Next + Autoplay Pause/Play + Slide Counter */}
                    <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
                        <div className="flex items-center gap-1.5 md:hidden">
                            <button
                                type="button"
                                aria-label="Previous slide"
                                onClick={() => stepBy(-1, true)}
                                className="w-10 h-10 rounded-[2px] bg-[#252727] border border-white/18 text-[#FAFAF8] inline-flex items-center justify-center cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next slide"
                                onClick={() => stepBy(1, true)}
                                className="w-10 h-10 rounded-[2px] bg-[#252727] border border-white/18 text-[#FAFAF8] inline-flex items-center justify-center cursor-pointer"
                            >
                                <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="font-mono-tech text-[11px] tracking-[0.16em] text-[#A8AAA7]"
                            >
                                <strong className="text-[#FAFAF8]">0{activeIdx + 1}</strong> / 0
                                {slideCount}
                            </span>

                            {!reducedMotion && (
                                <button
                                    type="button"
                                    data-testid="hero-carousel-autoplay-toggle"
                                    onClick={() => setUserPaused((p) => !p)}
                                    aria-pressed={userPaused}
                                    aria-label={
                                        userPaused
                                            ? 'Play automatic slide rotation'
                                            : 'Pause automatic slide rotation'
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-[2px] border border-white/18 bg-[#252727]/80 hover:border-[var(--mm-copper-light)] text-[#FAFAF8] font-mono-tech text-[10px] uppercase tracking-[0.12em] cursor-pointer transition-colors"
                                >
                                    {userPaused ? (
                                        <Play className="w-3 h-3 text-[var(--mm-copper-light)]" aria-hidden="true" />
                                    ) : (
                                        <Pause className="w-3 h-3 text-[var(--mm-copper-light)]" aria-hidden="true" />
                                    )}
                                    <span>{userPaused ? 'Play' : 'Pause'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Verified Engineering & Mumbai Factory Credentials Strip */}
                <div className="border-t border-[rgba(243,240,233,0.09)] bg-[#191B1B]">
                    <div className="mm-container py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono-tech text-[10px] sm:text-[10.5px] uppercase tracking-[0.13em]">
                        <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 m-0">
                            <div className="flex items-center gap-1.5">
                                <dt className="text-[var(--mm-copper-light)]">Depth</dt>
                                <dd className="text-[#FAFAF8]">152 mm (6 in)</dd>
                            </div>
                            <span className="hidden sm:inline text-white/20" aria-hidden="true">/</span>
                            <div className="flex items-center gap-1.5">
                                <dt className="text-[var(--mm-copper-light)]">Steel</dt>
                                <dd className="text-[#FAFAF8]">0.8 mm CRCA</dd>
                            </div>
                            <span className="hidden md:inline text-white/20" aria-hidden="true">/</span>
                            <div className="hidden md:flex items-center gap-1.5">
                                <dt className="text-[var(--mm-copper-light)]">Finish</dt>
                                <dd className="text-[#FAFAF8]">200 °C Powder Coat</dd>
                            </div>
                            <span className="hidden lg:inline text-white/20" aria-hidden="true">/</span>
                            <div className="hidden lg:flex items-center gap-1.5">
                                <dt className="text-[var(--mm-copper-light)]">Dispatch</dt>
                                <dd className="text-[#FAFAF8]">48h Mumbai Factory</dd>
                            </div>
                        </dl>

                        <div className="flex items-center gap-1.5 text-[#D4D3CE]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[var(--mm-copper-light)] shrink-0" aria-hidden="true" />
                            <span>
                                {factory.rating?.score ?? '5.0'} ★ · {factory.rating?.count ?? '420+'}{' '}
                                Verified Homes
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
