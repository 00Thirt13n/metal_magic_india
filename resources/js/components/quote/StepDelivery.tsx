import React from 'react';
import type {
    FieldErrors,
    FieldNamesMarkedBoolean,
    UseFormRegister,
    UseFormSetValue,
} from 'react-hook-form';
import { AlertCircle, ArrowLeft, ArrowRight, Check, ChevronDown } from 'lucide-react';
import type { WallType } from '@/types/metalmagic';
import { type QuoteFormValues, WALL_OPTIONS } from '@/components/quote/types';

interface StepDeliveryProps {
    register: UseFormRegister<QuoteFormValues>;
    errors: FieldErrors<QuoteFormValues>;
    touchedFields: Partial<Readonly<FieldNamesMarkedBoolean<QuoteFormValues>>>;
    watchedValues: QuoteFormValues;
    setValue: UseFormSetValue<QuoteFormValues>;
    wallType: WallType;
    onChangeWallType: (wallType: WallType) => void;
    bagMode: boolean;
    extrasOpen: boolean;
    onToggleExtras: (open: boolean) => void;
    onBack: () => void;
    onNext: () => void;
    headingRef: React.RefObject<HTMLHeadingElement | null>;
}

const WallIcon: React.FC<{ type: WallType; active: boolean }> = ({ type, active }) => {
    const stroke = active ? '#8F4524' : '#5C605E';
    if (type === 'concrete_brick') {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 shrink-0" fill="none">
                <rect x="2.5" y="4" width="19" height="16" rx="1" stroke={stroke} strokeWidth="1.5" />
                <line x1="2.5" y1="9.3" x2="21.5" y2="9.3" stroke={stroke} strokeWidth="1.3" />
                <line x1="2.5" y1="14.6" x2="21.5" y2="14.6" stroke={stroke} strokeWidth="1.3" />
                <line x1="9" y1="4" x2="9" y2="9.3" stroke={stroke} strokeWidth="1.3" />
                <line x1="15" y1="9.3" x2="15" y2="14.6" stroke={stroke} strokeWidth="1.3" />
                <line x1="9" y1="14.6" x2="9" y2="20" stroke={stroke} strokeWidth="1.3" />
            </svg>
        );
    }
    if (type === 'drywall_partition') {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 shrink-0" fill="none">
                <rect x="3" y="4" width="18" height="16" rx="1" stroke={stroke} strokeWidth="1.5" />
                <line x1="8.5" y1="4" x2="8.5" y2="20" stroke={stroke} strokeWidth="1.3" strokeDasharray="2 2" />
                <line x1="15.5" y1="4" x2="15.5" y2="20" stroke={stroke} strokeWidth="1.3" strokeDasharray="2 2" />
            </svg>
        );
    }
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 shrink-0" fill="none">
            <circle cx="12" cy="12" r="9" stroke={stroke} strokeWidth="1.5" />
            <path
                d="M9.6 9.5a2.5 2.5 0 0 1 4.9.8c0 1.6-2.5 2-2.5 3.6"
                stroke={stroke}
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <circle cx="12" cy="16.9" r="0.9" fill={stroke} />
        </svg>
    );
};

export const StepDelivery: React.FC<StepDeliveryProps> = ({
    register,
    errors,
    touchedFields,
    watchedValues,
    setValue,
    wallType,
    onChangeWallType,
    bagMode,
    extrasOpen,
    onToggleExtras,
    onBack,
    onNext,
    headingRef,
}) => {
    const isFieldValid = (name: keyof QuoteFormValues) =>
        Boolean(
            touchedFields[name] &&
                !errors[name] &&
                String(watchedValues[name] ?? '').trim().length > 0
        );

    const hasOptionalValues =
        Boolean(watchedValues.email?.trim()) || Boolean(watchedValues.notes?.trim());

    return (
        <div className="max-w-2xl mx-auto space-y-7 sm:space-y-8">
            <div className="space-y-1.5">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                    Step 03 · Contact &amp; Site
                </p>
                <h3
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-display text-3xl sm:text-4xl font-medium text-[#141616] leading-tight focus:outline-none"
                >
                    Delivery information
                </h3>
                <p className="text-sm text-[#4A4E4C]">
                    We use this only to calculate freight and pack the right wall anchors. No spam,
                    no payment now.
                </p>
            </div>

            <div className="space-y-5">
                {/* Full Name */}
                <div>
                    <label
                        htmlFor="quote-name"
                        className="block text-[13px] font-semibold text-[#141616] mb-1.5"
                    >
                        Full name{' '}
                        <span aria-hidden="true" className="text-[#B9653D]">
                            *
                        </span>
                    </label>
                    <div className="relative">
                        <input
                            id="quote-name"
                            type="text"
                            autoComplete="name"
                            enterKeyHint="next"
                            required
                            aria-invalid={errors.customer_name ? 'true' : 'false'}
                            aria-describedby={errors.customer_name ? 'err-customer-name' : undefined}
                            placeholder="Rohan Deshmukh"
                            className={`mm-quote-input has-trailing ${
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
                                className="w-4 h-4 text-[#15803D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

                {/* WhatsApp / Mobile with India +91 country code */}
                <div>
                    <label
                        htmlFor="quote-phone"
                        className="block text-[13px] font-semibold text-[#141616] mb-1.5"
                    >
                        WhatsApp / Mobile number{' '}
                        <span aria-hidden="true" className="text-[#B9653D]">
                            *
                        </span>
                    </label>
                    <span id="hint-phone" className="block text-xs text-[#5C605E] mb-1.5">
                        10-digit Indian number — we share freight &amp; dispatch date here.
                    </span>
                    <div className="relative">
                        <span
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-[#2B2E2D] pr-2.5 border-r border-[#141616]/16 pointer-events-none"
                        >
                            +91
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
                                errors.phone ? 'hint-phone err-phone' : 'hint-phone'
                            }
                            placeholder="98204 56789"
                            className={`mm-quote-input has-prefix has-trailing font-mono-tech ${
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
                                className="w-4 h-4 text-[#15803D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                            />
                        )}
                    </div>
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

                {/* Delivery City & Pincode */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                    <div className="sm:col-span-7">
                        <label
                            htmlFor="quote-city"
                            className="block text-[13px] font-semibold text-[#141616] mb-1.5"
                        >
                            Delivery city{' '}
                            <span aria-hidden="true" className="text-[#B9653D]">
                                *
                            </span>
                        </label>
                        <div className="relative">
                            <input
                                id="quote-city"
                                type="text"
                                autoComplete="address-level2"
                                enterKeyHint="next"
                                required
                                aria-invalid={errors.city ? 'true' : 'false'}
                                aria-describedby={errors.city ? 'err-city' : undefined}
                                placeholder="Mumbai, Pune, Bengaluru"
                                className={`mm-quote-input has-trailing ${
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
                                    className="w-4 h-4 text-[#15803D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

                    <div className="sm:col-span-5">
                        <label
                            htmlFor="quote-pincode"
                            className="block text-[13px] font-semibold text-[#141616] mb-1.5"
                        >
                            Pincode{' '}
                            <span aria-hidden="true" className="text-[#B9653D]">
                                *
                            </span>
                        </label>
                        <div className="relative">
                            <input
                                id="quote-pincode"
                                type="text"
                                inputMode="numeric"
                                autoComplete="postal-code"
                                enterKeyHint="done"
                                maxLength={6}
                                required
                                aria-invalid={errors.pincode ? 'true' : 'false'}
                                aria-describedby={errors.pincode ? 'err-pincode' : undefined}
                                placeholder="400072"
                                className={`mm-quote-input has-trailing font-mono-tech ${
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
                                        setValue('pincode', clean, {
                                            shouldValidate: Boolean(errors.pincode),
                                        });
                                    },
                                })}
                            />
                            {isFieldValid('pincode') && (
                                <Check
                                    className="w-4 h-4 text-[#15803D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

                {/* Wall Type Selector Cards */}
                {!bagMode && (
                    <fieldset className="border-0 p-0 m-0 pt-2">
                        <legend className="w-full p-0 pb-3 block">
                            <span className="block text-[13px] font-semibold text-[#141616]">
                                Wall type{' '}
                                <span className="font-normal text-[#5C605E]">
                                    — free anchor kit packed to match
                                </span>
                            </span>
                        </legend>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {WALL_OPTIONS.map((opt) => {
                                const active = wallType === opt.value;
                                return (
                                    <label
                                        key={opt.value}
                                        className={`mm-cfg-choice flex sm:flex-col items-center sm:items-start gap-3 p-3.5 sm:p-4 rounded-[3px] border cursor-pointer min-h-[60px] ${
                                            active ? 'mm-cfg-choice-selected' : 'mm-cfg-choice-idle'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="wall_type"
                                            value={opt.value}
                                            checked={active}
                                            onChange={() => onChangeWallType(opt.value)}
                                            className="mm-sr-radio"
                                        />
                                        <WallIcon type={opt.value} active={active} />
                                        <div className="min-w-0">
                                            <span className="block text-sm font-semibold text-[#141616] leading-tight">
                                                {opt.label}
                                            </span>
                                            <span className="block text-xs text-[#5C605E] mt-0.5 leading-snug">
                                                {opt.shortKit}
                                            </span>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>
                )}

                {/* Progressive Disclosure for Optional PDF Email & Delivery Notes */}
                <details
                    open={extrasOpen}
                    onToggle={(e) => onToggleExtras(e.currentTarget.open)}
                    className="mm-cfg-disclosure mt-2"
                >
                    <summary>
                        <span className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5">
                            <span className="text-[13px] font-semibold text-[#141616]">
                                Optional: PDF quotation email &amp; delivery notes
                            </span>
                            {hasOptionalValues && !extrasOpen && (
                                <span className="text-xs font-medium text-[#8F4524]">
                                    Added
                                </span>
                            )}
                        </span>
                        <ChevronDown
                            className="mm-cfg-disclosure-icon w-4 h-4 text-[#4A4E4C] shrink-0"
                            aria-hidden="true"
                        />
                    </summary>

                    <div className="px-4 pb-5 pt-2 space-y-4 border-t border-[#141616]/10">
                        <div>
                            <label
                                htmlFor="quote-email"
                                className="block text-[13px] font-semibold text-[#141616] mb-1.5"
                            >
                                Email for PDF quotation{' '}
                                <span className="font-normal text-[#5C605E]">(Optional)</span>
                            </label>
                            <input
                                id="quote-email"
                                type="email"
                                autoComplete="email"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                enterKeyHint="next"
                                aria-invalid={errors.email ? 'true' : 'false'}
                                aria-describedby={errors.email ? 'err-email' : undefined}
                                placeholder="name@example.in"
                                className={`mm-quote-input ${errors.email ? 'is-error' : ''}`}
                                {...register('email')}
                            />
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

                        <div>
                            <label
                                htmlFor="quote-notes"
                                className="block text-[13px] font-semibold text-[#141616] mb-1.5"
                            >
                                Wall material or delivery notes{' '}
                                <span className="font-normal text-[#5C605E]">(Optional)</span>
                            </label>
                            <textarea
                                id="quote-notes"
                                rows={3}
                                maxLength={1000}
                                aria-invalid={errors.notes ? 'true' : 'false'}
                                aria-describedby={errors.notes ? 'err-notes' : undefined}
                                placeholder="Door clearance, floor/lift access, wall notes, or preferred delivery day..."
                                className={`mm-quote-input pt-2.5 resize-y min-h-[84px] ${
                                    errors.notes ? 'is-error' : ''
                                }`}
                                {...register('notes')}
                            />
                            {errors.notes && (
                                <p
                                    id="err-notes"
                                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                                >
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>{errors.notes.message}</span>
                                </p>
                            )}
                        </div>
                    </div>
                </details>
            </div>

            {/* Step Navigation */}
            <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#141616]/12">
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
                    <span>Review Price Summary</span>
                    <ArrowRight
                        className="w-4 h-4 text-[#E49A74] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                    />
                </button>
            </div>
        </div>
    );
};
