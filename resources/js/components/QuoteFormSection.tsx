import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';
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
import { RevealSection } from '@/components/RevealSection';
import { ConfiguratorStepper } from '@/components/quote/ConfiguratorStepper';
import { SelectedCabinetRibbon } from '@/components/quote/SelectedCabinetRibbon';
import { StepCabinet } from '@/components/quote/StepCabinet';
import { StepOrder } from '@/components/quote/StepOrder';
import { StepDelivery } from '@/components/quote/StepDelivery';
import { StepSummary } from '@/components/quote/StepSummary';
import { QuoteConfirmationSheet } from '@/components/quote/QuoteConfirmationSheet';
import {
    BUYER_OPTIONS,
    getCsrfToken,
    getFinishShortLabel,
    QUOTE_STEPS,
    quoteFormSchema,
    type QuoteFormValues,
    WALL_OPTIONS,
} from '@/components/quote/types';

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

const DELIVERY_FIELDS: Array<keyof QuoteFormValues> = [
    'customer_name',
    'phone',
    'city',
    'pincode',
    'email',
    'notes',
];

export const QuoteFormSection: React.FC<QuoteFormSectionProps> = ({
    models,
    finishes,
    factory,
    config,
    onChangeConfig,
    initialConfirmation = null,
    kicker = 'Direct Factory Desk · Mumbai',
    heading = 'Configure Your Factory Quote.',
    subheading = 'Select your cabinet, finish, and quantity for an instant ex-factory estimate.',
}) => {
    const {
        items: bagItems,
        totalUnits: bagUnits,
        subtotalInr: bagSubtotal,
        clearBag,
        openBag,
    } = useQuoteBag();

    const [useBagMode, setUseBagMode] = useState<boolean>(bagItems.length > 0);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [maxVisitedStep, setMaxVisitedStep] = useState<number>(0);
    const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
    const [extrasOpen, setExtrasOpen] = useState<boolean>(false);
    const [qtyDraft, setQtyDraft] = useState<string>(String(config.quantity));
    const [websiteUrl, setWebsiteUrl] = useState<string>('');
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [confirmation, setConfirmation] = useState<QuoteConfirmation | null>(initialConfirmation);
    const [copiedRef, setCopiedRef] = useState<boolean>(false);
    const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

    const sectionTopRef = useRef<HTMLDivElement | null>(null);
    const statusRef = useRef<HTMLDivElement | null>(null);
    const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
    const hasNavigatedRef = useRef<boolean>(false);

    const activeBagMode = useBagMode && bagItems.length > 0;

    // Keep numeric draft synced when parent updates quantity externally
    useEffect(() => {
        setQtyDraft(String(config.quantity));
    }, [config.quantity]);

    // Focus newly revealed step heading & scroll section top into view on step changes
    useEffect(() => {
        if (!hasNavigatedRef.current || confirmation) return;
        const raf = window.requestAnimationFrame(() => {
            const topEl = sectionTopRef.current;
            if (topEl) {
                const rect = topEl.getBoundingClientRect();
                if (rect.top < 16 || rect.top > window.innerHeight * 0.5) {
                    const prefersReduced = window.matchMedia(
                        '(prefers-reduced-motion: reduce)'
                    ).matches;
                    topEl.scrollIntoView({
                        behavior: prefersReduced ? 'auto' : 'smooth',
                        block: 'start',
                    });
                }
            }
            stepHeadingRef.current?.focus({ preventScroll: true });
        });
        return () => window.cancelAnimationFrame(raf);
    }, [currentStep, confirmation]);

    const {
        register,
        handleSubmit,
        trigger,
        setError,
        setValue,
        setFocus,
        watch,
        reset,
        formState: { errors, touchedFields, isSubmitting },
    } = useForm<QuoteFormValues>({
        resolver: zodResolver(quoteFormSchema),
        mode: 'onBlur',
        reValidateMode: 'onChange',
        shouldFocusError: false,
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
        () =>
            models.find((m) => m.id === config.modelId) ??
            models.find((m) => m.slug === '5-shelf-family-tower') ??
            models[0],
        [models, config.modelId]
    );
    const selectedFinish = useMemo(
        () => finishes.find((f) => f.id === config.finishId) ?? finishes[0],
        [finishes, config.finishId]
    );

    const singlePricing = useMemo(
        () =>
            estimateFactoryPrice(selectedModel, selectedFinish, config.quantity, config.buyerType),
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
            unit_price_inr: Math.round(bagSubtotal / qty),
            subtotal_inr: bagSubtotal,
            discount_percent: discountPercent,
            discount_inr: discountInr,
            estimated_total_inr: Math.max(0, bagSubtotal - discountInr),
        };
    }, [bagSubtotal, bagUnits, config.buyerType]);

    const activePricing = activeBagMode ? bagPricing : singlePricing;

    const whatsappHref = useMemo(() => {
        const digits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
        const buyerLabel =
            BUYER_OPTIONS.find((b) => b.value === config.buyerType)?.label ?? 'Homeowner';
        const wallLabel =
            WALL_OPTIONS.find((w) => w.value === config.wallType)?.label ?? 'Concrete / Brick';

        const lines = [
            'Hello Metal Magic (India) Mumbai Factory Team,',
            activeBagMode
                ? `Shortlisted Quote Bag: ${bagItems
                      .map((item) => `${item.modelName} (${item.finishName}) x ${item.quantity}`)
                      .join('; ')}`
                : `Model: ${selectedModel.name} (${selectedModel.height_mm}x${selectedModel.width_mm}x${selectedModel.depth_mm} mm, ${selectedModel.pair_capacity} pairs)`,
        ];

        if (!activeBagMode) {
            lines.push(`Finish: ${selectedFinish.name}`);
            lines.push(`Quantity: ${config.quantity} unit(s) (${buyerLabel})`);
            lines.push(`Wall Type: ${wallLabel}`);
        } else {
            lines.push(`Total Quantity: ${bagUnits} unit(s) (${buyerLabel})`);
        }

        lines.push(`Estimated Ex-Factory Total: ${formatInr(activePricing.estimated_total_inr)}`);
        if (activePricing.discount_percent > 0) {
            lines.push(
                `Volume Discount Applied: ${activePricing.discount_percent}% (-${formatInr(activePricing.discount_inr)})`
            );
        }

        if (watchedValues.city?.trim() || watchedValues.pincode?.trim()) {
            lines.push(
                `Delivery: ${[watchedValues.city?.trim(), watchedValues.pincode?.trim()]
                    .filter(Boolean)
                    .join(' - ')}`
            );
        }
        if (watchedValues.customer_name?.trim()) {
            lines.push(`Name: ${watchedValues.customer_name.trim()}`);
        }
        if (watchedValues.notes?.trim()) {
            lines.push(`Notes: ${watchedValues.notes.trim()}`);
        }

        return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
    }, [
        activeBagMode,
        activePricing.discount_inr,
        activePricing.discount_percent,
        activePricing.estimated_total_inr,
        bagItems,
        bagUnits,
        config.buyerType,
        config.quantity,
        config.wallType,
        factory.whatsapp,
        selectedFinish.name,
        selectedModel.depth_mm,
        selectedModel.height_mm,
        selectedModel.name,
        selectedModel.pair_capacity,
        selectedModel.width_mm,
        watchedValues.city,
        watchedValues.customer_name,
        watchedValues.notes,
        watchedValues.pincode,
    ]);

    const goToStep = (nextStep: number) => {
        const clamped = Math.max(0, Math.min(QUOTE_STEPS.length - 1, nextStep));
        if (clamped === currentStep) return;
        hasNavigatedRef.current = true;
        setDirection(clamped > currentStep ? 'forward' : 'backward');
        setCurrentStep(clamped);
        setMaxVisitedStep((prev) => Math.max(prev, clamped));
        setLiveAnnouncement(
            `Step ${clamped + 1} of ${QUOTE_STEPS.length}: ${QUOTE_STEPS[clamped].heading}`
        );
    };

    const handleAdvanceFromDelivery = async () => {
        const valid = await trigger(DELIVERY_FIELDS, { shouldFocus: false });
        if (!valid) {
            const fieldOrder: Array<keyof QuoteFormValues> = [
                'customer_name',
                'phone',
                'city',
                'pincode',
                'email',
                'notes',
            ];
            const firstInvalid = fieldOrder.find((key) => errors[key]);
            // Note: `errors` can lag 1 microtask after `trigger`, so also validate directly via schema
            const parsed = quoteFormSchema.safeParse(watchedValues);
            if (!parsed.success) {
                const firstIssueKey = parsed.error.issues[0]?.path[0] as
                    | keyof QuoteFormValues
                    | undefined;
                if (firstIssueKey === 'email' || firstIssueKey === 'notes') {
                    setExtrasOpen(true);
                }
                const targetKey = firstIssueKey ?? firstInvalid;
                if (targetKey) {
                    window.requestAnimationFrame(() => setFocus(targetKey));
                }
                setLiveAnnouncement('Please review the highlighted delivery fields to continue.');
            }
            return;
        }
        setGeneralError(null);
        goToStep(3);
    };

    const handleNextStep = () => {
        if (currentStep === 2) {
            void handleAdvanceFromDelivery();
            return;
        }
        goToStep(currentStep + 1);
    };

    const handleSelectStepFromNav = (targetStep: number) => {
        if (targetStep === 3 && currentStep === 2) {
            void handleAdvanceFromDelivery();
            return;
        }
        goToStep(targetStep);
    };

    const commitQuantity = (next: number) => {
        const clamped = Math.min(500, Math.max(1, next));
        setQtyDraft(String(clamped));
        onChangeConfig({ quantity: clamped });
    };

    const handleQtyInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/\D+/g, '').slice(0, 3);
        setQtyDraft(raw);
        if (raw === '') return;
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed) && parsed >= 1) {
            const clamped = Math.min(500, parsed);
            onChangeConfig({ quantity: clamped });
            if (clamped !== parsed) {
                setQtyDraft(String(clamped));
            }
        }
    };

    const handleQtyInputBlur = () => {
        const parsed = parseInt(qtyDraft, 10);
        if (Number.isNaN(parsed) || parsed < 1) {
            commitQuantity(1);
        } else {
            commitQuantity(parsed);
        }
    };

    const handleCopyRef = async () => {
        if (!confirmation?.reference_code) return;
        try {
            await navigator.clipboard.writeText(confirmation.reference_code);
            setCopiedRef(true);
            toast.success('Reference code copied.');
            window.setTimeout(() => setCopiedRef(false), 2000);
        } catch {
            toast.error('Could not copy automatically.');
        }
    };

    const onValidSubmit = async (values: QuoteFormValues) => {
        // Intercept Enter key submission when user is still on an earlier step
        if (currentStep < 3) {
            handleNextStep();
            return;
        }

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
                    let firstDeliveryErrorField: keyof QuoteFormValues | null = null;

                    Object.entries(serverErrors).forEach(([key, msgs]) => {
                        const mappedKey = (
                            key === 'phone_normalized' ? 'phone' : key
                        ) as keyof QuoteFormValues;
                        if (DELIVERY_FIELDS.includes(mappedKey)) {
                            setError(mappedKey, { type: 'server', message: msgs[0] });
                            if (!firstDeliveryErrorField) firstDeliveryErrorField = mappedKey;
                            if (mappedKey === 'email' || mappedKey === 'notes') {
                                setExtrasOpen(true);
                            }
                        } else {
                            setGeneralError(msgs[0]);
                        }
                    });

                    if (firstDeliveryErrorField) {
                        goToStep(2);
                        window.setTimeout(() => {
                            setFocus(firstDeliveryErrorField as keyof QuoteFormValues);
                        }, 120);
                    }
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
                setLiveAnnouncement(`Quote ${confirmed.reference_code} submitted successfully.`);
                toast.success(`Quote #${confirmed.reference_code} logged with our Mumbai desk.`);
                if (activeBagMode) {
                    clearBag();
                    setUseBagMode(false);
                }
                window.setTimeout(() => {
                    statusRef.current?.focus();
                }, 80);
            }
        } catch {
            const msg = 'Network error. Please check your connection and try again.';
            setGeneralError(msg);
            toast.error(msg);
        }
    };

    const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        if (currentStep < 3) {
            e.preventDefault();
            handleNextStep();
            return;
        }
        void handleSubmit(onValidSubmit, (fieldErrors) => {
            const firstKey = DELIVERY_FIELDS.find((key) => fieldErrors[key]);
            if (firstKey) {
                if (firstKey === 'email' || firstKey === 'notes') {
                    setExtrasOpen(true);
                }
                goToStep(2);
                window.setTimeout(() => setFocus(firstKey), 120);
            }
        })(e);
    };

    const handleResetQuote = () => {
        setConfirmation(null);
        setGeneralError(null);
        reset();
        setCurrentStep(0);
        setMaxVisitedStep(0);
        hasNavigatedRef.current = true;
    };

    const mobileNextLabel =
        currentStep === 0
            ? 'Order Details'
            : currentStep === 1
              ? 'Delivery'
              : 'Review Quote';

    return (
        <RevealSection
            id="quote-form"
            ariaLabelledby="quote-form-heading"
            navTheme="ivory"
            className={`bg-[#F3F0E9] text-[#141616] pt-[var(--space-section-sm)] border-t border-[var(--border-subtle)] ${
                !confirmation && currentStep < 3
                    ? 'pb-0 lg:pb-[var(--space-section-sm)]'
                    : 'pb-[var(--space-section-sm)]'
            }`}
        >
            <div ref={sectionTopRef} className="mm-container max-w-5xl scroll-mt-24">
                {/* Polite Screen Reader Step & Status Announcer */}
                <div role="status" aria-live="polite" className="visually-hidden">
                    {liveAnnouncement}
                </div>

                {/* Editorial Header */}
                <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-2">
                        <span className="editorial-kicker">{kicker}</span>
                        <h2 id="quote-form-heading" className="type-section text-[#141616]">
                            {heading}
                        </h2>
                        <p className="text-sm sm:text-[15px] text-[#4A4E4C] max-w-[52ch] m-0">
                            {subheading}
                        </p>
                    </div>

                    {bagItems.length > 0 && !confirmation && (
                        <div
                            role="group"
                            aria-label="Quote mode"
                            className="inline-flex items-center rounded-[3px] bg-[#E8E3D9] p-1 self-start shrink-0"
                        >
                            <button
                                type="button"
                                onClick={() => setUseBagMode(true)}
                                aria-pressed={activeBagMode}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors min-h-[38px] ${
                                    activeBagMode
                                        ? 'bg-[#FFFFFF] text-[#141616] shadow-xs'
                                        : 'text-[#4A4E4C] hover:text-[#141616]'
                                }`}
                            >
                                Quote Bag ({bagUnits})
                            </button>
                            <button
                                type="button"
                                onClick={() => setUseBagMode(false)}
                                aria-pressed={!activeBagMode}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-[2px] cursor-pointer transition-colors min-h-[38px] ${
                                    !activeBagMode
                                        ? 'bg-[#FFFFFF] text-[#141616] shadow-xs'
                                        : 'text-[#4A4E4C] hover:text-[#141616]'
                                }`}
                            >
                                Single Cabinet
                            </button>
                        </div>
                    )}
                </div>

                {confirmation ? (
                    <QuoteConfirmationSheet
                        confirmation={confirmation}
                        copiedRef={copiedRef}
                        onCopyRef={handleCopyRef}
                        onReset={handleResetQuote}
                        statusRef={statusRef}
                    />
                ) : (
                    <div>
                        <ConfiguratorStepper
                            currentStep={currentStep}
                            maxVisitedStep={maxVisitedStep}
                            onSelectStep={handleSelectStepFromNav}
                            bagMode={activeBagMode}
                        />

                        <form
                            action="/quotes"
                            method="POST"
                            onSubmit={handleFormSubmit}
                            noValidate
                            aria-labelledby="quote-form-heading"
                        >
                            {/* Honeypot hidden from assistive tech */}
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

                            {/* Persistent Selected Cabinet Ribbon on Steps 2 & 3 */}
                            {(currentStep === 1 || currentStep === 2) && (
                                <SelectedCabinetRibbon
                                    model={selectedModel}
                                    finish={selectedFinish}
                                    quantity={config.quantity}
                                    estimatedTotalInr={activePricing.estimated_total_inr}
                                    discountPercent={activePricing.discount_percent}
                                    bagMode={activeBagMode}
                                    bagItemCount={bagItems.length}
                                    bagTotalUnits={bagUnits}
                                    onEditCabinet={() => goToStep(0)}
                                    showTotal={currentStep === 2}
                                />
                            )}

                            {/* Active Step Content with Smooth Directional Transition */}
                            <div
                                key={`${currentStep}-${activeBagMode ? 'bag' : 'single'}`}
                                className={
                                    hasNavigatedRef.current
                                        ? direction === 'forward'
                                            ? 'mm-cfg-panel-forward'
                                            : 'mm-cfg-panel-backward'
                                        : undefined
                                }
                            >
                                {currentStep === 0 && (
                                    <StepCabinet
                                        models={models}
                                        finishes={finishes}
                                        selectedModel={selectedModel}
                                        selectedFinish={selectedFinish}
                                        unitPriceInr={singlePricing.unit_price_inr}
                                        estimatedTotalInr={activePricing.estimated_total_inr}
                                        discountPercent={activePricing.discount_percent}
                                        quantity={config.quantity}
                                        onSelectModel={(modelId) => onChangeConfig({ modelId })}
                                        onSelectFinish={(finishId) => onChangeConfig({ finishId })}
                                        onNext={() => goToStep(1)}
                                        bagMode={activeBagMode}
                                        bagItems={bagItems}
                                        bagTotalUnits={bagUnits}
                                        onOpenBag={openBag}
                                        headingRef={stepHeadingRef}
                                    />
                                )}

                                {currentStep === 1 && (
                                    <StepOrder
                                        buyerType={config.buyerType}
                                        quantity={config.quantity}
                                        qtyDraft={qtyDraft}
                                        pricing={activePricing}
                                        onChangeBuyerType={(buyerType: BuyerType) =>
                                            onChangeConfig({ buyerType })
                                        }
                                        onCommitQuantity={commitQuantity}
                                        onQtyInputChange={handleQtyInputChange}
                                        onQtyInputBlur={handleQtyInputBlur}
                                        onBack={() => goToStep(0)}
                                        onNext={() => goToStep(2)}
                                        bagMode={activeBagMode}
                                        bagTotalUnits={bagUnits}
                                        headingRef={stepHeadingRef}
                                    />
                                )}

                                {currentStep === 2 && (
                                    <StepDelivery
                                        register={register}
                                        errors={errors}
                                        touchedFields={touchedFields}
                                        watchedValues={watchedValues}
                                        setValue={setValue}
                                        wallType={config.wallType}
                                        onChangeWallType={(wallType: WallType) =>
                                            onChangeConfig({ wallType })
                                        }
                                        bagMode={activeBagMode}
                                        extrasOpen={extrasOpen}
                                        onToggleExtras={setExtrasOpen}
                                        onBack={() => goToStep(1)}
                                        onNext={() => void handleAdvanceFromDelivery()}
                                        headingRef={stepHeadingRef}
                                    />
                                )}

                                {currentStep === 3 && (
                                    <StepSummary
                                        model={selectedModel}
                                        finish={selectedFinish}
                                        buyerType={config.buyerType}
                                        wallType={config.wallType}
                                        quantity={config.quantity}
                                        pricing={activePricing}
                                        values={watchedValues}
                                        factory={factory}
                                        whatsappHref={whatsappHref}
                                        isSubmitting={isSubmitting}
                                        generalError={generalError}
                                        bagMode={activeBagMode}
                                        bagItems={bagItems}
                                        bagTotalUnits={bagUnits}
                                        onEditStep={(stepIdx) => goToStep(stepIdx)}
                                        onBack={() => goToStep(2)}
                                        headingRef={stepHeadingRef}
                                    />
                                )}
                            </div>
                        </form>
                    </div>
                )}
            </div>

            {/* Dedicated Full-Bleed Mobile Sticky Price Summary & Next-Step Bar (Steps 0–2) */}
            {!confirmation && currentStep < 3 && (
                <div className="lg:hidden mm-cfg-mobile-bar mt-6 px-[var(--container-pad)] py-3 bg-[#FAFAF8]/96 backdrop-blur-md border-t border-[#141616]/16 shadow-[0_-10px_28px_-16px_rgba(25,27,27,0.22)]">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <span className="block font-display text-2xl font-semibold text-[#141616] leading-none">
                                {formatInr(activePricing.estimated_total_inr)}
                            </span>
                            <span className="block text-[11px] text-[#5C605E] truncate mt-0.5 font-mono-tech">
                                {activeBagMode
                                    ? `${bagUnits} unit${bagUnits > 1 ? 's' : ''} in bag`
                                    : config.quantity > 1
                                      ? `${selectedModel.shelves_count}-Shelf · Qty ${config.quantity}`
                                      : `${selectedModel.shelves_count}-Shelf · ${getFinishShortLabel(selectedFinish)}`}
                                {activePricing.discount_percent > 0
                                    ? ` · ${activePricing.discount_percent}% off`
                                    : ''}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleNextStep}
                            className="btn btn-primary rounded-[3px] py-3 px-4 text-[11px] tracking-[0.08em] shrink-0 min-h-[46px]"
                        >
                            <span>{mobileNextLabel}</span>
                            <ArrowRight
                                className="w-3.5 h-3.5 text-[#E49A74]"
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </div>
            )}
        </RevealSection>
    );
};
