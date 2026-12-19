import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

export const FinalStatementSection: React.FC = () => {
    const { scrollToTarget } = useMotionContext();

    return (
        <RevealSection
            id="brand-statement"
            ariaLabelledby="brand-statement-heading"
            navTheme="dark"
            className="bg-[#191B1B] text-[#FAFAF8] mm-section-lg border-t border-[var(--border-dark-subtle)] mm-dark-surface-grain"
        >
            <div className="mm-container">
                <MotionReveal
                    direction="up"
                    className="max-w-4xl mx-auto text-center flex flex-col items-center"
                >
                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.26em] text-[var(--mm-copper-light)]">
                        Thoughtfully Engineered Storage · Beautifully Designed Living
                    </span>

                    <div
                        aria-hidden="true"
                        className="w-px h-10 bg-gradient-to-b from-[var(--mm-copper)] to-transparent my-7"
                    />

                    <h2
                        id="brand-statement-heading"
                        className="type-statement text-[#FAFAF8]"
                    >
                        Less Clutter.{' '}
                        <span className="italic font-normal text-[#F3F0E9]">More Living.</span>
                    </h2>

                    <p className="mt-6 type-lead text-[var(--text-on-dark-muted)] max-w-[44ch]">
                        Bring thoughtful design and everyday organisation into your home.
                    </p>

                    <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full sm:w-auto">
                        <Link
                            href="/collection"
                            className="btn btn-ivory group py-4 px-8"
                        >
                            <span>Explore the Collection</span>
                            <ArrowRight
                                className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </Link>
                        <button
                            type="button"
                            onClick={() => scrollToTarget('#quote-form')}
                            className="btn btn-ghost-dark py-4 px-7"
                        >
                            <span>Request Direct Quote</span>
                            <ArrowDown
                                className="w-4 h-4 text-[var(--mm-copper-light)]"
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </MotionReveal>
            </div>
        </RevealSection>
    );
};
