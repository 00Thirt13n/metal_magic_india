import React, { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
    AlertCircle,
    Building2,
    Check,
    CheckCircle2,
    Compass,
    Factory,
    Hash,
    HelpCircle,
    Home,
    Layers,
    Mail,
    MapPin,
    MessageCircle,
    MessageSquare,
    Minus,
    Phone,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Truck,
    User,
    Wrench,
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
import { useQuoteBag } from '@/context/QuoteBagContext';
import { MotionReveal, RevealSection, SECTION_EASE } from '@/components/RevealSection';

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
        }, 'Enter a valid 10-digit Indian mobile or WhatsApp number.'),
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
        .min(2, 'Enter your delivery city (e.g. Mumbai, Pune, Bengaluru).')
        .max(80, 'City name is too long.'),
    pincode: z
        .string()
        .trim()
        .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian pincode (e.g. 400072).'),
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
    { value: 'homeowner', label: 'Homeowner', hint: '1–4 cabinets', icon: Home },
    { value: 'interior_designer', label: 'Interior Studio', hint: '6% off 3+', icon: Compass },
    { value: 'bulk_dealer', label: 'Society / Trade', hint: 'Up to 12% off', icon: Building2 },
];

const WALL_OPTIONS: Array<{
    value: WallType;
    label: string;
    kit: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
    {
        value: 'concrete_brick',
        label: 'Concrete / Brick',
        kit: 'Heavy-duty RCC sleeve anchors',
        icon: Wrench,
    },
    {
        value: 'drywall_partition',
        label: 'AAC / Partition',
        kit: 'Hollow-block toggle fasteners',
        icon: Layers,
    },
    {
        value: 'unsure',
        label: 'Not Sure Yet',
        kit: 'Dual fastener guidance pack',
        icon: HelpCircle,
    },
];

export const QuoteFormSection: React.FC<QuoteFormSectionProps> = ({
    models,
    finishes,
    factory,
    config,
    onChangeConfig,
    initialConfirmation = null,
    kicker = 'Direct Mumbai Factory Desk',
    heading = 'Less Clutter. More Living.',
    subheading = 'Request your direct factory quote with transparent INR pricing, wall-matched anchor hardware, and confirmed dispatch timelines from Sakinaka, Mumbai.',
}) => {
    const { items: bagItems, totalUnits: bagUnits, subtotalInr: bagSubtotal, clearBag, openBag } =
        useQuoteBag();

    const [useBagMode, setUseBagMode] = useState<boolean>(bagItems.length > 0);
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
            return `Add ${3 - q} more for 6% studio discount`;
        }
        if (config.buyerType === 'bulk_dealer' && q < 5) {
            return `Add ${5 - q} more for 12% bulk discount`;
        }
        if (q < 5) {
            return `Add ${5 - q} more for 6% volume savings`;
        }
        if (q < 10 && config.buyerType !== 'bulk_dealer') {
            return `Add ${10 - q} more for 12% volume savings`;
        }
        return null;
    }, [activeBagMode, config.buyerType, config.quantity]);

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
                    const msg =
                        'Too many quote requests in a short period. Please wait a minute and try again.';
                    setGeneralError(msg);
                    toast.error(msg);
                } else {
                    const msg =
                        'Could not submit your quote right now. Please check your details and try again.';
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
            const msg = 'Network error while reaching the Sakinaka factory desk. Please try again.';
            setGeneralError(msg);
            toast.error(msg);
        }
    };

    const wallKitText: Record<WallType, string> = {
        concrete_brick: 'RCC Concrete / Brick Anchor Kit Included',
        drywall_partition: 'AAC / Hollow Block Toggle Anchor Kit Included',
        unsure: 'Dual Fastener Guidance Kit Included',
    };

    const isFieldValid = (name: keyof QuoteFormValues) =>
        Boolean(touchedFields[name] && !errors[name] && String(watchedValues[name] ?? '').trim().length > 0);

    return (
        <RevealSection
            id="quote-form"
            ariaLabelledby="quote-form-heading"
            navTheme="ivory"
            deferred
            className="bg-[#F3F0E9] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                <MotionReveal
                    direction="up"
                    className="mb-10 lg:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
                >
                    <div className="space-y-3">
                        <span className="editorial-kicker">{kicker}</span>
                        <h2
                            id="quote-form-heading"
                            className="type-editorial text-[#191B1B]"
                            style={{ maxWidth: '18ch' }}
                        >
                            {heading}
                        </h2>
                        <p
                            className="text-sm sm:text-base text-[#4D5150] leading-relaxed"
                            style={{ maxWidth: '54ch' }}
                        >
                            {subheading}
                        </p>
                    </div>

                    {bagItems.length > 0 && !confirmation && (
                        <div className="inline-flex items-center border border-[var(--border-interactive)] rounded-md bg-[#FAFAF8] p-1 self-start shadow-xs">
                            <button
                                type="button"
                                onClick={() => setUseBagMode(true)}
                                aria-pressed={activeBagMode}
                                className={`px-4 py-2 text-xs font-semibold rounded-[4px] cursor-pointer transition-colors ${
                                    activeBagMode
                                        ? 'bg-[#B9653D] text-[#FAFAF8] shadow-xs'
                                        : 'text-[var(--text-secondary)] hover:text-[#191B1B]'
                                }`}
                            >
                                Quote Bag ({bagUnits})
                            </button>
                            <button
                                type="button"
                                onClick={() => setUseBagMode(false)}
                                aria-pressed={!activeBagMode}
                                className={`px-4 py-2 text-xs font-semibold rounded-[4px] cursor-pointer transition-colors ${
                                    !activeBagMode
                                        ? 'bg-[#B9653D] text-[#FAFAF8] shadow-xs'
                                        : 'text-[var(--text-secondary)] hover:text-[#191B1B]'
                                }`}
                            >
                                Single Cabinet
                            </button>
                        </div>
                    )}
                </MotionReveal>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                    {/* Left 5 Cols: Deep Graphite Live Specification & Estimate Card */}
                    <MotionReveal direction="left" delay={0.08} className="lg:col-span-5 lg:sticky lg:top-24">
                        <aside
                            aria-label="Configured rack summary"
                            className="rounded-lg bg-[#191B1B] text-[#FAFAF8] p-6 sm:p-8 space-y-6 border border-[var(--border-dark-subtle)] shadow-[0_24px_64px_rgba(25,27,27,0.16)]"
                        >
                            {activeBagMode ? (
                                <>
                                    <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                                        <div>
                                            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#E4A17B]">
                                                Shortlisted Quote Bag
                                            </div>
                                            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
                                                {bagItems.length} Configuration
                                                {bagItems.length > 1 ? 's' : ''} ({bagUnits} Units)
                                            </h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={openBag}
                                            className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#E4A17B] hover:text-white cursor-pointer"
                                        >
                                            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Edit</span>
                                        </button>
                                    </div>

                                    <ul className="space-y-3 list-none m-0 p-0 text-sm">
                                        {bagItems.map((item) => (
                                            <li
                                                key={item.key}
                                                className="flex items-start justify-between gap-3 pb-3 border-b border-white/10 last:border-b-0 last:pb-0"
                                            >
                                                <div className="min-w-0">
                                                    <div className="font-medium text-white">
                                                        {item.modelName} × {item.quantity}
                                                    </div>
                                                    <div className="text-xs text-[var(--text-on-dark-muted)]">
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
                                <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                                    <div>
                                        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#E4A17B]">
                                            Live Specification
                                        </div>
                                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
                                            {selectedModel.name}
                                        </h3>
                                        <p className="font-mono-tech text-xs text-[var(--text-on-dark-muted)] mt-1">
                                            {selectedModel.height_mm} H × {selectedModel.width_mm} W ×{' '}
                                            {selectedModel.depth_mm} D mm · {selectedModel.pair_capacity}{' '}
                                            Pairs
                                        </p>
                                    </div>
                                    <span
                                        aria-hidden="true"
                                        className="w-12 h-12 rounded-md border border-white/20 shrink-0 overflow-hidden grid grid-cols-2 shadow-inner"
                                    >
                                        <span style={{ backgroundColor: selectedFinish.frame_hex }} />
                                        <span style={{ backgroundColor: selectedFinish.door_hex }} />
                                    </span>
                                </div>
                            )}

                            <dl className="space-y-3 text-sm">
                                {!activeBagMode && (
                                    <>
                                        <div className="flex items-center justify-between gap-3">
                                            <dt className="text-[var(--text-on-dark-muted)]">
                                                Powder-Coat Finish
                                            </dt>
                                            <dd className="font-medium text-white text-right">
                                                {selectedFinish.name}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <dt className="text-[var(--text-on-dark-muted)]">
                                                Mounting Hardware
                                            </dt>
                                            <dd className="font-medium text-white text-right">
                                                {wallKitText[config.wallType]}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <dt className="text-[var(--text-on-dark-muted)]">
                                                Unit Factory Rate
                                            </dt>
                                            <dd className="font-mono-tech text-white">
                                                {formatInr(singlePricing.unit_price_inr)} ×{' '}
                                                {config.quantity}
                                            </dd>
                                        </div>
                                    </>
                                )}
                                {activePricing.discount_percent > 0 && (
                                    <div className="flex items-center justify-between gap-3 text-[#E4A17B] font-medium">
                                        <dt className="inline-flex items-center gap-1.5">
                                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>
                                                Trade / Volume Savings ({activePricing.discount_percent}%)
                                            </span>
                                        </dt>
                                        <dd className="font-mono-tech">
                                            -{formatInr(activePricing.discount_inr)}
                                        </dd>
                                    </div>
                                )}
                                <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-white/10">
                                    <dt className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-on-dark-muted)]">
                                        Estimated Factory Total
                                    </dt>
                                    <dd
                                        data-testid="quote-summary-total"
                                        className="font-display text-3xl sm:text-4xl font-semibold text-white"
                                    >
                                        {formatInr(activePricing.estimated_total_inr)}
                                    </dd>
                                </div>
                            </dl>

                            <div className="space-y-3 pt-4 border-t border-white/10 text-xs text-[var(--text-on-dark-muted)]">
                                <div className="flex items-start gap-2.5">
                                    <Factory
                                        className="w-4 h-4 text-[#E4A17B] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>{factory.address}</span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <Truck
                                        className="w-4 h-4 text-[#E4A17B] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        {factory.dispatch_lead_time} · Pan-India corner-guarded shipping
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <ShieldCheck
                                        className="w-4 h-4 text-[#E4A17B] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        Twin keys, paper drill template, and wall-matched anchors packed inside
                                    </span>
                                </div>
                            </div>
                        </aside>
                    </MotionReveal>

                    {/* Right 7 Cols: Modern Architectural Conversion Form */}
                    <MotionReveal direction="right" delay={0.14} className="lg:col-span-7">
                        <div className="rounded-lg bg-[#FAFAF8] border border-[var(--border-subtle)] shadow-[0_18px_50px_rgba(25,27,27,0.06)] p-5 sm:p-8 lg:p-9">
                            {confirmation ? (
                                <motion.div
                                    ref={statusRef}
                                    tabIndex={-1}
                                    role="status"
                                    aria-live="polite"
                                    data-testid="quote-confirmation-card"
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.34, ease: SECTION_EASE }}
                                    className="space-y-6 focus:outline-none"
                                >
                                    <div className="flex items-start gap-3.5">
                                        <span className="w-11 h-11 rounded-md bg-[#191B1B] text-[#E4A17B] inline-flex items-center justify-center shrink-0 mt-0.5">
                                            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#964D2B]">
                                                Quote Logged at Sakinaka Factory Desk
                                            </div>
                                            <h3 className="font-display text-3xl font-semibold text-[#191B1B] mt-1">
                                                Reference {confirmation.reference_code}
                                            </h3>
                                            <p className="text-sm text-[#4D5150] mt-1.5">
                                                Thank you, {confirmation.customer_name}. Our Mumbai
                                                factory desk has saved your specification and will
                                                confirm dispatch dates and freight to +91{' '}
                                                {confirmation.phone}.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="rounded-md border border-[var(--border-subtle)] bg-[#F3F0E9]/70 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[#6C706E] block">
                                                Cabinet Specification
                                            </span>
                                            <strong className="text-[#191B1B]">
                                                {confirmation.model_name}
                                            </strong>
                                            <span className="block text-xs text-[#4D5150]">
                                                {confirmation.dimensions}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[#6C706E] block">
                                                Finish &amp; Total Units
                                            </span>
                                            <strong className="text-[#191B1B]">
                                                {confirmation.finish_name} · Qty {confirmation.quantity}
                                            </strong>
                                        </div>
                                        {confirmation.bag_summary &&
                                            confirmation.bag_summary.length > 1 && (
                                                <div className="sm:col-span-2 pt-2 border-t border-[var(--border-subtle)]">
                                                    <span className="font-mono-tech text-[10.5px] uppercase text-[#6C706E] block mb-1">
                                                        Shortlist Items Included
                                                    </span>
                                                    <ul className="list-disc pl-4 space-y-0.5 text-xs text-[#4D5150]">
                                                        {confirmation.bag_summary.map((line) => (
                                                            <li key={line}>{line}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[#6C706E] block">
                                                Delivery Location
                                            </span>
                                            <strong className="text-[#191B1B]">
                                                {confirmation.city}, {confirmation.pincode}
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[#6C706E] block">
                                                Server-Verified Estimate
                                            </span>
                                            <strong className="font-display text-2xl text-[#964D2B]">
                                                {formatInr(confirmation.pricing.estimated_total_inr)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                                        <a
                                            href={confirmation.whatsapp_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-secondary text-xs uppercase tracking-[0.08em]"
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
                                            Request Another Quote
                                        </button>
                                    </div>
                                </motion.div>
                            ) : (
                                <form
                                    action="/quotes"
                                    method="POST"
                                    onSubmit={handleSubmit(onValidSubmit)}
                                    noValidate
                                    aria-labelledby="quote-form-heading"
                                    className="space-y-7"
                                >
                                    {/* Honeypot spam protection */}
                                    <div
                                        aria-hidden="true"
                                        className="visually-hidden"
                                    >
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
                                            className="flex items-start gap-2.5 rounded-md border border-[#B9653D] bg-[#FDF5EF] text-[#964D2B] px-4 py-3 text-sm font-medium"
                                        >
                                            <AlertCircle
                                                className="w-4 h-4 shrink-0 mt-0.5"
                                                aria-hidden="true"
                                            />
                                            <span>{generalError}</span>
                                        </div>
                                    )}

                                    {/* STEP 01: CONFIGURATION */}
                                    <div className="space-y-5">
                                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                                            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#964D2B]">
                                                01 · Cabinet &amp; Profile
                                            </span>
                                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#6C706E]">
                                                Instant INR Estimate
                                            </span>
                                        </div>

                                        {/* Segmented Buyer Profile Cards */}
                                        <fieldset className="border-0 p-0 m-0">
                                            <legend className="text-xs font-semibold text-[#191B1B] mb-2.5">
                                                Who is this quote for?
                                            </legend>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                {BUYER_OPTIONS.map((opt) => {
                                                    const checked = config.buyerType === opt.value;
                                                    const Icon = opt.icon;
                                                    return (
                                                        <label
                                                            key={opt.value}
                                                            className={`relative flex items-center gap-3 px-3.5 py-3 rounded-md border-[1.5px] cursor-pointer transition-all duration-200 ${
                                                                checked
                                                                    ? 'bg-[#FDF5EF] text-[#191B1B] border-[#B9653D] shadow-[0_0_0_1px_rgba(185,101,61,0.28)]'
                                                                    : 'bg-[#F3F0E9]/65 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#B9653D]/60 hover:bg-[#FAFAF8]'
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
                                                                className={`w-8 h-8 rounded-[4px] flex items-center justify-center shrink-0 transition-colors ${
                                                                    checked
                                                                        ? 'bg-[#B9653D] text-[#FAFAF8]'
                                                                        : 'bg-[#FAFAF8] text-[#4D5150] border border-[var(--border-subtle)]'
                                                                }`}
                                                            >
                                                                <Icon className="w-4 h-4" aria-hidden />
                                                            </span>
                                                            <span className="min-w-0">
                                                                <span className="block text-xs sm:text-[13px] font-semibold leading-tight text-[#191B1B]">
                                                                    {opt.label}
                                                                </span>
                                                                <span
                                                                    className={`block font-mono-tech text-[10px] mt-0.5 ${
                                                                        checked
                                                                            ? 'text-[#964D2B] font-medium'
                                                                            : 'text-[#6C706E]'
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
                                                {/* Interactive Visual Shelf Tier Selector */}
                                                <fieldset className="border-0 p-0 m-0">
                                                    <legend className="text-xs font-semibold text-[#191B1B] mb-2.5">
                                                        Select Shelf Tier{' '}
                                                        <span aria-hidden="true" className="text-[#B9653D]">
                                                            *
                                                        </span>
                                                    </legend>
                                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                                        {models.map((m) => {
                                                            const active = m.id === config.modelId;
                                                            return (
                                                                <label
                                                                    key={m.id}
                                                                    className={`relative flex flex-col justify-between p-3 rounded-md border-[1.5px] cursor-pointer transition-all duration-200 ${
                                                                        active
                                                                            ? 'bg-[#FDF5EF] text-[#191B1B] border-[#B9653D] shadow-[0_0_0_1px_rgba(185,101,61,0.28)]'
                                                                            : 'bg-[#F3F0E9]/55 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#B9653D]/60 hover:bg-[#FAFAF8]'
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
                                                                        <span className="font-display text-lg font-semibold leading-none text-[#191B1B]">
                                                                            {m.shelves_count}-Shelf
                                                                        </span>
                                                                        {active && (
                                                                            <span className="w-4 h-4 rounded-full bg-[#B9653D] text-white inline-flex items-center justify-center">
                                                                                <Check className="w-2.5 h-2.5" aria-hidden="true" />
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="mt-2 space-y-0.5">
                                                                        <span
                                                                            className={`block font-mono-tech text-[10px] ${
                                                                                active
                                                                                    ? 'text-[#964D2B] font-medium'
                                                                                    : 'text-[#6C706E]'
                                                                            }`}
                                                                        >
                                                                            {m.pair_capacity} Pairs
                                                                        </span>
                                                                        <span
                                                                            className={`block font-mono-tech text-[10px] ${
                                                                                active
                                                                                    ? 'text-[#191B1B] font-semibold'
                                                                                    : 'text-[#4D5150]'
                                                                            }`}
                                                                        >
                                                                            {formatInr(m.base_price_inr)}
                                                                        </span>
                                                                    </div>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                </fieldset>

                                                {/* Visual Dual-Tone Finish Swatches + Quantity Stepper */}
                                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                                                    <fieldset className="sm:col-span-7 border-0 p-0 m-0">
                                                        <legend className="text-xs font-semibold text-[#191B1B] mb-2.5">
                                                            Powder-Coat Finish{' '}
                                                            <span aria-hidden="true" className="text-[#B9653D]">
                                                                *
                                                            </span>
                                                        </legend>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {finishes.map((f) => {
                                                                const active = f.id === config.finishId;
                                                                return (
                                                                    <label
                                                                        key={f.id}
                                                                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md border-[1.5px] cursor-pointer transition-all duration-200 ${
                                                                            active
                                                                                ? 'bg-[#FDF5EF] text-[#191B1B] border-[#B9653D] shadow-[0_0_0_1px_rgba(185,101,61,0.28)]'
                                                                                : 'bg-[#F3F0E9]/55 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#B9653D]/60 hover:bg-[#FAFAF8]'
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
                                                                        <span
                                                                            aria-hidden="true"
                                                                            className={`w-6 h-6 rounded-full shrink-0 overflow-hidden grid grid-cols-2 border ${
                                                                                active
                                                                                    ? 'border-[#B9653D] ring-2 ring-[#B9653D]/35'
                                                                                    : 'border-black/20'
                                                                            }`}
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
                                                                        <span className="text-xs font-semibold leading-tight truncate text-[#191B1B]">
                                                                            {f.name}
                                                                        </span>
                                                                    </label>
                                                                );
                                                            })}
                                                        </div>
                                                    </fieldset>

                                                    <div className="sm:col-span-5">
                                                        <label
                                                            htmlFor="quote-qty"
                                                            className="block text-xs font-semibold text-[#191B1B] mb-2.5"
                                                        >
                                                            Quantity{' '}
                                                            <span aria-hidden="true" className="text-[#B9653D]">
                                                                *
                                                            </span>
                                                        </label>
                                                        <div className="flex items-center rounded-md border border-[var(--border-interactive)] bg-[#F3F0E9]/60 overflow-hidden h-[48px]">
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
                                                                className="w-12 h-full flex items-center justify-center text-[#191B1B] hover:bg-[#B9653D] hover:text-[#FAFAF8] transition-colors cursor-pointer"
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
                                                                className="w-full h-full bg-transparent text-center font-mono-tech text-base font-semibold text-[#191B1B] focus:outline-none"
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
                                                                className="w-12 h-full flex items-center justify-center text-[#191B1B] hover:bg-[#B9653D] hover:text-[#FAFAF8] transition-colors cursor-pointer"
                                                            >
                                                                <Plus className="w-4 h-4" aria-hidden="true" />
                                                            </button>
                                                        </div>
                                                        {nextDiscountHint && (
                                                            <p className="mt-1.5 font-mono-tech text-[10px] text-[#964D2B]">
                                                                {nextDiscountHint}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Visual Wall-Type Anchor Selector */}
                                                <fieldset className="border-0 p-0 m-0">
                                                    <legend className="text-xs font-semibold text-[#191B1B] mb-2.5">
                                                        Wall Type{' '}
                                                        <span className="font-normal text-[#6C706E]">
                                                            (Free anchor kit matched to your wall)
                                                        </span>
                                                    </legend>
                                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                        {WALL_OPTIONS.map((opt) => {
                                                            const checked =
                                                                config.wallType === opt.value;
                                                            const Icon = opt.icon;
                                                            return (
                                                                <label
                                                                    key={opt.value}
                                                                    className={`flex items-start gap-2.5 px-3.5 py-3 rounded-md border-[1.5px] cursor-pointer transition-all duration-200 ${
                                                                        checked
                                                                            ? 'bg-[#FDF5EF] text-[#191B1B] border-[#B9653D] shadow-[0_0_0_1px_rgba(185,101,61,0.28)]'
                                                                            : 'bg-[#F3F0E9]/55 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#B9653D]/60 hover:bg-[#FAFAF8]'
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
                                                                    <Icon
                                                                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                                                                            checked
                                                                                ? 'text-[#B9653D]'
                                                                                : 'text-[#6C706E]'
                                                                        }`}
                                                                        aria-hidden
                                                                    />
                                                                    <span className="min-w-0">
                                                                        <span className="block text-xs font-semibold text-[#191B1B]">
                                                                            {opt.label}
                                                                        </span>
                                                                        <span
                                                                            className={`block text-[11px] leading-snug mt-0.5 ${
                                                                                checked
                                                                                    ? 'text-[#964D2B]'
                                                                                    : 'text-[#6C706E]'
                                                                            }`}
                                                                        >
                                                                            {opt.kit}
                                                                        </span>
                                                                    </span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                </fieldset>
                                            </>
                                        )}
                                    </div>

                                    {/* STEP 02: CONTACT & DELIVERY */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                                            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#964D2B]">
                                                02 · Delivery &amp; Contact
                                            </span>
                                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#6C706E]">
                                                No Advance Payment
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {/* Full Name */}
                                            <div>
                                                <label
                                                    htmlFor="quote-name"
                                                    className="block text-xs font-semibold text-[#191B1B] mb-1.5"
                                                >
                                                    Full Name{' '}
                                                    <span aria-hidden="true" className="text-[#B9653D]">
                                                        *
                                                    </span>
                                                </label>
                                                <div className="relative">
                                                    <User
                                                        className="w-4 h-4 text-[#6C706E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                                                        placeholder="e.g. Rohan Deshmukh"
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
                                                        <AlertCircle
                                                            className="w-3.5 h-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{errors.customer_name.message}</span>
                                                    </p>
                                                )}
                                            </div>

                                            {/* Phone / WhatsApp */}
                                            <div>
                                                <label
                                                    htmlFor="quote-phone"
                                                    className="block text-xs font-semibold text-[#191B1B] mb-1.5"
                                                >
                                                    Phone / WhatsApp{' '}
                                                    <span aria-hidden="true" className="text-[#B9653D]">
                                                        *
                                                    </span>
                                                </label>
                                                <div className="relative flex items-center">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 font-mono-tech text-xs text-[#4D5150] pr-2 border-r border-[var(--border-subtle)] pointer-events-none">
                                                        <Phone className="w-3.5 h-3.5 text-[#6C706E]" aria-hidden="true" />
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
                                                <span id="hint-phone" className="sr-only">
                                                    10-digit Indian mobile number starting with 6 through 9
                                                </span>
                                                {errors.phone && (
                                                    <p
                                                        id="err-phone"
                                                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                    >
                                                        <AlertCircle
                                                            className="w-3.5 h-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{errors.phone.message}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            {/* Email */}
                                            <div>
                                                <label
                                                    htmlFor="quote-email"
                                                    className="block text-xs font-semibold text-[#191B1B] mb-1.5"
                                                >
                                                    Email{' '}
                                                    <span className="font-normal text-[#6C706E]">
                                                        (Optional)
                                                    </span>
                                                </label>
                                                <div className="relative">
                                                    <Mail
                                                        className="w-4 h-4 text-[#6C706E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                                        aria-hidden="true"
                                                    />
                                                    <input
                                                        id="quote-email"
                                                        type="email"
                                                        autoComplete="email"
                                                        autoCapitalize="none"
                                                        autoCorrect="off"
                                                        spellCheck={false}
                                                        enterKeyHint="next"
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
                                                        <AlertCircle
                                                            className="w-3.5 h-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{errors.email.message}</span>
                                                    </p>
                                                )}
                                            </div>

                                            {/* City */}
                                            <div>
                                                <label
                                                    htmlFor="quote-city"
                                                    className="block text-xs font-semibold text-[#191B1B] mb-1.5"
                                                >
                                                    City{' '}
                                                    <span aria-hidden="true" className="text-[#B9653D]">
                                                        *
                                                    </span>
                                                </label>
                                                <div className="relative">
                                                    <MapPin
                                                        className="w-4 h-4 text-[#6C706E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                                                        placeholder="Mumbai / Pune"
                                                        className={`mm-modern-input has-icon has-trailing ${
                                                            errors.city
                                                                ? 'is-error'
                                                                : isFieldValid('city')
                                                                  ? 'is-valid'
                                                                  : ''
                                                        }`}
                                                        {...register('city')}
                                                    />
                                                </div>
                                                {errors.city && (
                                                    <p
                                                        id="err-city"
                                                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                    >
                                                        <AlertCircle
                                                            className="w-3.5 h-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{errors.city.message}</span>
                                                    </p>
                                                )}
                                            </div>

                                            {/* Pincode */}
                                            <div>
                                                <label
                                                    htmlFor="quote-pincode"
                                                    className="block text-xs font-semibold text-[#191B1B] mb-1.5"
                                                >
                                                    Pincode{' '}
                                                    <span aria-hidden="true" className="text-[#B9653D]">
                                                        *
                                                    </span>
                                                </label>
                                                <div className="relative">
                                                    <Hash
                                                        className="w-4 h-4 text-[#6C706E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                                        aria-hidden="true"
                                                    />
                                                    <input
                                                        id="quote-pincode"
                                                        type="text"
                                                        inputMode="numeric"
                                                        autoComplete="postal-code"
                                                        enterKeyHint="next"
                                                        maxLength={6}
                                                        required
                                                        aria-invalid={
                                                            errors.pincode ? 'true' : 'false'
                                                        }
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
                                                </div>
                                                {errors.pincode && (
                                                    <p
                                                        id="err-pincode"
                                                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                                    >
                                                        <AlertCircle
                                                            className="w-3.5 h-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{errors.pincode.message}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Notes */}
                                        <div>
                                            <label
                                                htmlFor="quote-notes"
                                                className="block text-xs font-semibold text-[#191B1B] mb-1.5"
                                            >
                                                Wall Notes or Preferred Delivery Window{' '}
                                                <span className="font-normal text-[#6C706E]">
                                                    (Optional)
                                                </span>
                                            </label>
                                            <div className="relative">
                                                <MessageSquare
                                                    className="w-4 h-4 text-[#6C706E] absolute left-3.5 top-3.5 pointer-events-none"
                                                    aria-hidden="true"
                                                />
                                                <textarea
                                                    id="quote-notes"
                                                    rows={3}
                                                    maxLength={1000}
                                                    placeholder="Mention corridor clearance, preferred delivery day, or custom RAL finish inquiry..."
                                                    className="mm-modern-input has-icon pt-3 resize-y min-h-[88px]"
                                                    {...register('notes')}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Submit Bar */}
                                    <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <p className="text-xs text-[#6C706E] max-w-[36ch] leading-relaxed">
                                            No upfront payment required. We confirm exact freight and
                                            dispatch date directly from Sakinaka, Mumbai.
                                        </p>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            data-testid="quote-submit-btn"
                                            className="btn btn-primary py-3.5 px-7 text-xs uppercase tracking-[0.09em] shrink-0 rounded-md shadow-sm disabled:opacity-60"
                                        >
                                            {isSubmitting
                                                ? 'Logging Quote...'
                                                : activeBagMode
                                                  ? `Request Quote (${bagUnits} Units)`
                                                  : 'Request Direct Factory Quote'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </MotionReveal>
                </div>
            </div>
        </RevealSection>
    );
};
