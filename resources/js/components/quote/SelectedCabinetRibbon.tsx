import React from 'react';
import { Pencil } from 'lucide-react';
import type { ProductFinish, ProductModel } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';
import { getStudioPlateForSelection } from '@/lib/productMeta';
import { FinishSwatch } from '@/components/quote/CabinetSilhouette';
import { getFinishShortLabel } from '@/components/quote/types';

interface SelectedCabinetRibbonProps {
    model: ProductModel;
    finish: ProductFinish;
    quantity: number;
    estimatedTotalInr: number;
    discountPercent: number;
    bagMode: boolean;
    bagItemCount: number;
    bagTotalUnits: number;
    onEditCabinet: () => void;
    showTotal?: boolean;
}

/**
 * Calm horizontal summary strip shown on Steps 2–3 so customers always see
 * what they configured and can jump back to edit without losing entered data.
 */
export const SelectedCabinetRibbon: React.FC<SelectedCabinetRibbonProps> = ({
    model,
    finish,
    quantity,
    estimatedTotalInr,
    discountPercent,
    bagMode,
    bagItemCount,
    bagTotalUnits,
    onEditCabinet,
    showTotal = true,
}) => {
    const thumbSrc = getStudioPlateForSelection(model, finish);

    return (
        <div className="flex items-center justify-between gap-3 sm:gap-5 px-3.5 py-3 sm:px-5 sm:py-3.5 rounded-[3px] border border-[#141616]/12 bg-[#FAFAF8]/90 mb-7 sm:mb-8">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                {!bagMode && (
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-[2px] mm-cfg-stage p-1 shrink-0 flex items-center justify-center border border-[#141616]/8">
                        <img
                            src={thumbSrc}
                            alt=""
                            width={96}
                            height={96}
                            className="mm-cfg-studio-img max-h-full w-auto object-contain"
                        />
                    </div>
                )}

                <div className="min-w-0">
                    {bagMode ? (
                        <>
                            <p className="font-display text-xl sm:text-2xl font-medium text-[#141616] leading-tight truncate">
                                {bagItemCount} shortlisted cabinet{bagItemCount > 1 ? 's' : ''}
                            </p>
                            <p className="font-mono-tech text-[11px] text-[#5C605E] mt-0.5">
                                {bagTotalUnits} total unit{bagTotalUnits > 1 ? 's' : ''} · Mumbai factory quote
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                <span className="font-display text-xl sm:text-2xl font-medium text-[#141616] leading-tight">
                                    {model.name}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs text-[#4A4E4C]">
                                    <FinishSwatch finish={finish} size="sm" />
                                    <span>{getFinishShortLabel(finish)}</span>
                                </span>
                            </div>
                            <p className="font-mono-tech text-[11px] text-[#5C605E] mt-0.5 truncate">
                                <span className="hidden sm:inline">
                                    {model.height_mm} × {model.width_mm} × {model.depth_mm} mm ·{' '}
                                    {model.pair_capacity} pairs
                                    {quantity > 1 ? ` · Qty ${quantity}` : ''}
                                </span>
                                <span className="sm:hidden">
                                    {model.height_mm}×{model.width_mm}×{model.depth_mm} mm
                                    {quantity > 1 ? ` · Qty ${quantity}` : ` · ${model.pair_capacity} pairs`}
                                </span>
                            </p>
                        </>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                {showTotal && (
                    <div className="hidden sm:block text-right">
                        <span className="block font-mono-tech text-xs text-[#5C605E] uppercase tracking-[0.08em]">
                            {discountPercent > 0 ? `${discountPercent}% off est.` : 'Est. total'}
                        </span>
                        <span className="font-display text-2xl font-semibold text-[#141616] leading-none">
                            {formatInr(estimatedTotalInr)}
                        </span>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onEditCabinet}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[3px] border border-[#141616]/18 bg-white text-xs font-medium text-[#141616] hover:border-[#141616] transition-colors cursor-pointer min-h-[40px]"
                >
                    <Pencil className="w-3 h-3 text-[#8F4524]" aria-hidden="true" />
                    <span>Edit</span>
                </button>
            </div>
        </div>
    );
};
