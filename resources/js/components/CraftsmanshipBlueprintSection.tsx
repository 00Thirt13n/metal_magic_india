import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface BlueprintAnnotation {
    id: string;
    number: string;
    label: string;
    spec: string;
    detail: string;
    /** Exact coordinates measured on 1200x900 plate-exploded-cad.webp */
    anchor: [number, number];
    elbow: [number, number];
    end: [number, number];
    textX: number;
    textY: number;
    textAnchor: 'start' | 'end';
    pathLen: number;
    detailImage: string;
    detailImageAlt: string;
}

/**
 * Every anchor coordinate below was measured directly from the 1200x900 pixel grid
 * of /assets/products/plate-exploded-cad.webp (genuine Metal Magic exploded render).
 */
const EXPLODED_ANNOTATIONS: BlueprintAnnotation[] = [
    {
        id: 'pivot',
        number: '01',
        label: 'REINFORCED PIVOT HARDWARE',
        spec: 'Steel Linkage & Washer Axis',
        detail: 'Each tilt-out compartment pivots on steel bolts, wide load washers, and a synchronized internal linkage rod instead of plastic pegs that fatigue under adult sneakers.',
        anchor: [396, 250],
        elbow: [458, 128],
        end: [175, 128],
        textX: 175,
        textY: 114,
        textAnchor: 'start',
        pathLen: 430,
        detailImage: '/assets/products/plate-open-trays.webp',
        detailImageAlt: 'Open tilt-out steel trays holding nine pairs of footwear',
    },
    {
        id: 'shell',
        number: '02',
        label: '0.8 MM CRCA STEEL SHELL',
        spec: '7-Tank Phosphate · 200 C Coat',
        detail: 'Stamped from uniform 0.8 mm cold-rolled mild steel, washed in a 7-tank zinc-phosphate anti-corrosion bath, and oven-baked with epoxy-polyester powder at 200 C for coastal Mumbai monsoons.',
        anchor: [824, 295],
        elbow: [894, 224],
        end: [1172, 224],
        textX: 1172,
        textY: 210,
        textAnchor: 'end',
        pathLen: 385,
        detailImage: '/assets/products/plate-dualtone-3shelf.webp',
        detailImageAlt: 'Dual-tone white and charcoal powder-coated steel chassis',
    },
    {
        id: 'louvers',
        number: '03',
        label: 'LASER-CUT X LOUVERS',
        spec: 'Side & Front Cross-Airflow',
        detail: 'Precision-cut X ventilation channels along both side walls and every drawer front circulate fresh room air through damp footwear, helping prevent stale hallway odor.',
        anchor: [590, 224],
        elbow: [648, 86],
        end: [940, 86],
        textX: 940,
        textY: 72,
        textAnchor: 'end',
        pathLen: 445,
        detailImage: '/assets/products/plate-airflow-louvers.webp',
        detailImageAlt: 'Cross-ventilation airflow pattern across front and side louvers',
    },
    {
        id: 'lock',
        number: '04',
        label: 'CHROME CAM LOCK',
        spec: 'Central Keyway · Twin Keys',
        detail: 'Mounted directly into the upper steel flange, a single turn deadbolts every linked shelf together (or two independent lock zones on the 5-shelf tower).',
        anchor: [208, 286],
        elbow: [145, 412],
        end: [24, 412],
        textX: 24,
        textY: 398,
        textAnchor: 'start',
        pathLen: 275,
        detailImage: '/assets/sequence/desktop/frame-215.webp',
        detailImageAlt: 'Macro photograph of the chrome cam lock and hanging twin keys',
    },
    {
        id: 'trays',
        number: '05',
        label: 'ANGLED TILT-OUT TRAYS',
        spec: 'Fits Up to Men’s UK 11',
        detail: 'Shoes rest angled inside deep folded steel pockets so a 152 mm (6 in) cabinet accommodates daily running shoes, formal derbies, wedges, and flats effortlessly.',
        anchor: [552, 668],
        elbow: [640, 782],
        end: [995, 782],
        textX: 995,
        textY: 768,
        textAnchor: 'end',
        pathLen: 510,
        detailImage: '/assets/products/plate-open-trays.webp',
        detailImageAlt: 'Three linked drawers open showing angled footwear pockets',
    },
];

export const CraftsmanshipBlueprintSection: React.FC = () => {
    const { reducedMotion } = useMotionContext();
    const stageRef = useRef<HTMLDivElement | null>(null);
    const inView = useInView(stageRef, { once: true, amount: 0.25 });

    const [activeId, setActiveId] = useState<string>('pivot');
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const highlightedId = hoveredId ?? activeId;
    const selectedAnnotation =
        EXPLODED_ANNOTATIONS.find((item) => item.id === highlightedId) ?? EXPLODED_ANNOTATIONS[0];

    return (
        <RevealSection
            id="craftsmanship-blueprint"
            ariaLabelledby="craftsmanship-blueprint-heading"
            navTheme="white"
            className="bg-[var(--surface-pure)] text-[var(--text-primary)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-subtle)]"
        >
            <div className="max-w-7xl mx-auto">
                {/* Architectural Header */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 mb-12 border-b border-[var(--border-subtle)]">
                    <div className="lg:col-span-7 space-y-3">
                        <span className="editorial-kicker">01 · Craftsmanship &amp; Construction</span>
                        <h2
                            id="craftsmanship-blueprint-heading"
                            className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.03] text-[var(--text-primary)]"
                            style={{ maxWidth: '15ch' }}
                        >
                            Built for Ten Monsoons, Not One.
                        </h2>
                    </div>

                    <div className="lg:col-span-5 space-y-5">
                        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                            Select any engineering callout on the exploded elevation to inspect how
                            heavy-gauge folded steel, anti-corrosion pre-treatment, and synchronized
                            pivot hardware work together inside a six-inch wall profile.
                        </p>
                        <dl className="grid grid-cols-3 gap-4 pt-3 border-t border-[var(--border-subtle)]">
                            <div>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                    Gauge
                                </dt>
                                <dd className="font-mono-tech text-xs font-medium text-[var(--text-primary)] mt-0.5">
                                    0.8 mm CRCA
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                    Treatment
                                </dt>
                                <dd className="font-mono-tech text-xs font-medium text-[var(--text-primary)] mt-0.5">
                                    7-Tank Wash
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                    Finish Cure
                                </dt>
                                <dd className="font-mono-tech text-xs font-medium text-[var(--text-primary)] mt-0.5">
                                    200 C Oven
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>

                {/* Main 12-Column Industrial-Design Grid: 8 Cols Coordinate-Locked Blueprint + 4 Cols Active Detail */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                    {/* Shared 1200x900 Coordinate-Locked Product + SVG Stage */}
                    <div className="lg:col-span-8">
                        <div
                            ref={stageRef}
                            data-testid="craftsmanship-blueprint-stage"
                            className="relative w-full aspect-[4/3] bg-white border border-[var(--border-subtle)] rounded-sm overflow-hidden"
                        >
                            {/* Exact 1200x900 Genuine Exploded Product Image */}
                            <img
                                src="/assets/products/plate-exploded-cad.webp"
                                alt="Exploded industrial-design elevation of Metal Magic 3-shelf powder-coated steel shoe rack showing chassis, tilt drawers, pivot washers, side louvers, and cam lock"
                                width={1200}
                                height={900}
                                loading="lazy"
                                className="w-full h-full object-contain select-none"
                            />

                            {/* DESKTOP: Precision Connected SVG Overlay sharing identical 1200x900 coordinate system */}
                            <svg
                                viewBox="0 0 1200 900"
                                preserveAspectRatio="xMidYMid meet"
                                role="img"
                                aria-label="Interactive industrial-design technical callouts connected to exploded cabinet features"
                                className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
                            >
                                {EXPLODED_ANNOTATIONS.map((item, idx) => {
                                    const isActive = item.id === highlightedId;
                                    const d = `M ${item.anchor[0]} ${item.anchor[1]} L ${item.elbow[0]} ${item.elbow[1]} L ${item.end[0]} ${item.end[1]}`;
                                    const drawn = reducedMotion || inView;
                                    const hitRectX =
                                        item.textAnchor === 'end' ? item.textX - 285 : item.textX - 8;

                                    return (
                                        <g
                                            key={item.id}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`${item.label}: ${item.spec}`}
                                            aria-pressed={item.id === activeId}
                                            data-callout-id={item.id}
                                            onClick={() => setActiveId(item.id)}
                                            onMouseEnter={() => setHoveredId(item.id)}
                                            onMouseLeave={() => setHoveredId(null)}
                                            onFocus={() => setActiveId(item.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    setActiveId(item.id);
                                                }
                                            }}
                                            className="cursor-pointer pointer-events-auto focus:outline-none"
                                        >
                                            {/* Forgiving hit targets across leader line, anchor dot, and label block */}
                                            <path d={d} fill="none" stroke="transparent" strokeWidth="22" />
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r="22"
                                                fill="transparent"
                                                data-callout-anchor={item.id}
                                            />
                                            <rect
                                                x={hitRectX}
                                                y={item.textY - 22}
                                                width="295"
                                                height="62"
                                                fill="transparent"
                                                data-callout-label={item.id}
                                            />

                                            {/* Crisp Elbow Leader Line (animates cleanly once on viewport entry) */}
                                            <motion.path
                                                d={d}
                                                fill="none"
                                                stroke={isActive ? '#A85428' : 'rgba(22, 24, 26, 0.45)'}
                                                strokeWidth={isActive ? 1.65 : 1.1}
                                                strokeDasharray={item.pathLen}
                                                initial={
                                                    reducedMotion
                                                        ? false
                                                        : { strokeDashoffset: item.pathLen }
                                                }
                                                animate={{
                                                    strokeDashoffset: drawn ? 0 : item.pathLen,
                                                }}
                                                transition={{
                                                    duration: 0.72,
                                                    delay: idx * 0.09,
                                                    ease: SECTION_EASE,
                                                }}
                                            />

                                            {/* Subtle Connector Dot at Elbow */}
                                            <circle
                                                cx={item.elbow[0]}
                                                cy={item.elbow[1]}
                                                r="2"
                                                fill={isActive ? '#A85428' : 'rgba(22, 24, 26, 0.5)'}
                                            />

                                            {/* Exact Feature Anchor Point on Real Product Hardware */}
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 11 : 7}
                                                fill="none"
                                                stroke={
                                                    isActive
                                                        ? 'rgba(168, 84, 40, 0.45)'
                                                        : 'rgba(168, 84, 40, 0.20)'
                                                }
                                                strokeWidth="1.2"
                                            />
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 4.8 : 3.8}
                                                fill="#A85428"
                                                stroke="#FFFFFF"
                                                strokeWidth="1.4"
                                            />

                                            {/* Technical Monospace Label */}
                                            <motion.g
                                                initial={reducedMotion ? false : { opacity: 0 }}
                                                animate={{ opacity: drawn ? 1 : 0 }}
                                                transition={{
                                                    duration: 0.45,
                                                    delay: 0.35 + idx * 0.08,
                                                    ease: SECTION_EASE,
                                                }}
                                            >
                                                <text
                                                    x={item.textX}
                                                    y={item.textY}
                                                    textAnchor={item.textAnchor}
                                                    fontFamily="IBM Plex Mono, monospace"
                                                    fontSize="12.5"
                                                    fontWeight="500"
                                                    letterSpacing="1.35"
                                                    fill={isActive ? '#A85428' : '#16181A'}
                                                >
                                                    {item.number} · {item.label}
                                                </text>
                                                <text
                                                    x={item.textX}
                                                    y={item.textY + 29}
                                                    textAnchor={item.textAnchor}
                                                    fontFamily="Manrope, sans-serif"
                                                    fontSize="11.5"
                                                    fill="#52585E"
                                                >
                                                    {item.spec}
                                                </text>
                                            </motion.g>
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* MOBILE (< 768px): Exact Percentage-Locked Numbered Touch Hotspots */}
                            <div className="md:hidden absolute inset-0">
                                {EXPLODED_ANNOTATIONS.map((item) => {
                                    const isActive = item.id === activeId;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setActiveId(item.id)}
                                            aria-label={`Inspect ${item.label}`}
                                            aria-pressed={isActive}
                                            style={{
                                                left: `${(item.anchor[0] / 1200) * 100}%`,
                                                top: `${(item.anchor[1] / 900) * 100}%`,
                                            }}
                                            className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono-tech text-[10px] font-semibold flex items-center justify-center border transition-transform cursor-pointer ${
                                                isActive
                                                    ? 'bg-[var(--accent)] text-white border-white scale-115 shadow-md z-10'
                                                    : 'bg-[var(--canvas-dark)]/90 text-[#F7F5F0] border-white/80'
                                            }`}
                                        >
                                            {Number(item.number)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Interactive Callout Quick Selector Strip */}
                        <div
                            role="tablist"
                            aria-label="Select construction feature to inspect"
                            className="mt-4 flex flex-wrap gap-2"
                        >
                            {EXPLODED_ANNOTATIONS.map((item) => {
                                const isActive = item.id === activeId;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveId(item.id)}
                                        className={`px-3 py-2 rounded-sm text-xs font-mono-tech transition-colors border cursor-pointer ${
                                            isActive
                                                ? 'bg-[var(--canvas-dark)] text-[#F7F5F0] border-[var(--canvas-dark)]'
                                                : 'bg-[var(--canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                                        }`}
                                    >
                                        <span
                                            className={
                                                isActive
                                                    ? 'text-[var(--accent-warm)] mr-1.5'
                                                    : 'text-[var(--accent)] mr-1.5'
                                            }
                                        >
                                            {item.number}
                                        </span>
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right 4 Columns: Active Engineering Inspection Panel */}
                    <aside
                        aria-live="polite"
                        data-testid="craftsmanship-detail-panel"
                        className="lg:col-span-4 bg-[var(--canvas)] border border-[var(--border-subtle)] rounded-sm p-6 sm:p-7 space-y-5"
                    >
                        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
                            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[var(--accent)]">
                                Feature {selectedAnnotation.number} / 05
                            </span>
                            <span className="font-mono-tech text-[10.5px] text-[var(--text-muted)]">
                                Verified Spec
                            </span>
                        </div>

                        <div className="aspect-[16/10] bg-white border border-[var(--border-subtle)] rounded-sm overflow-hidden">
                            <img
                                src={selectedAnnotation.detailImage}
                                alt={selectedAnnotation.detailImageAlt}
                                width={640}
                                height={400}
                                loading="lazy"
                                className="w-full h-full object-contain"
                            />
                        </div>

                        <div className="space-y-2">
                            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                                {selectedAnnotation.spec}
                            </span>
                            <h3 className="font-display text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                                {selectedAnnotation.label
                                    .toLowerCase()
                                    .replace(/\b\w/g, (c) => c.toUpperCase())
                                    .replace('Crca', 'CRCA')
                                    .replace('Mm', 'mm')}
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                {selectedAnnotation.detail}
                            </p>
                        </div>

                        <div className="pt-4 border-t border-[var(--border-subtle)]">
                            <Link
                                href="/about"
                                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] border-b border-[var(--accent)] pb-1 hover:text-[var(--accent)] no-underline transition-colors"
                            >
                                <span>See Our 5-Stage Mumbai Process</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                        </div>
                    </aside>
                </div>
            </div>
        </RevealSection>
    );
};
