import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Box, Check, Lock, Ruler, ShieldCheck, Wind } from 'lucide-react';
import type { ProductFinish, ProductModel } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';
import { useMotionContext } from '@/components/LenisProvider';
import { SECTION_EASE } from '@/components/RevealSection';

interface MobileTabletHeroProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    selectedModelSlug: string;
    selectedFinishSlug: string;
    onSelectVariant: (modelSlug: string, finishSlug: string) => void;
}

const SHOWCASE_SLIDES = [
    {
        id: 'foyer-3',
        modelSlug: '3-shelf-foyer',
        finishSlug: 'dual-tone-white-charcoal',
        badge: 'Most Popular · Foyer',
        fallbackImage: '/assets/showcase/lifestyle-foyer-3shelf.webp',
    },
    {
        id: 'corridor-4',
        modelSlug: '4-shelf-urban',
        finishSlug: 'dual-tone-white-charcoal',
        badge: 'Corridor · 12 Pairs',
        fallbackImage: '/assets/showcase/lifestyle-corridor-4shelf.webp',
    },
    {
        id: 'walnut-3',
        modelSlug: '3-shelf-foyer',
        finishSlug: 'walnut-coffee-brown',
        badge: 'Warm Timber Finish',
        fallbackImage: '/assets/showcase/lifestyle-gallery-walnut.webp',
    },
    {
        id: 'tower-5',
        modelSlug: '5-shelf-family-tower',
        finishSlug: 'dual-tone-white-charcoal',
        badge: 'Family Tower · Dual Lock',
        fallbackImage: '/assets/showcase/lifestyle-corridor-5shelf.webp',
    },
    {
        id: 'navy-3',
        modelSlug: '3-shelf-foyer',
        finishSlug: 'midnight-navy-blue',
        badge: 'Architectural Navy',
        fallbackImage: '/assets/products/studio-navy-3shelf.webp',
    },
] as const;

export const MobileTabletHero: React.FC<MobileTabletHeroProps> = ({
    models,
    finishes,
    selectedModelSlug,
    selectedFinishSlug,
    onSelectVariant,
}) => {
    const { scrollToTarget } = useMotionContext();

    const initialIdx = useMemo(() => {
        const found = SHOWCASE_SLIDES.findIndex(
            (s) => s.modelSlug === selectedModelSlug && s.finishSlug === selectedFinishSlug
        );
        return found >= 0 ? found : 0;
    }, [selectedFinishSlug, selectedModelSlug]);

    const [activeIdx, setActiveIdx] = useState<number>(initialIdx);
    const activeSlide = SHOWCASE_SLIDES[activeIdx] ?? SHOWCASE_SLIDES[0];

    const matchedModel = useMemo(
        () => models.find((m) => m.slug === activeSlide.modelSlug) ?? models[1] ?? models[0],
        [activeSlide.modelSlug, models]
    );
    const matchedFinish = useMemo(
        () => finishes.find((f) => f.slug === activeSlide.finishSlug) ?? finishes[0],
        [activeSlide.finishSlug, finishes]
    );

    const activeImage = activeSlide.fallbackImage;

    const unitPrice =
        (matchedModel?.base_price_inr ?? 6490) + (matchedFinish?.price_delta_inr ?? 0);

    const handleSelectSlide = (idx: number) => {
        setActiveIdx(idx);
        const slide = SHOWCASE_SLIDES[idx];
        if (slide) {
            onSelectVariant(slide.modelSlug, slide.finishSlug);
        }
    };

    return (
        <section
            data-hero-mode="mobile-tablet"
            data-nav-theme="ivory"
            aria-label="Metal Magic India wall-mounted steel shoe storage showcase"
            className="relative bg-[#F3F0E9] text-[#191B1B] pt-[84px] sm:pt-[96px] pb-12 md:pb-16 border-b border-[var(--border-subtle)] overflow-x-clip"
        >
            <div className="mm-container">
                {/* Tablet 2-Column / Mobile Stacked Editorial Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 items-center">
                    {/* Copy & Primary CTAs */}
                    <div className="md:col-span-6 space-y-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#191B1B]/6 border border-[var(--border-subtle)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#B9653D]" aria-hidden="true" />
                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#4D5150]">
                                Mumbai Factory Direct · 152 mm Slim Steel
                            </span>
                        </div>

                        <h1 className="font-display font-medium text-[2.65rem] sm:text-[3.35rem] md:text-[3.1rem] leading-[1.02] tracking-[-0.02em] text-[#191B1B]">
                            Make Room for{' '}
                            <span className="italic font-normal text-[#4D5150]">
                                Better Living.
                            </span>
                        </h1>

                        <p className="text-[0.95rem] sm:text-base text-[#4D5150] leading-relaxed max-w-[44ch]">
                            Clear scattered entryway shoes off the floor permanently. Flush
                            152 mm wall-mounted CRCA steel cabinets with synchronized tilt trays,
                            cross-ventilation louvers, and central cam lock.
                        </p>

                        {/* Architectural Highlights Strip */}
                        <dl className="grid grid-cols-3 gap-2.5 pt-1">
                            <div className="rounded-md bg-[#FAFAF8] border border-[var(--border-subtle)] px-3 py-2.5">
                                <dt className="flex items-center gap-1 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#6C706E]">
                                    <Ruler className="w-3 h-3 text-[#B9653D]" aria-hidden="true" />
                                    <span>Depth</span>
                                </dt>
                                <dd className="font-display text-xl font-semibold text-[#191B1B] mt-0.5 leading-none">
                                    152 mm
                                </dd>
                            </div>
                            <div className="rounded-md bg-[#FAFAF8] border border-[var(--border-subtle)] px-3 py-2.5">
                                <dt className="flex items-center gap-1 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#6C706E]">
                                    <Wind className="w-3 h-3 text-[#B9653D]" aria-hidden="true" />
                                    <span>Airflow</span>
                                </dt>
                                <dd className="font-display text-xl font-semibold text-[#191B1B] mt-0.5 leading-none">
                                    Louvered
                                </dd>
                            </div>
                            <div className="rounded-md bg-[#FAFAF8] border border-[var(--border-subtle)] px-3 py-2.5">
                                <dt className="flex items-center gap-1 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#6C706E]">
                                    <Lock className="w-3 h-3 text-[#B9653D]" aria-hidden="true" />
                                    <span>Security</span>
                                </dt>
                                <dd className="font-display text-xl font-semibold text-[#191B1B] mt-0.5 leading-none">
                                    Cam Lock
                                </dd>
                            </div>
                        </dl>

                        {/* Primary Touch-Friendly CTAs (>= 48px height) */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                            <a
                                href="#quote-form"
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToTarget('#quote-form');
                                }}
                                className="btn btn-primary min-h-[48px] px-6 rounded-md text-xs uppercase tracking-[0.09em] justify-center"
                            >
                                <span>Get Direct Factory Quote</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </a>
                            <a
                                href="#configurator"
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToTarget('#configurator');
                                }}
                                className="btn btn-ghost-light min-h-[48px] px-5 rounded-md text-xs uppercase tracking-[0.08em] justify-center bg-[#FAFAF8]"
                            >
                                <Box className="w-4 h-4 text-[#B9653D]" aria-hidden="true" />
                                <span>3D Studio</span>
                            </a>
                        </div>
                    </div>

                    {/* Interactive Cabinet Visual Showcase Card */}
                    <div className="md:col-span-6">
                        <div className="rounded-lg bg-[#FAFAF8] border border-[var(--border-subtle)] shadow-[0_18px_48px_rgba(25,27,27,0.08)] overflow-hidden">
                            {/* Framed Product Stage */}
                            <div className="relative aspect-[16/10] sm:aspect-[16/10] bg-[#E8E3D9] overflow-hidden">
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={activeSlide.id}
                                        src={activeImage}
                                        alt={`${matchedModel?.name ?? 'Metal Magic steel cabinet'} in ${matchedFinish?.name ?? 'Dual-Tone'} mounted on wall`}
                                        width={1600}
                                        height={900}
                                        fetchPriority="high"
                                        decoding="async"
                                        initial={{ opacity: 0.25, scale: 1.03 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0.25 }}
                                        transition={{ duration: 0.35, ease: SECTION_EASE }}
                                        className="w-full h-full object-cover object-center"
                                    />
                                </AnimatePresence>

                                <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#191B1B]/86 text-[#FAFAF8] backdrop-blur-md font-mono-tech text-[10px] uppercase tracking-[0.12em]">
                                    <span>{activeSlide.badge}</span>
                                </div>

                                <div className="absolute bottom-3 right-3 z-10 px-3 py-1.5 rounded-md bg-[#FAFAF8]/95 text-[#191B1B] border border-[var(--border-subtle)] backdrop-blur-md shadow-sm">
                                    <span className="block font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[#6C706E]">
                                        Factory Direct
                                    </span>
                                    <span className="font-display text-lg font-semibold leading-none">
                                        {formatInr(unitPrice)}
                                    </span>
                                </div>
                            </div>

                            {/* Live Variant Details + Interactive Switcher */}
                            <div className="p-4 sm:p-5 space-y-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#191B1B] leading-tight">
                                            {matchedModel?.name ?? '3-Shelf Foyer'}
                                        </h2>
                                        <p className="font-mono-tech text-[11px] text-[#6C706E] mt-0.5 truncate">
                                            {matchedFinish?.name ?? 'Dual-Tone White / Charcoal'} ·{' '}
                                            {matchedModel?.pair_capacity ?? 9} Pairs ·{' '}
                                            {matchedModel?.depth_mm ?? 152} mm Slim Steel
                                        </p>
                                    </div>
                                    <Link
                                        href={
                                            matchedModel
                                                ? `/products/${matchedModel.slug}`
                                                : '/collection'
                                        }
                                        className="shrink-0 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#964D2B] hover:text-[#191B1B] underline underline-offset-4 py-1"
                                    >
                                        Specs →
                                    </Link>
                                </div>

                                {/* Touch-Friendly Variant Swatch Selector */}
                                <div
                                    role="tablist"
                                    aria-label="Preview steel cabinet configurations"
                                    className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
                                >
                                    {SHOWCASE_SLIDES.map((slide, idx) => {
                                        const isSelected = idx === activeIdx;
                                        const m = models.find((item) => item.slug === slide.modelSlug);
                                        const f = finishes.find(
                                            (item) => item.slug === slide.finishSlug
                                        );
                                        return (
                                            <button
                                                key={slide.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={isSelected}
                                                onClick={() => handleSelectSlide(idx)}
                                                className={`flex items-center gap-2 px-3 py-2 rounded-md border shrink-0 transition-all cursor-pointer min-h-[42px] ${
                                                    isSelected
                                                        ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B] shadow-xs'
                                                        : 'bg-[#F3F0E9]/80 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]/45'
                                                }`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="w-4 h-4 rounded-full overflow-hidden grid grid-cols-2 border border-white/30 shrink-0"
                                                >
                                                    <span
                                                        style={{
                                                            backgroundColor:
                                                                f?.frame_hex ?? '#E8E6E1',
                                                        }}
                                                    />
                                                    <span
                                                        style={{
                                                            backgroundColor:
                                                                f?.door_hex ?? '#414946',
                                                        }}
                                                    />
                                                </span>
                                                <span className="font-mono-tech text-[10.5px] font-medium whitespace-nowrap">
                                                    {m ? `${m.shelves_count}S` : '3S'} ·{' '}
                                                    {f?.name.split(' ')[0] ?? 'Steel'}
                                                </span>
                                                {isSelected && (
                                                    <Check
                                                        className="w-3 h-3 text-[#E4A17B]"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[#4D5150]">
                                    <span className="inline-flex items-center gap-1.5">
                                        <ShieldCheck
                                            className="w-3.5 h-3.5 text-[#B9653D]"
                                            aria-hidden="true"
                                        />
                                        <span>Free anchor kit &amp; 48-hr Mumbai dispatch</span>
                                    </span>
                                    <Link
                                        href="/collection"
                                        className="font-semibold text-[#191B1B] hover:text-[#964D2B] no-underline"
                                    >
                                        All Models
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
