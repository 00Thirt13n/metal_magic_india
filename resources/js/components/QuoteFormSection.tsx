import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowRight,
    BadgePercent,
    Building2,
    Check,
    CheckCircle2,
    ChevronDown,
    Factory,
    Home,
    Loader2,
    Lock,
    MessageCircle,
    Minus,
    PenTool,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Star,
    TrendingDown,
    Truck,
    type LucideIcon,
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
import { estimateFactoryPrice, formatInr, volumeDiscountPercent } from '@/lib/sequenceEngine';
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

const PHONE_PREFIX_PATTERN = /^(?:\+?91|0)(?=\d{10}$)/;

function normalizeIndianPhone(value: string): string {
    return value.replace(/\D+/g, '').replace(PHONE_PREFIX_PATTERN, '');
}

const NOTES_MAX_LENGTH = 1000;
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 500;
const REQUIRED_DETAIL_COUNT = 4;

const BUYER_OPTIONS: { value: BuyerType; label: string; detail: string; icon: LucideIcon }[] = [
    { value: 'homeowner', label: 'Homeowner', detail: '6% off at 5+ units', icon: Home },
    { value: 'interior_designer', label: 'Interior Designer', detail: '6% off from 3 units', icon: PenTool },
    { value: 'bulk_dealer', label: 'Bulk / Society / Dealer', detail: '12% off from 5 units', icon: Building2 },
];

const WALL_OPTIONS: { value: WallType; label: string; detail: string }[] = [
    { value: 'concrete_brick', label: 'Concrete / Brick', detail: 'RCC anchor kit' },
    { value: 'drywall_partition', label: 'AAC / Partition', detail: 'Toggle anchor kit' },
    { value: 'unsure', label: 'Not sure', detail: 'Dual fastener guidance' },
];

const LABEL_CLASS =
    'block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)] mb-1.5';

const FinishSwatch: React.FC<{ frameHex: string; doorHex: string; size?: 'sm' | 'md' }> = ({
    frameHex,
    doorHex,
    size = 'md',
}) => (
    <span
        aria-hidden="true"
        className={`shrink-0 rounded-full border border-white/25 overflow-hidden grid grid-cols-2 rotate-45 ${
            size === 'sm' ? 'w-7 h-7' : 'w-11 h-11'
        }`}
    >
        <span style={{ backgroundColor: frameHex }} />
        <span style={{ backgroundColor: doorHex }} />
    </span>
);

const RequiredMark: React.FC = () => (
    <span aria-hidden="true" className="text-[var(--accent)]">
        *
    </span>
);

const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) =>
    message ? (
        <p id={id} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--accent-hover)]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
            <span>{message}</span>
        </p>
    ) : null;

/** Numbered step heading used to break the form into scannable groups. */
const FormStep: React.FC<{
    index: string;
    title: string;
    caption?: string;
    complete?: boolean;
    children: React.ReactNode;
}> = ({ index, title, caption, complete = false, children }) => (
    <section className="grid grid-cols-1 sm:grid-cols-[2.25rem_1fr] gap-x-4 gap-y-4">
        <div className="flex sm:flex-col items-center gap-3 sm:gap-0">
            <span
                className={`w-9 h-9 shrink-0 rounded-full border inline-flex items-center justify-center font-mono-tech text-[11px] transition-colors ${
                    complete
                        ? 'bg-[var(--canvas-dark)] border-[var(--canvas-dark)] text-[var(--accent-warm)]'
                        : 'bg-[var(--surface-pure)] border-[var(--border-interactive)] text-[var(--text-primary)]'
                }`}
            >
                {complete ? <Check className="w-4 h-4" aria-label="Complete" /> : index}
            </span>
            <span aria-hidden="true" className="hidden sm:block w-px flex-1 mt-2 bg-[var(--border-subtle)]" />
            <div className="sm:hidden">
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] leading-tight">
                    {title}
                </h3>
                {caption && <p className="text-xs text-[var(--text-muted)]">{caption}</p>}
            </div>
        </div>
        <div className="min-w-0 space-y-4 pb-2">
            <div className="hidden sm:block">
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
                    {title}
                </h3>
                {caption && <p className="text-xs text-[var(--text-muted)] mt-0.5">{caption}</p>}
            </div>
            {children}
        </div>
    </section>
);

/** Radio rendered as a selectable tile; the native input stays in the DOM for keyboard and AT support. */
const ChoiceTile: React.FC<{
    name: string;
    value: string;
    checked: boolean;
    onSelect: () => void;
    label: string;
    detail: string;
    icon?: LucideIcon;
}> = ({ name, value, checked, onSelect, label, detail, icon: Icon }) => (
    <label
        className={`relative flex items-start gap-3 p-3.5 ${Icon ? 'md:flex-col md:gap-3' : ''} rounded-[2px] border cursor-pointer transition-[border-color,background-color,box-shadow] duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--accent)] ${
            checked
                ? 'border-[var(--canvas-dark)] bg-[var(--surface-pure)] shadow-[inset_0_-2px_0_0_var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--canvas)] hover:border-[var(--border-interactive)] hover:bg-[var(--surface-pure)]'
        }`}
    >
        <input
            type="radio"
            name={name}
            value={value}
            checked={checked}
            onChange={onSelect}
            className="sr-only"
        />
        {Icon && (
            <span
                aria-hidden="true"
                className={`w-8 h-8 shrink-0 rounded-[2px] inline-flex items-center justify-center transition-colors ${
                    checked
                        ? 'bg-[var(--canvas-dark)] text-[var(--accent-warm)]'
                        : 'bg-[var(--panel)] text-[var(--text-secondary)]'
                }`}
            >
                <Icon className="w-4 h-4" />
            </span>
        )}
        <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[var(--text-primary)] leading-snug">{label}</span>
            <span className="block text-xs text-[var(--text-muted)] mt-0.5">{detail}</span>
        </span>
        <span
            aria-hidden="true"
            className={`w-4 h-4 shrink-0 mt-0.5 rounded-full border ${Icon ? 'md:absolute md:top-3.5 md:right-3.5 md:mt-0' : ''} inline-flex items-center justify-center transition-colors ${
                checked ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-[var(--border-interactive)]'
            }`}
        >
            {checked && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
        </span>
    </label>
);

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
        const discountPercent = volumeDiscountPercent(qty, config.buyerType);
        const discountInr = Math.round(bagSubtotal * (discountPercent / 100));
        return {
            subtotal_inr: bagSubtotal,
            discount_percent: discountPercent,
            discount_inr: discountInr,
            estimated_total_inr: Math.max(0, bagSubtotal - discountInr),
        };
    }, [bagSubtotal, bagUnits, config.buyerType]);

    const activePricing = activeBagMode ? bagPricing : singlePricing;
    const activeUnits = activeBagMode ? Math.max(1, bagUnits) : config.quantity;

    // Smallest quantity increase that moves the order into a better discount tier.
    const nextDiscountTier = useMemo(() => {
        const current = volumeDiscountPercent(activeUnits, config.buyerType);
        for (let qty = activeUnits + 1; qty <= MAX_QUANTITY && qty <= activeUnits + 10; qty++) {
            const percent = volumeDiscountPercent(qty, config.buyerType);
            if (percent > current) return { unitsNeeded: qty - activeUnits, percent };
        }
        return null;
    }, [activeUnits, config.buyerType]);

    // MRP comparison is only known for the single configured cabinet.
    const mrpTotalInr = activeBagMode
        ? 0
        : (selectedModel.mrp_inr + selectedFinish.price_delta_inr) * config.quantity;
    const mrpSavingsInr = Math.max(0, mrpTotalInr - activePricing.estimated_total_inr);

    // Live completion state drives the step markers and the progress meter.
    const nameValid = customerName.trim().length >= 2;
    const phoneValid = /^[6-9]\d{9}$/.test(normalizeIndianPhone(phone));
    const cityValid = city.trim().length >= 2;
    const pincodeValid = /^[1-9][0-9]{5}$/.test(pincode.trim());
    const contactComplete = nameValid && phoneValid;
    const deliveryComplete = cityValid && pincodeValid;
    const completedRequired = [nameValid, phoneValid, cityValid, pincodeValid].filter(Boolean).length;

    const setQuantity = (next: number) =>
        onChangeConfig({ quantity: Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, next)) });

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
            const digits = normalizeIndianPhone(trimmed);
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
        const cleanedPhone = normalizeIndianPhone(phone);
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
            className="mm-bg-warm text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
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
                    <MotionReveal direction="left" delay={0.08} className="lg:col-span-5 lg:self-stretch">
                        <aside
                            aria-label="Configured rack summary"
                            className="lg:sticky lg:top-28 rounded-[2px] bg-[var(--canvas-dark)] text-[var(--text-on-dark)] border border-[var(--border-dark-subtle)] overflow-hidden"
                        >
                            {/* Brand hairline */}
                            <div aria-hidden="true" className="h-[3px] w-full" style={{ backgroundImage: 'var(--grad-brand-line)' }} />

                            <div className="p-6 sm:p-8 space-y-6">
                                {/* Header */}
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--accent-warm)]">
                                        {activeBagMode ? 'Shortlisted Quote Bag' : 'Selected Configuration'}
                                    </span>
                                    {activeBagMode ? (
                                        <button
                                            type="button"
                                            onClick={openBag}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] border border-[var(--border-dark-interactive)] font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[var(--text-on-dark-secondary)] hover:text-white hover:border-white/50 cursor-pointer transition-colors"
                                        >
                                            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Edit Bag</span>
                                        </button>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[var(--text-on-dark-muted)]">
                                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#4CB47A]" />
                                            Live Estimate
                                        </span>
                                    )}
                                </div>

                                {activeBagMode ? (
                                    <div className="space-y-4">
                                        <h3 className="font-display text-3xl sm:text-[2.1rem] font-semibold text-white leading-tight">
                                            {bagItems.length} Configuration{bagItems.length > 1 ? 's' : ''}
                                            <span className="block text-base font-normal text-[var(--text-on-dark-muted)] font-[family-name:var(--font-body)] mt-1">
                                                {bagUnits} units in total
                                            </span>
                                        </h3>
                                        <ul className="list-none m-0 p-0 divide-y divide-white/10 border-y border-white/10">
                                            {bagItems.map((item) => (
                                                <li key={item.key} className="flex items-center gap-3 py-3">
                                                    <FinishSwatch frameHex={item.frameHex} doorHex={item.doorHex} size="sm" />
                                                    <div className="min-w-0 flex-1">
                                                        <div className="text-sm font-medium text-white truncate">
                                                            {item.modelName}
                                                        </div>
                                                        <div className="text-xs text-[var(--text-on-dark-muted)] truncate">
                                                            {item.finishName} · Qty {item.quantity}
                                                        </div>
                                                    </div>
                                                    <span className="font-mono-tech text-xs text-white shrink-0">
                                                        {formatInr(item.unitPriceInr * item.quantity)}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : (
                                    <div className="space-y-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="min-w-0">
                                                <h3 className="font-display text-3xl sm:text-[2.1rem] font-semibold text-white leading-tight">
                                                    {selectedModel.name}
                                                </h3>
                                                <p className="text-sm text-[var(--text-on-dark-secondary)] mt-1">
                                                    {selectedFinish.name}
                                                </p>
                                            </div>
                                            <FinishSwatch frameHex={selectedFinish.frame_hex} doorHex={selectedFinish.door_hex} />
                                        </div>

                                        {/* Blueprint spec grid */}
                                        <dl className="grid grid-cols-4 border border-[var(--border-dark-subtle)] rounded-[2px] divide-x divide-[var(--border-dark-subtle)]">
                                            {[
                                                { label: 'Height', value: selectedModel.height_mm, unit: 'mm' },
                                                { label: 'Width', value: selectedModel.width_mm, unit: 'mm' },
                                                { label: 'Depth', value: selectedModel.depth_mm, unit: 'mm' },
                                                { label: 'Holds', value: selectedModel.pair_capacity, unit: 'pairs' },
                                            ].map((spec) => (
                                                <div key={spec.label} className="px-2 py-3 text-center min-w-0">
                                                    <dt className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[var(--text-on-dark-muted)]">
                                                        {spec.label}
                                                    </dt>
                                                    <dd className="mt-1 font-mono-tech text-sm sm:text-base text-white leading-none">
                                                        {spec.value}
                                                        <span className="block mt-1 text-[9.5px] text-[var(--text-on-dark-muted)]">
                                                            {spec.unit}
                                                        </span>
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                )}

                                {/* Price breakdown */}
                                <dl className="space-y-2.5 text-sm">
                                    {!activeBagMode && (
                                        <>
                                            <div className="flex items-start justify-between gap-4">
                                                <dt className="text-[var(--text-on-dark-muted)] shrink-0">Mounting Kit</dt>
                                                <dd className="text-right text-[var(--text-on-dark-secondary)]">
                                                    {wallKitText[config.wallType]}
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between gap-4">
                                                <dt className="text-[var(--text-on-dark-muted)]">Unit Factory Rate</dt>
                                                <dd className="font-mono-tech text-white">
                                                    {formatInr(singlePricing.unit_price_inr)} × {config.quantity}
                                                </dd>
                                            </div>
                                        </>
                                    )}
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-[var(--text-on-dark-muted)]">Subtotal</dt>
                                        <dd className="font-mono-tech text-white">{formatInr(activePricing.subtotal_inr)}</dd>
                                    </div>
                                    {activePricing.discount_percent > 0 && (
                                        <div className="flex items-center justify-between gap-4 text-[var(--accent-warm)]">
                                            <dt className="inline-flex items-center gap-1.5">
                                                <BadgePercent className="w-4 h-4" aria-hidden="true" />
                                                Volume Discount ({activePricing.discount_percent}%)
                                            </dt>
                                            <dd className="font-mono-tech">−{formatInr(activePricing.discount_inr)}</dd>
                                        </div>
                                    )}
                                </dl>

                                {/* Next discount tier nudge */}
                                {nextDiscountTier && (
                                    <div className="flex items-start gap-3 rounded-[2px] bg-white/[0.04] border border-dashed border-[var(--border-dark-interactive)] px-3.5 py-3">
                                        <TrendingDown className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-0.5" aria-hidden="true" />
                                        <p className="text-xs text-[var(--text-on-dark-secondary)] leading-relaxed">
                                            Add{' '}
                                            <strong className="text-white">
                                                {nextDiscountTier.unitsNeeded} more unit
                                                {nextDiscountTier.unitsNeeded > 1 ? 's' : ''}
                                            </strong>{' '}
                                            to unlock{' '}
                                            <strong className="text-[var(--accent-warm)]">
                                                {nextDiscountTier.percent}% off
                                            </strong>{' '}
                                            your factory total.
                                        </p>
                                    </div>
                                )}

                                {/* Total */}
                                <div className="rounded-[2px] bg-[var(--panel-dark)] border border-[var(--border-dark-subtle)] px-5 py-4">
                                    <div className="flex items-end justify-between gap-4">
                                        <div>
                                            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-on-dark-muted)]">
                                                Estimated Factory Total
                                            </div>
                                            {mrpSavingsInr > 0 && (
                                                <div className="mt-1 text-xs text-[var(--text-on-dark-muted)]">
                                                    MRP{' '}
                                                    <s className="font-mono-tech">{formatInr(mrpTotalInr)}</s>
                                                </div>
                                            )}
                                        </div>
                                        <div
                                            data-testid="quote-summary-total"
                                            className="font-display text-4xl font-semibold text-white leading-none"
                                        >
                                            {formatInr(activePricing.estimated_total_inr)}
                                        </div>
                                    </div>
                                    {mrpSavingsInr > 0 && (
                                        <div className="mt-3 pt-3 border-t border-[var(--border-dark-subtle)] flex items-center justify-between gap-3 text-xs">
                                            <span className="text-[var(--text-on-dark-muted)]">You save vs. retail MRP</span>
                                            <span className="font-mono-tech text-[#6FD39A]">{formatInr(mrpSavingsInr)}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Factory assurances */}
                                <ul className="list-none m-0 p-0 space-y-3 text-xs text-[var(--text-on-dark-muted)]">
                                    <li className="flex items-start gap-3">
                                        <Factory className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-px" aria-hidden="true" />
                                        <span>{factory.address}</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Truck className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-px" aria-hidden="true" />
                                        <span>{factory.dispatch_lead_time} · Pan-India corner-guarded shipping</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <ShieldCheck className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-px" aria-hidden="true" />
                                        <span>Twin keys, paper drill template, and wall-matched anchors packed inside</span>
                                    </li>
                                </ul>

                                {factory.rating && (
                                    <div className="flex items-center gap-3 pt-5 border-t border-[var(--border-dark-subtle)]">
                                        <span className="inline-flex items-center gap-1 font-display text-2xl font-semibold text-white leading-none">
                                            <Star className="w-4 h-4 fill-[var(--accent-warm)] text-[var(--accent-warm)]" aria-hidden="true" />
                                            {factory.rating.score}
                                        </span>
                                        <span className="text-xs text-[var(--text-on-dark-muted)] leading-snug">
                                            {factory.rating.count} reviews · {factory.rating.platforms}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </aside>
                    </MotionReveal>

                    {/* Right 7 Cols: Alabaster Conversion Form */}
                    <MotionReveal direction="right" delay={0.14} className="lg:col-span-7">
                        <div className={`mm-card bg-[var(--surface)] overflow-hidden ${confirmation ? 'p-6 sm:p-9' : ''}`}>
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
                                    aria-busy={submitting}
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

                                    {/* Form header: completion meter */}
                                    <div className="px-6 sm:px-9 pt-6 sm:pt-8 pb-5 border-b border-[var(--border-subtle)]">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="hidden sm:inline font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--text-secondary)]">
                                                Quote Request Form
                                            </span>
                                            <span
                                                className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-muted)]"
                                                aria-live="polite"
                                            >
                                                {completedRequired} / {REQUIRED_DETAIL_COUNT} required details
                                            </span>
                                        </div>
                                        <div
                                            role="progressbar"
                                            aria-label="Required details completed"
                                            aria-valuemin={0}
                                            aria-valuemax={REQUIRED_DETAIL_COUNT}
                                            aria-valuenow={completedRequired}
                                            className="mt-3 h-[3px] w-full bg-[var(--panel)] overflow-hidden"
                                        >
                                            <div
                                                className="h-full bg-[var(--accent)] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                                                style={{
                                                    transform: `scaleX(${completedRequired / REQUIRED_DETAIL_COUNT})`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="px-6 sm:px-9 py-7 space-y-7">
                                        {errors.general && (
                                            <div
                                                role="alert"
                                                className="flex items-start gap-2.5 rounded-[2px] border border-[var(--accent)] bg-[#FDF5EF] text-[var(--accent-hover)] px-4 py-3 text-sm font-medium"
                                            >
                                                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                                                <span>{errors.general}</span>
                                            </div>
                                        )}

                                        {/* 01 · Specification */}
                                        <FormStep
                                            index="01"
                                            title="Your Specification"
                                            caption="Buyer profile unlocks trade and volume pricing."
                                            complete
                                        >
                                            <fieldset className="border-0 p-0 m-0">
                                                <legend className={LABEL_CLASS}>Buyer Profile</legend>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                                                    {BUYER_OPTIONS.map((opt) => (
                                                        <ChoiceTile
                                                            key={opt.value}
                                                            name="buyer_type"
                                                            value={opt.value}
                                                            checked={config.buyerType === opt.value}
                                                            onSelect={() => onChangeConfig({ buyerType: opt.value })}
                                                            label={opt.label}
                                                            detail={opt.detail}
                                                            icon={opt.icon}
                                                        />
                                                    ))}
                                                </div>
                                            </fieldset>

                                            {activeBagMode ? (
                                                <div className="flex items-center justify-between gap-4 rounded-[2px] border border-dashed border-[var(--border-interactive)] bg-[var(--canvas)] px-4 py-3.5">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <ShoppingBag className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                                                        <p className="text-sm text-[var(--text-secondary)]">
                                                            Quoting your shortlist of{' '}
                                                            <strong className="text-[var(--text-primary)]">
                                                                {bagItems.length} configuration
                                                                {bagItems.length > 1 ? 's' : ''} · {bagUnits} units
                                                            </strong>
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={openBag}
                                                        className="shrink-0 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[var(--accent-text)] hover:text-[var(--text-primary)] cursor-pointer underline-offset-4 hover:underline"
                                                    >
                                                        Edit Bag
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                            <label htmlFor="quote-model" className={LABEL_CLASS}>
                                                                Shelf Tier <RequiredMark />
                                                            </label>
                                                            <div className="relative">
                                                                <select
                                                                    id="quote-model"
                                                                    name="product_model_id"
                                                                    value={config.modelId}
                                                                    onChange={(e) =>
                                                                        onChangeConfig({ modelId: Number(e.target.value) })
                                                                    }
                                                                    className="mm-input appearance-none !pr-10 cursor-pointer"
                                                                    required
                                                                >
                                                                    {models.map((m) => (
                                                                        <option key={m.id} value={m.id}>
                                                                            {m.name} ({m.pair_capacity} Pairs)
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                <ChevronDown
                                                                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]"
                                                                    aria-hidden="true"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <label htmlFor="quote-finish" className={LABEL_CLASS}>
                                                                Powder-Coat Finish <RequiredMark />
                                                            </label>
                                                            <div className="relative">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border border-black/15 overflow-hidden grid grid-cols-2"
                                                                >
                                                                    <span style={{ backgroundColor: selectedFinish.frame_hex }} />
                                                                    <span style={{ backgroundColor: selectedFinish.door_hex }} />
                                                                </span>
                                                                <select
                                                                    id="quote-finish"
                                                                    name="product_finish_id"
                                                                    value={config.finishId}
                                                                    onChange={(e) =>
                                                                        onChangeConfig({ finishId: Number(e.target.value) })
                                                                    }
                                                                    className="mm-input appearance-none !pl-10 !pr-10 cursor-pointer"
                                                                    required
                                                                >
                                                                    {finishes.map((f) => (
                                                                        <option key={f.id} value={f.id}>
                                                                            {f.name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                <ChevronDown
                                                                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]"
                                                                    aria-hidden="true"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="sm:col-span-2">
                                                            <label htmlFor="quote-qty" className={LABEL_CLASS}>
                                                                Quantity <RequiredMark />
                                                            </label>
                                                            <div className="flex items-stretch h-[46px] sm:w-44 border border-[var(--border-interactive)] rounded-[2px] bg-[var(--surface-pure)] focus-within:border-[var(--text-primary)] focus-within:shadow-[0_0_0_3px_rgba(25,27,27,0.08)] transition-[border-color,box-shadow]">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setQuantity(config.quantity - 1)}
                                                                    disabled={config.quantity <= MIN_QUANTITY}
                                                                    aria-label="Decrease quantity"
                                                                    aria-controls="quote-qty"
                                                                    className="w-11 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--canvas)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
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
                                                                        const parsed = parseInt(e.target.value.replace(/\D+/g, ''), 10);
                                                                        setQuantity(Number.isNaN(parsed) ? MIN_QUANTITY : parsed);
                                                                    }}
                                                                    className="flex-1 min-w-0 bg-transparent text-center font-mono-tech text-base text-[var(--text-primary)] border-x border-[var(--border-subtle)] focus:outline-none"
                                                                    required
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setQuantity(config.quantity + 1)}
                                                                    disabled={config.quantity >= MAX_QUANTITY}
                                                                    aria-label="Increase quantity"
                                                                    aria-controls="quote-qty"
                                                                    className="w-11 inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--canvas)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                                                >
                                                                    <Plus className="w-4 h-4" aria-hidden="true" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <fieldset className="border-0 p-0 m-0">
                                                        <legend className={LABEL_CLASS}>
                                                            Wall Type · Free Anchor Kit
                                                        </legend>
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                                                            {WALL_OPTIONS.map((opt) => (
                                                                <ChoiceTile
                                                                    key={opt.value}
                                                                    name="wall_type"
                                                                    value={opt.value}
                                                                    checked={config.wallType === opt.value}
                                                                    onSelect={() => onChangeConfig({ wallType: opt.value })}
                                                                    label={opt.label}
                                                                    detail={opt.detail}
                                                                />
                                                            ))}
                                                        </div>
                                                    </fieldset>
                                                </>
                                            )}
                                        </FormStep>

                                        {/* 02 · Contact */}
                                        <FormStep
                                            index="02"
                                            title="Contact Details"
                                            caption="Our factory desk replies on call or WhatsApp."
                                            complete={contactComplete}
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label htmlFor="quote-name" className={LABEL_CLASS}>
                                                        Full Name <RequiredMark />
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
                                                        onBlur={(e) => validateFieldOnBlur('customer_name', e.target.value)}
                                                        aria-invalid={errors.customer_name ? 'true' : undefined}
                                                        aria-describedby={errors.customer_name ? 'err-customer-name' : undefined}
                                                        className="mm-input"
                                                        placeholder="Your full name"
                                                    />
                                                    <FieldError id="err-customer-name" message={errors.customer_name} />
                                                </div>

                                                <div>
                                                    <label htmlFor="quote-phone" className={LABEL_CLASS}>
                                                        Phone / WhatsApp <RequiredMark />
                                                    </label>
                                                    <div className="relative">
                                                        <span
                                                            aria-hidden="true"
                                                            className="pointer-events-none absolute left-0 inset-y-0 flex items-center pl-3.5 pr-3 border-r border-[var(--border-subtle)] font-mono-tech text-sm text-[var(--text-muted)]"
                                                        >
                                                            +91
                                                        </span>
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
                                                            onBlur={(e) => validateFieldOnBlur('phone', e.target.value)}
                                                            aria-invalid={errors.phone ? 'true' : undefined}
                                                            aria-describedby={errors.phone ? 'err-phone hint-phone' : 'hint-phone'}
                                                            className="mm-input font-mono-tech !pl-[4.25rem]"
                                                            placeholder="98204 56789"
                                                        />
                                                        {phoneValid && (
                                                            <CheckCircle2
                                                                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2F7D4F]"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </div>
                                                    <p id="hint-phone" className="mt-1.5 text-xs text-[var(--text-muted)]">
                                                        10-digit Indian mobile number
                                                    </p>
                                                    <FieldError id="err-phone" message={errors.phone} />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label htmlFor="quote-email" className={LABEL_CLASS}>
                                                        Email{' '}
                                                        <span className="normal-case tracking-normal font-normal text-[var(--text-muted)]">
                                                            (optional)
                                                        </span>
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
                                                        onBlur={(e) => validateFieldOnBlur('email', e.target.value)}
                                                        aria-invalid={errors.email ? 'true' : undefined}
                                                        aria-describedby={errors.email ? 'err-email' : undefined}
                                                        className="mm-input"
                                                        placeholder="name@example.in"
                                                    />
                                                    <FieldError id="err-email" message={errors.email} />
                                                </div>
                                            </div>
                                        </FormStep>

                                        {/* 03 · Delivery */}
                                        <FormStep
                                            index="03"
                                            title="Delivery Location"
                                            caption="Used to confirm exact freight and dispatch timeline."
                                            complete={deliveryComplete}
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-[1fr_11rem] gap-4">
                                                <div>
                                                    <label htmlFor="quote-city" className={LABEL_CLASS}>
                                                        City <RequiredMark />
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
                                                        aria-describedby={errors.city ? 'err-city' : undefined}
                                                        className="mm-input"
                                                        placeholder="Mumbai / Pune / Bengaluru"
                                                    />
                                                    <FieldError id="err-city" message={errors.city} />
                                                </div>

                                                <div>
                                                    <label htmlFor="quote-pincode" className={LABEL_CLASS}>
                                                        Pincode <RequiredMark />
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
                                                            setPincode(e.target.value.replace(/\D+/g, '').slice(0, 6));
                                                            clearFieldError('pincode');
                                                        }}
                                                        onBlur={(e) => validateFieldOnBlur('pincode', e.target.value)}
                                                        aria-invalid={errors.pincode ? 'true' : undefined}
                                                        aria-describedby={errors.pincode ? 'err-pincode' : undefined}
                                                        className="mm-input font-mono-tech tracking-[0.12em]"
                                                        placeholder="400072"
                                                    />
                                                    <FieldError id="err-pincode" message={errors.pincode} />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <div className="flex items-baseline justify-between gap-3">
                                                        <label htmlFor="quote-notes" className={LABEL_CLASS}>
                                                            Wall Notes or Delivery Window{' '}
                                                            <span className="normal-case tracking-normal font-normal text-[var(--text-muted)]">
                                                                (optional)
                                                            </span>
                                                        </label>
                                                        <span
                                                            id="hint-notes"
                                                            className="font-mono-tech text-[10.5px] text-[var(--text-muted)] shrink-0"
                                                        >
                                                            {notes.length} / {NOTES_MAX_LENGTH}
                                                        </span>
                                                    </div>
                                                    <textarea
                                                        id="quote-notes"
                                                        name="notes"
                                                        rows={3}
                                                        maxLength={NOTES_MAX_LENGTH}
                                                        value={notes}
                                                        onChange={(e) => setNotes(e.target.value)}
                                                        aria-describedby="hint-notes"
                                                        className="mm-input resize-y min-h-[96px]"
                                                        placeholder="Corridor clearance, preferred delivery day, or a custom RAL finish enquiry…"
                                                    />
                                                </div>
                                            </div>
                                        </FormStep>
                                    </div>

                                    {/* Submit bar */}
                                    <div className="px-6 sm:px-9 py-5 sm:py-6 border-t border-[var(--border-subtle)] bg-[var(--canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                                Estimated Factory Total
                                            </div>
                                            <div className="flex items-baseline gap-2 flex-wrap">
                                                <span className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                                                    {formatInr(activePricing.estimated_total_inr)}
                                                </span>
                                                {activePricing.discount_percent > 0 && (
                                                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[var(--accent-text)]">
                                                        {activePricing.discount_percent}% off applied
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                                                <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                                No upfront payment · freight confirmed from Sakinaka, Mumbai
                                            </p>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            data-testid="quote-submit-btn"
                                            className="btn btn-primary group py-4 px-7 text-xs uppercase tracking-[0.09em] shrink-0 w-full sm:w-auto disabled:opacity-70 disabled:cursor-wait"
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                                    <span>Logging Quote…</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>
                                                        {activeBagMode
                                                            ? `Request Quote (${bagUnits} Units)`
                                                            : 'Request Direct Factory Quote'}
                                                    </span>
                                                    <ArrowRight
                                                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5"
                                                        aria-hidden="true"
                                                    />
                                                </>
                                            )}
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
