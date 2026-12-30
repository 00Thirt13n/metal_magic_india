import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Plus, ShoppingBag } from 'lucide-react';
import type { ProductFinish, ProductModel } from '@/types/metalmagic';
import { getStudioPlateForSelection } from '@/lib/productMeta';
import { formatInr } from '@/lib/sequenceEngine';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { RevealSection } from '@/components/RevealSection';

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

    const bySlug = (slug: string) => models.find((m) => m.slug === slug);
    const orderedSlots = [
        { model: bySlug('3-shelf-foyer'), span: 'lg:col-span-7', isWide: true },
        { model: bySlug('2-shelf-compact'), span: 'lg:col-span-5', isWide: false },
        { model: bySlug('4-shelf-urban'), span: 'lg:col-span-5', isWide: false },
        { model: bySlug('5-shelf-family-tower'), span: 'lg:col-span-7', isWide: true },
    ].filter((slot): slot is { model: ProductModel; span: string; isWide: boolean } =>
        Boolean(slot.model)
    );

    const displaySlots =
        orderedSlots.length === models.length
            ? orderedSlots
            : models.map((model, i) => ({
                  model,
                  span: i === 0 || i === 3 ? 'lg:col-span-7' : 'lg:col-span-5',
                  isWide: i === 0 || i === 3,
              }));

    return (
        <RevealSection
            id="collection"
            ariaLabelledby="collection-heading"
            navTheme="white"
            className="bg-[#FAFAF8] text-[#141616] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Clean Minimal Heading */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12 pb-8 border-b border-[var(--border-subtle)]">
                    <div className="space-y-3">
                        <span className="editorial-kicker">03 · The Collection</span>
                        <h2 id="collection-heading" className="type-editorial text-[#141616]">
                            Four Proportions.{' '}
                            <span className="italic font-normal text-[#8F4524]">
                                One Slim Profile.
                            </span>
                        </h2>
                    </div>

                    <Link
                        href="/collection"
                        className="mm-link-underline text-[#141616] hover:text-[#8F4524] self-start lg:self-auto"
                    >
                        <span>Compare All Sizes</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                </div>

                {/* Minimal Architectural Gallery Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8">
                    {displaySlots.map(({ model, span, isWide }) => {
                        const activeFinishId =
                            selectedFinishByModel[model.id] ?? defaultFinish?.id ?? 1;
                        const activeFinish =
                            finishes.find((f) => f.id === activeFinishId) ?? defaultFinish;
                        const unitPrice =
                            model.base_price_inr + (activeFinish?.price_delta_inr ?? 0);
                        const mrpPrice = model.mrp_inr + (activeFinish?.price_delta_inr ?? 0);
                        const savings = Math.max(0, mrpPrice - unitPrice);
                        const imageSrc = getStudioPlateForSelection(model, activeFinish);
                        const isDarkTower = model.slug === '5-shelf-family-tower';

                        return (
                            <div key={model.id} className={`${span} h-full`}>
                                <article
                                    data-testid={`product-card-${model.slug}`}
                                    className={`group h-full flex flex-col overflow-hidden rounded-[2px] border transition-colors ${
                                        isDarkTower
                                            ? 'bg-[#191B1B] text-[#FAFAF8] border-white/20 hover:border-[var(--mm-copper-light)]'
                                            : 'bg-[#FAFAF8] text-[#141616] border-[var(--border-subtle)] hover:border-[#141616]/40 hover:shadow-[var(--shadow-card-hover)]'
                                    }`}
                                >
                                    <Link
                                        href={`/products/${model.slug}`}
                                        className={`relative block overflow-hidden bg-[#ECE9E4] ${
                                            isWide ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[4/3]'
                                        }`}
                                    >
                                        <img
                                            src={imageSrc}
                                            alt={`${model.name} in ${activeFinish?.name ?? 'Dual-Tone'}`}
                                            width={1200}
                                            height={900}
                                            loading="lazy"
                                            className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                        />

                                        {savings > 0 && (
                                            <span className="absolute top-3.5 right-3.5 chip bg-[#B9653D] text-[#FAFAF8]">
                                                Save {formatInr(savings)}
                                            </span>
                                        )}
                                    </Link>

                                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                                        <div className="space-y-3">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="type-card">
                                                        <Link
                                                            href={`/products/${model.slug}`}
                                                            className={`no-underline transition-colors ${
                                                                isDarkTower
                                                                    ? 'text-[#FAFAF8] hover:text-[var(--mm-copper-light)]'
                                                                    : 'text-[#141616] hover:text-[#8F4524]'
                                                            }`}
                                                        >
                                                            {model.name}
                                                        </Link>
                                                    </h3>
                                                    <p
                                                        className={`font-mono-tech text-[11px] mt-1 ${
                                                            isDarkTower
                                                                ? 'text-[#E6E5E0]'
                                                                : 'text-[#2B2E2D]'
                                                        }`}
                                                    >
                                                        {model.pair_capacity} Pairs ·{' '}
                                                        {model.height_mm}×{model.width_mm}×
                                                        {model.depth_mm} mm ·{' '}
                                                        {model.lock_count > 1
                                                            ? 'Dual Lock'
                                                            : 'Cam Lock'}
                                                    </p>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <div
                                                        className={`font-mono-tech text-lg sm:text-xl font-semibold ${
                                                            isDarkTower
                                                                ? 'text-[#FAFAF8]'
                                                                : 'text-[#141616]'
                                                        }`}
                                                    >
                                                        {formatInr(unitPrice)}
                                                    </div>
                                                    <div
                                                        className={`font-mono-tech text-[11px] line-through ${
                                                            isDarkTower
                                                                ? 'text-[#C9CBC7]'
                                                                : 'text-[#4A4E4C]'
                                                        }`}
                                                    >
                                                        {formatInr(mrpPrice)}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Finish Swatches */}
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
                                                                        ? 'border-[#B9653D] scale-110 ring-2 ring-[#B9653D]/30'
                                                                        : isDarkTower
                                                                          ? 'border-white/35 hover:border-white'
                                                                          : 'border-[#141616]/30 hover:border-[#141616]'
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
                                                    className={`font-mono-tech text-[11px] ${
                                                        isDarkTower
                                                            ? 'text-[#F0EEE8]'
                                                            : 'text-[#2B2E2D]'
                                                    }`}
                                                >
                                                    {activeFinish?.name}
                                                </span>
                                            </div>
                                        </div>

                                        <div
                                            className={`pt-4 border-t flex items-center gap-3 ${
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
                                                <span>Explore</span>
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
                                                        ? 'border border-white/40 text-[#FAFAF8] hover:bg-white/10'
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
                            </div>
                        );
                    })}
                </div>
            </div>
        </RevealSection>
    );
};
