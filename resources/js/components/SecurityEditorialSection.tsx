import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

interface SecurityCallout {
    id: string;
    number: string;
    label: string;
    spec: string;
    detail: string;
    /** Exact pixel coordinates measured on 1440x810 frame-215.webp */
    anchor: [number, number];
    elbow: [number, number];
    end: [number, number];
    textX: number;
    textY: number;
    textAnchor: 'start' | 'end';
    pathLen: number;
}

const SECURITY_ANNOTATIONS: SecurityCallout[] = [
    {
        id: 'cylinder',
        number: '01',
        label: 'CHROME CAM LOCK CYLINDER',
        spec: 'Flush-Mounted Barrel',
        detail: 'Seated cleanly inside the upper folded steel channel. Turning the key rotates an internal steel cam that secures the linked opening mechanism across all shelves.',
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
        spec: 'Supplied Per Lock',
        detail: 'Two durable keys are supplied with every single-lock cabinet (four keys across the two independent lock zones of the 5-shelf Family Tower).',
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
        spec: 'Continuous Airflow When Locked',
        detail: 'Even while the cabinet stays locked in a shared outer hallway, dual laser-cut front X vents and matching side vents allow footwear to dry and breathe naturally.',
        anchor: [1206, 616],
        elbow: [1124, 515],
        end: [810, 515],
        textX: 810,
        textY: 501,
        textAnchor: 'start',
        pathLen: 460,
    },
];

/**
 * Redesigned Security Showcase ("Safe in shared hallways."):
 * - Warm deep charcoal architectural background with zero generic blurred circular spotlight
 * - Coordinate-locked 1440x810 macro lock photography + interactive industrial SVG callouts
 * - Honest, grounded corridor security details without exaggerated theft guarantees
 */
export const SecurityEditorialSection: React.FC = () => {
    const { reducedMotion } = useMotionContext();
    const stageRef = useRef<HTMLDivElement | null>(null);
    const inView = useInView(stageRef, { once: true, amount: 0.25 });

    const [activeId, setActiveId] = useState<string>('cylinder');
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const highlightedId = hoveredId ?? activeId;
    const selected =
        SECURITY_ANNOTATIONS.find((c) => c.id === highlightedId) ?? SECURITY_ANNOTATIONS[0];

    return (
        <RevealSection
            id="security-showcase"
            ariaLabelledby="security-showcase-heading"
            navTheme="dark"
            className="bg-[#181A1C] text-[var(--text-on-dark)] py-20 lg:py-28 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-dark-subtle)]"
        >
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    {/* Left 5 Columns: Editorial Typography & Honest Lock Architecture */}
                    <div className="lg:col-span-5 space-y-6">
                        <span className="editorial-kicker text-[var(--accent-warm)]">
                            02 · Corridor Security
                        </span>

                        <h2
                            id="security-showcase-heading"
                            className="font-display text-4xl sm:text-5xl lg:text-[3.45rem] leading-[1.03] text-[#F7F5F0]"
                            style={{ maxWidth: '12ch' }}
                        >
                            <span className="text-[var(--accent-warm)]">Safe</span> in Shared
                            Hallways.
                        </h2>

                        <p className="text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed max-w-[44ch]">
                            In Indian apartment buildings, shoe cabinets frequently sit just outside
                            the main entrance door. A flush central chrome cam lock keeps everyday
                            footwear enclosed, orderly, and protected from casual tampering or
                            curious toddlers.
                        </p>

                        <div className="space-y-3 pt-2">
                            <div className="p-4 rounded-sm bg-[#212428] border border-[var(--border-dark-subtle)] flex items-start gap-3.5">
                                <KeyRound
                                    className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-1"
                                    aria-hidden="true"
                                />
                                <div>
                                    <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                                        2, 3 &amp; 4-Shelf Models
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#E4E1DA] mt-1 leading-relaxed">
                                        One central chrome cam lock deadbolts the synchronized
                                        linkage bar across every shelf in a single turn. Twin keys
                                        included.
                                    </p>
                                </div>
                            </div>

                            <div className="p-4 rounded-sm bg-[#212428] border border-[var(--border-dark-subtle)] flex items-start gap-3.5">
                                <ShieldCheck
                                    className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-1"
                                    aria-hidden="true"
                                />
                                <div>
                                    <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                                        5-Shelf Family Tower
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#E4E1DA] mt-1 leading-relaxed">
                                        Dual independent cam locks split upper (Shelves 1–2) and
                                        lower (Shelves 3–5) compartments so loaded drawers stay easy
                                        to open. Four keys supplied.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right 7 Columns: Coordinate-Locked 1440x810 Macro Photography + Interactive SVG */}
                    <div className="lg:col-span-7 space-y-4">
                        <div
                            ref={stageRef}
                            data-testid="security-blueprint-stage"
                            className="relative w-full aspect-[16/9] rounded-sm overflow-hidden border border-[var(--border-dark-subtle)] bg-[#23272A]"
                        >
                            <img
                                src="/assets/sequence/desktop/frame-215.webp"
                                alt="Close-up photograph of the Metal Magic central chrome cam lock, twin keys, matte charcoal powder-coated steel, and laser-cut X louvers"
                                width={1440}
                                height={810}
                                loading="lazy"
                                className="w-full h-full object-cover select-none"
                            />

                            {/* DESKTOP: Shared 1440x810 SVG Overlay */}
                            <svg
                                viewBox="0 0 1440 810"
                                preserveAspectRatio="xMidYMid meet"
                                role="img"
                                aria-label="Interactive security annotations mapped to chrome cam lock, twin keys, and laser-cut louvers"
                                className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
                            >
                                {SECURITY_ANNOTATIONS.map((item, idx) => {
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
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r="24"
                                                fill="transparent"
                                                data-security-anchor={item.id}
                                            />
                                            <rect
                                                x={hitRectX}
                                                y={item.textY - 26}
                                                width="390"
                                                height="46"
                                                fill="transparent"
                                                data-security-label={item.id}
                                            />
                                            <motion.path
                                                d={d}
                                                fill="none"
                                                stroke={
                                                    isActive
                                                        ? '#D08A5E'
                                                        : 'rgba(247, 245, 240, 0.56)'
                                                }
                                                strokeWidth={isActive ? 1.8 : 1.2}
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
                                                stroke="rgba(208, 138, 94, 0.45)"
                                                strokeWidth="1.2"
                                            />
                                            <circle
                                                cx={item.anchor[0]}
                                                cy={item.anchor[1]}
                                                r={isActive ? 5.2 : 4.2}
                                                fill="#D08A5E"
                                                stroke="#181A1C"
                                                strokeWidth="1.5"
                                            />

                                            <motion.g
                                                initial={reducedMotion ? false : { opacity: 0 }}
                                                animate={{ opacity: drawn ? 1 : 0 }}
                                                transition={{
                                                    duration: 0.45,
                                                    delay: 0.35 + idx * 0.09,
                                                    ease: SECTION_EASE,
                                                }}
                                            >
                                                <text
                                                    x={item.textX}
                                                    y={item.textY}
                                                    textAnchor={item.textAnchor}
                                                    fontFamily="IBM Plex Mono, monospace"
                                                    fontSize="14.5"
                                                    fontWeight="500"
                                                    letterSpacing="1.6"
                                                    fill={isActive ? '#D08A5E' : '#F7F5F0'}
                                                >
                                                    {item.number} · {item.label}
                                                </text>
                                            </motion.g>
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* MOBILE (< 768px): Exact Percentage-Locked Touch Hotspots */}
                            <div className="md:hidden absolute inset-0">
                                {SECURITY_ANNOTATIONS.map((item) => {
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
                                            className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono-tech text-[10px] font-semibold flex items-center justify-center border transition-transform cursor-pointer ${
                                                isActive
                                                    ? 'bg-[var(--accent)] text-white border-white scale-115 shadow-md z-10'
                                                    : 'bg-[#181A1C]/90 text-[#F7F5F0] border-white/80'
                                            }`}
                                        >
                                            {Number(item.number)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Interactive Callout Caption Bar */}
                        <div
                            aria-live="polite"
                            className="p-5 rounded-sm bg-[#212428] border border-[var(--border-dark-subtle)] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                        >
                            <div className="space-y-1.5">
                                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                                    {selected.number} · {selected.label} · {selected.spec}
                                </div>
                                <p className="text-sm text-[#E4E1DA] leading-relaxed">
                                    {selected.detail}
                                </p>
                            </div>
                            <div className="flex sm:flex-col gap-1.5 shrink-0">
                                {SECURITY_ANNOTATIONS.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveId(item.id)}
                                        aria-pressed={item.id === activeId}
                                        className={`px-2.5 py-1 rounded-sm font-mono-tech text-[10px] uppercase tracking-[0.1em] border cursor-pointer transition-colors ${
                                            item.id === activeId
                                                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                                                : 'bg-transparent text-[var(--text-on-dark-muted)] border-[var(--border-dark-subtle)] hover:text-white'
                                        }`}
                                    >
                                        {item.number}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
