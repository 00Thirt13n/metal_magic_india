import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface DesignAnnotation {
    id: string;
    number: string;
    shortLabel: string;
    label: string;
    spec: string;
    detail: string;
    /** Exact coordinates measured on 1200x900 plate-exploded-cad-clean.webp */
    anchor: [number, number];
    elbow: [number, number];
    end: [number, number];
    textX: number;
    textY: number;
    textAnchor: 'start' | 'end';
    pathLen: number;
    previewImage: string;
    previewAlt: string;
}

const PRODUCT_ANNOTATIONS: DesignAnnotation[] = [
    {
        id: 'pivot',
        number: '01',
        shortLabel: 'Pivot Hardware',
        label: 'SYNCHRONIZED PIVOT HARDWARE',
        spec: 'Steel Bolts, Washers & Linkage Bar',
        detail: 'Each drawer pivots on heavy-duty steel bolts, wide load-bearing washers, and an internal vertical linkage bar—never thin plastic pegs that crack under adult footwear.',
        anchor: [396, 250],
        elbow: [458, 118],
        end: [148, 118],
        textX: 148,
        textY: 104,
        textAnchor: 'start',
        pathLen: 465,
        previewImage: '/assets/products/plate-exploded-cad-clean.webp',
        previewAlt: 'Exploded view highlighting steel pivot washers and drawer axes',
    },
    {
        id: 'shell',
        number: '02',
        shortLabel: 'Steel Shell',
        label: '0.8 MM CRCA STEEL CONSTRUCTION',
        spec: 'Cold-Rolled Folded Chassis',
        detail: 'Stamped from uniform 0.8 mm cold-rolled close-annealed mild steel and folded along precision bends so the cabinet stays square and rigid across years of daily use.',
        anchor: [824, 295],
        elbow: [894, 210],
        end: [1174, 210],
        textX: 1174,
        textY: 196,
        textAnchor: 'end',
        pathLen: 405,
        previewImage: '/assets/products/studio-3shelf.webp',
        previewAlt: 'Folded 0.8 mm CRCA steel chassis finished in Dual-Tone White and Charcoal',
    },
    {
        id: 'louvers',
        number: '03',
        shortLabel: 'Ventilation',
        label: 'LASER-CUT X VENTILATION',
        spec: 'Front & Side Cross-Airflow',
        detail: 'Matched X louver channels cut cleanly along drawer faces and side frames keep natural room air circulating through damp monsoon footwear to prevent odor.',
        anchor: [590, 224],
        elbow: [652, 82],
        end: [985, 82],
        textX: 985,
        textY: 68,
        textAnchor: 'end',
        pathLen: 505,
        previewImage: '/assets/sequence/desktop/frame-215.webp',
        previewAlt: 'Close-up of precision laser-cut X louver channels on matte powder-coated steel',
    },
    {
        id: 'lock',
        number: '04',
        shortLabel: 'Cam Lock',
        label: 'CENTRAL CHROME CAM LOCK',
        spec: 'Single Turn · Twin Keys',
        detail: 'Flush-mounted into the upper folded flange, one turn deadbolts every linked shelf together (or two independent lock zones on the 5-shelf Family Tower).',
        anchor: [208, 286],
        elbow: [145, 412],
        end: [24, 412],
        textX: 24,
        textY: 398,
        textAnchor: 'start',
        pathLen: 275,
        previewImage: '/assets/sequence/desktop/frame-215.webp',
        previewAlt: 'Macro photograph of the central chrome cam lock cylinder and twin keys',
    },
    {
        id: 'finish',
        number: '05',
        shortLabel: 'Surface Finish',
        label: '200 °C OVEN-BAKED POWDER COAT',
        spec: '7-Tank Zinc-Phosphate Undercoat',
        detail: 'Electrostatic epoxy-polyester coating baked at 200 °C delivers a calm fine-grain matte surface that wipes clean effortlessly and resists coastal corrosion.',
        anchor: [345, 515],
        elbow: [264, 598],
        end: [24, 598],
        textX: 24,
        textY: 584,
        textAnchor: 'start',
        pathLen: 365,
        previewImage: '/assets/products/studio-walnut-3shelf.webp',
        previewAlt: 'Fine-grain oven-baked matte powder-coat surface finish in Walnut Coffee Brown',
    },
    {
        id: 'depth',
        number: '06',
        shortLabel: '152 mm Depth',
        label: '152 MM ARCHITECTURAL DEPTH',
        spec: 'Six Inches · Flush Wall Mount',
        detail: 'Slim six-inch profile projects less than half as far as wooden cabinets, clearing entrance door handles and leaving floor skirting open for sweeping and mopping.',
        anchor: [812, 650],
        elbow: [886, 560],
        end: [1174, 560],
        textX: 1174,
        textY: 546,
        textAnchor: 'end',
        pathLen: 410,
        previewImage: '/assets/showcase/lifestyle-corridor-4shelf.webp',
        previewAlt: 'Flush 152 mm wall-mounted cabinet hovering cleanly above corridor skirting',
    },
    {
        id: 'trays',
        number: '07',
        shortLabel: 'Tilt Trays',
        label: 'ANGLED TILT COMPARTMENTS',
        spec: '42° Stroke · Fits Up to UK 11',
        detail: 'Deep folded steel pockets angle shoes vertically so a 152 mm wall cabinet comfortably houses running sneakers, formal derbies, wedges, and everyday flats.',
        anchor: [552, 668],
        elbow: [638, 796],
        end: [1040, 796],
        textX: 1040,
        textY: 782,
        textAnchor: 'end',
        pathLen: 560,
        previewImage: '/assets/products/studio-open-trays.webp',
        previewAlt: 'All three synchronized tilt-out drawers open holding nine pairs of footwear',
    },
];

export const ProductDesignStorySection: React.FC = () => {
    const { reducedMotion } = useMotionContext();
    const stageRef = useRef<HTMLDivElement | null>(null);
    const inView = useInView(stageRef, { once: true, amount: 0.2 });

    const [activeId, setActiveId] = useState<string>('pivot');
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [tiltDeg, setTiltDeg] = useState<number>(28);

    const highlightedId = hoveredId ?? activeId;
    const selected =
        PRODUCT_ANNOTATIONS.find((item) => item.id === highlightedId) ?? PRODUCT_ANNOTATIONS[0];

    const tiltRatio = tiltDeg / 42;
    const linkageDropY = tiltRatio * 18;

    return (
        <RevealSection
            id="design-story"
            ariaLabelledby="design-story-heading"
            navTheme="dark"
            deferred
            className="bg-[#252727] text-[#FAFAF8] mm-section border-t border-[var(--border-dark-subtle)]"
        >
            <div className="mm-container">
                {/* Editorial Header */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 mb-12 border-b border-[var(--border-dark-subtle)]">
                    <div className="lg:col-span-7 space-y-4">
                        <span className="editorial-kicker-dark">04 · Product Design Story</span>
                        <h2
                            id="design-story-heading"
                            className="type-editorial text-[#FAFAF8]"
                            style={{ maxWidth: '15ch' }}
                        >
                            Every Detail{' '}
                            <span className="italic font-normal text-[#F3F0E9]/85">
                                Has a Purpose.
                            </span>
                        </h2>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                        <p className="text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed max-w-[46ch]">
                            Select any coordinate-locked callout on the exploded engineering study
                            to inspect how seven deliberate industrial decisions come together
                            inside a six-inch steel profile.
                        </p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--mm-copper-light)]">
                            <span>7 Verified Engineering Callouts</span>
                            <span className="text-white/25" aria-hidden="true">
                                ·
                            </span>
                            <span className="text-[var(--mm-metallic)]">
                                1:1 Coordinate-Locked Drawing
                            </span>
                        </div>
                    </div>
                </div>

                {/* Main 12-Column Technical Anatomy Stage (8 cols Exploded SVG + 4 cols Active Inspection) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 space-y-4">
                        {/* Shared 1200x900 Coordinate System Stage */}
                        <div
                            ref={stageRef}
                            data-testid="craftsmanship-blueprint-stage"
                            className="relative w-full aspect-[4/3] bg-[#FAFAF8] rounded-[2px] overflow-hidden border border-[var(--border-dark-interactive)]"
                        >
                            <img
                                src="/assets/products/plate-exploded-cad-clean.webp"
                                alt="Exploded industrial-design elevation of Metal Magic 3-shelf powder-coated steel shoe cabinet showing steel shell, angled trays, pivot washers, ventilation louvers, and central cam lock"
                                width={1200}
                                height={900}
                                loading="lazy"
                                className="w-full h-full object-contain select-none"
                            />

                            {/* DESKTOP (>= 768px): Coordinate-Locked Interactive SVG Annotations */}
                            <svg
                                viewBox="0 0 1200 900"
                                preserveAspectRatio="xMidYMid meet"
                                role="img"
                                aria-label="Interactive engineering annotations connected to seven genuine cabinet features"
                                className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
                            >
                                {PRODUCT_ANNOTATIONS.map((item, idx) => {
                                    const isActive = item.id === highlightedId;
                                    const d = `M ${item.anchor[0]} ${item.anchor[1]} L ${item.elbow[0]} ${item.elbow[1]} L ${item.end[0]} ${item.end[1]}`;
                                    const drawn = reducedMotion || inView;
                                    const hitRectX =
                                        item.textAnchor === 'end' ? item.textX - 295 : item.textX - 8;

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
                                            {/* Generous invisible hit targets for effortless hover/click */}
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
                                                width="305"
                                                height="56"
                                                fill="transparent"
                                                data-callout-label={item.id}
                                            />

                                            {/* Animated Technical Elbow Leader Line */}
                                            <motion.path
                                                d={d}
                                                fill="none"
                                                stroke={
                                                    isActive
                                                        ? '#B9653D'
                                                        : 'rgba(25, 27, 27, 0.38)'
                                                }
                                                strokeWidth={isActive ? 1.75 : 1.05}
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
                                                    delay: idx * 0.07,
                                                    ease: SECTION_EASE,
                                                }}
                                            />

                                            <circle
                                                cx={item.elbow[0]}
                                                cy={item.elbow[1]}
                                                r="2"
                                                fill={
                                                    isActive
                                                        ? '#B9653D'
                                                        : 'rgba(25, 27, 27, 0.45)'
                                                }
                                            />

                                            {/* Anchor Target Ring Locked to Physical Feature */}
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 12 : 7.5}
                                                fill="none"
                                                stroke={
                                                    isActive
                                                        ? 'rgba(185, 101, 61, 0.55)'
                                                        : 'rgba(185, 101, 61, 0.22)'
                                                }
                                                strokeWidth="1.25"
                                            />
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 4.8 : 3.6}
                                                fill="#B9653D"
                                                stroke="#FAFAF8"
                                                strokeWidth="1.4"
                                            />

                                            {/* Technical Monospace Label */}
                                            <motion.g
                                                initial={reducedMotion ? false : { opacity: 0 }}
                                                animate={{ opacity: drawn ? 1 : 0 }}
                                                transition={{
                                                    duration: 0.42,
                                                    delay: 0.3 + idx * 0.06,
                                                    ease: SECTION_EASE,
                                                }}
                                            >
                                                <text
                                                    x={item.textX}
                                                    y={item.textY}
                                                    textAnchor={item.textAnchor}
                                                    fontFamily="IBM Plex Mono, monospace"
                                                    fontSize="11.5"
                                                    fontWeight="500"
                                                    letterSpacing="1.25"
                                                    fill={isActive ? '#964D2B' : '#191B1B'}
                                                >
                                                    {item.number} · {item.shortLabel.toUpperCase()}
                                                </text>
                                                <text
                                                    x={item.textX}
                                                    y={item.textY + 26}
                                                    textAnchor={item.textAnchor}
                                                    fontFamily="Manrope, sans-serif"
                                                    fontSize="11"
                                                    fill="#4D5150"
                                                >
                                                    {item.spec}
                                                </text>
                                            </motion.g>
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* MOBILE (< 768px): Exact Percentage-Locked Touch Hotspots */}
                            <div className="md:hidden absolute inset-0">
                                {PRODUCT_ANNOTATIONS.map((item) => {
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
                                                    ? 'bg-[#B9653D] text-[#FAFAF8] border-white scale-115 shadow-lg z-10'
                                                    : 'bg-[#191B1B]/90 text-[#FAFAF8] border-white/80'
                                            }`}
                                        >
                                            {Number(item.number)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Interactive Feature Selector Rail (Scrollable on mobile, clean wrap on desktop) */}
                        <div
                            role="tablist"
                            aria-label="Inspect product design features"
                            className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
                        >
                            {PRODUCT_ANNOTATIONS.map((item) => {
                                const isActive = item.id === activeId;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveId(item.id)}
                                        className={`shrink-0 px-3 py-2 rounded-[2px] text-[11px] font-mono-tech uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                                            isActive
                                                ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                : 'bg-[#191B1B]/70 text-[var(--text-on-dark-muted)] border-[var(--border-dark-subtle)] hover:border-[var(--border-dark-interactive)] hover:text-[#FAFAF8]'
                                        }`}
                                    >
                                        <span
                                            className={
                                                isActive
                                                    ? 'text-[#B9653D] mr-1.5 font-semibold'
                                                    : 'text-[var(--mm-copper-light)] mr-1.5'
                                            }
                                        >
                                            {item.number}
                                        </span>
                                        <span>{item.shortLabel}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right 4 Columns: Active Feature Detail Card + Live 42° Tilt Cross-Section */}
                    <aside
                        aria-live="polite"
                        data-testid="craftsmanship-detail-panel"
                        className="lg:col-span-4 space-y-6"
                    >
                        <div className="bg-[#191B1B] border border-[var(--border-dark-subtle)] rounded-[2px] p-6 space-y-5">
                            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-dark-subtle)] font-mono-tech text-[10.5px] uppercase tracking-[0.16em]">
                                <span className="text-[var(--mm-copper-light)]">
                                    Detail {selected.number} / 07
                                </span>
                                <span className="text-[var(--mm-metallic)]">Verified Spec</span>
                            </div>

                            <div className="aspect-[16/10] bg-[#F3F0E9] rounded-[2px] overflow-hidden border border-[var(--border-dark-subtle)]">
                                <img
                                    src={selected.previewImage}
                                    alt={selected.previewAlt}
                                    width={640}
                                    height={400}
                                    loading="lazy"
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div className="space-y-2">
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)] block">
                                    {selected.spec}
                                </span>
                                <h3 className="font-display text-2xl sm:text-[1.75rem] font-medium text-[#FAFAF8] leading-snug">
                                    {selected.label
                                        .toLowerCase()
                                        .replace(/\b\w/g, (c) => c.toUpperCase())
                                        .replace('Crca', 'CRCA')
                                        .replace('Mm', 'mm')}
                                </h3>
                                <p className="text-sm text-[var(--text-on-dark-muted)] leading-relaxed">
                                    {selected.detail}
                                </p>
                            </div>
                        </div>

                        {/* Interactive Synchronized 42° Tilt Mechanism Cross-Section */}
                        <div className="bg-[#191B1B] border border-[var(--border-dark-subtle)] rounded-[2px] p-5 space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)] block">
                                        Interactive Linkage Study
                                    </span>
                                    <div className="text-xs font-medium text-[#FAFAF8] mt-0.5">
                                        Synchronized Tilt Angle: {tiltDeg}° / 42°
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setTiltDeg((d) => (d > 20 ? 0 : 42))}
                                    aria-label="Toggle tray open or closed"
                                    className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--mm-metallic)] hover:text-[#FAFAF8] cursor-pointer"
                                >
                                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                    <span>{tiltDeg > 20 ? 'Close' : 'Open'}</span>
                                </button>
                            </div>

                            <div className="flex items-center gap-4">
                                <svg
                                    viewBox="0 0 180 220"
                                    role="img"
                                    aria-label={`Side profile synchronized linkage tilted at ${tiltDeg} degrees`}
                                    className="w-28 shrink-0"
                                >
                                    <line
                                        x1="28"
                                        y1="10"
                                        x2="28"
                                        y2="205"
                                        stroke="rgba(243,240,233,0.22)"
                                        strokeWidth="1.2"
                                        strokeDasharray="4 4"
                                    />
                                    <rect
                                        x="32"
                                        y="18"
                                        width="44"
                                        height="176"
                                        rx="1.5"
                                        fill="#252727"
                                        stroke="#FAFAF8"
                                        strokeWidth="1.3"
                                    />
                                    <line
                                        x1="64"
                                        y1={36 + linkageDropY * 0.72}
                                        x2="64"
                                        y2={170 + linkageDropY * 0.72}
                                        stroke="#B9653D"
                                        strokeWidth="2.4"
                                        strokeLinecap="round"
                                    />
                                    {[58, 114, 170].map((py) => (
                                        <g key={py} transform={`rotate(${tiltDeg} 72 ${py})`}>
                                            <path
                                                d={`M 40 ${py - 34} L 72 ${py - 37} L 72 ${py} L 44 ${py} Z`}
                                                fill="rgba(243,240,233,0.12)"
                                                stroke="#F3F0E9"
                                                strokeWidth="1.2"
                                            />
                                            <line
                                                x1="74"
                                                y1={py - 38}
                                                x2="74"
                                                y2={py + 1}
                                                stroke="#FAFAF8"
                                                strokeWidth="2.4"
                                                strokeLinecap="round"
                                            />
                                            <circle cx="72" cy={py} r="2.8" fill="#D38660" />
                                        </g>
                                    ))}
                                    <text
                                        x="34"
                                        y="212"
                                        fill="#A8AAA7"
                                        fontSize="8.5"
                                        fontFamily="IBM Plex Mono, monospace"
                                    >
                                        152 MM FLUSH
                                    </text>
                                </svg>

                                <div className="flex-1 space-y-2.5">
                                    <p className="text-xs text-[var(--text-on-dark-muted)] leading-relaxed">
                                        Slide to operate the single steel linkage bar connecting all
                                        drawers simultaneously.
                                    </p>
                                    <label htmlFor="design-tilt-slider" className="visually-hidden">
                                        Adjust compartment tilt angle
                                    </label>
                                    <input
                                        id="design-tilt-slider"
                                        type="range"
                                        min={0}
                                        max={42}
                                        value={tiltDeg}
                                        onChange={(e) => setTiltDeg(Number(e.target.value))}
                                        style={
                                            {
                                                '--attr-min': 0,
                                                '--attr-max': 42,
                                                '--control-value': tiltDeg,
                                            } as React.CSSProperties
                                        }
                                        className="studio-range"
                                    />
                                    <div className="flex items-center justify-between font-mono-tech text-[10px] text-[var(--mm-metallic)]">
                                        <span>0° Closed</span>
                                        <span className="text-[var(--mm-copper-light)]">
                                            {Math.round(152 + tiltRatio * 212)} mm open depth
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/about"
                            className="mm-link-underline text-[#FAFAF8] hover:text-[var(--mm-copper-light)]"
                        >
                            <span>Read Our 5-Stage Mumbai Workshop Process</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </aside>
                </div>
            </div>
        </RevealSection>
    );
};
