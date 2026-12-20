import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface EditorialProblemSectionProps {
    problemImage: string;
}

const ENTRYWAY_FRICTIONS = [
    {
        index: '01',
        title: 'Daily clutter meets you at the door',
        detail: 'Running shoes, office formals, and everyday sandals collect right inside the threshold—turning the calmest pause between the city and home into visual noise.',
    },
    {
        index: '02',
        title: 'Narrow corridors leave no room for bulky furniture',
        detail: 'Most urban apartment passages are barely 950 mm wide—so families leave shoes loose on the floor rather than sacrificing walkway clearance to deep 360 mm floor racks.',
    },
    {
        index: '03',
        title: 'Coastal humidity ruins ordinary storage',
        detail: 'One humid Indian monsoon swells particleboard shelves, bubbles thin enamel spray paint, and locks damp shoe odor inside unventilated boxes.',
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
            className="bg-[#F3F0E9] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Editorial Magazine Opening Header */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 lg:pb-16 border-b border-[var(--border-subtle)]">
                    <MotionReveal direction="up" className="lg:col-span-8 space-y-4">
                        <span className="editorial-kicker">01 · The Problem</span>
                        <h2
                            id="problem-heading"
                            className="type-editorial text-[#191B1B]"
                            style={{ maxWidth: '17ch' }}
                        >
                            Your Entrance Is the{' '}
                            <span className="italic font-normal text-[#4D5150]">
                                First Impression
                            </span>{' '}
                            of Your Home.
                        </h2>
                    </MotionReveal>

                    <MotionReveal
                        direction="up"
                        delay={0.08}
                        className="lg:col-span-4 lg:border-l lg:border-[var(--border-subtle)] lg:pl-8 space-y-2"
                    >
                        <div className="font-display text-5xl sm:text-6xl font-medium text-[#B9653D] leading-none">
                            360<span className="text-2xl font-mono-tech ml-1">mm</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#4D5150] leading-relaxed">
                            Average depth consumed by a conventional wooden shoe cabinet in a
                            950 mm urban apartment corridor—leaving barely 600 mm to walk past.
                        </p>
                    </MotionReveal>
                </div>

                {/* Asymmetric Editorial Photography + Narrative Ledger (Zero Icon Cards) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-12 lg:pt-16">
                    {/* Left 7 Columns: Relatable Editorial Entryway Photograph */}
                    <MotionReveal direction="left" className="lg:col-span-7">
                        <figure className="m-0 space-y-3">
                            <div className="relative overflow-hidden rounded-[2px] bg-[#E1DBD0]">
                                <img
                                    src={problemImage}
                                    alt="Narrow contemporary apartment entrance corridor with everyday shoes, sandals, and sneakers scattered across the floor with no shoe rack"
                                    width={1600}
                                    height={900}
                                    loading="lazy"
                                    className="w-full aspect-[16/10] sm:aspect-[16/10] object-cover"
                                />
                                <div className="absolute bottom-3.5 left-3.5 chip bg-[#191B1B]/86 text-[#FAFAF8] backdrop-blur-xs">
                                    Everyday Reality · Unorganized Floor Clutter
                                </div>
                            </div>
                            <figcaption className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#6C706E]">
                                <span>Narrow Urban Corridor · Shoes Scattered on Floor</span>
                                <span>No Wall Storage Installed</span>
                            </figcaption>
                        </figure>
                    </MotionReveal>

                    {/* Right 5 Columns: Hairline-Separated Editorial Realities + Measured Profile Contrast */}
                    <MotionReveal direction="right" delay={0.1} className="lg:col-span-5 space-y-8">
                        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                            {ENTRYWAY_FRICTIONS.map((item) => (
                                <div key={item.index} className="py-5 sm:py-6 flex items-baseline gap-5">
                                    <span className="font-mono-tech text-xs text-[#964D2B] shrink-0">
                                        {item.index}
                                    </span>
                                    <div className="space-y-1.5">
                                        <h3 className="font-sans-heading font-semibold text-[0.98rem] text-[#191B1B]">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-[#4D5150] leading-relaxed">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Restrained Architectural Wall-Depth Comparison */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.14em]">
                                <span className="text-[#4D5150]">Conventional Wood Box</span>
                                <span className="text-[#6C706E]">360 mm Depth</span>
                            </div>
                            <div className="h-2.5 w-full bg-[#E1DBD0] rounded-full overflow-hidden">
                                <div className="h-full bg-[#6C706E]/65 w-[72%]" />
                            </div>

                            <div className="flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.14em] pt-2">
                                <span className="text-[#191B1B] font-medium">
                                    Metal Magic Wall-Mounted
                                </span>
                                <span className="text-[#964D2B] font-medium">
                                    152 mm · 58% Slimmer
                                </span>
                            </div>
                            <div className="h-2.5 w-full bg-[#E1DBD0] rounded-full overflow-hidden">
                                <div className="h-full bg-[#B9653D] w-[30%]" />
                            </div>
                        </div>

                        <div className="pt-1">
                            <a
                                href="#the-transformation"
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToTarget('#the-transformation');
                                }}
                                className="mm-link-underline text-[#191B1B] hover:text-[#964D2B]"
                            >
                                <span>See the Entrance Transformation</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                        </div>
                    </MotionReveal>
                </div>
            </div>
        </RevealSection>
    );
};
