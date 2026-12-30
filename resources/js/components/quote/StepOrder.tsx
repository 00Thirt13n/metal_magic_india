import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import type { BuyerType, PricingBreakdown } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';
import { BUYER_OPTIONS, computeDiscountGoal } from '@/components/quote/types';

interface StepOrderProps {
    buyerType: BuyerType;
    quantity: number;
    qtyDraft: string;
    pricing: PricingBreakdown;
    onChangeBuyerType: (type: BuyerType) => void;
    onCommitQuantity: (next: number) => void;
    onQtyInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onQtyInputBlur: () => void;
    onBack: () => void;
    onNext: () => void;
    bagMode: boolean;
    bagTotalUnits: number;
    headingRef: React.RefObject<HTMLHeadingElement | null>;
}

const QTY_PRESETS = [1, 3, 5, 10];

export const StepOrder: React.FC<StepOrderProps> = ({
    buyerType,
    quantity,
    qtyDraft,
    pricing,
    onChangeBuyerType,
    onCommitQuantity,
    onQtyInputChange,
    onQtyInputBlur,
    onBack,
    onNext,
    bagMode,
    bagTotalUnits,
    headingRef,
}) => {
    const effectiveQty = bagMode ? bagTotalUnits : quantity;
    const goal = useMemo(
        () => computeDiscountGoal(buyerType, effectiveQty),
        [buyerType, effectiveQty]
    );

    const projectedSavingAtNextTier = useMemo(() => {
        if (!goal.nextPercent || !goal.nextThreshold || bagMode) return null;
        return Math.round(
            pricing.unit_price_inr * goal.nextThreshold * (goal.nextPercent / 100)
        );
    }, [bagMode, goal.nextPercent, goal.nextThreshold, pricing.unit_price_inr]);

    return (
        <div className="max-w-3xl mx-auto space-y-8 sm:space-y-9">
            <div className="space-y-1.5">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                    Step 02 · Pricing Tier
                </p>
                <h3
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-display text-3xl sm:text-4xl font-medium text-[#141616] leading-tight focus:outline-none"
                >
                    Select order type &amp; quantity
                </h3>
                <p className="text-sm text-[#4A4E4C] max-w-[56ch]">
                    Volume discounts apply automatically to your factory quotation — no coupon code
                    needed.
                </p>
            </div>

            {/* Order Type Selection Cards */}
            <fieldset className="border-0 p-0 m-0">
                <legend className="text-sm font-semibold text-[#141616] p-0 pb-3.5 block">
                    Who is this order for?
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {BUYER_OPTIONS.map((opt) => {
                        const active = buyerType === opt.value;
                        return (
                            <label
                                key={opt.value}
                                className={`mm-cfg-choice flex flex-col justify-between p-4 sm:p-5 rounded-[3px] border cursor-pointer min-h-[126px] ${
                                    active ? 'mm-cfg-choice-selected' : 'mm-cfg-choice-idle'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="buyer_type"
                                    value={opt.value}
                                    checked={active}
                                    onChange={() => onChangeBuyerType(opt.value)}
                                    className="mm-sr-radio"
                                />

                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="block text-base font-semibold text-[#141616]">
                                            {opt.label}
                                        </span>
                                        <span className="block text-xs text-[#5C605E] mt-0.5">
                                            {opt.subtitle}
                                        </span>
                                    </div>
                                    <span
                                        aria-hidden="true"
                                        className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
                                            active
                                                ? 'bg-[#B9653D] text-white'
                                                : 'border border-[#141616]/22'
                                        }`}
                                    >
                                        {active && <Check className="w-3 h-3" />}
                                    </span>
                                </div>

                                <div className="mt-4 pt-3 border-t border-[#141616]/10">
                                    <span
                                        className={`font-mono-tech text-xs font-semibold ${
                                            active ? 'text-[#8F4524]' : 'text-[#141616]'
                                        }`}
                                    >
                                        {opt.ruleBadge}
                                    </span>
                                </div>
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            {/* Quantity Stepper + Quick Pick + Dynamic Volume Savings Meter */}
            {!bagMode ? (
                <div className="rounded-[3px] bg-[#FFFFFF] border border-[#141616]/12 p-5 sm:p-7 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                        <div>
                            <label
                                htmlFor="quote-qty"
                                className="block text-sm font-semibold text-[#141616]"
                            >
                                Quantity (cabinets)
                            </label>
                            <p className="text-xs text-[#5C605E] mt-0.5">
                                Orders of 5 or more receive an automatic 6% discount (12% for Bulk
                                or 10+ units).
                            </p>
                        </div>

                        <div className="flex items-center rounded-[3px] border border-[#141616]/24 bg-[#FAFAF8] focus-within:bg-white focus-within:border-[#191B1B] focus-within:ring-3 focus-within:ring-[#B9653D]/16 overflow-hidden h-[50px] w-full sm:w-[172px] shrink-0 transition-all">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => onCommitQuantity(quantity - 1)}
                                disabled={quantity <= 1}
                                className="w-12 h-full flex items-center justify-center text-[#141616] hover:bg-[#F3F0E9] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                                <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <input
                                id="quote-qty"
                                name="quantity"
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]+"
                                value={qtyDraft}
                                onChange={onQtyInputChange}
                                onBlur={onQtyInputBlur}
                                aria-describedby="discount-goal-status"
                                className="w-full h-full bg-transparent text-center font-mono-tech text-lg font-semibold text-[#141616] focus:outline-none"
                                required
                            />
                            <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => onCommitQuantity(quantity + 1)}
                                disabled={quantity >= 500}
                                className="w-12 h-full flex items-center justify-center text-[#141616] hover:bg-[#F3F0E9] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    {/* Quick-Select Quantity Presets */}
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
                        <span className="text-xs text-[#5C605E] sm:mr-1">Quick select:</span>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            {QTY_PRESETS.map((preset) => {
                                const selected = quantity === preset;
                                return (
                                    <button
                                        key={preset}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => onCommitQuantity(preset)}
                                        className={`px-2.5 sm:px-3.5 py-1.5 rounded-[3px] border font-mono-tech text-[11.5px] sm:text-xs cursor-pointer transition-colors min-h-[38px] ${
                                            selected
                                                ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                : 'bg-[#FAFAF8] text-[#141616] border-[#141616]/18 hover:border-[#141616]'
                                        }`}
                                    >
                                        {preset}
                                        {preset === 5
                                            ? buyerType === 'bulk_dealer'
                                                ? ' · 12% off'
                                                : ' · 6% off'
                                            : preset === 10
                                              ? ' · 12% off'
                                              : preset === 3 && buyerType === 'interior_designer'
                                                ? ' · 6% off'
                                                : ''}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Volume Savings Progress Track */}
                    <div className="pt-4 border-t border-[#141616]/10 space-y-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p
                                id="discount-goal-status"
                                className={`text-xs sm:text-[13px] m-0 ${
                                    goal.appliedPercent > 0
                                        ? 'font-semibold text-[#8F4524]'
                                        : 'text-[#4A4E4C]'
                                }`}
                            >
                                {goal.summaryText}
                            </p>
                            {goal.appliedPercent > 0 ? (
                                <span className="font-mono-tech text-xs font-semibold text-[#15803D]">
                                    You save {formatInr(pricing.discount_inr)}
                                </span>
                            ) : (
                                projectedSavingAtNextTier && (
                                    <span className="font-mono-tech text-xs text-[#5C605E]">
                                        Save {formatInr(projectedSavingAtNextTier)} at{' '}
                                        {goal.nextThreshold} units
                                    </span>
                                )
                            )}
                        </div>
                        <div
                            aria-hidden="true"
                            className="h-1.5 w-full rounded-full bg-[#ECE8E0] overflow-hidden"
                        >
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                    goal.appliedPercent > 0 ? 'bg-[#B9653D]' : 'bg-[#191B1B]/65'
                                }`}
                                style={{ width: `${Math.max(6, Math.round(goal.progressRatio * 100))}%` }}
                            />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="rounded-[3px] bg-[#FFFFFF] border border-[#141616]/12 p-5 sm:p-6 space-y-3">
                    <p
                        id="discount-goal-status"
                        className={`text-sm m-0 ${
                            goal.appliedPercent > 0
                                ? 'font-semibold text-[#8F4524]'
                                : 'text-[#4A4E4C]'
                        }`}
                    >
                        {goal.summaryText}
                    </p>
                    <p className="text-xs text-[#5C605E] m-0">
                        Total across Quote Bag: {bagTotalUnits} cabinet
                        {bagTotalUnits > 1 ? 's' : ''}. Adjust individual item counts from the
                        Quote Bag drawer.
                    </p>
                </div>
            )}

            {/* Calm Hairline Live Estimate Ledger */}
            <dl className="pt-5 border-t border-[#141616]/14 space-y-2.5 text-sm m-0">
                {!bagMode && (
                    <div className="flex items-center justify-between gap-3 text-[#4A4E4C]">
                        <dt>
                            {formatInr(pricing.unit_price_inr)} × {quantity} cabinet
                            {quantity > 1 ? 's' : ''}
                        </dt>
                        <dd className="font-mono-tech text-xs font-medium text-[#141616]">
                            {formatInr(pricing.subtotal_inr)}
                        </dd>
                    </div>
                )}
                {pricing.discount_percent > 0 && (
                    <div className="flex items-center justify-between gap-3 text-[#8F4524] font-medium">
                        <dt>Volume discount ({pricing.discount_percent}%)</dt>
                        <dd className="font-mono-tech text-xs font-semibold">
                            −{formatInr(pricing.discount_inr)}
                        </dd>
                    </div>
                )}
                <div className="flex items-baseline justify-between gap-3 pt-3 border-t border-[#141616]/10">
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#141616]">
                            Estimated total
                        </dt>
                        <span className="block text-xs text-[#5C605E] mt-0.5">
                            Ex-factory Mumbai · Freight confirmed by pincode
                        </span>
                    </div>
                    <dd
                        data-testid="quote-summary-total"
                        className="font-display text-3xl sm:text-4xl font-semibold text-[#141616] leading-none"
                    >
                        {formatInr(pricing.estimated_total_inr)}
                    </dd>
                </div>
            </dl>

            {/* Step Navigation (Desktop; mobile uses sticky bottom bar + inline back link) */}
            <div className="flex items-center justify-between gap-4 pt-6">
                <button
                    type="button"
                    onClick={onBack}
                    className="btn btn-ghost-light rounded-[3px] py-3.5 px-5 text-xs"
                >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back</span>
                </button>
                <button
                    type="button"
                    onClick={onNext}
                    className="hidden lg:inline-flex btn btn-primary rounded-[3px] py-4 px-8 text-xs tracking-[0.1em] group"
                >
                    <span>Continue to Delivery</span>
                    <ArrowRight
                        className="w-4 h-4 text-[#E49A74] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                    />
                </button>
            </div>
        </div>
    );
};
