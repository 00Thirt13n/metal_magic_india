import React from 'react';
import { motion } from 'framer-motion';
import { Check, Minus, X } from 'lucide-react';
import { MotionReveal, RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

const COMPARISON_ROWS = [
    {
        spec: 'Monsoon Rust Resistance',
        metalMagic: '0.8 mm CRCA steel, 7-tank zinc phosphate wash, 200 C oven-baked powder coat',
        thinSheet: '0.4 mm recycled sheet with wet enamel spray; prone to bubbling in humidity',
        particleboard: 'MDF / engineered wood swells and delaminates during coastal monsoons',
    },
    {
        spec: 'Ventilation & Shoe Odor',
        metalMagic: 'Front and side laser-cut X louvers support continuous natural cross-airflow',
        thinSheet: 'Sparse punched pinholes or sealed panels that trap stale footwear odor',
        particleboard: 'Closed timber carcass traps moisture and breeds interior mildew',
    },
    {
        spec: 'Wall Projection & Mopping',
        metalMagic: '152 mm (6 in) flush wall mount; open floor underneath for daily sweeping',
        thinSheet: '180 to 220 mm boxy frame; frequently floor-standing with sharp corners',
        particleboard: '320 to 380 mm deep; narrows passages and blocks entryway doors',
    },
    {
        spec: 'Corridor Lock Security',
        metalMagic: 'Central chrome cam lock secures linked shelves in one turn (dual lock on 5-shelf)',
        thinSheet: 'Light single-lip latch or no lock; doors flex open easily',
        particleboard: 'Rarely lockable; hinged doors swing wide into shared hallways',
    },
    {
        spec: 'Tilt-Out Hardware & Linkage',
        metalMagic: 'Synchronized internal steel bar with reinforced pivot bolts and washers',
        thinSheet: 'Thin plastic pivot pegs that fatigue under loaded adult sneakers',
        particleboard: 'Plastic scissor hinges that loosen in particleboard screw holes',
    },
    {
        spec: 'Accountability & Service',
        metalMagic: 'Direct from our Sakinaka, Mumbai floor with wall-matched anchor kits',
        thinSheet: 'Anonymous reseller stock with inconsistent sheet gauge and fit',
        particleboard: 'Heavy to relocate; chips and sags after a single house shift',
    },
];

export const ComparisonSection: React.FC = () => {
    const { reducedMotion } = useMotionContext();

    return (
        <RevealSection
            id="compare"
            ariaLabelledby="compare-heading"
            navTheme="ivory"
            className="bg-[var(--canvas)] text-[var(--text-primary)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-subtle)]"
        >
            <div className="max-w-7xl mx-auto">
                <MotionReveal
                    direction="up"
                    className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
                >
                    <div className="space-y-3">
                        <span className="editorial-kicker">Why Metal Magic</span>
                        <h2
                            id="compare-heading"
                            className="font-display text-4xl sm:text-5xl leading-[1.04] text-[var(--text-primary)]"
                            style={{ maxWidth: '17ch' }}
                        >
                            Built to Outlast Ordinary Storage.
                        </h2>
                    </div>
                    <p
                        className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed"
                        style={{ maxWidth: '46ch' }}
                    >
                        Every specification below addresses what urban Indian homeowners replace
                        after a single rainy season: swollen engineered wood, bubbling paint, stale
                        shoe odor, and obstructed entryways.
                    </p>
                </MotionReveal>

                <MotionReveal direction="scale" delay={0.08}>
                    <div className="overflow-x-auto bg-[var(--surface)] border border-[var(--border-subtle)] rounded-sm">
                        <table className="w-full min-w-[740px] border-collapse text-left">
                            <caption className="visually-hidden">
                                Technical comparison between Metal Magic CRCA steel shoe racks,
                                unbranded thin-sheet metal racks, and particleboard shoe cabinets
                            </caption>
                            <thead>
                                <tr className="border-b border-[var(--border-subtle)]">
                                    <th
                                        scope="col"
                                        className="py-5 px-6 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] w-[21%]"
                                    >
                                        Criterion
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-5 px-6 bg-[var(--canvas-dark)] text-[var(--text-on-dark)] w-[29%]"
                                    >
                                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.15em] text-[var(--accent-warm)] block">
                                            Mumbai Factory Direct
                                        </span>
                                        <div className="font-display text-2xl font-semibold text-white mt-1">
                                            Metal Magic CRCA Steel
                                        </div>
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-5 px-6 bg-[var(--panel)]/65 text-[var(--text-primary)] w-[25%]"
                                    >
                                        <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                            Marketplace Alternatives
                                        </div>
                                        <div className="font-sans-heading font-semibold text-sm mt-1">
                                            Unbranded Thin-Sheet Metal
                                        </div>
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-5 px-6 bg-[var(--panel)]/65 text-[var(--text-primary)] w-[25%]"
                                    >
                                        <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                            Conventional Furniture
                                        </div>
                                        <div className="font-sans-heading font-semibold text-sm mt-1">
                                            Bulky Particleboard Cabinets
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {COMPARISON_ROWS.map((row, idx) => (
                                    <motion.tr
                                        key={row.spec}
                                        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{
                                            duration: 0.42,
                                            delay: idx * 0.04,
                                            ease: SECTION_EASE,
                                        }}
                                        className={
                                            idx < COMPARISON_ROWS.length - 1
                                                ? 'border-b border-[var(--border-subtle)]'
                                                : ''
                                        }
                                    >
                                        <th
                                            scope="row"
                                            className="py-4.5 px-6 font-sans-heading font-semibold text-sm text-[var(--text-primary)] align-top"
                                        >
                                            {row.spec}
                                        </th>
                                        <td className="py-4.5 px-6 bg-[#1D2024] text-[var(--text-on-dark)] align-top">
                                            <div className="flex items-start gap-2.5">
                                                <span className="w-4 h-4 rounded-sm bg-[var(--accent)] text-white inline-flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check className="w-3 h-3" aria-hidden="true" />
                                                </span>
                                                <span className="text-sm leading-relaxed text-[#E9E6DF]">
                                                    {row.metalMagic}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4.5 px-6 text-[var(--text-secondary)] align-top">
                                            <div className="flex items-start gap-2">
                                                <Minus
                                                    className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5"
                                                    aria-hidden="true"
                                                />
                                                <span className="text-sm leading-relaxed">
                                                    {row.thinSheet}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4.5 px-6 text-[var(--text-secondary)] align-top">
                                            <div className="flex items-start gap-2">
                                                <X
                                                    className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                                                    aria-hidden="true"
                                                />
                                                <span className="text-sm leading-relaxed">
                                                    {row.particleboard}
                                                </span>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </MotionReveal>
            </div>
        </RevealSection>
    );
};
