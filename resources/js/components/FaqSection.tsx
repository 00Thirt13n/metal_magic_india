import React, { useRef, useState } from 'react';
import type { FaqItem } from '@/types/metalmagic';
import { MotionReveal, RevealSection } from '@/components/RevealSection';

interface FaqSectionProps {
    faqs: FaqItem[];
    heading?: string;
    subtitle?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({
    faqs,
    heading = 'Straight Answers Before You Mount.',
    subtitle = 'Clear mechanical facts on Mumbai coastal humidity, shoe sizing inside six inches, rented apartment walls, and pan-India dispatch.',
}) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [allExpanded, setAllExpanded] = useState(false);

    const handleToggleAll = () => {
        const nextOpen = !allExpanded;
        const container = containerRef.current;
        if (!container) return;
        container.querySelectorAll<HTMLDetailsElement>('details').forEach((d) => {
            d.open = nextOpen;
        });
        setAllExpanded(nextOpen);
    };

    const syncExpandedState = () => {
        const container = containerRef.current;
        if (!container) return;
        const detailsList = Array.from(container.querySelectorAll<HTMLDetailsElement>('details'));
        setAllExpanded(detailsList.length > 0 && detailsList.every((d) => d.open));
    };

    return (
        <RevealSection
            id="faq"
            ariaLabelledby="faq-heading"
            navTheme="white"
            className="bg-[#FAFAF8] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <MotionReveal
                    direction="left"
                    className="lg:col-span-5 lg:sticky lg:top-28 space-y-4"
                >
                    <span className="editorial-kicker">Questions &amp; Specifications</span>
                    <h2
                        id="faq-heading"
                        className="type-section text-[#191B1B]"
                        style={{ maxWidth: '14ch' }}
                    >
                        {heading}
                    </h2>
                    <p
                        className="text-sm sm:text-base text-[#4D5150] leading-relaxed"
                        style={{ maxWidth: '40ch' }}
                    >
                        {subtitle}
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
                </MotionReveal>

                <div ref={containerRef} className="faq-accordion lg:col-span-7">
                    {faqs.map((faq, idx) => (
                        <details key={faq.id} open={idx === 0} onToggle={syncExpandedState}>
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
        </RevealSection>
    );
};
