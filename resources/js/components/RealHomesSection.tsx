import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Box } from 'lucide-react';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface RealHomesSectionProps {
    foyerImage: string;
    corridor4Image: string;
    corridor5Image: string;
    galleryWalnutImage: string;
    onQuickSelectModel: (modelSlug: string, finishSlug?: string) => void;
}

interface LivingSpaceItem {
    id: string;
    index: string;
    environment: string;
    title: string;
    modelSlug: string;
    finishSlug?: string;
    modelBadge: string;
    dims: string;
    description: string;
    image: string;
    alt: string;
    desktopSpan: string;
    aspectClass: string;
}

export const RealHomesSection: React.FC<RealHomesSectionProps> = ({
    foyerImage,
    corridor4Image,
    corridor5Image,
    galleryWalnutImage,
    onQuickSelectModel,
}) => {
    const { scrollToTarget } = useMotionContext();

    const spaces: LivingSpaceItem[] = [
        {
            id: 'foyer',
            index: '01',
            environment: 'Contemporary Apartment Foyer',
            title: 'Calm Right Behind the Main Door.',
            modelSlug: '3-shelf-foyer',
            finishSlug: 'dual-tone-white-charcoal',
            modelBadge: '3-Shelf Foyer · 9 Pairs',
            dims: '1030 H × 500 W × 152 D mm',
            description:
                'Stands at natural console height beside teak entrance doors while leaving floor skirting completely open for daily sweeping.',
            image: foyerImage,
            alt: 'Sunlit modern apartment foyer with teak main door, woven bench, and wall-mounted Metal Magic 3-shelf steel shoe rack',
            desktopSpan: 'lg:col-span-7',
            aspectClass: 'aspect-[16/10]',
        },
        {
            id: 'minimal-corridor',
            index: '02',
            environment: 'Minimalist Plaster Corridor',
            title: 'Zero Intrusion Along Narrow Hallways.',
            modelSlug: '4-shelf-urban',
            finishSlug: 'dual-tone-white-charcoal',
            modelBadge: '4-Shelf Urban · 12 Pairs',
            dims: '1360 H × 500 W × 152 D mm',
            description:
                'Houses twelve daily pairs along an unused stretch of plaster corridor while keeping every inch of walking clearance uninterrupted.',
            image: corridor4Image,
            alt: 'Minimalist limewash plaster corridor featuring a flush wall-mounted Metal Magic 4-shelf dual-tone steel shoe cabinet above white skirting',
            desktopSpan: 'lg:col-span-5',
            aspectClass: 'aspect-[16/10] lg:aspect-[5/4]',
        },
        {
            id: 'dark-vestibule',
            index: '03',
            environment: 'Architectural Dark Vestibule',
            title: 'Warm Finishes for Curated Interiors.',
            modelSlug: '3-shelf-foyer',
            finishSlug: 'walnut-coffee-brown',
            modelBadge: '3-Shelf · Walnut Coffee Brown',
            dims: '1030 H × 500 W × 152 D mm',
            description:
                'Oven-baked Walnut Brown powder coat harmonizes effortlessly with natural oak slats, brushed brass lighting, and dark mineral walls.',
            image: galleryWalnutImage,
            alt: 'Dark architectural vestibule with basalt plaster wall, oak slats, bronze sconce, and a wall-mounted Metal Magic 3-shelf Walnut Brown steel cabinet',
            desktopSpan: 'lg:col-span-5',
            aspectClass: 'aspect-[16/10] lg:aspect-[5/4]',
        },
        {
            id: 'family-passage',
            index: '04',
            environment: 'Joint-Family & Shared Passage',
            title: 'Fifteen Pairs. Two Independent Lock Zones.',
            modelSlug: '5-shelf-family-tower',
            finishSlug: 'dual-tone-white-charcoal',
            modelBadge: '5-Shelf Family Tower · 15 Pairs',
            dims: '1690 H × 500 W × 152 D mm',
            description:
                'Designed for larger family homes and shared outer building lobbies. Dual chrome cam locks keep upper and lower sections balanced and secure.',
            image: corridor5Image,
            alt: 'Modern sunlit residential corridor with wooden slat wall and a tall wall-mounted Metal Magic 5-shelf dual-lock steel shoe tower',
            desktopSpan: 'lg:col-span-7',
            aspectClass: 'aspect-[16/10]',
        },
    ];

    const handleLoadInStudio = (slug: string, finishSlug?: string) => {
        onQuickSelectModel(slug, finishSlug);
        scrollToTarget('#configurator');
    };

    return (
        <RevealSection
            id="real-homes"
            ariaLabelledby="real-homes-heading"
            navTheme="ivory"
            deferred
            className="bg-[#F3F0E9] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Editorial Header */}
                <MotionReveal
                    direction="up"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12 lg:mb-16"
                >
                    <div className="lg:col-span-7 space-y-4">
                        <span className="editorial-kicker">07 · Designed for Real Homes</span>
                        <h2
                            id="real-homes-heading"
                            className="type-editorial text-[#191B1B]"
                            style={{ maxWidth: '17ch' }}
                        >
                            Designed for Real Homes,{' '}
                            <span className="italic font-normal text-[#4D5150]">
                                Not Empty Showrooms.
                            </span>
                        </h2>
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                        <p className="text-sm sm:text-base text-[#4D5150] leading-relaxed max-w-[44ch]">
                            From compact Mumbai apartment thresholds to full-height joint-family
                            corridors, flush steel architecture adapts quietly to modern Indian
                            interiors.
                        </p>
                        <div className="md:hidden font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#964D2B]">
                            Swipe horizontally to explore spaces →
                        </div>
                    </div>
                </MotionReveal>

                {/* MOBILE (< 768px): Dedicated Touch Horizontal Lookbook Snap Reel */}
                <div className="md:hidden mm-snap-reel gap-4 -mx-[var(--container-pad)] px-[var(--container-pad)] pb-2">
                    {spaces.map((space) => (
                        <article
                            key={space.id}
                            className="snap-center shrink-0 w-[86vw] bg-[#FAFAF8] border border-[var(--border-subtle)] rounded-[2px] overflow-hidden flex flex-col"
                        >
                            <div className="relative overflow-hidden bg-[#E1DBD0]">
                                <img
                                    src={space.image}
                                    alt={space.alt}
                                    width={1600}
                                    height={900}
                                    loading="lazy"
                                    className="w-full aspect-[16/10] object-cover"
                                />
                                <span className="absolute top-3 left-3 chip bg-[#191B1B]/86 text-[#FAFAF8]">
                                    {space.index} / 04 · {space.modelBadge}
                                </span>
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                <div className="space-y-1.5">
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#964D2B]">
                                        {space.environment}
                                    </span>
                                    <h3 className="font-display text-2xl font-medium text-[#191B1B] leading-snug">
                                        {space.title}
                                    </h3>
                                    <p className="text-xs text-[#4D5150] leading-relaxed">
                                        {space.description}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                                    <Link
                                        href={`/products/${space.modelSlug}`}
                                        className="btn btn-primary flex-1 text-[10.5px] py-2.5 px-3"
                                    >
                                        <span>Explore</span>
                                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleLoadInStudio(space.modelSlug, space.finishSlug)
                                        }
                                        className="btn btn-ghost-light text-[10.5px] py-2.5 px-3"
                                    >
                                        <Box
                                            className="w-3.5 h-3.5 text-[#B9653D]"
                                            aria-hidden="true"
                                        />
                                        <span>3D</span>
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {/* DESKTOP & TABLET (>= 768px): Asymmetric Architectural Lookbook Spread */}
                <div className="hidden md:grid grid-cols-12 gap-7 lg:gap-9">
                    {spaces.map((space, idx) => (
                        <MotionReveal
                            key={space.id}
                            direction="up"
                            delay={(idx % 2) * 0.08}
                            className={`col-span-6 ${space.desktopSpan}`}
                        >
                            <article className="group h-full flex flex-col bg-[#FAFAF8] border border-[var(--border-subtle)] rounded-[2px] overflow-hidden hover:border-[#191B1B]/25 transition-all duration-300">
                                <div className="relative overflow-hidden bg-[#E1DBD0]">
                                    <img
                                        src={space.image}
                                        alt={space.alt}
                                        width={1600}
                                        height={900}
                                        loading="lazy"
                                        className={`w-full ${space.aspectClass} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
                                    />
                                    <span className="absolute top-4 left-4 chip bg-[#191B1B]/86 text-[#FAFAF8] backdrop-blur-xs">
                                        {space.index} · {space.modelBadge}
                                    </span>
                                    <span className="absolute bottom-4 right-4 font-mono-tech text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 bg-[#FAFAF8]/92 text-[#191B1B] rounded-[2px]">
                                        {space.dims}
                                    </span>
                                </div>

                                <div className="p-6 lg:p-8 flex-1 flex flex-col justify-between gap-5">
                                    <div className="space-y-2">
                                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#964D2B]">
                                            {space.environment}
                                        </span>
                                        <h3 className="type-card text-[#191B1B]">{space.title}</h3>
                                        <p className="text-sm text-[#4D5150] leading-relaxed max-w-[48ch]">
                                            {space.description}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
                                        <Link
                                            href={`/products/${space.modelSlug}`}
                                            className="mm-link-underline text-[#191B1B] hover:text-[#964D2B]"
                                        >
                                            <span>Inspect Model</span>
                                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleLoadInStudio(space.modelSlug, space.finishSlug)
                                            }
                                            className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#4D5150] hover:text-[#191B1B] cursor-pointer transition-colors"
                                        >
                                            <Box
                                                className="w-3.5 h-3.5 text-[#B9653D]"
                                                aria-hidden="true"
                                            />
                                            <span>Load in 3D Studio</span>
                                        </button>
                                    </div>
                                </div>
                            </article>
                        </MotionReveal>
                    ))}
                </div>
            </div>
        </RevealSection>
    );
};
