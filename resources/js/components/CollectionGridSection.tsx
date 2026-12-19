import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    AnimatePresence,
    motion,
    useMotionTemplate,
    useMotionValue,
    useSpring,
    useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, Lock, Plus, Ruler, ShoppingBag } from 'lucide-react';
import type { ProductFinish, ProductModel } from '@/types/metalmagic';
import { getProductMeta, getStudioPlateForSelection } from '@/lib/productMeta';
import { formatInr } from '@/lib/sequenceEngine';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { MotionReveal, RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface CollectionGridSectionProps {
    models: ProductModel[];
    finishes: ProductFinish[];
}

/** Matches the edge tone of the ivory studio plates so the masked photo blends in. */
const STAGE_BASE = '#E6E3DD';

/**
 * Only the 3-shelf edition has dedicated photography for every finish; other
 * proportions are shot in the default dual-tone. We say so on the card rather
 * than implying the photo shows the chosen finish.
 */
function plateMatchesFinish(model: ProductModel, finish?: ProductFinish): boolean {
    if (!finish) return true;
    return model.shelves_count === 3 || finish.is_default;
}

export const CollectionGridSection: React.FC<CollectionGridSectionProps> = ({
    models,
    finishes,
}) => {
    const defaultFinish = finishes.find((f) => f.is_default) ?? finishes[0];

    const sortedModels = useMemo(
        () => [...models].sort((a, b) => a.sort_order - b.sort_order || a.shelves_count - b.shelves_count),
        [models]
    );
    const tallestMm = useMemo(
        () => Math.max(1, ...sortedModels.map((m) => m.height_mm)),
        [sortedModels]
    );

    return (
        <RevealSection
            id="collection"
            ariaLabelledby="collection-heading"
            navTheme="white"
            className="mm-bg-mist text-[#191B1B] mm-section border-t border-[var(--border-subtle)] overflow-hidden"
        >
            <div className="mm-container">
                <MotionReveal
                    direction="up"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10 lg:mb-14"
                >
                    <div className="lg:col-span-7 space-y-4">
                        <span className="editorial-kicker">03 · The Collection</span>
                        <h2
                            id="collection-heading"
                            className="type-editorial text-[#191B1B]"
                            style={{ maxWidth: '16ch' }}
                        >
                            Four Proportions.{' '}
                            <span className="italic font-normal text-[#4D5150]">
                                One Architectural Silhouette.
                            </span>
                        </h2>
                    </div>

                    <div className="lg:col-span-5 space-y-4 lg:text-right flex flex-col lg:items-end">
                        <p className="text-sm sm:text-base text-[#4D5150] max-w-[42ch] leading-relaxed">
                            Every cabinet shares our 152 mm wall projection, 0.8 mm CRCA steel
                            body, laser-cut X ventilation and oven-baked powder coat. Pick a
                            capacity, preview a finish, then open it in 3D.
                        </p>
                        <Link
                            href="/collection"
                            className="mm-link-underline text-[#191B1B] hover:text-[#A8440E]"
                        >
                            <span>Compare All Models &amp; Sizing Matrix</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </MotionReveal>

                <ul
                    role="list"
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6 list-none m-0 p-0"
                >
                    {sortedModels.map((model, idx) => (
                        <CollectionCard
                            key={model.id}
                            model={model}
                            index={idx}
                            total={sortedModels.length}
                            tallestMm={tallestMm}
                            finishes={finishes}
                            defaultFinish={defaultFinish}
                        />
                    ))}
                </ul>
            </div>
        </RevealSection>
    );
};

interface CollectionCardProps {
    model: ProductModel;
    index: number;
    total: number;
    tallestMm: number;
    finishes: ProductFinish[];
    defaultFinish?: ProductFinish;
}

const CollectionCard: React.FC<CollectionCardProps> = ({
    model,
    index,
    total,
    tallestMm,
    finishes,
    defaultFinish,
}) => {
    const { reducedMotion } = useMotionContext();
    const { addItem } = useQuoteBag();
    const [finishId, setFinishId] = useState<number | undefined>(defaultFinish?.id);
    const [justAdded, setJustAdded] = useState(false);

    const meta = getProductMeta(model);
    const finish = finishes.find((f) => f.id === finishId) ?? defaultFinish;
    const unitPrice = model.base_price_inr + (finish?.price_delta_inr ?? 0);
    const mrpPrice = model.mrp_inr + (finish?.price_delta_inr ?? 0);
    const imageSrc = getStudioPlateForSelection(model, finish);
    const isExactPlate = plateMatchesFinish(model, finish);
    const heightRatio = Math.min(1, model.height_mm / tallestMm);
    const productHref = `/products/${model.slug}`;

    // Pointer-driven tilt + spotlight (mouse only; disabled for reduced motion).
    const px = useMotionValue(0.5);
    const py = useMotionValue(0.5);
    const springCfg = { stiffness: 160, damping: 18, mass: 0.4 };
    const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), springCfg);
    const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), springCfg);
    const spotX = useTransform(px, (v) => `${v * 100}%`);
    const spotY = useTransform(py, (v) => `${v * 100}%`);
    const spotlight = useMotionTemplate`radial-gradient(420px circle at ${spotX} ${spotY}, rgba(255,255,255,0.55), transparent 62%)`;

    const handlePointerMove = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (reducedMotion || e.pointerType !== 'mouse') return;
            const rect = e.currentTarget.getBoundingClientRect();
            px.set((e.clientX - rect.left) / rect.width);
            py.set((e.clientY - rect.top) / rect.height);
        },
        [px, py, reducedMotion]
    );

    const handlePointerLeave = useCallback(() => {
        px.set(0.5);
        py.set(0.5);
    }, [px, py]);

    const handleAdd = () => {
        if (!finish) return;
        addItem({ model, finish, wallType: 'concrete_brick', quantity: 1 });
        setJustAdded(true);
    };

    useEffect(() => {
        if (!justAdded) return;
        const t = window.setTimeout(() => setJustAdded(false), 1600);
        return () => window.clearTimeout(t);
    }, [justAdded]);

    const finishTint = finish
        ? `color-mix(in oklab, ${finish.door_hex} 34%, ${STAGE_BASE})`
        : STAGE_BASE;

    const entrance = reducedMotion
        ? {}
        : {
              initial: { opacity: 0, y: 36 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: 0.2 },
              transition: { duration: 0.7, delay: index * 0.09, ease: SECTION_EASE },
          };

    return (
        <motion.li {...entrance} className="h-full">
            <article
                data-testid={`product-card-${model.slug}`}
                aria-labelledby={`collection-${model.slug}-title`}
                className="mm-collection-card group h-full flex flex-col"
            >
                {/* Stage */}
                <div
                    className="mm-collection-stage relative aspect-[6/5] sm:aspect-[4/5] overflow-hidden"
                    style={{ backgroundColor: STAGE_BASE }}
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                >
                    {!reducedMotion && (
                        <motion.div
                            aria-hidden="true"
                            className="mm-collection-spotlight pointer-events-none absolute inset-0 z-[1]"
                            style={{ background: spotlight }}
                        />
                    )}

                    {/* Finish-coloured floor wash */}
                    <span
                        aria-hidden="true"
                        className="mm-collection-tint absolute inset-0 z-0"
                        style={{ backgroundColor: finishTint }}
                    />

                    {/* Floor shadow */}
                    <span
                        aria-hidden="true"
                        className="mm-collection-floor absolute left-1/2 bottom-[13%] h-6 w-[58%] -translate-x-1/2 rounded-[50%] z-0"
                    />

                    <Link
                        href={productHref}
                        aria-label={`Explore ${model.name}`}
                        tabIndex={-1}
                        className="absolute inset-0 z-[2] flex items-center justify-center [perspective:900px]"
                    >
                        <motion.div
                            className="mm-collection-plate relative w-[112%] -mx-[6%]"
                            style={
                                reducedMotion
                                    ? undefined
                                    : { rotateX, rotateY, transformStyle: 'preserve-3d' }
                            }
                        >
                            <AnimatePresence mode="popLayout" initial={false}>
                                <motion.img
                                    key={`${imageSrc}-${finish?.id}`}
                                    src={imageSrc}
                                    alt={`${model.name} wall-mounted steel shoe cabinet${
                                        isExactPlate && finish ? ` in ${finish.name}` : ''
                                    }`}
                                    width={1200}
                                    height={900}
                                    loading="lazy"
                                    decoding="async"
                                    initial={reducedMotion ? false : { opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
                                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                    exit={reducedMotion ? undefined : { opacity: 0, scale: 1.02, filter: 'blur(4px)' }}
                                    transition={{ duration: 0.5, ease: SECTION_EASE }}
                                    className="mm-collection-photo block w-full h-auto select-none"
                                    draggable={false}
                                />
                            </AnimatePresence>
                        </motion.div>
                    </Link>

                    {/* Top labels */}
                    <div className="absolute top-3.5 inset-x-3.5 z-[3] flex items-start justify-between gap-2 pointer-events-none">
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#191B1B]/70">
                            {String(index + 1).padStart(2, '0')}
                            <span className="text-[#191B1B]/35"> / {String(total).padStart(2, '0')}</span>
                        </span>
                        <span className="chip bg-[#191B1B] text-[#FAFAF8]">
                            {model.pair_capacity} Pairs
                        </span>
                    </div>

                    {/* Proportional height ruler */}
                    <div
                        aria-hidden="true"
                        className="absolute left-3.5 bottom-[20%] z-[3] flex items-end gap-1.5 pointer-events-none"
                        style={{ height: `${Math.round(heightRatio * 58)}%` }}
                    >
                        <span className="mm-collection-ruler relative block w-px h-full" />
                        <span className="mm-collection-ruler-label font-mono-tech text-[9.5px] tracking-[0.08em] text-[#191B1B]/75 [writing-mode:vertical-rl] rotate-180">
                            {model.height_mm} mm
                        </span>
                    </div>


                    {/* Hover spec reveal */}
                    <div className="mm-collection-reveal absolute inset-x-0 bottom-0 z-[4] bg-[#191B1B]/94 backdrop-blur-sm text-[#FAFAF8] px-4 py-3.5">
                        <dl className="grid grid-cols-3 gap-2 font-mono-tech text-[10px] leading-tight">
                            <div>
                                <dt className="uppercase tracking-[0.12em] text-[var(--mm-metallic)]">H × W</dt>
                                <dd className="mt-1 text-[11px]">
                                    {model.height_mm}×{model.width_mm}
                                </dd>
                            </div>
                            <div>
                                <dt className="uppercase tracking-[0.12em] text-[var(--mm-metallic)]">Depth</dt>
                                <dd className="mt-1 text-[11px] inline-flex items-center gap-1">
                                    <Ruler className="w-3 h-3 text-[var(--mm-copper-light)]" aria-hidden="true" />
                                    {model.depth_mm} mm
                                </dd>
                            </div>
                            <div>
                                <dt className="uppercase tracking-[0.12em] text-[var(--mm-metallic)]">Locks</dt>
                                <dd className="mt-1 text-[11px] inline-flex items-center gap-1">
                                    <Lock className="w-3 h-3 text-[var(--mm-copper-light)]" aria-hidden="true" />
                                    {model.lock_count > 1 ? '2 zones' : '1 central'}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col gap-4 p-5 sm:p-6">
                    <div className="space-y-1.5">
                        <span className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#A8440E]">
                            {meta.editionCode} · {meta.subtitle}
                        </span>
                        <div className="flex items-start justify-between gap-3">
                            <h3 id={`collection-${model.slug}-title`} className="type-card m-0">
                                <Link
                                    href={productHref}
                                    className="mm-collection-title no-underline text-[#191B1B] hover:text-[#A8440E] transition-colors"
                                >
                                    {model.name}
                                </Link>
                            </h3>
                            <div className="text-right shrink-0">
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.div
                                        key={unitPrice}
                                        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                                        transition={{ duration: 0.22 }}
                                        className="font-mono-tech text-base font-semibold text-[#191B1B]"
                                    >
                                        {formatInr(unitPrice)}
                                    </motion.div>
                                </AnimatePresence>
                                <div className="font-mono-tech text-[10.5px] line-through text-[#6C706E]">
                                    MRP {formatInr(mrpPrice)}
                                </div>
                            </div>
                        </div>
                        <p className="text-[13px] text-[#4D5150] leading-relaxed m-0">
                            {meta.idealFor}.
                        </p>
                    </div>

                    {/* Finish picker */}
                    <fieldset className="border-0 p-0 m-0 mt-auto min-w-0">
                        <legend className="float-left w-full mb-2.5 flex items-baseline justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E]">
                            <span>Finish</span>
                            <span
                                className="normal-case tracking-[0.02em] text-[11px] text-[#191B1B] truncate min-w-0"
                                aria-live="polite"
                            >
                                {finish?.name}
                            </span>
                        </legend>
                        <div className="clear-both flex items-center gap-1.5">
                            {finishes.map((f) => {
                                const active = f.id === finish?.id;
                                return (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setFinishId(f.id)}
                                        aria-label={`${f.name} finish for ${model.name}`}
                                        aria-pressed={active}
                                        title={f.name}
                                        className={`relative w-8 h-8 rounded-full p-[3px] border cursor-pointer transition-[border-color] duration-200 ${
                                            active
                                                ? 'border-[#C4520F]'
                                                : 'border-transparent hover:border-[#191B1B]/30'
                                        }`}
                                    >
                                        <span className="block w-full h-full rounded-full overflow-hidden grid grid-cols-2 ring-1 ring-black/15">
                                            <span style={{ backgroundColor: f.frame_hex }} />
                                            <span style={{ backgroundColor: f.door_hex }} />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <p
                            className={`mt-2 mb-0 text-[11px] leading-snug text-[#6C706E] ${
                                isExactPlate ? 'invisible' : ''
                            }`}
                            aria-hidden={isExactPlate}
                        >
                            Photo shows Dual-Tone; made to order in your finish.
                        </p>
                    </fieldset>

                    {/* Actions */}
                    <div className="flex items-stretch gap-2 pt-4 border-t border-[var(--border-subtle)]">
                        <Link
                            href={productHref}
                            className="mm-collection-cta btn btn-primary flex-1 text-[11px] py-3 px-4"
                        >
                            <span>Explore in 3D</span>
                            <ArrowUpRight className="mm-collection-cta-icon w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                        <button
                            type="button"
                            data-testid={`add-bag-${model.slug}`}
                            onClick={handleAdd}
                            aria-label={`Add ${model.name} in ${finish?.name ?? 'default finish'} to quote bag`}
                            className="btn btn-ghost-light text-[11px] py-3 px-3.5 min-w-[3.25rem]"
                        >
                            {justAdded ? (
                                <Check className="w-4 h-4 text-[#A8440E]" aria-hidden="true" />
                            ) : (
                                <>
                                    <ShoppingBag className="w-3.5 h-3.5 text-[#C4520F]" aria-hidden="true" />
                                    <Plus className="w-3 h-3 -ml-1.5" aria-hidden="true" />
                                </>
                            )}
                        </button>
                        <span className="sr-only" role="status">
                            {justAdded ? `${model.name} added to quote bag` : ''}
                        </span>
                    </div>
                </div>
            </article>
        </motion.li>
    );
};
