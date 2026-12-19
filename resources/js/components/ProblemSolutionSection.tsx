import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, KeyRound, Layers, Maximize2, Wind } from 'lucide-react';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

const EVERYDAY_PROBLEMS = [
    {
        number: '01',
        title: 'Scattered thresholds',
        body: 'Daily footwear accumulates around the main door, creating visual disorder the moment you step home.',
    },
    {
        number: '02',
        title: 'Corridors narrowed by bulky wood',
        body: 'Conventional shoe cabinets project 350 to 400 mm into narrow urban passages and collide with inward-swinging doors.',
    },
    {
        number: '03',
        title: 'Humidity, trapped odor, and dust',
        body: 'Engineered wood swells after a single coastal monsoon while floor-standing legs trap grit underneath every week.',
    },
];

const SOLUTION_PILLARS = [
    {
        icon: Maximize2,
        metric: '152 mm Projection',
        title: 'Reclaims horizontal floor space',
        detail: 'Mounts flush to the wall at six inches deep, keeping walkways clear and floor skirting unobstructed for daily mopping.',
    },
    {
        icon: Layers,
        metric: '0.8 mm CRCA Steel',
        title: 'Built for coastal humidity',
        detail: 'Cold-rolled steel treated through a 7-tank zinc phosphate wash and oven-baked powder coat at 200 C resists warping and rust.',
    },
    {
        icon: Wind,
        metric: 'Front & Side X Louvers',
        title: 'Closed silhouette, open airflow',
        detail: 'Laser-cut louver channels allow natural cross-ventilation so damp footwear dries cleanly behind closed panels.',
    },
    {
        icon: KeyRound,
        metric: 'Central Chrome Cam Lock',
        title: 'Quiet corridor peace of mind',
        detail: 'A single key turn deadbolts all linked drawers together (or two independent zones on the 5-shelf tower).',
    },
];

export const ProblemSolutionSection: React.FC = () => {
    const { scrollToTarget } = useMotionContext();

    return (
        <>
            {/* PART 1: THE EVERYDAY PROBLEM */}
            <RevealSection
                id="the-problem"
                ariaLabelledby="problem-heading"
                navTheme="ivory"
                className="bg-[var(--canvas)] text-[var(--text-primary)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-subtle)]"
            >
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                        {/* Left Editorial Narrative */}
                        <MotionReveal direction="up" className="lg:col-span-6 space-y-6">
                            <span className="editorial-kicker">The Entryway Problem</span>
                            <h2
                                id="problem-heading"
                                className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.04] text-[var(--text-primary)]"
                                style={{ maxWidth: '14ch' }}
                            >
                                Your Entrance Deserves Better.
                            </h2>
                            <p
                                className="text-base sm:text-[1.05rem] leading-relaxed text-[var(--text-secondary)]"
                                style={{ maxWidth: '48ch' }}
                            >
                                The first three feet inside an apartment door set the calm for the
                                entire home. Yet footwear storage is almost always an afterthought:
                                oversized wooden boxes that eat into passage width, or open wire
                                stands that leave daily clutter on display.
                            </p>

                            <div className="pt-4 space-y-6 border-t border-[var(--border-subtle)]">
                                {EVERYDAY_PROBLEMS.map((item) => (
                                    <div key={item.number} className="grid grid-cols-12 gap-4 items-baseline">
                                        <span className="col-span-2 font-mono-tech text-xs text-[var(--accent)]">
                                            {item.number}
                                        </span>
                                        <div className="col-span-10">
                                            <h3 className="font-sans-heading font-semibold text-base text-[var(--text-primary)]">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                                                {item.body}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </MotionReveal>

                        {/* Right Architectural Scale Plan Comparison (Honest measured geometry, zero faked photos) */}
                        <MotionReveal direction="right" delay={0.1} className="lg:col-span-6">
                            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-sm p-6 sm:p-8 space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
                                    <div>
                                        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[var(--accent)] block">
                                            Spatial Clearance Study
                                        </span>
                                        <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] mt-0.5">
                                            950 mm Typical Apartment Corridor
                                        </h3>
                                    </div>
                                    <span className="font-mono-tech text-[10.5px] text-[var(--text-muted)]">
                                        Scale Comparison (mm)
                                    </span>
                                </div>

                                {/* Conventional Floor Cabinet */}
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-[var(--text-secondary)]">
                                            Conventional Wooden Shoe Cabinet
                                        </span>
                                        <span className="font-mono-tech text-[var(--text-muted)]">
                                            350 mm depth · 600 mm passage left
                                        </span>
                                    </div>
                                    <div className="h-14 w-full bg-[var(--panel)] border border-[var(--border-subtle)] rounded-sm flex overflow-hidden">
                                        <div
                                            className="h-full bg-[#8D8477]/35 border-r border-dashed border-[#6E665B] flex items-center justify-center px-2 text-center"
                                            style={{ width: '36.8%' }}
                                        >
                                            <span className="font-mono-tech text-[10px] font-medium text-[var(--text-primary)]">
                                                350 mm Box
                                            </span>
                                        </div>
                                        <div className="flex-1 h-full flex items-center justify-between px-4 text-[11px] font-mono-tech text-[var(--text-muted)]">
                                            <span>Narrowed walkway (600 mm)</span>
                                            <span className="hidden sm:inline">Floor blocked</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Metal Magic Wall-Mounted Profile */}
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-[var(--text-primary)]">
                                            Metal Magic Wall-Mounted Cabinet
                                        </span>
                                        <span className="font-mono-tech text-[var(--accent)] font-medium">
                                            152 mm depth · 798 mm open passage
                                        </span>
                                    </div>
                                    <div className="h-14 w-full bg-white border border-[var(--text-primary)] rounded-sm flex overflow-hidden">
                                        <div
                                            className="h-full bg-[var(--canvas-dark)] text-white flex items-center justify-center px-1.5 text-center"
                                            style={{ width: '16%' }}
                                        >
                                            <span className="font-mono-tech text-[10px] font-medium">
                                                152 mm
                                            </span>
                                        </div>
                                        <div className="flex-1 h-full bg-[#FAF6F0] flex items-center justify-between px-4 text-[11px] font-mono-tech text-[var(--text-primary)]">
                                            <span className="font-medium">
                                                +198 mm reclaimed walkway width
                                            </span>
                                            <span className="hidden sm:inline text-[var(--accent)]">
                                                100% floor clear
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-subtle)] text-left">
                                    <div>
                                        <dt className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                                            Depth Saved
                                        </dt>
                                        <dd className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
                                            56%
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                                            Floor Footprint
                                        </dt>
                                        <dd className="font-display text-2xl sm:text-3xl font-semibold text-[var(--accent)] mt-1">
                                            0 sq ft
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                                            Capacity Range
                                        </dt>
                                        <dd className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1">
                                            6 to 15
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </MotionReveal>
                    </div>
                </div>
            </RevealSection>

            {/* PART 2: THE ARCHITECTURAL SOLUTION */}
            <RevealSection
                id="the-solution"
                ariaLabelledby="solution-heading"
                navTheme="white"
                className="bg-[var(--surface)] text-[var(--text-primary)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-subtle)]"
            >
                <div className="max-w-7xl mx-auto">
                    <MotionReveal
                        direction="up"
                        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14"
                    >
                        <div className="lg:col-span-7 space-y-4">
                            <span className="editorial-kicker">The Metal Magic Approach</span>
                            <h2
                                id="solution-heading"
                                className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.04] text-[var(--text-primary)]"
                                style={{ maxWidth: '18ch' }}
                            >
                                Designed to Disappear Into Your Space. Built to Make a Difference.
                            </h2>
                        </div>
                        <div className="lg:col-span-5 space-y-4">
                            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                                By angling footwear vertically inside precision-folded steel drawers,
                                Metal Magic uses wall elevation instead of hallway floor space. One
                                quiet plane replaces a pile of shoes.
                            </p>
                            <div className="flex flex-wrap items-center gap-4">
                                <a
                                    href="#collection"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        scrollToTarget('#collection');
                                    }}
                                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] border-b border-[var(--accent)] pb-1 hover:text-[var(--accent)] no-underline transition-colors"
                                >
                                    <span>See All Four Editions</span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                                <Link
                                    href="/about"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                                >
                                    <span>Inside our Mumbai workshop</span>
                                </Link>
                            </div>
                        </div>
                    </MotionReveal>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
                        {SOLUTION_PILLARS.map((pillar, idx) => {
                            const Icon = pillar.icon;
                            return (
                                <MotionReveal
                                    key={pillar.title}
                                    direction="up"
                                    delay={idx * 0.06}
                                    className="bg-[var(--surface)] p-7 sm:p-8 flex flex-col justify-between gap-6"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="w-9 h-9 rounded-sm bg-[var(--canvas)] border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--accent)]">
                                                <Icon className="w-4 h-4" aria-hidden="true" />
                                            </span>
                                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                                {pillar.metric}
                                            </span>
                                        </div>
                                        <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                                            {pillar.title}
                                        </h3>
                                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                            {pillar.detail}
                                        </p>
                                    </div>
                                </MotionReveal>
                            );
                        })}
                    </div>
                </div>
            </RevealSection>
        </>
    );
};
