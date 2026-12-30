import React from 'react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Check,
    Loader2,
    MessageCircle,
    Pencil,
} from 'lucide-react';
import type {
    BuyerType,
    FactoryInfo,
    PricingBreakdown,
    ProductFinish,
    ProductModel,
    QuoteBagItem,
    WallType,
} from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';
import { getStudioPlateForSelection } from '@/lib/productMeta';
import { FinishSwatch } from '@/components/quote/CabinetSilhouette';
import {
    BUYER_OPTIONS,
    type QuoteFormValues,
    WALL_OPTIONS,
} from '@/components/quote/types';

interface StepSummaryProps {
    model: ProductModel;
    finish: ProductFinish;
    buyerType: BuyerType;
    wallType: WallType;
    quantity: number;
    pricing: PricingBreakdown;
    values: QuoteFormValues;
    factory: FactoryInfo;
    whatsappHref: string;
    isSubmitting: boolean;
    generalError: string | null;
    bagMode: boolean;
    bagItems: QuoteBagItem[];
    bagTotalUnits: number;
    onEditStep: (stepIndex: number) => void;
    onBack: () => void;
    headingRef: React.RefObject<HTMLHeadingElement | null>;
}

export const StepSummary: React.FC<StepSummaryProps> = ({
    model,
    finish,
    buyerType,
    wallType,
    quantity,
    pricing,
    values,
    factory,
    whatsappHref,
    isSubmitting,
    generalError,
    bagMode,
    bagItems,
    bagTotalUnits,
    onEditStep,
    onBack,
    headingRef,
}) => {
    const buyerMeta = BUYER_OPTIONS.find((b) => b.value === buyerType) ?? BUYER_OPTIONS[0];
    const wallMeta = WALL_OPTIONS.find((w) => w.value === wallType) ?? WALL_OPTIONS[0];
    const thumbSrc = getStudioPlateForSelection(model, finish);
    const totalUnits = bagMode ? bagTotalUnits : quantity;

    const includedList = [
        'Ships fully assembled from Mumbai',
        wallMeta.shortKit + ' (free)',
        model.lock_count > 1
            ? `Dual cam locks with 4 keys included`
            : 'Central cam lock with twin keys',
        '1:1 paper drilling template inside carton',
        factory.dispatch_lead_time,
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1.5">
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                        Step 04 · Specification &amp; Estimate
                    </p>
                    <h3
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-3xl sm:text-4xl font-medium text-[#141616] leading-tight focus:outline-none"
                    >
                        Price summary &amp; quotation
                    </h3>
                </div>
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4E4C] hover:text-[#141616] underline underline-offset-4 cursor-pointer"
                >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit delivery</span>
                </button>
            </div>

            {generalError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[3px] border border-[#B42318]/40 bg-[#FEF3F2] text-[#912018] px-4 py-3 text-sm font-medium"
                >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{generalError}</span>
                </div>
            )}

            {/* Architectural Specification Sheet */}
            <div className="rounded-[4px] bg-[#FFFFFF] border border-[#141616]/14 shadow-[0_24px_60px_-36px_rgba(25,27,27,0.22)] overflow-hidden">
                {/* Top Product / Bag Band */}
                <div className="p-5 sm:p-8 border-b border-[#141616]/12">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                        {bagMode ? (
                            <div className="space-y-2.5 flex-1 min-w-0">
                                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#5C605E]">
                                    Shortlisted Quote Bag ({bagItems.length} item
                                    {bagItems.length > 1 ? 's' : ''})
                                </span>
                                <ul className="space-y-2 list-none m-0 p-0">
                                    {bagItems.map((item) => (
                                        <li
                                            key={item.key}
                                            className="flex items-baseline justify-between gap-4 text-sm"
                                        >
                                            <span className="text-[#141616] font-medium truncate">
                                                {item.modelName} · {item.finishName} × {item.quantity}
                                            </span>
                                            <span className="font-mono-tech text-xs text-[#4A4E4C] shrink-0">
                                                {formatInr(item.unitPriceInr * item.quantity)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[3px] mm-cfg-stage p-1.5 shrink-0 flex items-center justify-center border border-[#141616]/8">
                                    <img
                                        src={thumbSrc}
                                        alt={`${model.name} in ${finish.name}`}
                                        width={160}
                                        height={160}
                                        className="mm-cfg-studio-img max-h-full w-auto object-contain"
                                    />
                                </div>
                                <div className="min-w-0 space-y-1">
                                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#8F4524]">
                                        {model.shelves_count}-Shelf · {model.pair_capacity} pairs
                                    </span>
                                    <h4 className="font-display text-2xl sm:text-3xl font-medium text-[#141616] leading-tight">
                                        {model.name}
                                    </h4>
                                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2.5 gap-y-1 text-xs text-[#4A4E4C]">
                                        <span className="inline-flex items-center gap-1.5">
                                            <FinishSwatch finish={finish} size="sm" />
                                            <span>{finish.name}</span>
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="hidden sm:inline text-[#141616]/25"
                                        >
                                            ·
                                        </span>
                                        <span className="font-mono-tech">
                                            {model.height_mm} × {model.width_mm} × {model.depth_mm} mm
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => onEditStep(0)}
                            className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-[#141616] hover:text-[#8F4524] underline underline-offset-4 cursor-pointer shrink-0"
                        >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Edit cabinet</span>
                        </button>
                    </div>

                    {/* Editable Order & Delivery Summary Row */}
                    <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6 pt-5 border-t border-[#141616]/10 text-sm m-0">
                        <div className="flex items-start justify-between gap-2 sm:block">
                            <div>
                                <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#5C605E]">
                                    Order details
                                </dt>
                                <dd className="font-semibold text-[#141616] mt-1">
                                    {buyerMeta.label} · {totalUnits} unit{totalUnits > 1 ? 's' : ''}
                                </dd>
                                <button
                                    type="button"
                                    onClick={() => onEditStep(1)}
                                    className="mt-1 text-xs text-[#8F4524] hover:underline cursor-pointer"
                                >
                                    Edit order
                                </button>
                            </div>
                        </div>

                        <div>
                            <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#5C605E]">
                                Delivery site
                            </dt>
                            <dd className="font-semibold text-[#141616] mt-1">
                                {values.city || '—'} {values.pincode ? `· ${values.pincode}` : ''}
                            </dd>
                            <dd className="text-xs text-[#4A4E4C] mt-0.5">{wallMeta.label}</dd>
                            <button
                                type="button"
                                onClick={() => onEditStep(2)}
                                className="mt-1 text-xs text-[#8F4524] hover:underline cursor-pointer"
                            >
                                Edit delivery
                            </button>
                        </div>

                        <div>
                            <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#5C605E]">
                                Contact
                            </dt>
                            <dd className="font-semibold text-[#141616] mt-1">
                                {values.customer_name || '—'}
                            </dd>
                            <dd className="font-mono-tech text-xs text-[#4A4E4C] mt-0.5">
                                +91 {values.phone || '—'}
                            </dd>
                            {values.email?.trim() && (
                                <dd className="text-xs text-[#5C605E] mt-0.5 truncate">
                                    {values.email.trim()}
                                </dd>
                            )}
                        </div>
                    </dl>
                </div>

                {/* Bottom Split: Price Breakdown + Included + Primary CTA */}
                <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="md:col-span-5 p-5 sm:p-8 bg-[#FAF8F4] border-b md:border-b-0 md:border-r border-[#141616]/10 space-y-3.5">
                        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#5C605E] block">
                            Included with every cabinet
                        </span>
                        <ul className="space-y-2.5 list-none m-0 p-0">
                            {includedList.map((line) => (
                                <li
                                    key={line}
                                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#2B2E2D] leading-snug"
                                >
                                    <Check
                                        className="w-4 h-4 text-[#8F4524] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>{line}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="text-[11.5px] text-[#5C605E] pt-2 border-t border-[#141616]/10 m-0">
                            Freight is quoted separately based on your delivery pincode. No payment
                            is collected here.
                        </p>
                    </div>

                    <div className="md:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-6">
                        <dl className="space-y-2.5 text-sm m-0">
                            {!bagMode && (
                                <>
                                    <div className="flex items-center justify-between gap-3 text-[#4A4E4C]">
                                        <dt>
                                            Unit price
                                            {finish.price_delta_inr > 0 && (
                                                <span className="block text-[11px] text-[#5C605E]">
                                                    Base {formatInr(model.base_price_inr)} +{' '}
                                                    {formatInr(finish.price_delta_inr)} finish
                                                </span>
                                            )}
                                        </dt>
                                        <dd className="font-mono-tech text-xs font-medium text-[#141616]">
                                            {formatInr(pricing.unit_price_inr)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 text-[#4A4E4C]">
                                        <dt>Quantity</dt>
                                        <dd className="font-mono-tech text-xs font-medium text-[#141616]">
                                            × {quantity}
                                        </dd>
                                    </div>
                                </>
                            )}
                            <div className="flex items-center justify-between gap-3 text-[#4A4E4C]">
                                <dt>Subtotal</dt>
                                <dd className="font-mono-tech text-xs font-medium text-[#141616]">
                                    {formatInr(pricing.subtotal_inr)}
                                </dd>
                            </div>
                            {pricing.discount_percent > 0 && (
                                <div className="flex items-center justify-between gap-3 text-[#15803D] font-medium">
                                    <dt>Volume discount ({pricing.discount_percent}%)</dt>
                                    <dd className="font-mono-tech text-xs font-semibold">
                                        −{formatInr(pricing.discount_inr)}
                                    </dd>
                                </div>
                            )}
                            <div className="flex items-baseline justify-between gap-3 pt-4 mt-1 border-t border-[#141616]/14">
                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#141616]">
                                        Estimated total
                                    </dt>
                                    <span className="block text-xs text-[#5C605E] mt-0.5">
                                        Ex-factory Mumbai
                                    </span>
                                </div>
                                <dd
                                    data-testid="quote-summary-total"
                                    className="font-display text-4xl font-semibold text-[#141616] leading-none"
                                >
                                    {formatInr(pricing.estimated_total_inr)}
                                </dd>
                            </div>
                        </dl>

                        <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    data-testid="quote-submit-btn"
                                    className="btn btn-primary rounded-[3px] flex-1 py-4 px-6 text-xs tracking-[0.1em] disabled:opacity-65 group"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2
                                                className="w-4 h-4 animate-spin text-[#E49A74]"
                                                aria-hidden="true"
                                            />
                                            <span>Preparing Your Quote...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Get My Factory Quote</span>
                                            <ArrowRight
                                                className="w-4 h-4 text-[#E49A74] transition-transform duration-200 group-hover:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </>
                                    )}
                                </button>

                                <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-ghost-light rounded-[3px] py-4 px-5 text-xs border-[#141616]/24 hover:border-[#141616]"
                                >
                                    <MessageCircle
                                        className="w-4 h-4 text-[#15803D]"
                                        aria-hidden="true"
                                    />
                                    <span>WhatsApp</span>
                                </a>
                            </div>
                            <p className="text-xs text-[#5C605E] m-0">
                                Factory team responds from Sakinaka, Mumbai with confirmed freight
                                and dispatch dates.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
