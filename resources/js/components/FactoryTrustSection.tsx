import React from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Building2,
    Factory,
    PackageCheck,
    ShieldCheck,
    Wrench,
} from 'lucide-react';
import type { FactoryInfo } from '@/types/metalmagic';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface FactoryTrustSectionProps {
    factory: FactoryInfo;
    onRequestBulkQuote: () => void;
}

const VERIFIABLE_STANDARDS = [
    {
        icon: Factory,
        label: 'Direct Sakinaka Fabrication',
        title: 'Built on our own Mumbai floor',
        body: 'Every sheet is stamped, folded, phosphated, and oven-baked in Andheri East, Mumbai. You speak directly with the workshop that builds your cabinet.',
    },
    {
        icon: ShieldCheck,
        label: 'Published Steel Specification',
        title: '0.8 mm CRCA & 7-tank wash',
        body: 'We publish exact sheet thickness, finished weight (11.5 to 26.5 kg), and 200 C powder-coat curing so you know what arrives before you order.',
    },
    {
        icon: Wrench,
        label: 'Wall-Matched Fasteners Free',
        title: 'Brick, RCC, or AAC toggle bolts',
        body: 'Specify your apartment wall material when requesting a quote and we include the right load-rated anchors and a full-size paper drill template inside.',
    },
    {
        icon: PackageCheck,
        label: 'Transit-Ready Packaging',
        title: '48-hour dispatch, corner-guarded',
        body: 'Cabinets arrive fully assembled in triple-layer corrugated cartons with edge guards across Mumbai, Maharashtra, and pan-India pin codes.',
    },
];

/**
 * Replaces unverified fabricated customer reviews with honest, verifiable
 * Mumbai manufacturing standards, exact physical specifications, and direct
 * architect/society factory desk support.
 */
export const FactoryTrustSection: React.FC<FactoryTrustSectionProps> = ({
    factory,
    onRequestBulkQuote,
}) => {
    const { scrollToTarget } = useMotionContext();

    const handleBulkClick = () => {
        onRequestBulkQuote();
        scrollToTarget('#quote-form');
    };

    const whatsappDigits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
    const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello Metal Magic (India) Mumbai Factory Team, I have a question before ordering a wall-mounted shoe rack.'
    )}`;

    return (
        <RevealSection
            id="factory-standards"
            ariaLabelledby="factory-trust-heading"
            navTheme="dark"
            className="isolate bg-[var(--canvas-dark)] text-[var(--text-on-dark)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 relative overflow-hidden"
        >
            <div className="relative z-10 max-w-7xl mx-auto">
                <MotionReveal
                    direction="up"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 pb-10 border-b border-[var(--border-dark-subtle)]"
                >
                    <div className="lg:col-span-7 space-y-3">
                        <span className="editorial-kicker text-[var(--accent-warm)]">
                            Factory Transparency
                        </span>
                        <h2
                            id="factory-trust-heading"
                            className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.04] text-white"
                            style={{ maxWidth: '17ch' }}
                        >
                            Honest Materials. Direct Mumbai Accountability.
                        </h2>
                    </div>
                    <div className="lg:col-span-5 space-y-3">
                        <p className="text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed">
                            No anonymous marketplace resellers and no inflated dealer markups. Every
                            quote is verified at our Sakinaka workshop with clear delivery timelines
                            and direct WhatsApp support.
                        </p>
                        <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
                            <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-semibold text-white border-b border-[var(--accent-warm)] pb-1 hover:text-[var(--accent-warm)] no-underline transition-colors"
                            >
                                <span>Ask the Factory Desk on WhatsApp</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                            <Link
                                href="/about"
                                className="text-[var(--text-on-dark-muted)] hover:text-white no-underline transition-colors"
                            >
                                About Our Workshop
                            </Link>
                        </div>
                    </div>
                </MotionReveal>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {VERIFIABLE_STANDARDS.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <MotionReveal
                                key={item.title}
                                direction="up"
                                delay={idx * 0.07}
                                className="bg-[var(--panel-dark)] border border-[var(--border-dark-subtle)] rounded-sm p-6 sm:p-7 flex flex-col justify-between gap-5"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="w-9 h-9 rounded-sm bg-white/[0.05] border border-[var(--border-dark-subtle)] inline-flex items-center justify-center text-[var(--accent-warm)]">
                                            <Icon className="w-4 h-4" aria-hidden="true" />
                                        </span>
                                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--text-on-dark-muted)]">
                                            0{idx + 1}
                                        </span>
                                    </div>
                                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                                        {item.label}
                                    </div>
                                    <h3 className="font-display text-2xl font-semibold text-white leading-snug">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-[var(--text-on-dark-muted)] leading-relaxed">
                                        {item.body}
                                    </p>
                                </div>
                            </MotionReveal>
                        );
                    })}
                </div>

                {/* Architect, Interior Studio & Housing Society Trade Desk */}
                <MotionReveal direction="up" delay={0.12} className="mt-12">
                    <div className="bg-[var(--surface)] text-[var(--text-primary)] rounded-sm p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[var(--border-subtle)]">
                        <div className="flex items-start gap-4">
                            <div className="w-11 h-11 rounded-sm bg-[var(--canvas-dark)] text-[var(--accent-warm)] flex items-center justify-center shrink-0">
                                <Building2 className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <div>
                                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--accent)]">
                                    Architects · Interior Studios · Housing Societies
                                </div>
                                <h3 className="font-display text-2xl sm:text-[1.8rem] font-semibold text-[var(--text-primary)] mt-1 leading-snug">
                                    Direct Factory Trade &amp; Society Group Orders
                                </h3>
                                <p className="text-sm text-[var(--text-secondary)] mt-1.5 max-w-[60ch]">
                                    Automatic 6% volume slab on 5+ units (or 3+ units for interior
                                    designers) and 12% on 10+ units, with custom RAL finish runs and
                                    scheduled handover dispatch from {factory.district}, {factory.city}.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleBulkClick}
                            className="btn btn-primary shrink-0 text-xs uppercase tracking-[0.09em]"
                        >
                            Request Trade Pricing
                        </button>
                    </div>
                </MotionReveal>
            </div>
        </RevealSection>
    );
};
