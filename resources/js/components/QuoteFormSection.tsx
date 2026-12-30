import React, { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
    AlertCircle,
    Building2,
    Check,
    CheckCircle2,
    ChevronDown,
    Compass,
    Hash,
    Home,
    Mail,
    MapPin,
    MessageCircle,
    Minus,
    Phone,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Truck,
    User,
} from 'lucide-react';
import type {
    BuyerType,
    FactoryInfo,
    ProductFinish,
    ProductModel,
    QuoteConfirmation,
    SelectedConfig,
    WallType,
} from '@/types/metalmagic';
import { estimateFactoryPrice, formatInr } from '@/lib/sequenceEngine';
import { getStudioPlateForSelection } from '@/lib/productMeta';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { RevealSection } from '@/components/RevealSection';

interface QuoteFormSectionProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    factory: FactoryInfo;
    config: SelectedConfig;
    onChangeConfig: (patch: Partial<SelectedConfig>) => void;
    initialConfirmation?: QuoteConfirmation | null;
    kicker?: string;
    heading?: string;
    subheading?: string;
}

const quoteFormSchema = z.object({
    customer_name: z
        .string()
        .trim()
        .min(2, 'Enter your full name (at least 2 characters).')
        .max(120, 'Name must be under 120 characters.'),
    phone: z
        .string()
        .trim()
        .refine((val) => {
            const digits = val
                .replace(/\D+/g, '')
                .replace(/^91(?=\d{10}$)/, '')
                .replace(/^0(?=\d{10}$)/, '');
            return /^[6-9]\d{9}$/.test(digits);
        }, 'Enter a valid 10-digit Indian mobile number.'),
    email: z
        .string()
        .trim()
        .refine(
            (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
            'Enter a valid email address or leave blank.'
        ),
    city: z
        .string()
        .trim()
        .min(2, 'Enter your delivery city (e.g. Mumbai, Pune).')
        .max(80, 'City name is too long.'),
    pincode: z
        .string()
        .trim()
        .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian pincode.'),
    notes: z.string().max(1000, 'Notes must be under 1000 characters.'),
});

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

function getCsrfToken(): string {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
    return meta?.content ?? '';
}

const BUYER_OPTIONS: Array<{
    value: BuyerType;
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
    { value: 'homeowner', label: 'Homeowner', hint: '1–4 units', icon: Home },
    { value: 'interior_designer', label: 'Interior Studio', hint: '6% off 3+', icon: Compass },
    { value: 'bulk_dealer', label: 'Society / Bulk', hint: 'Up to 12% off', icon: Building2 },
];

const WALL_OPTIONS: Array<{ value: WallType; label: string; shortKit: string }> = [
    { value: 'concrete_brick', label: 'Concrete / Brick', shortKit: 'RCC anchors free' },
    { value: 'drywall_partition', label: 'AAC / Partition', shortKit: 'Toggle kit free' },
    { value: 'unsure', label: 'Not Sure', shortKit: 'Dual guide kit' },
];

export const QuoteFormSection: React.FC<QuoteFormSectionProps> = ({
    models,
    finishes,
    factory,
    config,
    onChangeConfig,
    initialConfirmation = null,
    kicker = 'Direct Factory Desk',
    heading = 'Get Your Factory Quote.',
    subheading = 'Instant INR estimate with free wall anchors and 48-hour Mumbai dispatch.',
}) => {
    const { items: bagItems, totalUnits: bagUnits, subtotalInr: bagSubtotal, clearBag, openBag } =
        useQuoteBag();

    const [useBagMode, setUseBagMode] = useState<boolean>(bagItems.length > 0);
    const [showNotes, setShowNotes] = useState<boolean>(false);
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [confirmation, setConfirmation] = useState<QuoteConfirmation | null>(initialConfirmation);

    const statusRef = useRef<HTMLDivElement | null>(null);
    const activeBagMode = useBagMode && bagItems.length > 0;

    const {
        register,
        handleSubmit,
        setError,
        setValue,
        watch,
        reset,
        formState: { errors, touchedFields, isSubmitting },
    } = useForm<QuoteFormValues>({
        resolver: zodResolver(quoteFormSchema),
        mode: 'onBlur',
        reValidateMode: 'onChange',
        shouldFocusError: true,
        defaultValues: {
            customer_name: '',
            phone: '',
            email: '',
            city: '',
            pincode: '',
            notes: '',
        },
    });

    const watchedValues = watch();

    const selectedModel = useMemo(
        () => models.find((m) => m.id === config.modelId) ?? models[1] ?? models[0],
        [models, config.modelId]
    );
    const selectedFinish = useMemo(
        () => finishes.find((f) => f.id === config.finishId) ?? finishes[0],
        [finishes, config.finishId]
    );

    const previewImgSrc = useMemo(
        () => getStudioPlateForSelection(selectedModel, selectedFinish),
        [selectedFinish, selectedModel]
    );

    const singlePricing = useMemo(
        () => estimateFactoryPrice(selectedModel, selectedFinish, config.quantity, config.buyerType),
        [selectedModel, selectedFinish, config.quantity, config.buyerType]
    );

    const bagPricing = useMemo(() => {
        const qty = Math.max(1, bagUnits);
        let discountPercent = 0;
        if (qty >= 10 || (config.buyerType === 'bulk_dealer' && qty >= 5)) {
            discountPercent = 12;
        } else if (qty >= 5 || (config.buyerType === 'interior_designer' && qty >= 3)) {
            discountPercent = 6;
        }
        const discountInr = Math.round(bagSubtotal * (discountPercent / 100));
        return {
            subtotal_inr: bagSubtotal,
            discount_percent: discountPercent,
            discount_inr: discountInr,
            estimated_total_inr: Math.max(0, bagSubtotal - discountInr),
        };
    }, [bagSubtotal, bagUnits, config.buyerType]);

    const activePricing = activeBagMode ? bagPricing : singlePricing;

    const nextDiscountHint = useMemo(() => {
        if (activeBagMode) return null;
        const q = config.quantity;
        if (config.buyerType === 'interior_designer' && q < 3) {
            return `+${3 - q} more for 6% off`;
        }
        if (config.buyerType === 'bulk_dealer' && q < 5) {
            return `+${5 - q} more for 12% off`;
        }
        if (q < 5) {
            return `+${5 - q} more for 6% off`;
        }
        if (q < 10 && config.buyerType !== 'bulk_dealer') {
            return `+${10 - q} more for 12% off`;
        }
        return null;
    }, [activeBagMode, config.buyerType, config.quantity]);

    const quickWhatsappHref = useMemo(() => {
        const digits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
        const summary = activeBagMode
            ? `${bagUnits} shortlisted cabinets (${formatInr(activePricing.estimated_total_inr)})`
            : `${selectedModel.name} in ${selectedFinish.name} × ${config.quantity} (${formatInr(activePricing.estimated_total_inr)})`;
        return `https://wa.me/${digits}?text=${encodeURIComponent(
            `Hello Metal Magic (India), I would like a factory quote for: ${summary}.`
        )}`;
    }, [activeBagMode, activePricing.estimated_total_inr, bagUnits, config.quantity, factory.whatsapp, selectedFinish.name, selectedModel.name]);

    const onValidSubmit = async (values: QuoteFormValues) => {
        setGeneralError(null);

        try {
            const urlParams = new URLSearchParams(window.location.search);
            const primaryItem = activeBagMode ? bagItems[0] : null;
            const requestPayload: Record<string, unknown> = {
                product_model_id: primaryItem ? primaryItem.modelId : selectedModel.id,
                product_finish_id: primaryItem ? primaryItem.finishId : selectedFinish.id,
                quantity: activeBagMode ? bagUnits : config.quantity,
                buyer_type: config.buyerType,
                wall_type: primaryItem ? primaryItem.wallType : config.wallType,
                customer_name: values.customer_name.trim(),
                phone: values.phone.trim(),
                email: values.email.trim() || null,
                city: values.city.trim(),
                pincode: values.pincode.trim(),
                notes: values.notes?.trim() || null,
                website_url: websiteUrl,
                utm_source: urlParams.get('utm_source'),
            };

            if (activeBagMode) {
                requestPayload.bag_items = bagItems.map((item) => ({
                    product_model_id: item.modelId,
                    product_finish_id: item.finishId,
                    quantity: item.quantity,
                    wall_type: item.wallType,
                }));
            }

            const response = await fetch('/quotes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
                body: JSON.stringify(requestPayload),
            });

            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 422 && payload.errors) {
                    const serverErrors = payload.errors as Record<string, string[]>;
                    Object.entries(serverErrors).forEach(([key, msgs]) => {
                        const mappedKey = (
                            key === 'phone_normalized' ? 'phone' : key
                        ) as keyof QuoteFormValues;
                        if (
                            ['customer_name', 'phone', 'email', 'city', 'pincode', 'notes'].includes(
                                mappedKey
                            )
                        ) {
                            setError(mappedKey, { type: 'server', message: msgs[0] });
                        } else {
                            setGeneralError(msgs[0]);
                        }
                    });
                    toast.error('Please review the highlighted fields.');
                } else if (response.status === 429) {
                    const msg = 'Too many requests. Please wait a minute and try again.';
                    setGeneralError(msg);
                    toast.error(msg);
                } else {
                    const msg = 'Could not submit your quote right now. Please try again.';
                    setGeneralError(msg);
                    toast.error(msg);
                }
                return;
            }

            if (payload.quote) {
                const confirmed = payload.quote as QuoteConfirmation;
                setConfirmation(confirmed);
                toast.success(`Quote #${confirmed.reference_code} logged with our Mumbai desk.`);
                if (activeBagMode) {
                    clearBag();
                    setUseBagMode(false);
                }
                window.setTimeout(() => {
                    statusRef.current?.focus();
                }, 60);
            }
        } catch {
            const msg = 'Network error. Please check your connection and try again.';
            setGeneralError(msg);
            toast.error(msg);
        }
    };

    const wallKitText: Record<WallType, string> = {
        concrete_brick: 'RCC / Brick Anchor Kit (Free)',
        drywall_partition: 'AAC / Toggle Anchor Kit (Free)',
        unsure: 'Dual Fastener Guide Kit (Free)',
    };

    const isFieldValid = (name: keyof QuoteFormValues) =>
        Boolean(
            touchedFields[name] &&
                !errors[name] &&
                String(watchedValues[name] ?? '').trim().length > 0
        );

    return (
        <RevealSection
            id="quote-form"
            ariaLabelledby="quote-form-heading"
            navTheme="ivory"
            deferred
            className="bg-[#F3F0E9] text-[#141616] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Clean Minimal Heading */}
                <div className="mb-8 lg:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                    <div className="space-y-2.5">
                        <span className="editorial-kicker">{kicker}</span>
                        <h2 id="quote-form-heading" className="type-editorial text-[#141616]">
                            {heading}
                        </h2>
                        <p className="text-sm sm:text-base text-[#2B2E2D] max-w-[48ch]">
                            {subheading}
                        </p>
                    </div>

                    {bagItems.length > 0 && !confirmation && (
                        <div className="inline-flex items-center border border-[#141616]/25 rounded-[2px] bg-[#FFFFFF] p-1 self-start">
                            <button
                                type="button"
                                onClick={() => setUseBagMode(true)}
                                aria-pressed={activeBagMode}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors ${
                                    activeBagMode
                                        ? 'bg-[#191B1B] text-[#FAFAF8]'
                                        : 'text-[#2B2E2D] hover:text-[#141616]'
                                }`}
                            >
                                Quote Bag ({bagUnits})
                            </button>
                            <button
                                type="button"
                                onClick={() => setUseBagMode(false)}
                                aria-pressed={!activeBagMode}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors ${
                                    !activeBagMode
                                        ? 'bg-[#191B1B] text-[#FAFAF8]'
                                        : 'text-[#2B2E2D] hover:text-[#141616]'
                                }`}
                            >
                                Single Cabinet
                            </button>
                        </div>
                    )}
                </div>

                {/* 4 + 8 Grid: Compact Visual Summary Left + Roomy High-Contrast Form Right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                    {/* Left 4 Cols: Compact Visual Live Estimate Card */}
                    <aside
                        aria-label="Configured cabinet summary"
                        className="lg:col-span-4 lg:sticky lg:top-24 rounded-[2px] bg-[#191B1B] text-[#FAFAF8] p-6 space-y-5 border border-white/15 shadow-[0_20px_50px_rgba(25,27,27,0.16)]"
                    >
                        {activeBagMode ? (
                            <>
                                <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/15">
                                    <div>
                                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#E49A74]">
                                            Quote Bag
                                        </span>
                                        <h3 className="font-display text-2xl font-medium text-white mt-0.5">
                                            {bagItems.length} Item{bagItems.length > 1 ? 's' : ''} ({bagUnits} Units)
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={openBag}
                                        className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#E49A74] hover:text-white cursor-pointer"
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Edit</span>
                                    </button>
                                </div>

                                <ul className="space-y-2.5 list-none m-0 p-0 text-sm">
                                    {bagItems.map((item) => (
                                        <li
                                            key={item.key}
                                            className="flex items-start justify-between gap-3 pb-2.5 border-b border-white/10 last:border-b-0 last:pb-0"
                                        >
                                            <div className="min-w-0">
                                                <div className="font-medium text-white">
                                                    {item.modelName} × {item.quantity}
                                                </div>
                                                <div className="text-xs text-[#D2D4D0]">
                                                    {item.finishName}
                                                </div>
                                            </div>
                                            <span className="font-mono-tech text-xs text-white shrink-0">
                                                {formatInr(item.unitPriceInr * item.quantity)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        ) : (
                            <div className="flex items-center gap-4 pb-5 border-b border-white/15">
                                <div className="w-20 h-20 rounded-[2px] bg-[#ECE9E4] overflow-hidden shrink-0 flex items-center justify-center p-1">
                                    <img
                                        src={previewImgSrc}
                                        alt={`${selectedModel.name} in ${selectedFinish.name}`}
                                        width={160}
                                        height={160}
                                        loading="lazy"
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.15em] text-[#E49A74] block">
                                        Your Selection
                                    </span>
                                    <h3 className="font-display text-2xl font-medium text-white leading-tight mt-0.5">
                                        {selectedModel.name}
                                    </h3>
                                    <p className="font-mono-tech text-[11px] text-[#E6E5E0] mt-1">
                                        {selectedModel.pair_capacity} Pairs · {selectedModel.height_mm}×
                                        {selectedModel.width_mm}×{selectedModel.depth_mm} mm
                                    </p>
                                </div>
                            </div>
                        )}

                        <dl className="space-y-2.5 text-sm">
                            {!activeBagMode && (
                                <>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-[#D2D4D0]">Finish</dt>
                                        <dd className="font-medium text-white text-right">
                                            {selectedFinish.name}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-[#D2D4D0]">Anchor Kit</dt>
                                        <dd className="font-medium text-white text-right">
                                            {wallKitText[config.wallType]}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-[#D2D4D0]">Unit Rate</dt>
                                        <dd className="font-mono-tech text-white">
                                            {formatInr(singlePricing.unit_price_inr)} × {config.quantity}
                                        </dd>
                                    </div>
                                </>
                            )}
                            {activePricing.discount_percent > 0 && (
                                <div className="flex items-center justify-between gap-3 text-[#E49A74] font-medium">
                                    <dt className="inline-flex items-center gap-1.5">
                                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Savings ({activePricing.discount_percent}%)</span>
                                    </dt>
                                    <dd className="font-mono-tech">
                                        -{formatInr(activePricing.discount_inr)}
                                    </dd>
                                </div>
                            )}
                            <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-white/15">
                                <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#E6E5E0]">
                                    Estimated Total
                                </dt>
                                <dd
                                    data-testid="quote-summary-total"
                                    className="font-display text-3xl sm:text-4xl font-semibold text-white"
                                >
                                    {formatInr(activePricing.estimated_total_inr)}
                                </dd>
                            </div>
                        </dl>

                        <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-[#E6E5E0]">
                            <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4 text-[#E49A74] shrink-0" aria-hidden="true" />
                                <span>48h Mumbai dispatch · Ships assembled</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-[#E49A74] shrink-0" aria-hidden="true" />
                                <span>Zero advance payment · Freight confirmed first</span>
                            </div>
                        </div>
                    </aside>

                    {/* Right 8 Cols: Crisp High-Contrast Architectural Form */}
                    <div className="lg:col-span-8 rounded-[2px] bg-[#FFFFFF] border border-[#141616]/20 shadow-[0_14px_40px_rgba(25,27,27,0.06)] p-5 sm:p-8">
                        {confirmation ? (
                            <div
                                ref={statusRef}
                                tabIndex={-1}
                                role="status"
                                aria-live="polite"
                                data-testid="quote-confirmation-card"
                                className="space-y-6 focus:outline-none"
                            >
                                <div className="flex items-start gap-3.5">
                                    <span className="w-11 h-11 rounded-[2px] bg-[#191B1B] text-[#E49A74] inline-flex items-center justify-center shrink-0 mt-0.5">
                                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                                            Quote Confirmed · Sakinaka Desk
                                        </div>
                                        <h3 className="font-display text-3xl font-semibold text-[#141616] mt-0.5">
                                            Reference {confirmation.reference_code}
                                        </h3>
                                        <p className="text-sm text-[#2B2E2D] mt-1">
                                            Thank you, {confirmation.customer_name}. We’ll send
                                            confirmed dispatch dates and freight to +91{' '}
                                            {confirmation.phone}.
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-[2px] border border-[#141616]/15 bg-[#F3F0E9] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-mono-tech text-[10px] uppercase text-[#4A4E4C] block">
                                            Cabinet
                                        </span>
                                        <strong className="text-[#141616]">
                                            {confirmation.model_name}
                                        </strong>
                                        <span className="block text-xs text-[#2B2E2D]">
                                            {confirmation.dimensions}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="font-mono-tech text-[10px] uppercase text-[#4A4E4C] block">
                                            Finish &amp; Units
                                        </span>
                                        <strong className="text-[#141616]">
                                            {confirmation.finish_name} · Qty {confirmation.quantity}
                                        </strong>
                                    </div>
                                    {confirmation.bag_summary &&
                                        confirmation.bag_summary.length > 1 && (
                                            <div className="sm:col-span-2 pt-2 border-t border-[var(--border-subtle)]">
                                                <span className="font-mono-tech text-[10px] uppercase text-[#4A4E4C] block mb-1">
                                                    Shortlist Items
                                                </span>
                                                <ul className="list-disc pl-4 space-y-0.5 text-xs text-[#2B2E2D]">
                                                    {confirmation.bag_summary.map((line) => (
                                                        <li key={line}>{line}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    <div>
                                        <span className="font-mono-tech text-[10px] uppercase text-[#4A4E4C] block">
                                            Delivery
                                        </span>
                                        <strong className="text-[#141616]">
                                            {confirmation.city}, {confirmation.pincode}
                                        </strong>
                                    </div>
                                    <div>
                                        <span className="font-mono-tech text-[10px] uppercase text-[#4A4E4C] block">
                                            Verified Estimate
                                        </span>
                                        <strong className="font-display text-2xl text-[#8F4524]">
                                            {formatInr(confirmation.pricing.estimated_total_inr)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <a
                                        href={confirmation.whatsapp_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-secondary text-xs"
                                    >
                                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                        <span>Send #{confirmation.reference_code} on WhatsApp</span>
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setConfirmation(null);
                                            reset();
                                        }}
                                        className="btn btn-ghost-light text-xs"
                                    >
                                        New Quote
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form
                                action="/quotes"
                                method="POST"
                                onSubmit={handleSubmit(onValidSubmit)}
                                noValidate
                                aria-labelledby="quote-form-heading"
                                className="space-y-7"
                            >
                                {/* Honeypot field hidden from assistive technology */}
                                <div aria-hidden="true" className="visually-hidden">
                                    <label htmlFor="website_url">Website</label>
                                    <input
                                        id="website_url"
                                        name="website_url"
                                        type="text"
                                        tabIndex={-1}
                                        autoComplete="off"
                                        value={websiteUrl}
                                        onChange={(e) => setWebsiteUrl(e.target.value)}
                                    />
                                </div>

                                {generalError && (
                                    <div
                                        role="alert"
                                        className="flex items-start gap-2.5 rounded-[2px] border border-[#B42318] bg-[#FEF3F2] text-[#912018] px-4 py-3 text-sm font-medium"
                                    >
                                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                                        <span>{generalError}</span>
                                    </div>
                                )}

                                {/* STEP 01: CONFIGURATION */}
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between border-b border-[#141616]/15 pb-2">
                                        <span className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-[#8F4524]">
                                            01 · Configure
                                        </span>
                                        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#4A4E4C]">
                                            All Prices Direct Factory
                                        </span>
                                    </div>

                                    {/* Buyer Type */}
                                    <fieldset className="border-0 p-0 m-0">
                                        <legend className="text-xs font-semibold text-[#141616] mb-2">
                                            Order Type
                                        </legend>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                            {BUYER_OPTIONS.map((opt) => {
                                                const checked = config.buyerType === opt.value;
                                                const Icon = opt.icon;
                                                return (
                                                    <label
                                                        key={opt.value}
                                                        className={`mm-choice-card flex items-center gap-3 px-3.5 py-3 rounded-[2px] border-[1.5px] cursor-pointer transition-colors ${
                                                            checked
                                                                ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                                : 'bg-[#FFFFFF] text-[#141616] border-[#141616]/25 hover:border-[#141616]'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="buyer_type"
                                                            value={opt.value}
                                                            checked={checked}
                                                            onChange={() =>
                                                                onChangeConfig({
                                                                    buyerType: opt.value,
                                                                })
                                                            }
                                                            className="visually-hidden"
                                                        />
                                                        <span
                                                            className={`w-8 h-8 rounded-[2px] flex items-center justify-center shrink-0 ${
                                                                checked
                                                                    ? 'bg-[#B9653D] text-[#FAFAF8]'
                                                                    : 'bg-[#F3F0E9] text-[#141616]'
                                                            }`}
                                                        >
                                                            <Icon className="w-4 h-4" aria-hidden />
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="block text-xs sm:text-[13px] font-semibold leading-tight">
                                                                {opt.label}
                                                            </span>
                                                            <span
                                                                className={`block font-mono-tech text-[10px] mt-0.5 ${
                                                                    checked
                                                                        ? 'text-[#E49A74]'
                                                                        : 'text-[#4A4E4C]'
                                                                }`}
                                                            >
                                                                {opt.hint}
                                                            </span>
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </fieldset>

                                    {!activeBagMode && (
                                        <>
                                            {/* Shelf Tier */}
                                            <fieldset className="border-0 p-0 m-0">
                                                <legend className="text-xs font-semibold text-[#141616] mb-2">
                                                    Cabinet Size <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                                </legend>
                                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                                    {models.map((m) => {
                                                        const active = m.id === config.modelId;
                                                        return (
                                                            <label
                                                                key={m.id}
                                                                className={`mm-choice-card flex flex-col justify-between p-3 rounded-[2px] border-[1.5px] cursor-pointer transition-colors ${
                                                                    active
                                                                        ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                                        : 'bg-[#FFFFFF] text-[#141616] border-[#141616]/25 hover:border-[#141616]'
                                                                }`}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name="product_model_id"
                                                                    value={m.id}
                                                                    checked={active}
                                                                    onChange={() =>
                                                                        onChangeConfig({
                                                                            modelId: m.id,
                                                                        })
                                                                    }
                                                                    className="visually-hidden"
                                                                />
                                                                <div className="flex items-center justify-between gap-1">
                                                                    <span className="font-display text-lg font-semibold leading-none">
                                                                        {m.shelves_count}-Shelf
                                                                    </span>
                                                                    {active && (
                                                                        <span className="w-4 h-4 rounded-full bg-[#B9653D] text-white inline-flex items-center justify-center">
                                                                            <Check className="w-2.5 h-2.5" aria-hidden="true" />
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="mt-2 flex items-center justify-between font-mono-tech text-[10.5px]">
                                                                    <span
                                                                        className={
                                                                            active
                                                                                ? 'text-[#E49A74]'
                                                                                : 'text-[#4A4E4C]'
                                                                        }
                                                                    >
                                                                        {m.pair_capacity} Pairs
                                                                    </span>
                                                                    <span className="font-semibold">
                                                                        {formatInr(m.base_price_inr)}
                                                                    </span>
                                                                </div>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </fieldset>

                                            {/* Full-Width Finish Grid (Zero Truncation) */}
                                            <fieldset className="border-0 p-0 m-0">
                                                <legend className="text-xs font-semibold text-[#141616] mb-2">
                                                    Powder-Coat Finish <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                                </legend>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                    {finishes.map((f) => {
                                                        const active = f.id === config.finishId;
                                                        return (
                                                            <label
                                                                key={f.id}
                                                                className={`mm-choice-card flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[2px] border-[1.5px] cursor-pointer transition-colors ${
                                                                    active
                                                                        ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                                        : 'bg-[#FFFFFF] text-[#141616] border-[#141616]/25 hover:border-[#141616]'
                                                                }`}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name="product_finish_id"
                                                                    value={f.id}
                                                                    checked={active}
                                                                    onChange={() =>
                                                                        onChangeConfig({
                                                                            finishId: f.id,
                                                                        })
                                                                    }
                                                                    className="visually-hidden"
                                                                />
                                                                <span className="flex items-center gap-2.5 min-w-0">
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="w-6 h-6 rounded-full shrink-0 overflow-hidden grid grid-cols-2 border border-black/25"
                                                                    >
                                                                        <span
                                                                            style={{
                                                                                backgroundColor:
                                                                                    f.frame_hex,
                                                                            }}
                                                                        />
                                                                        <span
                                                                            style={{
                                                                                backgroundColor:
                                                                                    f.door_hex,
                                                                            }}
                                                                        />
                                                                    </span>
                                                                    <span className="text-xs sm:text-[13px] font-semibold">
                                                                        {f.name}
                                                                    </span>
                                                                </span>
                                                                <span
                                                                    className={`font-mono-tech text-[10.5px] shrink-0 ${
                                                                        active
                                                                            ? 'text-[#E49A74]'
                                                                            : 'text-[#4A4E4C]'
                                                                    }`}
                                                                >
                                                                    {f.price_delta_inr === 0
                                                                        ? 'Included'
                                                                        : `+${formatInr(f.price_delta_inr)}`}
                                                                </span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </fieldset>

                                            {/* Wall Type + Quantity Stepper on One Balanced Row */}
                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                                                <fieldset className="sm:col-span-8 border-0 p-0 m-0">
                                                    <legend className="text-xs font-semibold text-[#141616] mb-2">
                                                        Wall Type (Free Anchor Kit)
                                                    </legend>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {WALL_OPTIONS.map((opt) => {
                                                            const checked =
                                                                config.wallType === opt.value;
                                                            return (
                                                                <label
                                                                    key={opt.value}
                                                                    className={`mm-choice-card px-2.5 py-2.5 rounded-[2px] border-[1.5px] text-center cursor-pointer transition-colors ${
                                                                        checked
                                                                            ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                                            : 'bg-[#FFFFFF] text-[#141616] border-[#141616]/25 hover:border-[#141616]'
                                                                    }`}
                                                                >
                                                                    <input
                                                                        type="radio"
                                                                        name="wall_type"
                                                                        value={opt.value}
                                                                        checked={checked}
                                                                        onChange={() =>
                                                                            onChangeConfig({
                                                                                wallType: opt.value,
                                                                            })
                                                                        }
                                                                        className="visually-hidden"
                                                                    />
                                                                    <span className="block text-[11.5px] font-semibold leading-tight">
                                                                        {opt.label}
                                                                    </span>
                                                                    <span
                                                                        className={`block font-mono-tech text-[9.5px] mt-0.5 ${
                                                                            checked
                                                                                ? 'text-[#E49A74]'
                                                                                : 'text-[#4A4E4C]'
                                                                        }`}
                                                                    >
                                                                        {opt.shortKit}
                                                                    </span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                </fieldset>

                                                <div className="sm:col-span-4">
                                                    <label
                                                        htmlFor="quote-qty"
                                                        className="block text-xs font-semibold text-[#141616] mb-2"
                                                    >
                                                        Quantity <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                                    </label>
                                                    <div className="flex items-center rounded-[2px] border-[1.5px] border-[#141616]/32 bg-[#FFFFFF] overflow-hidden h-[48px]">
                                                        <button
                                                            type="button"
                                                            aria-label="Decrease quantity"
                                                            onClick={() =>
                                                                onChangeConfig({
                                                                    quantity: Math.max(
                                                                        1,
                                                                        config.quantity - 1
                                                                    ),
                                                                })
                                                            }
                                                            className="w-11 h-full flex items-center justify-center text-[#141616] hover:bg-[#191B1B] hover:text-[#FAFAF8] transition-colors cursor-pointer"
                                                        >
                                                            <Minus className="w-4 h-4" aria-hidden="true" />
                                                        </button>
                                                        <input
                                                            id="quote-qty"
                                                            name="quantity"
                                                            type="text"
                                                            inputMode="numeric"
                                                            pattern="[0-9]+"
                                                            value={String(config.quantity)}
                                                            onChange={(e) => {
                                                                const parsed = parseInt(
                                                                    e.target.value.replace(/\D+/g, ''),
                                                                    10
                                                                );
                                                                onChangeConfig({
                                                                    quantity: Number.isNaN(parsed)
                                                                        ? 1
                                                                        : Math.min(
                                                                              500,
                                                                              Math.max(1, parsed)
                                                                          ),
                                                                });
                                                            }}
                                                            className="w-full h-full bg-transparent text-center font-mono-tech text-base font-semibold text-[#141616] focus:outline-none"
                                                            required
                                                        />
                                                        <button
                                                            type="button"
                                                            aria-label="Increase quantity"
                                                            onClick={() =>
                                                                onChangeConfig({
                                                                    quantity: Math.min(
                                                                        500,
                                                                        config.quantity + 1
                                                                    ),
                                                                })
                                                            }
                                                            className="w-11 h-full flex items-center justify-center text-[#141616] hover:bg-[#191B1B] hover:text-[#FAFAF8] transition-colors cursor-pointer"
                                                        >
                                                            <Plus className="w-4 h-4" aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                    {nextDiscountHint && (
                                                        <p className="mt-1 font-mono-tech text-[10px] font-medium text-[#8F4524]">
                                                            {nextDiscountHint}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* STEP 02: CLEAN 2-COLUMN DELIVERY & CONTACT */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-[#141616]/15 pb-2">
                                        <span className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-[#8F4524]">
                                            02 · Your Details
                                        </span>
                                        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#4A4E4C]">
                                            Takes 20 Seconds
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Full Name */}
                                        <div>
                                            <label
                                                htmlFor="quote-name"
                                                className="block text-xs font-semibold text-[#141616] mb-1.5"
                                            >
                                                Full Name <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                            </label>
                                            <div className="relative">
                                                <User
                                                    className="w-4 h-4 text-[#4A4E4C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                                    aria-hidden="true"
                                                />
                                                <input
                                                    id="quote-name"
                                                    type="text"
                                                    autoComplete="name"
                                                    enterKeyHint="next"
                                                    required
                                                    aria-invalid={
                                                        errors.customer_name ? 'true' : 'false'
                                                    }
                                                    aria-describedby={
                                                        errors.customer_name
                                                            ? 'err-customer-name'
                                                            : undefined
                                                    }
                                                    placeholder="Rohan Deshmukh"
                                                    className={`mm-modern-input has-icon has-trailing ${
                                                        errors.customer_name
                                                            ? 'is-error'
                                                            : isFieldValid('customer_name')
                                                              ? 'is-valid'
                                                              : ''
                                                    }`}
                                                    {...register('customer_name')}
                                                />
                                                {isFieldValid('customer_name') && (
                                                    <Check
                                                        className="w-4 h-4 text-emerald-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            {errors.customer_name && (
                                                <p
                                                    id="err-customer-name"
                                                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                >
                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                    <span>{errors.customer_name.message}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Phone / WhatsApp */}
                                        <div>
                                            <label
                                                htmlFor="quote-phone"
                                                className="block text-xs font-semibold text-[#141616] mb-1.5"
                                            >
                                                Mobile / WhatsApp <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                            </label>
                                            <div className="relative flex items-center">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 font-mono-tech text-xs font-medium text-[#141616] pr-2 border-r border-[#141616]/20 pointer-events-none">
                                                    <Phone className="w-3.5 h-3.5 text-[#4A4E4C]" aria-hidden="true" />
                                                    <span>+91</span>
                                                </span>
                                                <input
                                                    id="quote-phone"
                                                    type="tel"
                                                    inputMode="tel"
                                                    autoComplete="tel-national"
                                                    enterKeyHint="next"
                                                    required
                                                    aria-invalid={errors.phone ? 'true' : 'false'}
                                                    aria-describedby={
                                                        errors.phone ? 'err-phone' : 'hint-phone'
                                                    }
                                                    placeholder="98204 56789"
                                                    className={`mm-modern-input has-phone-prefix has-trailing font-mono-tech ${
                                                        errors.phone
                                                            ? 'is-error'
                                                            : isFieldValid('phone')
                                                              ? 'is-valid'
                                                              : ''
                                                    }`}
                                                    {...register('phone')}
                                                />
                                                {isFieldValid('phone') && (
                                                    <Check
                                                        className="w-4 h-4 text-emerald-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            <span id="hint-phone" className="visually-hidden">
                                                10-digit Indian mobile number
                                            </span>
                                            {errors.phone && (
                                                <p
                                                    id="err-phone"
                                                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                >
                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                    <span>{errors.phone.message}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* City */}
                                        <div>
                                            <label
                                                htmlFor="quote-city"
                                                className="block text-xs font-semibold text-[#141616] mb-1.5"
                                            >
                                                Delivery City <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                            </label>
                                            <div className="relative">
                                                <MapPin
                                                    className="w-4 h-4 text-[#4A4E4C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                                    aria-hidden="true"
                                                />
                                                <input
                                                    id="quote-city"
                                                    type="text"
                                                    autoComplete="address-level2"
                                                    enterKeyHint="next"
                                                    required
                                                    aria-invalid={errors.city ? 'true' : 'false'}
                                                    aria-describedby={
                                                        errors.city ? 'err-city' : undefined
                                                    }
                                                    placeholder="Mumbai, Pune, Bengaluru"
                                                    className={`mm-modern-input has-icon has-trailing ${
                                                        errors.city
                                                            ? 'is-error'
                                                            : isFieldValid('city')
                                                              ? 'is-valid'
                                                              : ''
                                                    }`}
                                                    {...register('city')}
                                                />
                                                {isFieldValid('city') && (
                                                    <Check
                                                        className="w-4 h-4 text-emerald-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            {errors.city && (
                                                <p
                                                    id="err-city"
                                                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                >
                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                    <span>{errors.city.message}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Pincode */}
                                        <div>
                                            <label
                                                htmlFor="quote-pincode"
                                                className="block text-xs font-semibold text-[#141616] mb-1.5"
                                            >
                                                6-Digit Pincode <span aria-hidden="true" className="text-[#B9653D]">*</span>
                                            </label>
                                            <div className="relative">
                                                <Hash
                                                    className="w-4 h-4 text-[#4A4E4C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                                    aria-hidden="true"
                                                />
                                                <input
                                                    id="quote-pincode"
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete="postal-code"
                                                    enterKeyHint="done"
                                                    maxLength={6}
                                                    required
                                                    aria-invalid={errors.pincode ? 'true' : 'false'}
                                                    aria-describedby={
                                                        errors.pincode ? 'err-pincode' : undefined
                                                    }
                                                    placeholder="400072"
                                                    className={`mm-modern-input has-icon has-trailing font-mono-tech ${
                                                        errors.pincode
                                                            ? 'is-error'
                                                            : isFieldValid('pincode')
                                                              ? 'is-valid'
                                                              : ''
                                                    }`}
                                                    {...register('pincode', {
                                                        onChange: (e) => {
                                                            const clean = e.target.value
                                                                .replace(/\D+/g, '')
                                                                .slice(0, 6);
                                                            setValue('pincode', clean);
                                                        },
                                                    })}
                                                />
                                                {isFieldValid('pincode') && (
                                                    <Check
                                                        className="w-4 h-4 text-emerald-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            {errors.pincode && (
                                                <p
                                                    id="err-pincode"
                                                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                >
                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                    <span>{errors.pincode.message}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Optional Email + Progressive Disclosure Notes Toggle */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                                        <div>
                                            <label
                                                htmlFor="quote-email"
                                                className="block text-xs font-semibold text-[#141616] mb-1.5"
                                            >
                                                Email{' '}
                                                <span className="font-normal text-[#4A4E4C]">
                                                    (Optional)
                                                </span>
                                            </label>
                                            <div className="relative">
                                                <Mail
                                                    className="w-4 h-4 text-[#4A4E4C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                                    aria-hidden="true"
                                                />
                                                <input
                                                    id="quote-email"
                                                    type="email"
                                                    autoComplete="email"
                                                    autoCapitalize="none"
                                                    autoCorrect="off"
                                                    spellCheck={false}
                                                    enterKeyHint="done"
                                                    aria-invalid={errors.email ? 'true' : 'false'}
                                                    aria-describedby={
                                                        errors.email ? 'err-email' : undefined
                                                    }
                                                    placeholder="name@example.in"
                                                    className={`mm-modern-input has-icon ${
                                                        errors.email ? 'is-error' : ''
                                                    }`}
                                                    {...register('email')}
                                                />
                                            </div>
                                            {errors.email && (
                                                <p
                                                    id="err-email"
                                                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                >
                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                    <span>{errors.email.message}</span>
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center">
                                            <button
                                                type="button"
                                                aria-expanded={showNotes}
                                                aria-controls="quote-notes-wrap"
                                                onClick={() => setShowNotes((prev) => !prev)}
                                                className="w-full h-[48px] px-4 rounded-[2px] border border-dashed border-[#141616]/35 hover:border-[#141616] bg-[#FAFAF8] text-xs font-semibold text-[#141616] flex items-center justify-between cursor-pointer transition-colors"
                                            >
                                                <span>
                                                    {showNotes
                                                        ? 'Hide delivery / wall note'
                                                        : '+ Add wall or delivery note (optional)'}
                                                </span>
                                                <ChevronDown
                                                    className={`w-4 h-4 text-[#8F4524] transition-transform ${
                                                        showNotes ? 'rotate-180' : ''
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                    </div>

                                    {showNotes && (
                                        <div id="quote-notes-wrap">
                                            <label
                                                htmlFor="quote-notes"
                                                className="block text-xs font-semibold text-[#141616] mb-1.5"
                                            >
                                                Wall Notes or Preferred Delivery Day
                                            </label>
                                            <textarea
                                                id="quote-notes"
                                                rows={3}
                                                maxLength={1000}
                                                placeholder="Door clearance, preferred delivery day, or custom RAL shade..."
                                                className="mm-modern-input pt-3 resize-y min-h-[84px]"
                                                {...register('notes')}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* High-Contrast Submit Row */}
                                <div className="pt-5 border-t border-[#141616]/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        data-testid="quote-submit-btn"
                                        className="btn btn-primary flex-1 py-4 px-7 text-xs uppercase tracking-[0.09em] disabled:opacity-60"
                                    >
                                        {isSubmitting
                                            ? 'Submitting Quote...'
                                            : activeBagMode
                                              ? `Request Quote (${bagUnits} Units) · ${formatInr(activePricing.estimated_total_inr)}`
                                              : `Request Factory Quote · ${formatInr(activePricing.estimated_total_inr)}`}
                                    </button>

                                    <a
                                        href={quickWhatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-ghost-light py-4 px-5 text-xs border-[#141616]/35"
                                    >
                                        <MessageCircle className="w-4 h-4 text-[#B9653D]" aria-hidden="true" />
                                        <span>WhatsApp</span>
                                    </a>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
