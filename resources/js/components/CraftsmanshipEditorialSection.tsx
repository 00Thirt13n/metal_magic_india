import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Check, Minus, X } from 'lucide-react';
import { MotionReveal, RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface MacroCallout {
    id: string;
    number: string;
    label: string;
    spec: string;
    detail: string;
    /** Exact coordinates measured on 1440x810 frame-215.webp */
    anchor: [number, number];
    elbow: [number, number];
    end: [number, number];
    textX: number;
    textY: number;
    textAnchor: 'start' | 'end';
    pathLen: number;
}

const MACRO_ANNOTATIONS: MacroCallout[] = [
    {
        id: 'cylinder',
        number: '01',
        label: 'CHROME CAM LOCK CYLINDER',
        spec: 'Single Turn · Hallway Ready',
        detail: 'Flush cylinder locks all linked trays together (two lock zones on 5-shelf).',
        anchor: [764, 185],
        elbow: [860, 122],
        end: [1345, 122],
        textX: 1345,
        textY: 108,
        textAnchor: 'end',
        pathLen: 610,
    },
    {
        id: 'keys',
        number: '02',
        label: 'TWIN BRASS-NICKEL KEYS',
        spec: '2 Keys Per Lock · 4 On 5-Shelf',
        detail: 'Twin keys supplied with every lock for shared apartment passages.',
        anchor: [702, 385],
        elbow: [588, 324],
        end: [95, 324],
        textX: 95,
        textY: 310,
        textAnchor: 'start',
        pathLen: 635,
    },
    {
        id: 'louvers',
        number: '03',
        label: 'LASER-CUT X LOUVERS',
        spec: 'Front & Side Airflow',
        detail: 'Cross-ventilation channels keep monsoon footwear dry even when locked.',
        anchor: [1206, 616],
        elbow: [1124, 515],
        end: [810, 515],
        textX: 810,
        textY: 501,
        textAnchor: 'start',
        pathLen: 460,
    },
];

const METALLURGY_STAGES = [
    {
        step: '01',
        metric: '0.8 mm',
        title: 'CRCA Cold-Rolled Steel',
        body: 'Rigid folded mild steel—never thin scrap sheet.',
    },
    {
        step: '02',
        metric: '7-Tank',
        title: 'Zinc-Phosphate Bath',
        body: 'Anti-rust pre-treatment built for coastal humidity.',
    },
    {
        step: '03',
        metric: '200 °C',
        title: 'Oven-Baked Powder Coat',
        body: 'Hardened matte finish that resists scuffs and peeling.',
    },
    {
        step: '04',
        metric: 'Lockable',
        title: 'Steel Linkage & Cam Lock',
        body: 'Reinforced pivot bolts and flush chrome cylinder.',
    },
];

const MATERIAL_COMPARISON = [
    {
        title: 'Metal Magic Steel',
        tag: 'Mumbai Factory Direct',
        highlight: true,
        points: [
            { ok: true, text: '0.8 mm CRCA steel + 200 °C powder coat' },
            { ok: true, text: '152 mm wall-mounted · clear floor' },
            { ok: true, text: 'Front & side laser-cut X airflow' },
            { ok: true, text: 'Steel linkage + central cam lock' },
        ],
    },
    {
        title: 'Thin-Sheet Boxes',
        tag: 'Generic Resellers',
        highlight: false,
        points: [
            { ok: null, text: '0.4 mm sheet + spray paint bubbles' },
            { ok: null, text: 'Boxy 200 mm frames, sharp seams' },
            { ok: null, text: 'Tiny pinholes trap shoe odor' },
            { ok: null, text: 'Plastic pivot pegs fatigue fast' },
        ],
    },
    {
        title: 'Wooden Cabinets',
        tag: 'Particleboard / MDF',
        highlight: false,
        points: [
            { ok: false, text: 'Swells and warps in one monsoon' },
            { ok: false, text: '360 mm deep blocks narrow halls' },
            { ok: false, text: 'Sealed boxes breed damp mildew' },
            { ok: false, text: 'Floor base blocks daily mopping' },
        ],
    },
];

export const CraftsmanshipEditorialSection: React.FC = () => {
    const { reducedMotion } = useMotionContext();
    const stageRef = useRef<HTMLDivElement | null>(null);
    const inView = useInView(stageRef, { once: true, amount: 0.25 });

    const [activeId, setActiveId] = useState<string>('cylinder');
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const highlightedId = hoveredId ?? activeId;
    const selected =
        MACRO_ANNOTATIONS.find((c) => c.id === highlightedId) ?? MACRO_ANNOTATIONS[0];

    return (
        <RevealSection
            id="craftsmanship-editorial"
            ariaLabelledby="craftsmanship-heading"
            navTheme="ivory"
            deferred
            className="bg-[#F3F0E9] text-[#191B1B] mm-section border-t border-[var(--border-subtle)]"
        >
            <div className="mm-container">
                {/* Minimal Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12">
                    <div className="space-y-3">
                        <span className="editorial-kicker">05 · Craftsmanship</span>
                        <h2 id="craftsmanship-heading" className="type-statement text-[#141616]">
                            Built for Ten Monsoons,{' '}
                            <span className="italic font-normal text-[#8F4524]">Not One.</span>
                        </h2>
                    </div>

                    <p className="text-sm sm:text-base text-[#2B2E2D] max-w-[38ch] leading-snug">
                        Fabricated in coastal Mumbai to outlast humidity without warping or rusting.
                    </p>
                </div>

                {/* High-Contrast Dark & Light Magazine Spread */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-[2px] overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-editorial)]">
                    {/* Left 7 Columns: Macro Hardware Photography + Coordinate-Locked SVG Callouts */}
                    <div className="lg:col-span-7 bg-[#191B1B] flex flex-col">
                        <div
                            ref={stageRef}
                            data-testid="security-blueprint-stage"
                            className="relative w-full aspect-[16/9] bg-[#191B1B] overflow-hidden"
                        >
                            <img
                                src="/assets/sequence/desktop/frame-215.webp"
                                alt="Macro photograph of Metal Magic flush chrome cam lock, twin brass-nickel keys, matte charcoal oven-baked powder coat, and laser-cut X louvers"
                                width={1440}
                                height={810}
                                loading="lazy"
                                className="w-full h-full object-cover select-none"
                            />

                            {/* DESKTOP: Shared 1440x810 Coordinate-Locked Copper Leader Lines */}
                            <svg
                                viewBox="0 0 1440 810"
                                preserveAspectRatio="xMidYMid meet"
                                role="img"
                                aria-label="Interactive craftsmanship annotations mapped to chrome cam lock, keys, and laser-cut X louvers"
                                className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
                            >
                                {MACRO_ANNOTATIONS.map((item, idx) => {
                                    const isActive = item.id === highlightedId;
                                    const d = `M ${item.anchor[0]} ${item.anchor[1]} L ${item.elbow[0]} ${item.elbow[1]} L ${item.end[0]} ${item.end[1]}`;
                                    const drawn = reducedMotion || inView;
                                    const hitRectX =
                                        item.textAnchor === 'end' ? item.textX - 380 : item.textX - 8;

                                    return (
                                        <g
                                            key={item.id}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`${item.label}: ${item.spec}`}
                                            aria-pressed={item.id === activeId}
                                            data-security-callout={item.id}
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
                                            <path d={d} fill="none" stroke="transparent" strokeWidth="24" />
                                            <circle cx={item.anchor[0]} cy={item.anchor[1]} r="24" fill="transparent" />
                                            <rect
                                                x={hitRectX}
                                                y={item.textY - 26}
                                                width="390"
                                                height="46"
                                                fill="transparent"
                                            />
                                            <motion.path
                                                d={d}
                                                fill="none"
                                                stroke={
                                                    isActive
                                                        ? '#D38660'
                                                        : 'rgba(250, 250, 248, 0.56)'
                                                }
                                                strokeWidth={isActive ? 1.85 : 1.2}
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
                                                    duration: 0.7,
                                                    delay: idx * 0.1,
                                                    ease: SECTION_EASE,
                                                }}
                                            />
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 13 : 8}
                                                fill="none"
                                                stroke="rgba(211, 134, 96, 0.5)"
                                                strokeWidth="1.2"
                                            />
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 5.2 : 4.2}
                                                fill="#D38660"
                                                stroke="#191B1B"
                                                strokeWidth="1.5"
                                            />
                                            <motion.text
                                                x={item.textX}
                                                y={item.textY}
                                                textAnchor={item.textAnchor}
                                                fontFamily="IBM Plex Mono, monospace"
                                                fontSize="14"
                                                fontWeight="500"
                                                letterSpacing="1.6"
                                                fill={isActive ? '#D38660' : '#FAFAF8'}
                                                initial={reducedMotion ? false : { opacity: 0 }}
                                                animate={{ opacity: drawn ? 1 : 0 }}
                                                transition={{
                                                    duration: 0.45,
                                                    delay: 0.3 + idx * 0.08,
                                                    ease: SECTION_EASE,
                                                }}
                                            >
                                                {item.number} · {item.label}
                                            </motion.text>
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* MOBILE: Percentage-Locked Numbered Touch Hotspots */}
                            <div className="md:hidden absolute inset-0">
                                {MACRO_ANNOTATIONS.map((item) => {
                                    const isActive = item.id === activeId;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setActiveId(item.id)}
                                            aria-label={`Inspect ${item.label}`}
                                            aria-pressed={isActive}
                                            style={{
                                                left: `${(item.anchor[0] / 1440) * 100}%`,
                                                top: `${(item.anchor[1] / 810) * 100}%`,
                                            }}
                                            className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono-tech text-[10px] font-semibold flex items-center justify-center border cursor-pointer transition-transform ${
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

                        {/* Macro Caption Interactive Strip + Verified Process Ledger */}
                        <div
                            aria-live="polite"
                            className="flex-1 flex flex-col justify-between p-6 sm:p-7 bg-[#191B1B] border-t border-[var(--border-dark-subtle)] gap-6"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div className="space-y-1.5">
                                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                                        {selected.number} · {selected.label} · {selected.spec}
                                    </div>
                                    <p className="text-sm text-[var(--text-on-dark-secondary)] leading-relaxed max-w-[54ch]">
                                        {selected.detail}
                                    </p>
                                </div>
                                <div className="flex sm:flex-col gap-1.5 shrink-0">
                                    {MACRO_ANNOTATIONS.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setActiveId(item.id)}
                                            aria-pressed={item.id === activeId}
                                            className={`px-3 py-1 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.12em] border cursor-pointer transition-colors ${
                                                item.id === activeId
                                                    ? 'bg-[#B9653D] text-[#FAFAF8] border-[#B9653D]'
                                                    : 'bg-transparent text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                            }`}
                                        >
                                            {item.number}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <dl className="grid grid-cols-3 gap-4 pt-5 border-t border-[var(--border-dark-subtle)]">
                                <div>
                                    <dt className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                        Steel Sheet
                                    </dt>
                                    <dd className="font-mono-tech text-xs sm:text-sm font-medium text-[#FAFAF8] mt-1">
                                        0.8 mm CRCA
                                    </dd>
                                </div>
                                <div>
                                    <dt className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                        Pre-Treatment
                                    </dt>
                                    <dd className="font-mono-tech text-xs sm:text-sm font-medium text-[#FAFAF8] mt-1">
                                        7-Tank Zinc
                                    </dd>
                                </div>
                                <div>
                                    <dt className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                        Oven Bake
                                    </dt>
                                    <dd className="font-mono-tech text-xs sm:text-sm font-medium text-[var(--mm-copper-light)] mt-1">
                                        200 °C Cured
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {/* Right 5 Columns: Architectural 4-Stage Metallurgy Ledger */}
                    <div className="lg:col-span-5 bg-[#FAFAF8] p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)]">
                        <div className="space-y-1">
                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#964D2B]">
                                Sakinaka Steel Metallurgy
                            </span>
                            <h3 className="font-display text-3xl font-medium text-[#191B1B]">
                                Four Disciplined Layers of Longevity.
                            </h3>
                        </div>

                        <ol className="divide-y divide-[var(--border-subtle)] list-none m-0 p-0">
                            {METALLURGY_STAGES.map((stage) => (
                                <li key={stage.step} className="py-4.5 first:pt-2 last:pb-2">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#964D2B]">
                                            Stage {stage.step}
                                        </span>
                                        <span className="font-mono-tech text-[10.5px] text-[#6C706E]">
                                            {stage.metric}
                                        </span>
                                    </div>
                                    <h4 className="font-sans-heading font-semibold text-sm sm:text-[0.95rem] text-[#191B1B]">
                                        {stage.title}
                                    </h4>
                                    <p className="mt-1 text-sm text-[#2B2E2D] leading-snug">
                                        {stage.body}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>

                {/* Responsive Material Truth Comparison (Clean Cards — Zero Awkward Mobile Horizontal Scroll) */}
                <div className="mt-14 lg:mt-18 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
                    {MATERIAL_COMPARISON.map((col) => (
                        <div
                            key={col.title}
                            className={`rounded-[2px] p-6 sm:p-7 border ${
                                col.highlight
                                    ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                    : 'bg-[#FAFAF8] text-[#191B1B] border-[var(--border-subtle)]'
                            }`}
                        >
                            <span
                                className={`font-mono-tech text-[10px] uppercase tracking-[0.16em] block ${
                                    col.highlight ? 'text-[var(--mm-copper-light)]' : 'text-[#6C706E]'
                                }`}
                            >
                                {col.tag}
                            </span>
                            <h3 className="font-display text-2xl sm:text-[1.65rem] font-medium mt-1 pb-4 border-b border-current/12">
                                {col.title}
                            </h3>
                            <ul className="mt-5 space-y-3 list-none m-0 p-0">
                                {col.points.map((pt) => (
                                    <li key={pt.text} className="flex items-start gap-2.5 text-sm leading-relaxed">
                                        {pt.ok === true ? (
                                            <span className="w-4 h-4 rounded-[2px] bg-[#B9653D] text-[#FAFAF8] inline-flex items-center justify-center shrink-0 mt-0.5">
                                                <Check className="w-3 h-3" aria-hidden="true" />
                                            </span>
                                        ) : pt.ok === false ? (
                                            <X
                                                className="w-4 h-4 text-[#B9653D] shrink-0 mt-0.5"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Minus
                                                className="w-4 h-4 text-[#6C706E] shrink-0 mt-0.5"
                                                aria-hidden="true"
                                            />
                                        )}
                                        <span
                                            className={
                                                col.highlight
                                                    ? 'text-[#FAFAF8]'
                                                    : 'text-[#2B2E2D]'
                                            }
                                        >
                                            {pt.text}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </RevealSection>
    );
};
