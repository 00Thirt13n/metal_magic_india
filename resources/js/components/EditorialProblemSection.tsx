import React from 'react';
import { ArrowRight } from 'lucide-react';
import { RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface EditorialProblemSectionProps {
    problemImage: string;
}

const ENTRYWAY_FRICTIONS = [
    {
        index: '01',
        title: 'Clutter at the door',
        detail: 'Loose shoes turn apartment entrances into daily visual noise.',
    },
    {
        index: '02',
        title: 'No room for bulky wood racks',
        detail: '360 mm floor cabinets choke narrow 950 mm corridors.',
    },
    {
        index: '03',
        title: 'Monsoon swells particleboard',
        detail: 'Humidity warps wood and traps damp odor inside sealed boxes.',
    },
];

export const EditorialProblemSection: React.FC<EditorialProblemSectionProps> = ({
    problemImage,
}) => {
    const { scrollToTarget } = useMotionContext();

    return (
        <RevealSection
            id="the-problem"
            ariaLabelledby="problem-heading"
            navTheme="ivory"
            className="bg-[#F3F0E9] text-[#141616] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Clean Minimal Header */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 lg:pb-12 border-b border-[var(--border-subtle)]">
                    <div className="lg:col-span-8 space-y-3">
                        <span className="editorial-kicker">01 · The Problem</span>
                        <h2
                            id="problem-heading"
                            className="type-editorial text-[#141616]"
                            style={{ maxWidth: '17ch' }}
                        >
                            Your Entrance Is Your{' '}
                            <span className="italic font-normal text-[#8F4524]">
                                First Impression.
                            </span>
                        </h2>
                    </div>

                    <div className="lg:col-span-4 lg:border-l lg:border-[var(--border-subtle)] lg:pl-8 space-y-1.5">
                        <div className="font-display text-5xl sm:text-6xl font-medium text-[#8F4524] leading-none">
                            360<span className="text-2xl font-mono-tech ml-1">mm</span>
                        </div>
                        <p className="text-sm text-[#2B2E2D] leading-snug">
                            Depth lost to typical wooden racks vs. our 152 mm wall profile.
                        </p>
                    </div>
                </div>

                {/* Photography + Concise Scannable Points */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-10 lg:pt-14">
                    <div className="lg:col-span-7">
                        <div className="relative overflow-hidden rounded-[2px] bg-[#E1DBD0] border border-[var(--border-subtle)]">
                            <img
                                src={problemImage}
                                alt="Narrow apartment entrance corridor with everyday shoes scattered across the floor"
                                width={1600}
                                height={900}
                                loading="lazy"
                                className="w-full aspect-[16/10] object-cover"
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-5 space-y-7">
                        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                            {ENTRYWAY_FRICTIONS.map((item) => (
                                <div key={item.index} className="py-4 sm:py-5 flex items-baseline gap-4">
                                    <span className="font-mono-tech text-xs font-medium text-[#8F4524] shrink-0">
                                        {item.index}
                                    </span>
                                    <div className="space-y-1">
                                        <h3 className="font-sans-heading font-semibold text-base text-[#141616]">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-[#2B2E2D] leading-snug">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Depth Comparison Bar */}
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.12em]">
                                <span className="text-[#2B2E2D]">Wood Rack</span>
                                <span className="text-[#2B2E2D]">360 mm</span>
                            </div>
                            <div className="h-2 w-full bg-[#DCD5C9] rounded-full overflow-hidden">
                                <div className="h-full bg-[#4A4E4C] w-[72%]" />
                            </div>

                            <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.12em] pt-1">
                                <span className="text-[#141616] font-semibold">Metal Magic</span>
                                <span className="text-[#8F4524] font-semibold">152 mm · 58% Slimmer</span>
                            </div>
                            <div className="h-2 w-full bg-[#DCD5C9] rounded-full overflow-hidden">
                                <div className="h-full bg-[#B9653D] w-[30%]" />
                            </div>
                        </div>

                        <div>
                            <a
                                href="#the-transformation"
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToTarget('#the-transformation');
                                }}
                                className="mm-link-underline text-[#141616] hover:text-[#8F4524]"
                            >
                                <span>See Before &amp; After</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
