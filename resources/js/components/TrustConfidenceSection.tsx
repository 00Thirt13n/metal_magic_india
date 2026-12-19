import React, { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Building2,
    Factory,
    PackageCheck,
    ShieldCheck,
    Wrench,
} from 'lucide-react';
import type { FactoryInfo, FaqItem } from '@/types/metalmagic';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface TrustConfidenceSectionProps {
    factory: FactoryInfo;
    faqs: FaqItem[];
    onRequestBulkQuote: () => void;
}

const CONFIDENCE_PILLARS = [
    {
        icon: Factory,
        index: '01',
        kicker: 'Direct Sakinaka Fabrication',
        title: 'Built on Our Own Mumbai Floor',
        body: 'Stamped, folded, zinc-phosphated, and oven-baked at our unit in Andheri East, Mumbai. Zero anonymous resellers—you speak directly with the team building your cabinet.',
    },
    {
        icon: ShieldCheck,
        index: '02',
        kicker: 'Published Specifications',
        title: '0.8 mm CRCA · 11.5 to 26.5 kg',
        body: 'We publish exact sheet thickness, finished steel weight, 200 °C curing temperature, and lock counts transparently before you commit to an order.',
    },
    {
        icon: Wrench,
        index: '03',
        kicker: '20-Minute Flush Mounting',
        title: 'Wall-Matched Anchor Kits Free',
        body: 'Specify RCC concrete, red brick, or AAC/gypsum partition walls and we pack load-rated anchors plus a 1:1 paper drill template inside every box.',
    },
    {
        icon: PackageCheck,
        index: '04',
        kicker: 'Corner-Guarded Pan-India Shipping',
        title: '48-Hour Mumbai Dispatch',
        body: 'Cabinets arrive fully assembled inside triple-layer corrugated cartons with edge guards across Mumbai, Maharashtra, Bengaluru, Pune, Delhi NCR, and pan-India pin codes.',
    },
];

const INSTALLATION_STEPS = [
    {
        step: '01',
        title: 'Confirm 500 mm Wall Width',
        detail: 'Check wall width clear of electrical switches and choose 2, 3, 4, or 5 shelves for your household’s daily pairs.',
    },
    {
        step: '02',
        title: 'Select Finish & Wall Type',
        detail: 'Choose your oven-baked finish and note whether your wall is solid brick/RCC or AAC/partition so we pack the exact fastener kit.',
    },
    {
        step: '03',
        title: '48-Hour Factory Dispatch',
        detail: 'Our Sakinaka desk confirms freight upfront and dispatches your assembled cabinet inside a triple-layer corner-guarded carton.',
    },
    {
        step: '04',
        title: '20-Minute Concealed Mount',
        detail: 'Tape the included 1:1 paper drill template above floor skirting, anchor four rear keyhole points (six on 5-shelf), and hang flush.',
    },
];

export const TrustConfidenceSection: React.FC<TrustConfidenceSectionProps> = ({
    factory,
    faqs,
    onRequestBulkQuote,
}) => {
    const { scrollToTarget } = useMotionContext();
    const accordionRef = useRef<HTMLDivElement | null>(null);
    const [allExpanded, setAllExpanded] = useState(false);

    const whatsappDigits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
    const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello Metal Magic (India) Mumbai Factory Desk, I have a question about wall-mounted steel shoe cabinets.'
    )}`;

    const handleBulkClick = () => {
        onRequestBulkQuote();
        scrollToTarget('#quote-form');
    };

    const handleToggleAll = () => {
        const nextOpen = !allExpanded;
        const container = accordionRef.current;
        if (!container) return;
        container.querySelectorAll<HTMLDetailsElement>('details').forEach((d) => {
            d.open = nextOpen;
        });
        setAllExpanded(nextOpen);
    };

    const syncExpanded = () => {
        const container = accordionRef.current;
        if (!container) return;
        const list = Array.from(container.querySelectorAll<HTMLDetailsElement>('details'));
        setAllExpanded(list.length > 0 && list.every((d) => d.open));
    };

    return (
        <RevealSection
            id="trust-confidence"
            ariaLabelledby="trust-confidence-heading"
            navTheme="white"
            deferred
            className="bg-[#FAFAF8] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container space-y-20 lg:space-y-24">
                {/* Part A: Honest Mumbai Factory Credibility & Direct Support */}
                <div>
                    <MotionReveal
                        direction="up"
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 mb-12 border-b border-[var(--border-subtle)]"
                    >
                        <div className="lg:col-span-7 space-y-4">
                            <span className="editorial-kicker">08 · Trust &amp; Accountability</span>
                            <h2
                                id="trust-confidence-heading"
                                className="type-editorial text-[#191B1B]"
                                style={{ maxWidth: '17ch' }}
                            >
                                Built in Mumbai.{' '}
                                <span className="italic font-normal text-[#4D5150]">
                                    Backed by Our Own Workshop Floor.
                                </span>
                            </h2>
                        </div>

                        <div className="lg:col-span-5 space-y-4">
                            <p className="text-sm sm:text-base text-[#4D5150] leading-relaxed">
                                Real steel thickness, published finished weights, verified wall
                                anchors, and direct factory support—never anonymous resellers or
                                hidden freight surprises.
                            </p>
                            <div className="flex flex-wrap items-center gap-6">
                                <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mm-link-underline text-[#191B1B] hover:text-[#964D2B]"
                                >
                                    <span>WhatsApp Factory Desk</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                                <Link
                                    href="/policies"
                                    className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#6C706E] hover:text-[#191B1B] no-underline transition-colors"
                                >
                                    Shipping &amp; Returns
                                </Link>
                            </div>
                        </div>
                    </MotionReveal>

                    {/* 4 Architectural Hairline Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
                        {CONFIDENCE_PILLARS.map((pillar, idx) => {
                            const Icon = pillar.icon;
                            return (
                                <MotionReveal
                                    key={pillar.title}
                                    direction="up"
                                    delay={idx * 0.06}
                                    className="bg-[#FAFAF8] p-7 sm:p-8 flex flex-col justify-between gap-5"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="w-9 h-9 rounded-[2px] bg-[#F3F0E9] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[#B9653D]">
                                                <Icon className="w-4 h-4" aria-hidden="true" />
                                            </span>
                                            <span className="font-mono-tech text-[10.5px] text-[#6C706E]">
                                                {pillar.index}
                                            </span>
                                        </div>
                                        <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#964D2B]">
                                            {pillar.kicker}
                                        </div>
                                        <h3 className="font-display text-2xl font-medium text-[#191B1B] leading-snug">
                                            {pillar.title}
                                        </h3>
                                        <p className="text-sm text-[#4D5150] leading-relaxed">
                                            {pillar.body}
                                        </p>
                                    </div>
                                </MotionReveal>
                            );
                        })}
                    </div>
                </div>

                {/* Part B: 4-Step Installation & Delivery Clarity */}
                <div>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div className="space-y-2">
                            <span className="editorial-kicker">Installation &amp; Delivery</span>
                            <h3 className="type-section text-[#191B1B]">
                                From Wall Measurement to Flush Mount.
                            </h3>
                        </div>
                        <Link
                            href="/policies#installation"
                            className="mm-link-underline text-[#191B1B] hover:text-[#964D2B] self-start sm:self-auto"
                        >
                            <span>Full Mounting Guide</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 list-none m-0 p-0">
                        {INSTALLATION_STEPS.map((item) => (
                            <li
                                key={item.step}
                                className="pt-5 border-t border-[#191B1B]/22 space-y-2.5"
                            >
                                <span className="font-mono-tech text-xs text-[#B9653D] block">
                                    STEP {item.step}
                                </span>
                                <h4 className="font-display text-2xl font-medium text-[#191B1B] leading-snug">
                                    {item.title}
                                </h4>
                                <p className="text-sm text-[#4D5150] leading-relaxed">
                                    {item.detail}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>

                {/* Part C: Trade & Housing Society Band */}
                <div className="rounded-[2px] bg-[#F3F0E9] border border-[var(--border-subtle)] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-[2px] bg-[#191B1B] text-[var(--mm-copper-light)] inline-flex items-center justify-center shrink-0">
                            <Building2 className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="space-y-1.5">
                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#964D2B] block">
                                Architects · Interior Studios · Housing Societies
                            </span>
                            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#191B1B] leading-snug">
                                Direct Factory Trade &amp; Society Group Orders
                            </h3>
                            <p className="text-sm text-[#4D5150] leading-relaxed max-w-[60ch]">
                                Automatic 6% slab on 5+ units (or 3+ units for interior studios) and
                                12% on 10+ units, with custom RAL powder-coat runs dispatched direct
                                from {factory.district}, {factory.city}.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleBulkClick}
                        className="btn btn-primary shrink-0 text-[11px]"
                    >
                        <span>Request Trade Pricing</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                </div>

                {/* Part D: Straight Answers FAQ (Accessible Native <details>/<summary>) */}
                <div
                    id="faq"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-4"
                >
                    <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
                        <span className="editorial-kicker">Questions &amp; Answers</span>
                        <h3 className="type-section text-[#191B1B]" style={{ maxWidth: '14ch' }}>
                            Straight Answers Before You Mount.
                        </h3>
                        <p className="text-sm sm:text-base text-[#4D5150] leading-relaxed max-w-[40ch]">
                            Clear engineering answers on Mumbai monsoon resistance, men’s UK 11 shoe
                            sizing inside six inches, rented walls, and pan-India delivery.
                        </p>
                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={handleToggleAll}
                                aria-expanded={allExpanded}
                                className="btn btn-ghost-light text-[11px] py-2.5 px-4"
                            >
                                {allExpanded ? 'Collapse All' : 'Expand All'}
                            </button>
                        </div>
                    </div>

                    <div ref={accordionRef} className="faq-accordion lg:col-span-7">
                        {faqs.map((faq, idx) => (
                            <details key={faq.id} open={idx === 0} onToggle={syncExpanded}>
                                <summary>{faq.question}</summary>
                                <div className="pb-6 pl-8 pr-3">
                                    <p
                                        className="text-sm sm:text-[0.96rem] leading-relaxed text-[#4D5150]"
                                        style={{ maxWidth: '64ch' }}
                                    >
                                        {faq.answer}
                                    </p>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
