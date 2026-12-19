import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { MotionReveal, RevealSection } from '@/components/RevealSection';

const STEPS = [
    {
        step: '01',
        title: 'Measure your entrance wall',
        detail: 'Confirm a 500 mm width clear of switches and pick a 2, 3, 4, or 5-shelf height for your family’s daily pairs.',
    },
    {
        step: '02',
        title: 'Choose finish & wall type',
        detail: 'Match Dual-Tone Charcoal, Walnut Brown, Midnight Navy, or Matte Ivory to your entrance door, and note whether your wall is brick/RCC or AAC/partition.',
    },
    {
        step: '03',
        title: 'Confirm factory quote',
        detail: 'Submit your shortlist directly to our Sakinaka, Mumbai desk. We confirm exact freight and dispatch timelines with zero intermediary markup.',
    },
    {
        step: '04',
        title: '48-hour Mumbai dispatch',
        detail: 'Each unit ships assembled inside a triple-layer corner-guarded carton with twin keys, paper drill template, and your wall-matched anchor kit.',
    },
    {
        step: '05',
        title: '20-minute flush mount',
        detail: 'Hang via four concealed rear keyhole points (six on the 5-shelf tower) above skirting height and enjoy an uncluttered foyer immediately.',
    },
];

export const HowItWorksSection: React.FC = () => {
    return (
        <RevealSection
            id="how-it-works"
            ariaLabelledby="how-it-works-heading"
            navTheme="white"
            className="bg-[var(--surface)] text-[var(--text-primary)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-subtle)]"
        >
            <div className="max-w-7xl mx-auto">
                <MotionReveal
                    direction="up"
                    className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14"
                >
                    <div className="space-y-3">
                        <span className="editorial-kicker">From Measurement to Wall Mount</span>
                        <h2
                            id="how-it-works-heading"
                            className="font-display text-4xl sm:text-5xl leading-[1.04] text-[var(--text-primary)]"
                            style={{ maxWidth: '17ch' }}
                        >
                            A Calm, Straightforward Process.
                        </h2>
                    </div>

                    <Link
                        href="/policies"
                        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] border-b border-[var(--accent)] pb-1 hover:text-[var(--accent)] no-underline transition-colors self-start lg:self-auto"
                    >
                        <span>Read Installation &amp; Shipping Guide</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                </MotionReveal>

                <ol className="grid grid-cols-1 md:grid-cols-5 gap-6 list-none m-0 p-0">
                    {STEPS.map((item, idx) => (
                        <MotionReveal
                            key={item.step}
                            direction="up"
                            delay={idx * 0.06}
                            className="relative pt-6 border-t border-[var(--border-interactive)]"
                        >
                            <span className="font-mono-tech text-xs text-[var(--accent)] block mb-3">
                                {item.step}
                            </span>
                            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                                {item.title}
                            </h3>
                            <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                                {item.detail}
                            </p>
                        </MotionReveal>
                    ))}
                </ol>
            </div>
        </RevealSection>
    );
};
