import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowRight, ArrowUpRight, Box, Check } from 'lucide-react';
import type {
    ProductFinish,
    ProductModel,
    SequenceManifest,
    StoryChapter,
} from '@/types/metalmagic';
import {
    clamp,
    computeBandK,
    computeFrameDarkness,
    computeFrameDrawGeometry,
    computePortraitFocalX,
    drawOverscanCoverFrame,
    formatFrameNumber,
    mapProgressToFrame,
    smoothstep,
    VARIANT_FRAMES,
    type FrameDrawGeometry,
} from '@/lib/sequenceEngine';
import type { NavSectionTheme } from '@/components/RevealSection';
import { SplitTextBand } from '@/components/SplitTextBand';
import { LouverIcon } from '@/components/LouverMotif';
import { useMotionContext } from '@/components/LenisProvider';
import { MobileTabletHero } from '@/components/MobileTabletHero';

type HeroMode = 'desktop' | 'mobile-tablet' | 'static';

interface CanvasSequenceHeroProps {
    chapters: StoryChapter[];
    models: ProductModel[];
    finishes: ProductFinish[];
    sequenceManifest: SequenceManifest;
    onThemeDarknessChange?: (darkness: number) => void;
    onSelectVariant: (modelSlug: string, finishSlug: string) => void;
    onStage1Ready?: () => void;
    selectedModelSlug: string;
    selectedFinishSlug: string;
}

const CHAPTER_SHORT_LABELS = [
    'Arrival',
    'Profile',
    'Tilt Action',
    'Steel CAD',
    'Cam Lock',
    'Airflow',
    'Lineup',
];

function getSaveDataEnabled(): boolean {
    if (typeof navigator === 'undefined') return false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    return Boolean(nav.connection?.saveData);
}

const HERO_MEDIA_QUERIES = {
    reducedMotion: '(prefers-reduced-motion: reduce)',
    landscapeCoarseShort: '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
    compactViewport: '(max-width: 1024px)',
    portraitCoarse: '(orientation: portrait) and (pointer: coarse)',
} as const;

function parseVariantLabel(label: string): { title: string; subtitle: string } {
    const parts = label.split('·').map((s) => s.trim());
    if (parts.length >= 2) {
        return { title: parts[0], subtitle: parts.slice(1).join(' · ') };
    }
    return { title: label, subtitle: 'Steel Cabinet' };
}

function computeInitialHeroMode(): HeroMode {
    if (typeof window === 'undefined') return 'desktop';
    const saveData = getSaveDataEnabled();
    if (
        window.matchMedia(HERO_MEDIA_QUERIES.compactViewport).matches ||
        window.matchMedia(HERO_MEDIA_QUERIES.portraitCoarse).matches
    ) {
        return 'mobile-tablet';
    }
    if (
        window.matchMedia(HERO_MEDIA_QUERIES.reducedMotion).matches ||
        window.matchMedia(HERO_MEDIA_QUERIES.landscapeCoarseShort).matches ||
        saveData
    ) {
        return 'static';
    }
    return 'desktop';
}

export const CanvasSequenceHero: React.FC<CanvasSequenceHeroProps> = ({
    chapters,
    models,
    finishes,
    sequenceManifest,
    onThemeDarknessChange,
    onSelectVariant,
    onStage1Ready,
    selectedModelSlug,
    selectedFinishSlug,
}) => {
    const { scrollToTarget } = useMotionContext();

    const stageRef = useRef<HTMLElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const bandRefs = useRef<(HTMLDivElement | null)[]>([]);
    const baseScrimRef = useRef<HTMLDivElement | null>(null);
    const foyerScrimRef = useRef<HTMLDivElement | null>(null);

    const [heroMode, setHeroMode] = useState<HeroMode>(computeInitialHeroMode);
    const [sequenceFailed, setSequenceFailed] = useState<boolean>(false);
    const [stage1Ready, setStage1Ready] = useState<boolean>(false);
    const [loadProgress, setLoadProgress] = useState<number>(0);
    const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
    const [frameReadout, setFrameReadout] = useState<string>('001');
    const [pinnedVariantFrame, setPinnedVariantFrame] = useState<number | null>(null);
    const [activeVariantIdx, setActiveVariantIdx] = useState<number>(4);
    const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1440, h: 900 });
    const [barDarkPolarity, setBarDarkPolarity] = useState<boolean>(true);

    // Measure sticky viewport in CSS pixels so SVG overlays share exact 1:1 coordinate geometry with <canvas>
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const measure = () => {
            const canvas = canvasRef.current;
            if (canvas) {
                const rect = canvas.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    setStageSize({ w: rect.width, h: rect.height });
                    return;
                }
            }
            setStageSize({ w: window.innerWidth, h: window.innerHeight });
        };
        measure();
        window.addEventListener('resize', measure, { passive: true });
        return () => window.removeEventListener('resize', measure);
    }, [heroMode]);

    const band4Geom: FrameDrawGeometry = useMemo(
        () => computeFrameDrawGeometry(1440, 810, stageSize.w, stageSize.h, 0.48, false, 162),
        [stageSize.h, stageSize.w]
    );
    const band5Geom: FrameDrawGeometry = useMemo(
        () => computeFrameDrawGeometry(1440, 810, stageSize.w, stageSize.h, 0.50, false, 215),
        [stageSize.h, stageSize.w]
    );

    // Mutable hot-path refs
    const blobsRef = useRef<Map<number, Blob>>(new Map());
    const bitmapsRef = useRef<Map<number, ImageBitmap>>(new Map());
    const decodingRef = useRef<Set<number>>(new Set());
    const posterImgRef = useRef<HTMLImageElement | null>(null);
    const targetProgressRef = useRef<number>(0);
    const shownProgressRef = useRef<number>(0);
    const loadKRef = useRef<number>(1);
    const lastTickRef = useRef<number>(0);
    const rafIdRef = useRef<number | null>(null);
    const isHeroIntersectingRef = useRef<boolean>(true);
    const prevBandKsRef = useRef<number[]>(chapters.map((_, i) => (i === 0 ? 1 : 0)));
    const prevDarknessRef = useRef<number>(0);
    const prevNavThemeRef = useRef<NavSectionTheme>(
        heroMode === 'mobile-tablet' ? 'ivory' : 'hero-dark'
    );
    const lastHudWriteRef = useRef<number>(0);
    const lastFrameStringRef = useRef<string>('001');
    const activeChapterRef = useRef<number>(0);
    const pinnedVariantRef = useRef<number | null>(null);

    const crossfadeRef = useRef<{
        fromFrame: number;
        toFrame: number;
        startMs: number;
        durationMs: number;
        active: boolean;
    }>({
        fromFrame: 295,
        toFrame: 300,
        startMs: 0,
        durationMs: 180,
        active: false,
    });
    const lastDrawnFrameRef = useRef<number>(1);

    const syncStageNavTheme = useCallback((nextTheme: NavSectionTheme) => {
        if (prevNavThemeRef.current === nextTheme) return;
        prevNavThemeRef.current = nextTheme;
        if (stageRef.current) {
            stageRef.current.setAttribute('data-nav-theme', nextTheme);
        }
        window.dispatchEvent(new Event('mm:nav-theme-sync'));
    }, []);

    useEffect(() => {
        pinnedVariantRef.current = pinnedVariantFrame;
    }, [pinnedVariantFrame]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const mqlReduced = window.matchMedia(HERO_MEDIA_QUERIES.reducedMotion);
        const mqlLandscapeShort = window.matchMedia(HERO_MEDIA_QUERIES.landscapeCoarseShort);
        const mqlCompact = window.matchMedia(HERO_MEDIA_QUERIES.compactViewport);
        const mqlPortraitCoarse = window.matchMedia(HERO_MEDIA_QUERIES.portraitCoarse);

        const list = [
            mqlReduced,
            mqlLandscapeShort,
            mqlCompact,
            mqlPortraitCoarse,
        ];

        const applyHeroMode = () => {
            const saveData = getSaveDataEnabled();
            if (mqlCompact.matches || mqlPortraitCoarse.matches) {
                setHeroMode('mobile-tablet');
                onStage1Ready?.();
                return;
            }
            if (mqlReduced.matches || mqlLandscapeShort.matches || saveData || sequenceFailed) {
                setHeroMode('static');
                onStage1Ready?.();
                return;
            }
            setHeroMode('desktop');
        };

        applyHeroMode();
        list.forEach((mql) => mql.addEventListener('change', applyHeroMode));
        return () => {
            list.forEach((mql) => mql.removeEventListener('change', applyHeroMode));
        };
    }, [onStage1Ready, sequenceFailed]);

    // Sync initial nav theme whenever heroMode switches (always notify header cleanly)
    useEffect(() => {
        const nextTheme: NavSectionTheme = heroMode === 'mobile-tablet' ? 'ivory' : 'hero-dark';
        prevNavThemeRef.current = nextTheme;
        if (stageRef.current) {
            stageRef.current.setAttribute('data-nav-theme', nextTheme);
        }
        window.dispatchEvent(new Event('mm:nav-theme-sync'));
    }, [heroMode]);

    const activeTier = useMemo(() => {
        if (typeof window === 'undefined') return sequenceManifest.tiers.desktop;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const effectiveW = window.innerWidth * dpr;
        if (effectiveW > 2200) return sequenceManifest.tiers.desktop;
        if (effectiveW >= 1000) return sequenceManifest.tiers.tablet;
        return sequenceManifest.tiers.mobile;
    }, [sequenceManifest, heroMode]);

    const getDecodeDimensions = useCallback(() => {
        if (typeof window === 'undefined') return { w: 1920, h: 1080 };
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.min(2560, Math.max(1280, Math.round(window.innerWidth * dpr)));
        const h = Math.round((w * 9) / 16);
        return { w, h };
    }, []);

    const decodeBlobToLru = useCallback(
        async (frameNum: number): Promise<boolean> => {
            if (bitmapsRef.current.has(frameNum) || decodingRef.current.has(frameNum)) {
                return bitmapsRef.current.has(frameNum);
            }
            // Prevent decoder thread saturation while fast-scrolling
            if (decodingRef.current.size >= 3) return false;
            const blob = blobsRef.current.get(frameNum);
            if (!blob) return false;

            decodingRef.current.add(frameNum);
            try {
                const { w, h } = getDecodeDimensions();
                const bitmap = await createImageBitmap(blob, {
                    resizeWidth: w,
                    resizeHeight: h,
                    resizeQuality: 'medium',
                });
                // Guard if loader cleared blobs while decoding
                if (!blobsRef.current.has(frameNum)) {
                    bitmap.close();
                    return false;
                }
                const map = bitmapsRef.current;
                map.set(frameNum, bitmap);

                // Evict oldest non-variant frames beyond LRU budget (smooth scrubbing + safe VRAM)
                const MAX_BITMAPS = 120;
                if (map.size > MAX_BITMAPS) {
                    for (const [key, bmp] of map.entries()) {
                        if (map.size <= MAX_BITMAPS) break;
                        if (key === frameNum || VARIANT_FRAMES.includes(key as (typeof VARIANT_FRAMES)[number])) {
                            continue;
                        }
                        bmp.close();
                        map.delete(key);
                    }
                }
                return true;
            } catch {
                return false;
            } finally {
                decodingRef.current.delete(frameNum);
            }
        },
        [getDecodeDimensions]
    );

    const getBestAvailableBitmap = useCallback(
        (desiredFrame: number): ImageBitmap | null => {
            const map = bitmapsRef.current;
            const exact = map.get(desiredFrame);
            if (exact) {
                // Touch LRU
                map.delete(desiredFrame);
                map.set(desiredFrame, exact);
                return exact;
            }

            // Trigger async decode of desired frame from in-memory blob
            if (blobsRef.current.has(desiredFrame)) {
                void decodeBlobToLru(desiredFrame).then((ok) => {
                    if (ok) kickRenderLoopRef.current();
                });
            }

            for (let offset = 1; offset <= 300; offset++) {
                const down = map.get(desiredFrame - offset);
                if (down) return down;
                const up = map.get(desiredFrame + offset);
                if (up) return up;
            }
            return null;
        },
        [decodeBlobToLru]
    );

    const kickRenderLoopRef = useRef<() => void>(() => {});
    const lastPaintedKeyRef = useRef<string>('');

    const renderCanvasFrame = useCallback(
        (frameIndex: number, nowMs: number) => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d', { alpha: false });
            if (!ctx) return;

            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const targetW = Math.max(1, Math.round(rect.width * dpr));
            const targetH = Math.max(1, Math.round(rect.height * dpr));

            const resized = canvas.width !== targetW || canvas.height !== targetH;
            if (resized) {
                canvas.width = targetW;
                canvas.height = targetH;
            }

            const isPortrait = false;
            const focalX = computePortraitFocalX(frameIndex);

            if (
                frameIndex >= 291 &&
                lastDrawnFrameRef.current !== frameIndex &&
                lastDrawnFrameRef.current >= 290
            ) {
                crossfadeRef.current = {
                    fromFrame: lastDrawnFrameRef.current,
                    toFrame: frameIndex,
                    startMs: nowMs,
                    durationMs: 180,
                    active: true,
                };
            }
            lastDrawnFrameRef.current = frameIndex;

            const cf = crossfadeRef.current;
            if (cf.active) {
                lastPaintedKeyRef.current = '';
                const elapsed = nowMs - cf.startMs;
                const t = clamp(elapsed / cf.durationMs, 0, 1);
                const fromBmp = getBestAvailableBitmap(cf.fromFrame) ?? posterImgRef.current;
                const toBmp = getBestAvailableBitmap(cf.toFrame) ?? posterImgRef.current;

                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, targetW, targetH);

                if (fromBmp) {
                    drawOverscanCoverFrame(
                        ctx,
                        fromBmp,
                        targetW,
                        targetH,
                        focalX,
                        isPortrait,
                        1,
                        cf.fromFrame
                    );
                }
                if (toBmp) {
                    drawOverscanCoverFrame(
                        ctx,
                        toBmp,
                        targetW,
                        targetH,
                        focalX,
                        isPortrait,
                        t,
                        cf.toFrame
                    );
                }
                if (t >= 1) {
                    cf.active = false;
                }
                return;
            }

            const hasExact = bitmapsRef.current.has(frameIndex);
            const paintKey = `${frameIndex}:${hasExact ? 1 : 0}:${targetW}x${targetH}`;
            if (!resized && paintKey === lastPaintedKeyRef.current) {
                return;
            }

            const bmp = getBestAvailableBitmap(frameIndex) ?? posterImgRef.current;
            // Gently pre-decode ±2 neighbor frames without saturating decoder
            for (let delta = 1; delta <= 2; delta++) {
                const nextF = frameIndex + delta;
                const prevF = frameIndex - delta;
                if (nextF <= 300 && blobsRef.current.has(nextF) && !bitmapsRef.current.has(nextF)) {
                    void decodeBlobToLru(nextF);
                }
                if (prevF >= 1 && blobsRef.current.has(prevF) && !bitmapsRef.current.has(prevF)) {
                    void decodeBlobToLru(prevF);
                }
            }
            if (!bmp) return;

            lastPaintedKeyRef.current = paintKey;
            ctx.fillStyle = frameIndex >= 200 && frameIndex <= 238 ? '#191B1B' : '#FFFFFF';
            ctx.fillRect(0, 0, targetW, targetH);
            drawOverscanCoverFrame(
                ctx,
                bmp,
                targetW,
                targetH,
                focalX,
                isPortrait,
                1,
                frameIndex
            );
        },
        [decodeBlobToLru, getBestAvailableBitmap, heroMode]
    );

    const applyVisualState = useCallback(
        (p: number, nowMs: number) => {
            const mapped = mapProgressToFrame(p, pinnedVariantRef.current);
            renderCanvasFrame(mapped.frame, nowMs);

            // Smoothly fade the sculpted Band 1 foyer scrim away as frames 16..26 dissolve into bright white studio
            const foyerScrimOpacity = 1 - smoothstep(16, 26, mapped.frame);
            if (foyerScrimRef.current) {
                foyerScrimRef.current.style.opacity = foyerScrimOpacity.toFixed(3);
            }

            // Smoothly activate dark macro wash during frames 195..245
            const darkness = computeFrameDarkness(mapped.frame);
            if (
                Math.abs(darkness - prevDarknessRef.current) > 0.015 ||
                darkness === 0 ||
                darkness === 1
            ) {
                prevDarknessRef.current = darkness;
                document.documentElement.style.setProperty('--theme-dark', darkness.toFixed(3));
                if (baseScrimRef.current) {
                    baseScrimRef.current.style.opacity = (darkness * 0.92).toFixed(3);
                }
                onThemeDarknessChange?.(darkness);
            }

            // Frame-aware adaptive header & bottom rail polarity (Desktop)
            if (heroMode === 'desktop') {
                const nextTheme: NavSectionTheme =
                    mapped.frame <= 24
                        ? 'hero-dark'
                        : mapped.frame >= 196 && mapped.frame <= 244
                          ? 'dark'
                          : 'white';
                syncStageNavTheme(nextTheme);
                const nextBarDark = mapped.frame <= 24 || (mapped.frame >= 196 && mapped.frame <= 244);
                setBarDarkPolarity((prev) => (prev === nextBarDark ? prev : nextBarDark));
            } else if (heroMode === 'mobile-tablet') {
                syncStageNavTheme('ivory');
            }

            let strongestIdx = activeChapterRef.current;
            let strongestK = -1;

            chapters.forEach((chapter, idx) => {
                const newK = computeBandK(
                    p,
                    idx,
                    chapters.length,
                    chapter.scroll_start,
                    chapter.scroll_end,
                    loadKRef.current
                );
                if (newK > strongestK) {
                    strongestK = newK;
                    strongestIdx = idx;
                }

                const prevK = prevBandKsRef.current[idx] ?? 0;
                const bandEl = bandRefs.current[idx];
                if (
                    bandEl &&
                    (Math.abs(newK - prevK) > 0.008 ||
                        (newK === 0 && prevK !== 0) ||
                        (newK === 1 && prevK !== 1))
                ) {
                    prevBandKsRef.current[idx] = newK;
                    bandEl.style.setProperty('--k', newK.toFixed(3));
                    bandEl.setAttribute('data-active', newK > 0.35 ? 'true' : 'false');
                    if (idx === 0 || idx === chapters.length - 1) {
                        bandEl.setAttribute('data-interactive', newK > 0.45 ? 'true' : 'false');
                    }
                }
            });

            if (strongestIdx !== activeChapterRef.current) {
                activeChapterRef.current = strongestIdx;
                setActiveChapterIdx(strongestIdx);
            }

            if (mapped.isVariantZone && mapped.variantIndex >= 0) {
                setActiveVariantIdx((prev) =>
                    prev === mapped.variantIndex ? prev : mapped.variantIndex
                );
            }

            if (nowMs - lastHudWriteRef.current >= 90) {
                const formatted = formatFrameNumber(mapped.frame);
                if (formatted !== lastFrameStringRef.current) {
                    lastFrameStringRef.current = formatted;
                    setFrameReadout(formatted);
                }
                lastHudWriteRef.current = nowMs;
            }
        },
        [chapters, heroMode, onThemeDarknessChange, renderCanvasFrame, syncStageNavTheme]
    );

    const kickRenderLoop = useCallback(() => {
        if (rafIdRef.current !== null || heroMode !== 'desktop') return;

        const tick = (nowMs: number) => {
            if (!isHeroIntersectingRef.current) {
                rafIdRef.current = null;
                lastTickRef.current = 0;
                return;
            }

            const dt = Math.min(100, nowMs - (lastTickRef.current || nowMs));
            lastTickRef.current = nowMs;

            const target = targetProgressRef.current;
            let shown = shownProgressRef.current;
            const alpha = 1 - Math.pow(1 - 0.16, dt / 16.667);
            shown += (target - shown) * alpha;

            if (Math.abs(target - shown) < 0.0004) {
                shown = target;
            }

            shownProgressRef.current = shown;
            applyVisualState(shown, nowMs);

            const fullySettled =
                Math.abs(target - shown) < 0.0004 && !crossfadeRef.current.active;
            if (fullySettled) {
                rafIdRef.current = null;
                lastTickRef.current = 0;
            } else {
                rafIdRef.current = window.requestAnimationFrame(tick);
            }
        };

        rafIdRef.current = window.requestAnimationFrame(tick);
    }, [applyVisualState, heroMode]);

    useEffect(() => {
        kickRenderLoopRef.current = kickRenderLoop;
    }, [kickRenderLoop]);

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                const inView = Boolean(entry?.isIntersecting);
                isHeroIntersectingRef.current = inView;
                if (inView && heroMode === 'desktop') {
                    kickRenderLoop();
                } else if (!inView) {
                    onThemeDarknessChange?.(0);
                }
            },
            { threshold: 0 }
        );

        observer.observe(stage);
        return () => observer.disconnect();
    }, [heroMode, kickRenderLoop, onThemeDarknessChange]);

    useEffect(() => {
        if (heroMode !== 'desktop') {
            onThemeDarknessChange?.(0);
            return;
        }

        const updateFromScroll = () => {
            const stage = stageRef.current;
            if (!stage) return;
            const rect = stage.getBoundingClientRect();
            const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
            const rawP = clamp(-rect.top / scrollable, 0, 1);

            if (rawP < 0.82 && pinnedVariantRef.current !== null) {
                pinnedVariantRef.current = null;
                setPinnedVariantFrame(null);
            }

            targetProgressRef.current = rawP;
            kickRenderLoop();
        };

        updateFromScroll();
        applyVisualState(targetProgressRef.current, performance.now());

        window.addEventListener('scroll', updateFromScroll, { passive: true });
        window.addEventListener('resize', updateFromScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', updateFromScroll);
            window.removeEventListener('resize', updateFromScroll);
            if (rafIdRef.current !== null) {
                window.cancelAnimationFrame(rafIdRef.current);
                rafIdRef.current = null;
            }
        };
    }, [applyVisualState, heroMode, kickRenderLoop, onThemeDarknessChange]);

    // Progressive 2-stage 300-frame bitmap loader
    useEffect(() => {
        if (heroMode !== 'desktop') return;

        const controller = new AbortController();
        const { signal } = controller;
        const totalFrames = sequenceManifest.frame_count;
        let cancelled = false;
        let watchdogTimer: number | null = null;
        let decodedCount = 0;
        let failedCount = 0;

        blobsRef.current.clear();
        bitmapsRef.current.forEach((bmp) => bmp.close());
        bitmapsRef.current.clear();
        decodingRef.current.clear();
        setStage1Ready(false);
        setLoadProgress(0);

        const resetWatchdog = () => {
            if (watchdogTimer !== null) window.clearTimeout(watchdogTimer);
            watchdogTimer = window.setTimeout(() => {
                if (!cancelled && decodedCount < 10) {
                    controller.abort();
                    setSequenceFailed(true);
                    onStage1Ready?.();
                }
            }, 20000);
        };

        resetWatchdog();

        const stage1Set = new Set<number>();
        for (let f = 1; f <= Math.min(24, totalFrames); f++) stage1Set.add(f);
        for (let f = 36; f <= totalFrames; f += 12) stage1Set.add(f);
        VARIANT_FRAMES.forEach((f) => stage1Set.add(f));

        const stage1Queue = Array.from(stage1Set).sort((a, b) => a - b);
        const stage2Queue: number[] = [];
        for (let f = 1; f <= totalFrames; f++) {
            if (!stage1Set.has(f)) stage2Queue.push(f);
        }

        const buildUrl = (frameNum: number) =>
            activeTier.pattern.replace('{index}', formatFrameNumber(frameNum));

        const loadFrame = async (frameNum: number, decodeImmediately: boolean): Promise<boolean> => {
            try {
                const response = await fetch(buildUrl(frameNum), {
                    signal,
                    credentials: 'same-origin',
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const blob = await response.blob();
                if (cancelled) return false;
                blobsRef.current.set(frameNum, blob);
                if (decodeImmediately) {
                    await decodeBlobToLru(frameNum);
                }
                decodedCount++;
                resetWatchdog();
                return true;
            } catch {
                failedCount++;
                return false;
            }
        };

        const runPool = async (
            queue: number[],
            decodeImmediately: boolean,
            onStep?: () => void
        ) => {
            let cursor = 0;
            const concurrency = 6;

            const worker = async () => {
                while (!cancelled && cursor < queue.length) {
                    const frameNum = queue[cursor++];
                    await loadFrame(frameNum, decodeImmediately);
                    onStep?.();
                }
            };

            await Promise.all(
                Array.from({ length: Math.min(concurrency, queue.length) }, () => worker())
            );
        };

        (async () => {
            let stage1Done = 0;
            await runPool(stage1Queue, true, () => {
                if (cancelled) return;
                stage1Done++;
                const ratio = clamp(stage1Done / stage1Queue.length, 0, 1);
                setLoadProgress(ratio);

                if (stage1Done === 1 || stage1Done % 8 === 0 || stage1Done === stage1Queue.length) {
                    kickRenderLoop();
                }
            });

            if (cancelled) return;

            if (decodedCount < Math.min(6, stage1Queue.length) && failedCount >= stage1Queue.length - 4) {
                if (watchdogTimer !== null) window.clearTimeout(watchdogTimer);
                setSequenceFailed(true);
                onStage1Ready?.();
                return;
            }

            setStage1Ready(true);
            setLoadProgress(1);
            onStage1Ready?.();
            kickRenderLoop();

            // Stage 2: fetch remaining 4K blobs into memory; LRU decodes on-demand around scroll
            await runPool(stage2Queue, false, () => {
                if (!cancelled && decodedCount % 25 === 0) {
                    kickRenderLoop();
                }
            });

            if (watchdogTimer !== null) window.clearTimeout(watchdogTimer);
        })();

        return () => {
            cancelled = true;
            controller.abort();
            if (watchdogTimer !== null) window.clearTimeout(watchdogTimer);
            blobsRef.current.clear();
            bitmapsRef.current.forEach((bmp) => bmp.close());
            bitmapsRef.current.clear();
            decodingRef.current.clear();
        };
    }, [activeTier, decodeBlobToLru, heroMode, kickRenderLoop, onStage1Ready, sequenceManifest.frame_count]);

    const handleVariantPillClick = useCallback(
        (frame: number, modelSlug: string, finishSlug: string, idx: number) => {
            setPinnedVariantFrame(frame);
            pinnedVariantRef.current = frame;
            setActiveVariantIdx(idx);
            onSelectVariant(modelSlug, finishSlug);

            crossfadeRef.current = {
                fromFrame: lastDrawnFrameRef.current,
                toFrame: frame,
                startMs: performance.now(),
                durationMs: 180,
                active: true,
            };
            kickRenderLoop();
        },
        [kickRenderLoop, onSelectVariant]
    );

    const scrollToChapter = useCallback(
        (chapterIdx: number) => {
            const stage = stageRef.current;
            const ch = chapters[chapterIdx];
            if (!stage || !ch) return;
            const stageTop = stage.getBoundingClientRect().top + window.scrollY;
            const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
            const targetP =
                chapterIdx === 0
                    ? 0
                    : chapterIdx === chapters.length - 1
                      ? 0.96
                      : (ch.scroll_start + ch.scroll_end) * 0.5;
            scrollToTarget(stageTop + scrollable * targetP, { offset: 0 });
        },
        [chapters, scrollToTarget]
    );

    const handleStepIntoStory = useCallback(() => {
        scrollToChapter(1);
    }, [scrollToChapter]);


    // =========================================================================
    // STATIC HERO MODE (Reduced Motion / Save-Data / Landscape Short)
    // =========================================================================
    if (heroMode === 'static') {
        return (
            <section
                ref={stageRef}
                data-hero-mode="static"
                data-nav-theme="hero-dark"
                aria-label="Metal Magic India product overview"
                className="hero-stage relative bg-[#191B1B] text-[#FAFAF8]"
            >
                <div className="hero-sticky relative flex items-center min-h-[100svh] pt-28 pb-16">
                    <picture className="absolute inset-0 w-full h-full pointer-events-none select-none">
                        <source srcSet={sequenceManifest.poster_avif} type="image/avif" />
                        <img
                            src={sequenceManifest.poster_webp}
                            alt="Metal Magic India 3-shelf powder-coated steel shoe rack mounted flush against a Mumbai apartment foyer wall"
                            width={sequenceManifest.poster_width}
                            height={sequenceManifest.poster_height}
                            fetchPriority="high"
                            decoding="sync"
                            className="w-full h-full object-cover object-bottom"
                        />
                    </picture>

                    <div aria-hidden="true" className="hero-foyer-scrim" />

                    <div className="mm-container relative z-10">
                        <div className="max-w-[36rem]">
                            <div className="editorial-kicker-dark !text-[#E4A17B] mb-5">
                                <span>Mumbai · Wall-Mounted Steel Architecture</span>
                            </div>

                            <h1 className="type-hero text-[#FAFAF8]">
                                Make Room for{' '}
                                <span className="italic font-normal text-[#F3F0E9]">
                                    Better Living.
                                </span>
                            </h1>

                            <p className="mt-6 type-lead text-[#F3F0E9]/88 max-w-[44ch]">
                                Thoughtfully engineered wall-mounted steel storage that brings
                                order, elegance and valuable space back to your home.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                <a
                                    href="#collection"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        scrollToTarget('#collection');
                                    }}
                                    className="btn btn-ivory group py-3.5 px-7"
                                >
                                    <span>Explore the Collection</span>
                                    <ArrowRight
                                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </a>
                                <a
                                    href="#configurator"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        scrollToTarget('#configurator');
                                    }}
                                    className="btn btn-ghost-dark py-3.5 px-6"
                                >
                                    <Box
                                        className="w-4 h-4 text-[var(--mm-copper-light)]"
                                        aria-hidden="true"
                                    />
                                    <span>Inspect in 3D Studio</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    // =========================================================================
    // DEDICATED MOBILE & TABLET VIEW (<= 1024px / Portrait Coarse)
    // =========================================================================
    if (heroMode === 'mobile-tablet') {
        return (
            <MobileTabletHero
                models={models}
                finishes={finishes}
                selectedModelSlug={selectedModelSlug}
                selectedFinishSlug={selectedFinishSlug}
                onSelectVariant={onSelectVariant}
            />
        );
    }

    // =========================================================================
    // DESKTOP 300-FRAME PINNED 3D SCROLLYTELLING STAGE
    // =========================================================================
    return (
        <section
            ref={stageRef}
            data-hero-mode="desktop"
            data-nav-theme="hero-dark"
            aria-label="Metal Magic India 3D scroll product showcase"
            className="hero-stage"
        >
            <div className="hero-sticky">
                {/* Instant LCP Poster Frame */}
                <picture className="absolute inset-0 w-full h-full pointer-events-none select-none z-[1]">
                    <source srcSet={sequenceManifest.poster_avif} type="image/avif" />
                    <img
                        ref={posterImgRef}
                        src={sequenceManifest.poster_webp}
                        alt="Metal Magic India wall-mounted powder-coated steel shoe rack in a Mumbai foyer"
                        width={sequenceManifest.poster_width}
                        height={sequenceManifest.poster_height}
                        fetchPriority="high"
                        decoding="sync"
                        className="w-full h-full object-cover object-bottom"
                    />
                </picture>

                {/* Live 300-Frame Scroll-Scrubbed Canvas */}
                <canvas
                    ref={canvasRef}
                    aria-hidden="true"
                    tabIndex={-1}
                    className="hero-canvas z-[2]"
                />

                {/* Band 1 Sculpted Editorial Foyer Scrim (fades smoothly to 0 as studio opens) */}
                <div ref={foyerScrimRef} aria-hidden="true" className="hero-foyer-scrim" />

                {/* Band 5 Dark Macro Linear Tonal Wash */}
                <div ref={baseScrimRef} aria-hidden="true" className="hero-base-scrim" />

                {/* 7 Choreographed Editorial Story Bands */}
                {chapters.map((chapter, idx) => {
                    const isDarkMacro = chapter.theme_polarity === 'dark_macro';
                    const isBand1 = chapter.chapter_number === 1;
                    const isBand4 = chapter.chapter_number === 4;
                    const isBand5 = chapter.chapter_number === 5;
                    const isBand7 = chapter.chapter_number === 7;

                    return (
                        <div
                            key={chapter.id}
                            ref={(el) => {
                                bandRefs.current[idx] = el;
                            }}
                            data-chapter={chapter.chapter_number}
                            data-polarity={chapter.theme_polarity}
                            data-active={idx === 0 ? 'true' : 'false'}
                            data-interactive={isBand1 ? 'true' : isBand7 ? 'false' : undefined}
                            className="story-band"
                            style={{ '--k': idx === 0 ? 1 : 0 } as React.CSSProperties}
                        >
                            {/* Coordinate-Locked Technical SVG Overlay: Band 4 (Exploded CAD Frame 162) */}
                            {isBand4 && (
                                <svg
                                    aria-hidden="true"
                                    data-testid="hero-band4-svg"
                                    viewBox={band4Geom.viewBox}
                                    preserveAspectRatio="none"
                                    style={{
                                        left: `${band4Geom.drawX}px`,
                                        top: `${band4Geom.drawY}px`,
                                        width: `${band4Geom.drawW}px`,
                                        height: `${band4Geom.drawH}px`,
                                    }}
                                    className="hidden md:block absolute pointer-events-none z-[1] overflow-visible"
                                >
                                    <g>
                                        <path
                                            d="M 552 209 L 488 136 L 245 136"
                                            fill="none"
                                            stroke="rgba(25, 27, 27, 0.65)"
                                            strokeWidth="1.2"
                                            className="blueprint-path"
                                            style={{ '--path-len': 345 } as React.CSSProperties}
                                        />
                                        <circle cx="552" cy="209" r="3.8" fill="#B9653D" />
                                        <circle
                                            cx="552"
                                            cy="209"
                                            r="7.5"
                                            fill="none"
                                            stroke="rgba(185, 101, 61, 0.42)"
                                            strokeWidth="1"
                                        />
                                        <text
                                            x="245"
                                            y="124"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="11.5"
                                            fontWeight="500"
                                            fill="#191B1B"
                                            letterSpacing="1.5"
                                        >
                                            REINFORCED PIVOT HARDWARE
                                        </text>
                                        <text
                                            x="245"
                                            y="153"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="9.5"
                                            fill="#4D5150"
                                            letterSpacing="1.1"
                                        >
                                            SYNCHRONIZED STEEL LINKAGE AXIS
                                        </text>
                                    </g>

                                    <g>
                                        <path
                                            d="M 1036 152 L 1098 106 L 1325 106"
                                            fill="none"
                                            stroke="rgba(25, 27, 27, 0.65)"
                                            strokeWidth="1.2"
                                            className="blueprint-path"
                                            style={{ '--path-len': 315 } as React.CSSProperties}
                                        />
                                        <circle cx="1036" cy="152" r="3.8" fill="#B9653D" />
                                        <circle
                                            cx="1036"
                                            cy="152"
                                            r="7.5"
                                            fill="none"
                                            stroke="rgba(185, 101, 61, 0.42)"
                                            strokeWidth="1"
                                        />
                                        <text
                                            x="1102"
                                            y="94"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="11.5"
                                            fontWeight="500"
                                            fill="#191B1B"
                                            letterSpacing="1.5"
                                        >
                                            0.8 MM CRCA STEEL SHELL
                                        </text>
                                        <text
                                            x="1102"
                                            y="123"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="9.5"
                                            fill="#4D5150"
                                            letterSpacing="1.1"
                                        >
                                            7-TANK PHOSPHATE · 200 °C COAT
                                        </text>
                                    </g>
                                </svg>
                            )}

                            {/* Coordinate-Locked Technical SVG Overlay: Band 5 (Macro Lock Frame 215) */}
                            {isBand5 && (
                                <svg
                                    aria-hidden="true"
                                    data-testid="hero-band5-svg"
                                    viewBox={band5Geom.viewBox}
                                    preserveAspectRatio="none"
                                    style={{
                                        left: `${band5Geom.drawX}px`,
                                        top: `${band5Geom.drawY}px`,
                                        width: `${band5Geom.drawW}px`,
                                        height: `${band5Geom.drawH}px`,
                                    }}
                                    className="hidden md:block absolute pointer-events-none z-[1] overflow-visible"
                                >
                                    <g>
                                        <path
                                            d="M 762 185 L 852 136 L 1168 136"
                                            fill="none"
                                            stroke="rgba(250, 250, 248, 0.58)"
                                            strokeWidth="1.2"
                                            className="blueprint-path"
                                            style={{ '--path-len': 420 } as React.CSSProperties}
                                        />
                                        <circle cx="762" cy="185" r="4" fill="#D38660" />
                                        <circle
                                            cx="762"
                                            cy="185"
                                            r="8"
                                            fill="none"
                                            stroke="rgba(211, 134, 96, 0.45)"
                                            strokeWidth="1"
                                        />
                                        <text
                                            x="858"
                                            y="124"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="11.5"
                                            fontWeight="500"
                                            fill="#FAFAF8"
                                            letterSpacing="1.6"
                                        >
                                            CHROME CAM LOCK · TWIN KEYS
                                        </text>
                                        <text
                                            x="858"
                                            y="153"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="9.5"
                                            fill="#A8AAA7"
                                            letterSpacing="1.1"
                                        >
                                            SINGLE TURN ENGAGES LINKED TIERS
                                        </text>
                                    </g>

                                    <g>
                                        <path
                                            d="M 1210 616 L 1138 548 L 870 548"
                                            fill="none"
                                            stroke="rgba(250, 250, 248, 0.58)"
                                            strokeWidth="1.2"
                                            className="blueprint-path"
                                            style={{ '--path-len': 375 } as React.CSSProperties}
                                        />
                                        <circle cx="1210" cy="616" r="4" fill="#D38660" />
                                        <circle
                                            cx="1210"
                                            cy="616"
                                            r="8"
                                            fill="none"
                                            stroke="rgba(211, 134, 96, 0.45)"
                                            strokeWidth="1"
                                        />
                                        <text
                                            x="870"
                                            y="536"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="11.5"
                                            fontWeight="500"
                                            fill="#FAFAF8"
                                            letterSpacing="1.6"
                                        >
                                            LASER-CUT X LOUVERS
                                        </text>
                                        <text
                                            x="870"
                                            y="565"
                                            fontFamily="IBM Plex Mono, monospace"
                                            fontSize="9.5"
                                            fill="#A8AAA7"
                                            letterSpacing="1.1"
                                        >
                                            NATURAL CROSS-VENTILATION
                                        </text>
                                    </g>
                                </svg>
                            )}

                            <div className="story-band-inner">
                                {isBand1 && (
                                    <div className="editorial-kicker-dark !text-[#E4A17B] mb-5">
                                        <span>Mumbai · Wall-Mounted Steel Architecture</span>
                                    </div>
                                )}

                                {!isBand1 && (
                                    <div
                                        className={`mb-3.5 ${
                                            isDarkMacro ? 'editorial-kicker-dark' : 'editorial-kicker'
                                        }`}
                                    >
                                        <span>
                                            0{chapter.chapter_number} · {chapter.kicker}
                                        </span>
                                    </div>
                                )}

                                <SplitTextBand
                                    text={chapter.headline}
                                    bandIndex={idx}
                                    entrance={chapter.entrance_type}
                                    as={idx === 0 ? 'h1' : 'h2'}
                                    className={
                                        isBand1 || isDarkMacro ? 'text-[#FAFAF8]' : 'text-[#191B1B]'
                                    }
                                />

                                <p
                                    className="story-subline story-subline-stage"
                                    style={{
                                        color: isBand1
                                            ? 'rgba(243, 240, 233, 0.88)'
                                            : isDarkMacro
                                              ? 'rgba(250, 250, 248, 0.84)'
                                              : 'var(--text-secondary)',
                                    }}
                                >
                                    {chapter.subline}
                                </p>

                                {isBand4 && (
                                    <div className="story-subline-stage mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E]">
                                        <span>7-Tank Phosphate</span>
                                        <span className="opacity-35">·</span>
                                        <span>200 °C Oven Cure</span>
                                    </div>
                                )}

                                {/* Band 1 Direct-in-Composition Editorial CTAs */}
                                {isBand1 && (
                                    <div className="story-actions-stage mt-8 flex flex-wrap items-center gap-3.5">
                                        <a
                                            href="#collection"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                scrollToTarget('#collection');
                                            }}
                                            className="btn btn-ivory group py-3.5 px-7"
                                        >
                                            <span>Explore the Collection</span>
                                            <ArrowRight
                                                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </a>
                                        <a
                                            href="#configurator"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                scrollToTarget('#configurator');
                                            }}
                                            className="btn btn-ghost-dark py-3.5 px-6 backdrop-blur-xs"
                                        >
                                            <Box
                                                className="w-4 h-4 text-[var(--mm-copper-light)]"
                                                aria-hidden="true"
                                            />
                                            <span>Inspect in 3D Studio</span>
                                        </a>
                                    </div>
                                )}

                                {/* Band 7 Architectural Finish/Tier Swatch Panel & Conversion CTAs */}
                                {isBand7 && (
                                    <div className="story-actions-stage mt-7 space-y-5">
                                        <div className="rounded-[2px] p-4 bg-[#FAFAF8]/96 border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#4D5150]">
                                                    Preview Finish &amp; Tier
                                                </span>
                                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#964D2B]">
                                                    Studio Plate
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                                {sequenceManifest.variants.map((variant, vIdx) => {
                                                    const isSelected =
                                                        pinnedVariantFrame !== null
                                                            ? variant.frame === pinnedVariantFrame
                                                            : vIdx === activeVariantIdx;

                                                    const matchedFinish = finishes.find(
                                                        (f) => f.slug === variant.finish_slug
                                                    );
                                                    const parsed = parseVariantLabel(variant.label);
                                                    const shortSub = parsed.subtitle.replace(
                                                        '5-Shelf Dual Lock',
                                                        '5-Shelf · Dual'
                                                    );

                                                    return (
                                                        <button
                                                            key={variant.frame}
                                                            type="button"
                                                            onClick={() =>
                                                                handleVariantPillClick(
                                                                    variant.frame,
                                                                    variant.model_slug,
                                                                    variant.finish_slug,
                                                                    vIdx
                                                                )
                                                            }
                                                            aria-pressed={isSelected}
                                                            className={`group relative flex items-center gap-2.5 px-3 py-2.5 rounded-[2px] text-left border transition-colors cursor-pointer ${
                                                                isSelected
                                                                    ? 'bg-[#191B1B] border-[#191B1B] text-[#FAFAF8]'
                                                                    : 'bg-white border-[var(--border-subtle)] hover:border-[#191B1B] text-[#191B1B]'
                                                            }`}
                                                        >
                                                            <span
                                                                aria-hidden="true"
                                                                className="w-6 h-6 rounded-full border border-black/15 shrink-0 overflow-hidden grid grid-cols-2"
                                                            >
                                                                <span
                                                                    style={{
                                                                        backgroundColor:
                                                                            matchedFinish?.frame_hex ??
                                                                            '#FFFFFF',
                                                                    }}
                                                                />
                                                                <span
                                                                    style={{
                                                                        backgroundColor:
                                                                            matchedFinish?.door_hex ??
                                                                            '#414946',
                                                                    }}
                                                                />
                                                            </span>

                                                            <span className="min-w-0 flex-1 leading-tight">
                                                                <span className="block text-[11.5px] font-semibold truncate">
                                                                    {parsed.title}
                                                                </span>
                                                                <span
                                                                    className="block font-mono-tech text-[9.5px] truncate mt-0.5"
                                                                    style={{
                                                                        color: isSelected
                                                                            ? 'var(--mm-copper-light)'
                                                                            : '#6C706E',
                                                                    }}
                                                                >
                                                                    {shortSub}
                                                                </span>
                                                            </span>

                                                            {isSelected && (
                                                                <Check
                                                                    className="w-3.5 h-3.5 text-[var(--mm-copper-light)] shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <Link
                                                href="/collection"
                                                className="btn btn-primary group py-3 px-6 text-[11px]"
                                            >
                                                <span>Explore Collection</span>
                                                <ArrowRight
                                                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                            <a
                                                href="#configurator"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    scrollToTarget('#configurator');
                                                }}
                                                className="btn btn-ghost-light py-3 px-5 text-[11px]"
                                            >
                                                <Box
                                                    className="w-3.5 h-3.5 text-[#B9653D]"
                                                    aria-hidden="true"
                                                />
                                                <span>3D Studio</span>
                                            </a>
                                            <a
                                                href="#quote-form"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    scrollToTarget('#quote-form');
                                                }}
                                                className="btn btn-secondary group py-3 px-5 text-[11px]"
                                            >
                                                <span>Factory Quote</span>
                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Adaptive Bottom Scroll Chapter Scrubber & Spec Telemetry Bar */}
                <div
                    className={`absolute bottom-0 inset-x-0 z-20 border-t transition-colors duration-300 backdrop-blur-md ${
                        barDarkPolarity
                            ? 'bg-[#191B1B]/68 border-[rgba(243,240,233,0.16)] text-[#FAFAF8]'
                            : 'bg-[#FAFAF8]/88 border-[var(--border-subtle)] text-[#191B1B]'
                    }`}
                >
                    <div className="mm-container py-3 flex items-center justify-between gap-4">
                        {/* Interactive 7-Chapter Jump Scrubber */}
                        <nav
                            aria-label="Scroll sequence chapters"
                            className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto"
                        >
                            {chapters.map((ch, idx) => {
                                const isActive = idx === activeChapterIdx;
                                const shortLabel = CHAPTER_SHORT_LABELS[idx] ?? `Step ${idx + 1}`;
                                return (
                                    <button
                                        key={ch.id}
                                        type="button"
                                        onClick={() => scrollToChapter(idx)}
                                        aria-current={isActive ? 'step' : undefined}
                                        className={`px-2.5 py-1.5 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.12em] whitespace-nowrap transition-colors cursor-pointer border ${
                                            isActive
                                                ? barDarkPolarity
                                                    ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                    : 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                : barDarkPolarity
                                                  ? 'bg-transparent text-[#F3F0E9]/72 border-transparent hover:border-white/25 hover:text-[#FAFAF8]'
                                                  : 'bg-transparent text-[#4D5150] border-transparent hover:border-[#191B1B]/25 hover:text-[#191B1B]'
                                        }`}
                                    >
                                        <span className="opacity-65 mr-1">0{idx + 1}</span>
                                        <span className="hidden xl:inline">{shortLabel}</span>
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Frame Counter + Loading Ring + Scroll Prompt */}
                        <div className="flex items-center gap-4 shrink-0">
                            {!stage1Ready && (
                                <span className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--mm-copper-light)]">
                                    <span>Loading {Math.round(loadProgress * 100)}%</span>
                                </span>
                            )}

                            <span
                                className={`font-mono-tech text-[10px] uppercase tracking-[0.14em] tabular-nums ${
                                    barDarkPolarity ? 'text-[#A8AAA7]' : 'text-[#6C706E]'
                                }`}
                            >
                                Frame{' '}
                                <strong
                                    className={
                                        barDarkPolarity ? 'text-[#FAFAF8]' : 'text-[#191B1B]'
                                    }
                                >
                                    {frameReadout}
                                </strong>{' '}
                                / 300
                            </span>

                            <button
                                type="button"
                                onClick={
                                    activeChapterIdx === 0
                                        ? handleStepIntoStory
                                        : () => scrollToTarget('#the-problem')
                                }
                                className={`inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                                    barDarkPolarity
                                        ? 'text-[#F3F0E9]/84 hover:text-[#FAFAF8]'
                                        : 'text-[#4D5150] hover:text-[#191B1B]'
                                }`}
                            >
                                <span>{activeChapterIdx === 0 ? 'Scroll Story' : 'Skip to Story'}</span>
                                <span
                                    className="hero-scroll-track !h-5"
                                    style={{
                                        background: barDarkPolarity
                                            ? 'rgba(250, 250, 248, 0.25)'
                                            : 'rgba(25, 27, 27, 0.2)',
                                    }}
                                    aria-hidden="true"
                                >
                                    <span className="hero-scroll-pulse" />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
