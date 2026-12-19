import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Factory, MessageCircle, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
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

interface FieldErrors {
    customer_name?: string;
    phone?: string;
    phone_normalized?: string;
    email?: string;
    city?: string;
    pincode?: string;
    quantity?: string;
    general?: string;
}

function getCsrfToken(): string {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
    return meta?.content ?? '';
}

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
    const [customerName, setCustomerName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [city, setCity] = useState('');
    const [pincode, setPincode] = useState('');
    const [notes, setNotes] = useState('');
    const [websiteUrl, setWebsiteUrl] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [confirmation, setConfirmation] = useState<QuoteConfirmation | null>(initialConfirmation);

    const formRef = useRef<HTMLFormElement | null>(null);
    const statusRef = useRef<HTMLDivElement | null>(null);

    const activeBagMode = useBagMode && bagItems.length > 0;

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

    const clearFieldError = (field: keyof FieldErrors) => {
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const validateFieldOnBlur = (field: keyof FieldErrors, value: string) => {
        const trimmed = value.trim();
        if (field === 'customer_name' && trimmed.length > 0 && trimmed.length < 2) {
            setErrors((prev) => ({
                ...prev,
                customer_name: 'Enter your full name (at least 2 characters).',
            }));
        }
        if (field === 'phone' && trimmed.length > 0) {
            const digits = trimmed
                .replace(/\D+/g, '')
                .replace(/^91(?=\d{10}$)/, '')
                .replace(/^0(?=\d{10}$)/, '');
            if (!/^[6-9]\d{9}$/.test(digits)) {
                setErrors((prev) => ({
                    ...prev,
                    phone: 'Enter a valid 10-digit Indian mobile or WhatsApp number.',
                }));
            }
        }
        if (field === 'pincode' && trimmed.length > 0 && !/^[1-9][0-9]{5}$/.test(trimmed)) {
            setErrors((prev) => ({
                ...prev,
                pincode: 'Enter a valid 6-digit Indian pincode (e.g. 400072).',
            }));
        }
        if (field === 'email' && trimmed.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setErrors((prev) => ({
                ...prev,
                email: 'Enter a valid email address or leave blank.',
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submitting) return;

        const nextErrors: FieldErrors = {};
        if (customerName.trim().length < 2) {
            nextErrors.customer_name = 'Enter your name so our factory desk knows who to address.';
        }
        const cleanedPhone = phone
            .replace(/\D+/g, '')
            .replace(/^91(?=\d{10}$)/, '')
            .replace(/^0(?=\d{10}$)/, '');
        if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
            nextErrors.phone = 'Enter a valid 10-digit Indian mobile or WhatsApp number.';
        }
        if (city.trim().length < 2) {
            nextErrors.city = 'Enter your delivery city.';
        }
        if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
            nextErrors.pincode = 'Enter a valid 6-digit Indian pincode.';
        }
        if (email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            nextErrors.email = 'Enter a valid email address or leave it blank.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            const firstKey = Object.keys(nextErrors)[0];
            const fieldEl = formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`);
            fieldEl?.focus();
            return;
        }

        setSubmitting(true);
        setErrors({});

        try {
            const urlParams = new URLSearchParams(window.location.search);
            const primaryItem = activeBagMode ? bagItems[0] : null;
            const requestPayload: Record<string, unknown> = {
                product_model_id: primaryItem ? primaryItem.modelId : selectedModel.id,
                product_finish_id: primaryItem ? primaryItem.finishId : selectedFinish.id,
                quantity: activeBagMode ? bagUnits : config.quantity,
                buyer_type: config.buyerType,
                wall_type: primaryItem ? primaryItem.wallType : config.wallType,
                customer_name: customerName.trim(),
                phone: phone.trim(),
                email: email.trim() || null,
                city: city.trim(),
                pincode: pincode.trim(),
                notes: notes.trim() || null,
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
                    const mapped: FieldErrors = {};
                    Object.entries(payload.errors as Record<string, string[]>).forEach(([key, msgs]) => {
                        if (key === 'phone_normalized') {
                            mapped.phone = msgs[0];
                        } else {
                            mapped[key as keyof FieldErrors] = msgs[0];
                        }
                    });
                    setErrors(mapped);
                    const firstErrKey = Object.keys(mapped)[0];
                    formRef.current?.querySelector<HTMLElement>(`[name="${firstErrKey}"]`)?.focus();
                } else if (response.status === 429) {
                    setErrors({
                        general: 'Too many quote requests in a short period. Please wait a minute and try again.',
                    });
                } else {
                    setErrors({
                        general: 'Could not submit your quote right now. Please check your details and try again.',
                    });
                }
                setSubmitting(false);
                return;
            }

            if (payload.quote) {
                setConfirmation(payload.quote as QuoteConfirmation);
                if (activeBagMode) {
                    clearBag();
                    setUseBagMode(false);
                }
                window.setTimeout(() => {
                    statusRef.current?.focus();
                }, 60);
            }
        } catch {
            setErrors({
                general: 'Network error while reaching the Sakinaka factory desk. Please try again.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const wallKitText: Record<WallType, string> = {
        concrete_brick: 'RCC Concrete / Brick Anchor Kit Included',
        drywall_partition: 'AAC / Hollow Block Toggle Anchor Kit Included',
        unsure: 'Dual Fastener Guidance Kit Included',
    };

    return (
        <RevealSection
            id="quote-form"
            ariaLabelledby="quote-form-heading"
            navTheme="ivory"
            deferred
            className="bg-[#F3F0E9] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                <MotionReveal direction="up" className="mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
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
                        <div className="inline-flex items-center border border-[var(--border-interactive)] rounded-sm bg-[var(--surface)] p-1 self-start">
                            <button
                                type="button"
                                onClick={() => setUseBagMode(true)}
                                aria-pressed={activeBagMode}
                                className={`px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                                    activeBagMode
                                        ? 'bg-[var(--canvas-dark)] text-white'
                                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                Quote Bag ({bagUnits})
                            </button>
                            <button
                                type="button"
                                onClick={() => setUseBagMode(false)}
                                aria-pressed={!activeBagMode}
                                className={`px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                                    !activeBagMode
                                        ? 'bg-[var(--canvas-dark)] text-white'
                                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                Single Cabinet
                            </button>
                        </div>
                    )}
                </MotionReveal>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left 5 Cols: Deep Graphite Specification & Estimate Summary */}
                    <MotionReveal direction="left" delay={0.08} className="lg:col-span-5">
                        <aside
                            aria-label="Configured rack summary"
                            className="rounded-sm bg-[var(--canvas-dark)] text-[var(--text-on-dark)] p-7 sm:p-8 space-y-6 border border-[var(--border-dark-subtle)]"
                        >
                            {activeBagMode ? (
                                <>
                                    <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-dark-subtle)]">
                                        <div>
                                            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--accent-warm)]">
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
                                            className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[var(--accent-warm)] hover:text-white cursor-pointer"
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
                                <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-dark-subtle)]">
                                    <div>
                                        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--accent-warm)]">
                                            Selected Configuration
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
                                        className="w-11 h-11 rounded-sm border border-white/25 shrink-0 overflow-hidden grid grid-cols-2"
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
                                    <div className="flex items-center justify-between gap-3 text-[var(--accent-warm)] font-medium">
                                        <dt>
                                            Trade / Volume Discount ({activePricing.discount_percent}%)
                                        </dt>
                                        <dd className="font-mono-tech">
                                            -{formatInr(activePricing.discount_inr)}
                                        </dd>
                                    </div>
                                )}
                                <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-[var(--border-dark-subtle)]">
                                    <dt className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-on-dark-muted)]">
                                        Estimated Factory Total
                                    </dt>
                                    <dd
                                        data-testid="quote-summary-total"
                                        className="font-display text-3xl font-semibold text-white"
                                    >
                                        {formatInr(activePricing.estimated_total_inr)}
                                    </dd>
                                </div>
                            </dl>

                            <div className="space-y-3 pt-4 border-t border-[var(--border-dark-subtle)] text-xs text-[var(--text-on-dark-muted)]">
                                <div className="flex items-start gap-2.5">
                                    <Factory className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>{factory.address}</span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <Truck className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>
                                        {factory.dispatch_lead_time} · Pan-India corner-guarded shipping
                                    </span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <ShieldCheck className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>
                                        Twin keys, paper drill template, and wall-matched anchors packed inside
                                    </span>
                                </div>
                            </div>
                        </aside>
                    </MotionReveal>

                    {/* Right 7 Cols: Alabaster Conversion Form */}
                    <MotionReveal direction="right" delay={0.14} className="lg:col-span-7">
                        <div className="mm-card bg-[var(--surface)] p-6 sm:p-9">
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
                                        <span className="w-10 h-10 rounded-sm bg-[var(--canvas-dark)] text-[var(--accent-warm)] inline-flex items-center justify-center shrink-0 mt-0.5">
                                            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                                                Quote Logged at Sakinaka Factory Desk
                                            </div>
                                            <h3 className="font-display text-3xl font-semibold text-[var(--text-primary)] mt-1">
                                                Reference {confirmation.reference_code}
                                            </h3>
                                            <p className="text-sm text-[var(--text-secondary)] mt-1.5">
                                                Thank you, {confirmation.customer_name}. Our Mumbai
                                                factory desk has saved your specification and will
                                                confirm dispatch dates and freight to +91{' '}
                                                {confirmation.phone}.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--canvas)] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[var(--text-muted)] block">
                                                Cabinet Specification
                                            </span>
                                            <strong className="text-[var(--text-primary)]">
                                                {confirmation.model_name}
                                            </strong>
                                            <span className="block text-xs text-[var(--text-secondary)]">
                                                {confirmation.dimensions}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[var(--text-muted)] block">
                                                Finish &amp; Total Units
                                            </span>
                                            <strong className="text-[var(--text-primary)]">
                                                {confirmation.finish_name} · Qty {confirmation.quantity}
                                            </strong>
                                        </div>
                                        {confirmation.bag_summary && confirmation.bag_summary.length > 1 && (
                                            <div className="sm:col-span-2 pt-2 border-t border-[var(--border-subtle)]">
                                                <span className="font-mono-tech text-[10.5px] uppercase text-[var(--text-muted)] block mb-1">
                                                    Shortlist Items Included
                                                </span>
                                                <ul className="list-disc pl-4 space-y-0.5 text-xs text-[var(--text-secondary)]">
                                                    {confirmation.bag_summary.map((line) => (
                                                        <li key={line}>{line}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[var(--text-muted)] block">
                                                Delivery Location
                                            </span>
                                            <strong className="text-[var(--text-primary)]">
                                                {confirmation.city}, {confirmation.pincode}
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="font-mono-tech text-[10.5px] uppercase text-[var(--text-muted)] block">
                                                Server-Verified Estimate
                                            </span>
                                            <strong className="font-display text-2xl text-[var(--accent)]">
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
                                                setNotes('');
                                            }}
                                            className="btn btn-ghost-light text-xs"
                                        >
                                            Request Another Quote
                                        </button>
                                    </div>
                                </motion.div>
                            ) : (
                                <form
                                    ref={formRef}
                                    action="/quotes"
                                    method="POST"
                                    onSubmit={handleSubmit}
                                    noValidate
                                    aria-labelledby="quote-form-heading"
                                    className="space-y-5"
                                >
                                    <div
                                        aria-hidden="true"
                                        style={{
                                            position: 'absolute',
                                            left: '-9999px',
                                            width: '1px',
                                            height: '1px',
                                            overflow: 'hidden',
                                        }}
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

                                    {errors.general && (
                                        <div
                                            role="alert"
                                            className="rounded-sm border border-[var(--accent)] bg-[#FDF5EF] text-[var(--accent-hover)] px-4 py-3 text-sm font-medium"
                                        >
                                            {errors.general}
                                        </div>
                                    )}

                                    <fieldset className="border-0 p-0 m-0">
                                        <legend className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mb-2.5">
                                            Buyer Profile
                                        </legend>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                            {(
                                                [
                                                    { value: 'homeowner', label: 'Homeowner' },
                                                    { value: 'interior_designer', label: 'Interior Designer' },
                                                    { value: 'bulk_dealer', label: 'Bulk / Society / Dealer' },
                                                ] as { value: BuyerType; label: string }[]
                                            ).map((opt) => {
                                                const checked = config.buyerType === opt.value;
                                                return (
                                                    <label
                                                        key={opt.value}
                                                        className={`flex items-center gap-2.5 px-3.5 py-3 rounded-sm border cursor-pointer text-xs sm:text-sm font-medium transition-colors ${
                                                            checked
                                                                ? 'bg-[var(--canvas-dark)] text-white border-[var(--canvas-dark)]'
                                                                : 'bg-[var(--canvas)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--text-primary)]'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="buyer_type"
                                                            value={opt.value}
                                                            checked={checked}
                                                            onChange={() =>
                                                                onChangeConfig({ buyerType: opt.value })
                                                            }
                                                            className="accent-[var(--accent)]"
                                                        />
                                                        <span>{opt.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </fieldset>

                                    {!activeBagMode && (
                                        <>
                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                                                <div className="sm:col-span-5">
                                                    <label
                                                        htmlFor="quote-model"
                                                        className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                                    >
                                                        Shelf Tier <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                                    </label>
                                                    <select
                                                        id="quote-model"
                                                        name="product_model_id"
                                                        value={config.modelId}
                                                        onChange={(e) =>
                                                            onChangeConfig({
                                                                modelId: Number(e.target.value),
                                                            })
                                                        }
                                                        className="mm-input"
                                                        required
                                                    >
                                                        {models.map((m) => (
                                                            <option key={m.id} value={m.id}>
                                                                {m.name} ({m.pair_capacity} Pairs)
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="sm:col-span-5">
                                                    <label
                                                        htmlFor="quote-finish"
                                                        className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                                    >
                                                        Powder-Coat Finish <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                                    </label>
                                                    <select
                                                        id="quote-finish"
                                                        name="product_finish_id"
                                                        value={config.finishId}
                                                        onChange={(e) =>
                                                            onChangeConfig({
                                                                finishId: Number(e.target.value),
                                                            })
                                                        }
                                                        className="mm-input"
                                                        required
                                                    >
                                                        {finishes.map((f) => (
                                                            <option key={f.id} value={f.id}>
                                                                {f.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label
                                                        htmlFor="quote-qty"
                                                        className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                                    >
                                                        Qty <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                                    </label>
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
                                                        className="mm-input font-mono-tech text-center"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <fieldset className="border-0 p-0 m-0">
                                                <legend className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-2">
                                                    Wall Type (Free Anchor Fastener Kit)
                                                </legend>
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                    {(
                                                        [
                                                            {
                                                                value: 'concrete_brick',
                                                                label: 'Concrete / Brick',
                                                            },
                                                            {
                                                                value: 'drywall_partition',
                                                                label: 'AAC / Partition',
                                                            },
                                                            { value: 'unsure', label: 'Not sure' },
                                                        ] as { value: WallType; label: string }[]
                                                    ).map((opt) => (
                                                        <label
                                                            key={opt.value}
                                                            className="flex items-center gap-2 px-3.5 py-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--canvas)] cursor-pointer text-sm hover:border-[var(--text-primary)]"
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="wall_type"
                                                                value={opt.value}
                                                                checked={config.wallType === opt.value}
                                                                onChange={() =>
                                                                    onChangeConfig({
                                                                        wallType: opt.value,
                                                                    })
                                                                }
                                                                className="accent-[var(--accent)]"
                                                            />
                                                            <span>{opt.label}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </fieldset>
                                        </>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label
                                                htmlFor="quote-name"
                                                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                            >
                                                Full Name <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                            </label>
                                            <input
                                                id="quote-name"
                                                name="customer_name"
                                                type="text"
                                                autoComplete="name"
                                                enterKeyHint="next"
                                                required
                                                minLength={2}
                                                maxLength={120}
                                                value={customerName}
                                                onChange={(e) => {
                                                    setCustomerName(e.target.value);
                                                    clearFieldError('customer_name');
                                                }}
                                                onBlur={(e) =>
                                                    validateFieldOnBlur('customer_name', e.target.value)
                                                }
                                                aria-invalid={errors.customer_name ? 'true' : undefined}
                                                aria-describedby={
                                                    errors.customer_name
                                                        ? 'err-customer-name'
                                                        : undefined
                                                }
                                                className="mm-input"
                                                placeholder="Your full name"
                                            />
                                            {errors.customer_name && (
                                                <p
                                                    id="err-customer-name"
                                                    className="mt-1 text-xs font-medium text-[var(--accent-hover)]"
                                                >
                                                    {errors.customer_name}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="quote-phone"
                                                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                            >
                                                Phone / WhatsApp (10 digits){' '}
                                                <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                            </label>
                                            <input
                                                id="quote-phone"
                                                name="phone"
                                                type="tel"
                                                inputMode="tel"
                                                autoComplete="tel-national"
                                                enterKeyHint="next"
                                                required
                                                value={phone}
                                                onChange={(e) => {
                                                    setPhone(e.target.value);
                                                    clearFieldError('phone');
                                                }}
                                                onBlur={(e) =>
                                                    validateFieldOnBlur('phone', e.target.value)
                                                }
                                                aria-invalid={errors.phone ? 'true' : undefined}
                                                aria-describedby={
                                                    errors.phone ? 'err-phone' : 'hint-phone'
                                                }
                                                className="mm-input font-mono-tech"
                                                placeholder="98204 56789"
                                            />
                                            <span id="hint-phone" className="sr-only">
                                                10-digit Indian mobile number starting with 6 through 9
                                            </span>
                                            {errors.phone && (
                                                <p
                                                    id="err-phone"
                                                    className="mt-1 text-xs font-medium text-[var(--accent-hover)]"
                                                >
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label
                                                htmlFor="quote-email"
                                                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                            >
                                                Email (Optional)
                                            </label>
                                            <input
                                                id="quote-email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                enterKeyHint="next"
                                                value={email}
                                                onChange={(e) => {
                                                    setEmail(e.target.value);
                                                    clearFieldError('email');
                                                }}
                                                onBlur={(e) =>
                                                    validateFieldOnBlur('email', e.target.value)
                                                }
                                                aria-invalid={errors.email ? 'true' : undefined}
                                                aria-describedby={
                                                    errors.email ? 'err-email' : undefined
                                                }
                                                className="mm-input"
                                                placeholder="name@example.in"
                                            />
                                            {errors.email && (
                                                <p
                                                    id="err-email"
                                                    className="mt-1 text-xs font-medium text-[var(--accent-hover)]"
                                                >
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="quote-city"
                                                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                            >
                                                City <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                            </label>
                                            <input
                                                id="quote-city"
                                                name="city"
                                                type="text"
                                                autoComplete="address-level2"
                                                enterKeyHint="next"
                                                required
                                                value={city}
                                                onChange={(e) => {
                                                    setCity(e.target.value);
                                                    clearFieldError('city');
                                                }}
                                                aria-invalid={errors.city ? 'true' : undefined}
                                                aria-describedby={
                                                    errors.city ? 'err-city' : undefined
                                                }
                                                className="mm-input"
                                                placeholder="Mumbai / Pune / Bengaluru"
                                            />
                                            {errors.city && (
                                                <p
                                                    id="err-city"
                                                    className="mt-1 text-xs font-medium text-[var(--accent-hover)]"
                                                >
                                                    {errors.city}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="quote-pincode"
                                                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                            >
                                                Pincode <span aria-hidden="true" className="text-[var(--accent)]">*</span>
                                            </label>
                                            <input
                                                id="quote-pincode"
                                                name="pincode"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="postal-code"
                                                enterKeyHint="next"
                                                maxLength={6}
                                                required
                                                value={pincode}
                                                onChange={(e) => {
                                                    setPincode(
                                                        e.target.value.replace(/\D+/g, '').slice(0, 6)
                                                    );
                                                    clearFieldError('pincode');
                                                }}
                                                onBlur={(e) =>
                                                    validateFieldOnBlur('pincode', e.target.value)
                                                }
                                                aria-invalid={errors.pincode ? 'true' : undefined}
                                                aria-describedby={
                                                    errors.pincode ? 'err-pincode' : undefined
                                                }
                                                className="mm-input font-mono-tech"
                                                placeholder="400072"
                                            />
                                            {errors.pincode && (
                                                <p
                                                    id="err-pincode"
                                                    className="mt-1 text-xs font-medium text-[var(--accent-hover)]"
                                                >
                                                    {errors.pincode}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="quote-notes"
                                            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5"
                                        >
                                            Wall Notes or Custom Delivery Window (Optional)
                                        </label>
                                        <textarea
                                            id="quote-notes"
                                            name="notes"
                                            rows={3}
                                            maxLength={1000}
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            className="mm-input resize-y"
                                            placeholder="Mention corridor clearance, preferred delivery day, or custom RAL finish inquiry..."
                                        />
                                    </div>

                                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <p className="text-xs text-[var(--text-muted)] max-w-[34ch]">
                                            No upfront payment required. We confirm freight and
                                            dispatch date directly from Sakinaka, Mumbai.
                                        </p>
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            data-testid="quote-submit-btn"
                                            className="btn btn-primary py-3.5 px-7 text-xs uppercase tracking-[0.09em] shrink-0 disabled:opacity-60"
                                        >
                                            {submitting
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
