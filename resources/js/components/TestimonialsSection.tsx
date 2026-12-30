import React, { useMemo, useState } from 'react';
import { MapPin, Quote, Star } from 'lucide-react';
import type { FactoryInfo, Testimonial } from '@/types/metalmagic';
import { MotionReveal, RevealSection } from '@/components/RevealSection';

interface TestimonialsSectionProps {
    testimonials: Testimonial[];
    factory: FactoryInfo;
}

type BuyerFilter = 'All' | Testimonial['buyer_type'];

const FILTER_TABS: BuyerFilter[] = ['All', 'Homeowner', 'Interior Designer', 'Society Bulk'];

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
    testimonials,
    factory,
}) => {
    const [activeFilter, setActiveFilter] = useState<BuyerFilter>('All');

    const visibleItems = useMemo(() => {
        if (activeFilter === 'All') return testimonials;
        return testimonials.filter((item) => item.buyer_type === activeFilter);
    }, [activeFilter, testimonials]);

    if (testimonials.length === 0) return null;

    return (
        <RevealSection
            id="verified-voices"
            ariaLabelledby="verified-voices-heading"
            navTheme="dark"
            deferred
            className="bg-[#191B1B] text-[#FAFAF8] mm-section border-t border-[var(--border-dark-subtle)] mm-dark-surface-grain"
        >
            <div className="mm-container">
                {/* Editorial Header + Verified Rating Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-11 mb-11 border-b border-[var(--border-dark-subtle)]">
                    <MotionReveal direction="up" className="lg:col-span-7 space-y-4">
                        <span className="editorial-kicker-dark">
                            07 · Verified Homes &amp; Trade Voices
                        </span>
                        <h2
                            id="verified-voices-heading"
                            className="type-editorial text-[#FAFAF8]"
                            style={{ maxWidth: '17ch' }}
                        >
                            Installed Across{' '}
                            <span className="italic font-normal text-[#E49A74]">
                                Indian Homes.
                            </span>
                        </h2>
                    </MotionReveal>

                    <MotionReveal
                        direction="up"
                        delay={0.08}
                        className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4"
                    >
                        <div className="inline-flex items-center gap-4 px-4 py-3 rounded-[2px] bg-[#252727] border border-[var(--border-dark-subtle)]">
                            <div className="font-display text-4xl font-medium text-[#FAFAF8] leading-none">
                                {factory.rating?.score ?? '5.0'}
                            </div>
                            <div className="space-y-0.5">
                                <div className="flex items-center gap-0.5 text-[var(--mm-copper-light)]">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            className="w-3.5 h-3.5 fill-current"
                                            aria-hidden="true"
                                        />
                                    ))}
                                </div>
                                <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                    {factory.rating?.count ?? '420+'} Verified Installations
                                </div>
                            </div>
                        </div>

                        {/* Buyer Segment Filter */}
                        <div
                            role="group"
                            aria-label="Filter customer stories by buyer type"
                            className="flex flex-wrap items-center gap-1.5"
                        >
                            {FILTER_TABS.map((tab) => {
                                const active = activeFilter === tab;
                                return (
                                    <button
                                        key={tab}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setActiveFilter(tab)}
                                        className={`px-3 py-1.5 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.12em] border cursor-pointer transition-colors ${
                                            active
                                                ? 'bg-[#B9653D] text-[#FAFAF8] border-[#B9653D]'
                                                : 'bg-[#252727]/80 text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8] hover:border-white/30'
                                        }`}
                                    >
                                        {tab}
                                    </button>
                                );
                            })}
                        </div>
                    </MotionReveal>
                </div>

                {/* Editorial Architectural Voices Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleItems.map((item, idx) => (
                        <MotionReveal
                            key={item.id}
                            direction="up"
                            delay={(idx % 3) * 0.06}
                            className="h-full"
                        >
                            <article className="h-full flex flex-col justify-between gap-6 p-6 sm:p-7 rounded-[2px] bg-[#222424] border border-[var(--border-dark-subtle)] hover:border-[var(--mm-copper)]/60 transition-colors">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-[2px] bg-[#191B1B] text-[var(--mm-copper-light)] border border-[var(--border-dark-subtle)]">
                                            {item.buyer_type}
                                        </span>
                                        <div
                                            className="flex items-center gap-0.5 text-[var(--mm-copper-light)]"
                                            aria-label={`${item.rating} out of 5 stars`}
                                        >
                                            {Array.from({ length: item.rating }).map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className="w-3 h-3 fill-current"
                                                    aria-hidden="true"
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <blockquote className="m-0 relative">
                                        <Quote
                                            className="w-5 h-5 text-[var(--mm-copper)]/45 mb-2"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm text-[#FAFAF8] leading-relaxed line-clamp-4">
                                            “{item.quote}”
                                        </p>
                                    </blockquote>
                                </div>

                                <footer className="pt-4 border-t border-[var(--border-dark-subtle)] space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-display text-xl font-medium text-[#FAFAF8]">
                                            {item.customer_name}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[var(--mm-metallic)]">
                                            <MapPin
                                                className="w-3 h-3 text-[var(--mm-copper-light)]"
                                                aria-hidden="true"
                                            />
                                            <span>{item.city}</span>
                                        </span>
                                    </div>
                                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#D2D4D0]">
                                        {item.model_purchased}
                                    </div>
                                </footer>
                            </article>
                        </MotionReveal>
                    ))}
                </div>
            </div>
        </RevealSection>
    );
};
