import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import type { ProductFinish, ProductModel, QuoteBagItem } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';
import { getProductMeta } from '@/lib/productMeta';
import { CabinetSilhouette, FinishSwatch } from '@/components/quote/CabinetSilhouette';
import {
    type GalleryViewMode,
    getFinishDescription,
    getFinishShortLabel,
    resolvePreviewAsset,
} from '@/components/quote/types';

interface StepCabinetProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    selectedModel: ProductModel;
    selectedFinish: ProductFinish;
    unitPriceInr: number;
    estimatedTotalInr: number;
    discountPercent: number;
    quantity: number;
    onSelectModel: (modelId: number) => void;
    onSelectFinish: (finishId: number) => void;
    onNext: () => void;
    bagMode: boolean;
    bagItems: QuoteBagItem[];
    bagTotalUnits: number;
    onOpenBag: () => void;
    headingRef: React.RefObject<HTMLHeadingElement | null>;
}

const VIEW_MODES: Array<{ id: GalleryViewMode; label: string }> = [
    { id: 'studio', label: 'Studio' },
    { id: 'room', label: 'In Room' },
    { id: 'open', label: 'Open Trays' },
];

export const StepCabinet: React.FC<StepCabinetProps> = ({
    models,
    finishes,
    selectedModel,
    selectedFinish,
    unitPriceInr,
    estimatedTotalInr,
    discountPercent,
    quantity,
    onSelectModel,
    onSelectFinish,
    onNext,
    bagMode,
    bagItems,
    bagTotalUnits,
    onOpenBag,
    headingRef,
}) => {
    const [viewMode, setViewMode] = useState<GalleryViewMode>('studio');

    const meta = useMemo(() => getProductMeta(selectedModel), [selectedModel]);
    const preview = useMemo(
        () => resolvePreviewAsset(selectedModel, selectedFinish, viewMode),
        [selectedModel, selectedFinish, viewMode]
    );

    if (bagMode) {
        return (
            <div className="max-w-3xl mx-auto space-y-7">
                <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#141616]/12">
                    <div>
                        <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                            Shortlisted Quote Bag
                        </p>
                        <h3
                            ref={headingRef}
                            tabIndex={-1}
                            className="font-display text-3xl sm:text-4xl font-medium text-[#141616] mt-1 focus:outline-none"
                        >
                            {bagItems.length} cabinet{bagItems.length > 1 ? 's' : ''} · {bagTotalUnits}{' '}
                            unit{bagTotalUnits > 1 ? 's' : ''}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onOpenBag}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[3px] border border-[#141616]/20 bg-white text-xs font-semibold text-[#141616] hover:border-[#141616] transition-colors cursor-pointer"
                    >
                        <ShoppingBag className="w-3.5 h-3.5 text-[#8F4524]" aria-hidden="true" />
                        <span>Edit bag items</span>
                    </button>
                </div>

                <ul className="divide-y divide-[#141616]/12 list-none m-0 p-0">
                    {bagItems.map((item) => (
                        <li
                            key={item.key}
                            className="py-4 flex items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[3px] mm-cfg-stage p-1.5 shrink-0 flex items-center justify-center border border-[#141616]/8">
                                    <img
                                        src={item.imageSrc}
                                        alt={`${item.modelName} in ${item.finishName}`}
                                        width={160}
                                        height={160}
                                        className="max-h-full w-auto object-contain"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <div className="font-display text-2xl font-medium text-[#141616] leading-tight truncate">
                                        {item.modelName}
                                    </div>
                                    <div className="text-xs text-[#4A4E4C] mt-0.5 truncate">
                                        {item.finishName} · {item.dimensions}
                                    </div>
                                    <div className="font-mono-tech text-[11px] text-[#5C605E] mt-1">
                                        {formatInr(item.unitPriceInr)} × {item.quantity} unit
                                        {item.quantity > 1 ? 's' : ''}
                                    </div>
                                </div>
                            </div>
                            <span className="font-mono-tech text-sm font-semibold text-[#141616] shrink-0">
                                {formatInr(item.unitPriceInr * item.quantity)}
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="hidden lg:flex items-center justify-between gap-6 pt-5 border-t border-[#141616]/12">
                    <div>
                        <span className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#5C605E]">
                            Estimated total{discountPercent > 0 ? ` (${discountPercent}% off)` : ''}
                        </span>
                        <span
                            data-testid="quote-summary-total"
                            className="font-display text-4xl font-semibold text-[#141616] leading-none"
                        >
                            {formatInr(estimatedTotalInr)}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={onNext}
                        className="btn btn-primary rounded-[3px] py-4 px-8 text-xs tracking-[0.1em] group"
                    >
                        <span>Continue to Order Details</span>
                        <ArrowRight
                            className="w-4 h-4 text-[#E49A74] transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 sm:space-y-10">
            {/* Full-Width Seamless Gallery Stage */}
            <figure className="m-0">
                <div
                    className={`relative w-full overflow-hidden rounded-[3px] border border-[#141616]/10 ${
                        preview.isStudio
                            ? preview.isIvoryBackdrop
                                ? 'mm-cfg-stage--ivory'
                                : 'mm-cfg-stage'
                            : 'bg-[#191B1B]'
                    }`}
                >
                    {/* Minimal View Mode Switcher (clean strip above image on mobile; floating overlay on sm+) */}
                    <div
                        className={`p-2.5 sm:p-0 flex justify-center sm:block ${
                            preview.isStudio ? 'border-b border-[#141616]/8 sm:border-0 bg-[#F3F0E9]/55 sm:bg-transparent' : 'bg-[#191B1B] sm:bg-transparent'
                        }`}
                    >
                        <div
                            role="group"
                            aria-label="Product photograph view"
                            className="sm:absolute sm:top-4 sm:left-4 z-10 inline-flex items-center p-0.5 rounded-[3px] bg-[#FAFAF8]/95 backdrop-blur-xs border border-[#141616]/12"
                        >
                            {VIEW_MODES.map((mode) => {
                                const active = viewMode === mode.id;
                                return (
                                    <button
                                        key={mode.id}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setViewMode(mode.id)}
                                        className={`px-3 py-1.5 text-[11px] font-medium rounded-[2px] cursor-pointer transition-colors min-h-[34px] ${
                                            active
                                                ? 'bg-[#191B1B] text-[#FAFAF8]'
                                                : 'text-[#4A4E4C] hover:text-[#141616]'
                                        }`}
                                    >
                                        {mode.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Product Photograph */}
                    <div className="h-[260px] sm:h-[360px] lg:h-[430px] w-full flex items-center justify-center">
                        <img
                            key={`${preview.src}-${viewMode}`}
                            src={preview.src}
                            alt={preview.alt}
                            width={1200}
                            height={900}
                            loading="eager"
                            className={`mm-cfg-img-transition ${
                                preview.isStudio
                                    ? 'mm-cfg-studio-img max-h-[96%] max-w-[96%] w-auto h-auto object-contain'
                                    : 'w-full h-full object-cover object-[50%_24%]'
                            }`}
                        />
                    </div>

                    {/* Subtle Honest Caption Note when finish/tier image uses reference plate */}
                    {preview.captionNote && (
                        <p className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 max-w-[260px] sm:max-w-none rounded-[2px] bg-[#FAFAF8]/92 backdrop-blur-xs border border-[#141616]/12 px-2.5 py-1 text-[11px] text-[#4A4E4C] m-0">
                            {preview.captionNote}
                        </p>
                    )}
                </div>

                {/* Calm Architectural Spec Placard Beneath Gallery */}
                <figcaption className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-5 pb-6 border-b border-[#141616]/14">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                            <span>{meta.editionCode}</span>
                            <span aria-hidden="true" className="text-[#141616]/25">
                                ·
                            </span>
                            <span>{getFinishShortLabel(selectedFinish)} Finish</span>
                        </div>
                        <h3
                            ref={headingRef}
                            tabIndex={-1}
                            className="font-display text-3xl sm:text-[2.6rem] font-medium text-[#141616] leading-[1.05] focus:outline-none"
                        >
                            {selectedModel.name}
                        </h3>
                        <p className="text-sm text-[#4A4E4C]">{meta.idealFor}</p>
                    </div>

                    <dl className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-6 gap-y-3 font-mono-tech text-xs m-0">
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.12em] text-[#5C605E]">
                                Dimensions (H×W×D)
                            </dt>
                            <dd className="text-[#141616] font-medium mt-0.5">
                                {selectedModel.height_mm} × {selectedModel.width_mm} ×{' '}
                                {selectedModel.depth_mm} mm
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.12em] text-[#5C605E]">
                                Capacity
                            </dt>
                            <dd className="text-[#141616] font-medium mt-0.5">
                                {selectedModel.pair_capacity} pairs
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.12em] text-[#5C605E]">
                                Weight
                            </dt>
                            <dd className="text-[#141616] font-medium mt-0.5">
                                {selectedModel.weight_kg.toFixed(1)} kg
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.12em] text-[#5C605E]">
                                Locks
                            </dt>
                            <dd className="text-[#141616] font-medium mt-0.5">
                                {selectedModel.lock_count} cam lock
                                {selectedModel.lock_count > 1 ? 's' : ''}
                            </dd>
                        </div>
                    </dl>
                </figcaption>
            </figure>

            {/* Cabinet Size Visual Selection Cards */}
            <fieldset className="border-0 p-0 m-0">
                <legend className="w-full p-0 pb-3.5 block">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-[#141616]">
                            1. Choose cabinet size
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#5C605E]">
                            All 152 mm (6 in) flush depth
                        </span>
                    </span>
                </legend>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {models.map((model) => {
                        const active = model.id === selectedModel.id;
                        return (
                            <label
                                key={model.id}
                                className={`mm-cfg-choice flex flex-col justify-between p-4 sm:p-5 rounded-[3px] border cursor-pointer min-h-[146px] ${
                                    active ? 'mm-cfg-choice-selected' : 'mm-cfg-choice-idle'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="product_model_id"
                                    value={model.id}
                                    checked={active}
                                    onChange={() => onSelectModel(model.id)}
                                    className="mm-sr-radio"
                                />

                                <div className="flex items-start justify-between gap-2">
                                    <CabinetSilhouette
                                        shelvesCount={model.shelves_count}
                                        lockCount={model.lock_count}
                                        heightMm={model.height_mm}
                                        active={active}
                                        className="w-10 h-14 sm:w-11 sm:h-16"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                                            active
                                                ? 'bg-[#B9653D] text-white'
                                                : 'border border-[#141616]/22 bg-transparent'
                                        }`}
                                    >
                                        {active && <Check className="w-3 h-3" />}
                                    </span>
                                </div>

                                <div className="mt-3.5 pt-3 border-t border-[#141616]/10 space-y-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-sm sm:text-[15px] font-semibold text-[#141616]">
                                            {model.shelves_count}-Shelf
                                        </span>
                                        <span className="font-mono-tech text-xs text-[#8F4524] font-medium">
                                            {model.pair_capacity} pairs
                                        </span>
                                    </div>
                                    <div className="flex items-baseline justify-between gap-2 font-mono-tech text-[11px] text-[#5C605E]">
                                        <span>{formatInr(model.base_price_inr)}</span>
                                        <span>{model.height_mm} mm H</span>
                                    </div>
                                </div>
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            {/* Powder-Coat Finish Visual Swatches */}
            <fieldset className="border-0 p-0 m-0 pt-2">
                <legend className="w-full p-0 pb-3.5 block">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-[#141616]">
                            2. Choose powder-coat finish
                        </span>
                        <span className="text-xs text-[#4A4E4C]">
                            Selected:{' '}
                            <strong className="text-[#141616]">{selectedFinish.name}</strong>
                        </span>
                    </span>
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {finishes.map((finish) => {
                        const active = finish.id === selectedFinish.id;
                        return (
                            <label
                                key={finish.id}
                                className={`mm-cfg-choice flex items-start gap-3.5 p-4 rounded-[3px] border cursor-pointer min-h-[88px] ${
                                    active ? 'mm-cfg-choice-selected' : 'mm-cfg-choice-idle'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="product_finish_id"
                                    value={finish.id}
                                    checked={active}
                                    onChange={() => onSelectFinish(finish.id)}
                                    className="mm-sr-radio"
                                />

                                <FinishSwatch finish={finish} active={active} size="md" />

                                <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-sm font-semibold text-[#141616]">
                                            {getFinishShortLabel(finish)}
                                        </span>
                                        <span
                                            className={`font-mono-tech text-[10.5px] shrink-0 ${
                                                active
                                                    ? 'text-[#8F4524] font-semibold'
                                                    : 'text-[#5C605E]'
                                            }`}
                                        >
                                            {finish.price_delta_inr === 0
                                                ? 'Included'
                                                : `+${formatInr(finish.price_delta_inr)}`}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#4A4E4C] leading-snug m-0">
                                        {getFinishDescription(finish)}
                                    </p>
                                </div>
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            {/* Desktop Action Bar (Mobile uses sticky bottom bar inside QuoteFormSection) */}
            <div className="hidden lg:flex items-center justify-between gap-6 pt-6 border-t border-[#141616]/14">
                <div className="flex items-baseline gap-4">
                    <div>
                        <span className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#5C605E]">
                            {quantity > 1 ? `Estimate (${quantity} units)` : 'Unit factory price'}
                        </span>
                        <div className="flex items-baseline gap-2.5 mt-0.5">
                            <span
                                data-testid="quote-summary-total"
                                className="font-display text-4xl font-semibold text-[#141616] leading-none"
                            >
                                {formatInr(quantity > 1 ? estimatedTotalInr : unitPriceInr)}
                            </span>
                            <span className="text-xs text-[#5C605E]">
                                Ex-factory Mumbai · 0.8 mm CRCA steel
                            </span>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onNext}
                    className="btn btn-primary rounded-[3px] py-4 px-8 text-xs tracking-[0.1em] group"
                >
                    <span>Continue to Order Details</span>
                    <ArrowRight
                        className="w-4 h-4 text-[#E49A74] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                    />
                </button>
            </div>
        </div>
    );
};
