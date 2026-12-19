import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Box } from 'lucide-react';
import { useMotionContext } from '@/components/LenisProvider';
import { SECTION_EASE } from '@/components/RevealSection';

interface HeroScene {
    id: string;
    index: string;
    label: string;
    modelName: string;
    spec: string;
    src: string;
    alt: string;
    objectPosition: string;
}

interface CinematicHeroSectionProps {
    foyerImage: string;
    corridorImage: string;
}

export const CinematicHeroSection: React.FC<CinematicHeroSectionProps> = ({
    foyerImage,
    corridorImage,
}) => {
    const { scrollToTarget, reducedMotion } = useMotionContext();
    const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);

    const scenes: HeroScene[] = [
        {
            id: 'foyer',
            index: '01',
            label: 'Apartment Foyer',
            modelName: '3-Shelf Foyer · 9 Pairs',
            spec: '1030 H × 500 W × 152 D mm',
            src: foyerImage,
            alt: 'Metal Magic 3-shelf wall-mounted powder-coated steel shoe cabinet mounted flush inside a sunlit modern Indian apartment foyer',
            objectPosition: 'object-[56%_center] sm:object-[60%_bottom]',
        },
        {
            id: 'corridor',
            index: '02',
            label: 'Family Corridor',
            modelName: '5-Shelf Dual-Lock Tower · 15 Pairs',
            spec: '1690 H × 500 W × 152 D mm',
            src: corridorImage,
            alt: 'Metal Magic 5-shelf dual-lock wall-mounted steel shoe tower installed cleanly along a sunlit modern wooden-slat corridor',
            objectPosition: 'object-[46%_center] sm:object-center',
        },
    ];

    const activeScene = scenes[activeSceneIdx] ?? scenes[0];

    return (
        <section
            data-nav-theme="hero-dark"
            aria-label="Metal Magic architectural steel storage showcase"
            className="relative min-h-[100svh] w-full bg-[#191B1B] text-[#FAFAF8] overflow-hidden flex flex-col justify-between"
        >
            {/* Full-Bleed Architectural Lifestyle Photography Layer */}
            <div className="absolute inset-0 z-0">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={activeScene.id}
                        src={activeScene.src}
                        alt={activeScene.alt}
                        width={1600}
                        height={900}
                        fetchPriority={activeSceneIdx === 0 ? 'high' : undefined}
                        decoding={activeSceneIdx === 0 ? 'sync' : 'async'}
                        initial={reducedMotion ? false : { opacity: 0.25, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0.2 }}
                        transition={{ duration: 0.9, ease: SECTION_EASE }}
                        className={`w-full h-full object-cover ${activeScene.objectPosition} select-none`}
                    />
                </AnimatePresence>

                {/* Sculpted Directional Editorial Scrim — leaves the authentic cabinet sunlit & crisp while grounding typography */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#191B1B]/95 via-[#191B1B]/56 to-[#191B1B]/42 lg:hidden"
                />
                <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(102deg, rgba(25,27,27,0.88) 0%, rgba(25,27,27,0.68) 32%, rgba(25,27,27,0.16) 58%, rgba(25,27,27,0.06) 100%), linear-gradient(180deg, rgba(25,27,27,0.52) 0%, rgba(25,27,27,0) 24%, rgba(25,27,27,0) 70%, rgba(25,27,27,0.78) 100%)',
                    }}
                />
            </div>

            {/* Top Spacer for Fixed Adaptive Header */}
            <div className="h-[82px] shrink-0" aria-hidden="true" />

            {/* Direct-in-Composition Monumental Editorial Typography (Zero Rectangular Box Card) */}
            <div className="relative z-10 mm-container flex-1 flex flex-col justify-end lg:justify-center py-10 sm:py-14 lg:py-16">
                <div className="max-w-xl lg:max-w-[36rem]">
                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: SECTION_EASE }}
                        className="editorial-kicker-dark !text-[#E4A17B] mb-5"
                    >
                        <span>Mumbai · Wall-Mounted Steel Architecture</span>
                    </motion.div>

                    <motion.h1
                        initial={reducedMotion ? false : { opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.78, delay: 0.08, ease: SECTION_EASE }}
                        className="type-hero text-[#FAFAF8]"
                    >
                        Make Room for{' '}
                        <span className="italic font-normal text-[#F3F0E9] block sm:inline">
                            Better Living.
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.72, delay: 0.16, ease: SECTION_EASE }}
                        className="mt-6 type-lead text-[#F3F0E9]/88 max-w-[44ch]"
                    >
                        Thoughtfully engineered wall-mounted steel storage that brings order,
                        elegance and valuable space back to your home.
                    </motion.p>

                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.68, delay: 0.24, ease: SECTION_EASE }}
                        className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5"
                    >
                        <a
                            href="#collection"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToTarget('#collection');
                            }}
                            className="btn btn-ivory group py-3.5 px-7"
                        >
                            <span>Explore the Collection</span>
                            <ArrowRight
                                className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </a>

                        <a
                            href="#configurator"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToTarget('#configurator');
                            }}
                            className="btn btn-ghost-dark py-3.5 px-6 backdrop-blur-xs"
                        >
                            <Box
                                className="w-4 h-4 text-[var(--mm-copper-light)]"
                                aria-hidden="true"
                            />
                            <span>Inspect in 3D Studio</span>
                        </a>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Architectural Bar: Specifications + Scene Switcher + Scroll Indicator */}
            <div className="relative z-10 border-t border-[rgba(243,240,233,0.16)] bg-[#191B1B]/55 backdrop-blur-sm">
                <div className="mm-container py-3.5 sm:py-4 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 sm:gap-4">
                    {/* Crisp Verified Product Specifications */}
                    <dl className="flex flex-wrap lg:flex-nowrap items-center gap-x-4 xl:gap-x-5 gap-y-1.5 font-mono-tech text-[10px] sm:text-[10.5px] uppercase tracking-[0.12em] whitespace-nowrap">
                        <div className="flex items-center gap-2">
                            <dt className="text-[var(--mm-copper-light)]">Depth</dt>
                            <dd className="text-[#FAFAF8]">152 mm (6 in)</dd>
                        </div>
                        <span className="hidden sm:inline text-white/20" aria-hidden="true">
                            /
                        </span>
                        <div className="flex items-center gap-2">
                            <dt className="text-[var(--mm-copper-light)]">Steel</dt>
                            <dd className="text-[#FAFAF8]">0.8 mm CRCA</dd>
                        </div>
                        <span className="hidden md:inline text-white/20" aria-hidden="true">
                            /
                        </span>
                        <div className="hidden md:flex items-center gap-2">
                            <dt className="text-[var(--mm-copper-light)]">Finish</dt>
                            <dd className="text-[#FAFAF8]">200 °C Powder Coat</dd>
                        </div>
                        <span className="hidden 2xl:inline text-white/20" aria-hidden="true">
                            /
                        </span>
                        <div className="hidden 2xl:flex items-center gap-2">
                            <dt className="text-[var(--mm-copper-light)]">Security</dt>
                            <dd className="text-[#FAFAF8]">Central Cam Lock</dd>
                        </div>
                    </dl>

                    {/* Architectural Scene Toggle + Scroll Pulse */}
                    <div className="flex items-center gap-4 xl:gap-5 ml-auto shrink-0">
                        <div
                            role="group"
                            aria-label="Switch architectural showcase scene"
                            className="flex items-center gap-1.5"
                        >
                            {scenes.map((scene, idx) => {
                                const active = idx === activeSceneIdx;
                                return (
                                    <button
                                        key={scene.id}
                                        type="button"
                                        onClick={() => setActiveSceneIdx(idx)}
                                        aria-pressed={active}
                                        className={`px-2.5 py-1.5 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.12em] border whitespace-nowrap transition-colors cursor-pointer ${
                                            active
                                                ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                : 'bg-transparent text-[#F3F0E9]/78 border-white/22 hover:border-white/55 hover:text-[#FAFAF8]'
                                        }`}
                                    >
                                        <span className="mr-1.5 opacity-60">{scene.index}</span>
                                        <span className="hidden sm:inline">{scene.label}</span>
                                        <span className="sm:hidden">
                                            {idx === 0 ? '3-Shelf' : '5-Shelf'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={() => scrollToTarget('#the-problem')}
                            aria-label="Scroll to next section"
                            className="hidden lg:inline-flex items-center gap-2 text-[10px] font-mono-tech uppercase tracking-[0.18em] text-[#F3F0E9]/78 hover:text-[#FAFAF8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                            <span>Scroll</span>
                            <span className="hero-scroll-track" aria-hidden="true">
                                <span className="hero-scroll-pulse" />
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Subtle Floating Architectural Tag on Desktop (positioned cleanly above single-row bottom bar) */}
            <Link
                href={activeSceneIdx === 0 ? '/products/3-shelf-foyer' : '/products/5-shelf-family-tower'}
                className="hidden lg:flex items-center gap-3 absolute right-8 xl:right-12 bottom-[5.5rem] z-10 px-4 py-2.5 bg-[#191B1B]/76 backdrop-blur-md border border-[rgba(243,240,233,0.22)] rounded-[2px] text-[#FAFAF8] no-underline group hover:border-[var(--mm-copper-light)] transition-colors"
            >
                <div>
                    <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                        Featured Installation · {activeScene.index}
                    </div>
                    <div className="text-xs font-medium text-[#FAFAF8] mt-0.5">
                        {activeScene.modelName}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[var(--mm-metallic)]">
                        {activeScene.spec}
                    </div>
                </div>
                <ArrowRight
                    className="w-3.5 h-3.5 text-[var(--mm-copper-light)] transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                />
            </Link>
        </section>
    );
};
