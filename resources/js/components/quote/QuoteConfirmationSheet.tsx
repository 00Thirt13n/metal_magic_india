import React from 'react';
import { Check, CheckCircle2, Copy, MessageCircle } from 'lucide-react';
import type { QuoteConfirmation } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';

interface QuoteConfirmationSheetProps {
    confirmation: QuoteConfirmation;
    copiedRef: boolean;
    onCopyRef: () => void;
    onReset: () => void;
    statusRef: React.RefObject<HTMLDivElement | null>;
}

export const QuoteConfirmationSheet: React.FC<QuoteConfirmationSheetProps> = ({
    confirmation,
    copiedRef,
    onCopyRef,
    onReset,
    statusRef,
}) => {
    return (
        <div
            ref={statusRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            data-testid="quote-confirmation-card"
            className="max-w-3xl mx-auto rounded-[4px] bg-[#FFFFFF] border border-[#141616]/14 shadow-[0_24px_60px_-36px_rgba(25,27,27,0.22)] p-6 sm:p-10 space-y-7 focus:outline-none"
        >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#141616]/12">
                <div className="flex items-start gap-4">
                    <span className="w-11 h-11 rounded-full bg-[#EBF5EF] text-[#15803D] inline-flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                        <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8F4524]">
                            Quotation Logged · Sakinaka Desk
                        </span>
                        <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#141616] mt-0.5 leading-tight">
                            {confirmation.reference_code}
                        </h3>
                        <p className="text-sm text-[#4A4E4C] mt-1.5 max-w-[46ch]">
                            Thank you, {confirmation.customer_name}. Our Mumbai team will confirm
                            pincode freight and dispatch dates on{' '}
                            <span className="font-mono-tech text-[#141616]">
                                +91 {confirmation.phone}
                            </span>
                            .
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onCopyRef}
                    className="inline-flex items-center gap-1.5 self-start px-3.5 py-2.5 rounded-[3px] border border-[#141616]/20 hover:border-[#141616] text-xs font-medium text-[#141616] cursor-pointer transition-colors min-h-[42px]"
                >
                    {copiedRef ? (
                        <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedRef ? 'Copied' : 'Copy ref'}</span>
                </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm m-0">
                <div>
                    <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#5C605E]">
                        Cabinet
                    </dt>
                    <dd className="font-semibold text-[#141616] mt-1">
                        {confirmation.model_name}
                    </dd>
                    <dd className="text-xs text-[#5C605E] mt-0.5 font-mono-tech">
                        {confirmation.dimensions}
                    </dd>
                </div>
                <div>
                    <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#5C605E]">
                        Finish &amp; Qty
                    </dt>
                    <dd className="font-semibold text-[#141616] mt-1">
                        {confirmation.finish_name}
                    </dd>
                    <dd className="text-xs text-[#5C605E] mt-0.5">
                        {confirmation.quantity} unit{confirmation.quantity > 1 ? 's' : ''}
                    </dd>
                </div>
                <div>
                    <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#5C605E]">
                        Delivery
                    </dt>
                    <dd className="font-semibold text-[#141616] mt-1">{confirmation.city}</dd>
                    <dd className="font-mono-tech text-xs text-[#5C605E] mt-0.5">
                        {confirmation.pincode}
                    </dd>
                </div>
                <div>
                    <dt className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#5C605E]">
                        Estimated Total
                    </dt>
                    <dd className="font-display text-3xl font-semibold text-[#8F4524] mt-0.5 leading-none">
                        {formatInr(confirmation.pricing.estimated_total_inr)}
                    </dd>
                    <dd className="text-xs text-[#5C605E] mt-1">Ex-factory Mumbai</dd>
                </div>
            </dl>

            {confirmation.bag_summary && confirmation.bag_summary.length > 1 && (
                <div className="pt-5 border-t border-[#141616]/10">
                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#5C605E] block mb-2">
                        Shortlisted cabinets
                    </span>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-[#2B2E2D] m-0">
                        {confirmation.bag_summary.map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                    href={confirmation.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary rounded-[3px] py-4 px-6 text-xs tracking-[0.08em]"
                >
                    <MessageCircle className="w-4 h-4 text-[#E49A74]" aria-hidden="true" />
                    <span>Send #{confirmation.reference_code} on WhatsApp</span>
                </a>
                <button
                    type="button"
                    onClick={onReset}
                    className="btn btn-ghost-light rounded-[3px] py-4 px-5 text-xs"
                >
                    Configure Another Quote
                </button>
            </div>
        </div>
    );
};
