import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Plus, ShoppingBag } from 'lucide-react';
import type { ProductFinish, ProductModel } from '@/types/metalmagic';
import { getProductMeta, getStudioPlateForSelection } from '@/lib/productMeta';
import { formatInr } from '@/lib/sequenceEngine';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { MotionReveal, RevealSection } from '@/components/RevealSection';

interface CollectionGridSectionProps {
    models: ProductModel[];
    finishes: ProductFinish[];
}

export const CollectionGridSection: React.FC<CollectionGridSectionProps> = ({
    models,
    finishes,
}) => {
    const { addItem } = useQuoteBag();
    const defaultFinish = finishes.find((f) => f.is_default) ?? finishes[0];

    const [selectedFinishByModel, setSelectedFinishByModel] = useState<Record<number, number>>(
        () => Object.fromEntries(models.map((m) => [m.id, defaultFinish?.id ?? 1]))
    );

    // Order models into an intentional editorial rhythm:
    // Row 1: 3-Shelf Foyer (7 cols Flagship) + 2-Shelf Compact (5 cols)
    // Row 2: 4-Shelf Urban (5 cols) + 5-Shelf Family Tower (7 cols Dual-Lock Flagship)
    const bySlug = (slug: string) => models.find((m) => m.slug === slug);
    const orderedSlots = [
        { model: bySlug('3-shelf-foyer'), span: 'lg:col-span-7', isWide: true, featured: true },
        { model: bySlug('2-shelf-compact'), span: 'lg:col-span-5', isWide: false, featured: false },
        { model: bySlug('4-shelf-urban'), span: 'lg:col-span-5', isWide: false, featured: false },
        { model: bySlug('5-shelf-family-tower'), span: 'lg:col-span-7', isWide: true, featured: true },
    ].filter((slot): slot is { model: ProductModel; span: string; isWide: boolean; featured: boolean } =>
        Boolean(slot.model)
    );

    const displaySlots =
        orderedSlots.length === models.length
            ? orderedSlots
            : models.map((model, i) => ({
                  model,
                  span: i === 0 || i === 3 ? 'lg:col-span-7' : 'lg:col-span-5',
                  isWide: i === 0 || i === 3,
                  featured: model.is_featured,
              }));

    return (
        <RevealSection
            id="collection"
            ariaLabelledby="collection-heading"
            navTheme="white"
            className="bg-[#FAFAF8] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Editorial Section Heading */}
                <MotionReveal
                    direction="up"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12 lg:mb-16 pb-10 border-b border-[var(--border-subtle)]"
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
                            Every cabinet shares our disciplined 152 mm wall projection, 0.8 mm
                            CRCA steel body, laser-cut X ventilation, and oven-baked powder coat.
                            Select your capacity tier and finish.
                        </p>
                        <Link
                            href="/collection"
                            className="mm-link-underline text-[#191B1B] hover:text-[#964D2B]"
                        >
                            <span>Compare All Models &amp; Sizing Matrix</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </MotionReveal>

                {/* Asymmetric Architectural Gallery Grid (7/5 + 5/7) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8">
                    {displaySlots.map(({ model, span, isWide }, idx) => {
                        const meta = getProductMeta(model);
                        const activeFinishId =
                            selectedFinishByModel[model.id] ?? defaultFinish?.id ?? 1;
                        const activeFinish =
                            finishes.find((f) => f.id === activeFinishId) ?? defaultFinish;
                        const unitPrice =
                            model.base_price_inr + (activeFinish?.price_delta_inr ?? 0);
                        const mrpPrice = model.mrp_inr + (activeFinish?.price_delta_inr ?? 0);
                        const imageSrc = getStudioPlateForSelection(model, activeFinish);
                        const isDarkTower = model.slug === '5-shelf-family-tower';

                        return (
                            <MotionReveal
                                key={model.id}
                                direction="up"
                                delay={(idx % 2) * 0.08}
                                className={`${span} h-full`}
                            >
                                <article
                                    data-testid={`product-card-${model.slug}`}
                                    className={`group h-full flex flex-col overflow-hidden rounded-[2px] border transition-all duration-400 ${
                                        isDarkTower
                                            ? 'bg-[#191B1B] text-[#FAFAF8] border-[var(--border-dark-subtle)] hover:border-[var(--mm-copper)]'
                                            : 'bg-[#FAFAF8] text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]/30 hover:shadow-[var(--shadow-editorial)]'
                                    }`}
                                >
                                    {/* Seamless Warm-Ivory Studio Photography Stage — object-contain prevents any lock/rail cropping */}
                                    <Link
                                        href={`/products/${model.slug}`}
                                        className={`relative block overflow-hidden bg-[#ECE9E4] ${
                                            isWide ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[4/3]'
                                        }`}
                                    >
                                        <img
                                            src={imageSrc}
                                            alt={`${model.name} wall-mounted steel shoe cabinet in ${activeFinish?.name ?? 'Dual-Tone'}`}
                                            width={1200}
                                            height={900}
                                            loading="lazy"
                                            className="w-full h-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                        />

                                        <span className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 chip bg-[#191B1B]/88 text-[#FAFAF8] backdrop-blur-xs">
                                            {meta.editionCode} · {model.pair_capacity} Pairs
                                        </span>

                                        <span className="absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 font-mono-tech text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 bg-[#FAFAF8]/92 text-[#191B1B] border border-[#191B1B]/10 rounded-[2px]">
                                            {model.height_mm} × {model.width_mm} × {model.depth_mm} mm
                                        </span>
                                    </Link>

                                    {/* Editorial Details, Swatches & Conversion Actions */}
                                    <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                                        <div className="space-y-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="space-y-1">
                                                    <span
                                                        className={`font-mono-tech text-[10px] uppercase tracking-[0.16em] block ${
                                                            isDarkTower
                                                                ? 'text-[var(--mm-copper-light)]'
                                                                : 'text-[#964D2B]'
                                                        }`}
                                                    >
                                                        {meta.differentiator}
                                                    </span>
                                                    <h3 className="type-card">
                                                        <Link
                                                            href={`/products/${model.slug}`}
                                                            className={`no-underline transition-colors ${
                                                                isDarkTower
                                                                    ? 'text-[#FAFAF8] hover:text-[var(--mm-copper-light)]'
                                                                    : 'text-[#191B1B] hover:text-[#964D2B]'
                                                            }`}
                                                        >
                                                            {model.name}
                                                        </Link>
                                                    </h3>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <div
                                                        className={`font-mono-tech text-lg sm:text-xl font-medium ${
                                                            isDarkTower
                                                                ? 'text-[#FAFAF8]'
                                                                : 'text-[#191B1B]'
                                                        }`}
                                                    >
                                                        {formatInr(unitPrice)}
                                                    </div>
                                                    <div
                                                        className={`font-mono-tech text-[11px] line-through ${
                                                            isDarkTower
                                                                ? 'text-[var(--mm-metallic)]'
                                                                : 'text-[#6C706E]'
                                                        }`}
                                                    >
                                                        MRP {formatInr(mrpPrice)}
                                                    </div>
                                                </div>
                                            </div>

                                            <p
                                                className={`text-sm leading-relaxed ${
                                                    isDarkTower
                                                        ? 'text-[var(--text-on-dark-muted)]'
                                                        : 'text-[#4D5150]'
                                                }`}
                                            >
                                                {meta.idealFor}.{' '}
                                                {model.lock_count > 1
                                                    ? 'Engineered with dual independent chrome cam locks.'
                                                    : 'Secured by one central chrome cam lock with twin keys.'}
                                            </p>

                                            {/* Live Finish Swatch Preview Selector */}
                                            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-2">
                                                    {finishes.map((finish) => {
                                                        const active =
                                                            finish.id === activeFinish?.id;
                                                        return (
                                                            <button
                                                                key={finish.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    setSelectedFinishByModel(
                                                                        (prev) => ({
                                                                            ...prev,
                                                                            [model.id]: finish.id,
                                                                        })
                                                                    )
                                                                }
                                                                aria-label={`Select ${finish.name} for ${model.name}`}
                                                                aria-pressed={active}
                                                                title={finish.name}
                                                                className={`w-7 h-7 rounded-full p-0.5 border transition-all cursor-pointer ${
                                                                    active
                                                                        ? 'border-[#B9653D] scale-110'
                                                                        : isDarkTower
                                                                          ? 'border-white/25 hover:border-white/70'
                                                                          : 'border-[#191B1B]/20 hover:border-[#191B1B]'
                                                                }`}
                                                            >
                                                                <span className="w-full h-full rounded-full overflow-hidden grid grid-cols-2 border border-black/15">
                                                                    <span
                                                                        style={{
                                                                            backgroundColor:
                                                                                finish.frame_hex,
                                                                        }}
                                                                    />
                                                                    <span
                                                                        style={{
                                                                            backgroundColor:
                                                                                finish.door_hex,
                                                                        }}
                                                                    />
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                <span
                                                    className={`font-mono-tech text-[10.5px] ${
                                                        isDarkTower
                                                            ? 'text-[var(--mm-metallic)]'
                                                            : 'text-[#6C706E]'
                                                    }`}
                                                >
                                                    {activeFinish?.name}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div
                                            className={`pt-5 border-t flex flex-wrap items-center gap-3 ${
                                                isDarkTower
                                                    ? 'border-[var(--border-dark-subtle)]'
                                                    : 'border-[var(--border-subtle)]'
                                            }`}
                                        >
                                            <Link
                                                href={`/products/${model.slug}`}
                                                className={`btn flex-1 text-[11px] py-3 ${
                                                    isDarkTower ? 'btn-ivory' : 'btn-primary'
                                                }`}
                                            >
                                                <span>Explore Cabinet</span>
                                                <ArrowRight
                                                    className="w-3.5 h-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Link>

                                            <button
                                                type="button"
                                                data-testid={`add-bag-${model.slug}`}
                                                onClick={() => {
                                                    if (!activeFinish) return;
                                                    addItem({
                                                        model,
                                                        finish: activeFinish,
                                                        wallType: 'concrete_brick',
                                                        quantity: 1,
                                                    });
                                                }}
                                                className={`btn text-[11px] py-3 px-4 ${
                                                    isDarkTower
                                                        ? 'btn-ghost-dark'
                                                        : 'btn-ghost-light'
                                                }`}
                                            >
                                                <ShoppingBag
                                                    className={`w-3.5 h-3.5 ${
                                                        isDarkTower
                                                            ? 'text-[var(--mm-copper-light)]'
                                                            : 'text-[#B9653D]'
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                                <Plus className="w-3 h-3 -ml-1" aria-hidden="true" />
                                                <span>Add</span>
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            </MotionReveal>
                        );
                    })}
                </div>
            </div>
        </RevealSection>
    );
};
