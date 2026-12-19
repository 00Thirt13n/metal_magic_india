import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, RotateCcw, Unlock } from 'lucide-react';
import { MotionReveal, RevealSection, SECTION_EASE } from '@/components/RevealSection';
import { LouverIcon } from '@/components/LouverMotif';
import { useMotionContext } from '@/components/LenisProvider';

interface MechanicalProofSectionProps {
    studioOpenImage: string;
}

export const MechanicalProofSection: React.FC<MechanicalProofSectionProps> = ({
    studioOpenImage,
}) => {
    const { reducedMotion } = useMotionContext();

    const [progress, setProgress] = useState<number>(reducedMotion ? 1 : 0);
    const [completed, setCompleted] = useState<boolean>(reducedMotion);
    const [revealedReadouts, setRevealedReadouts] = useState<number>(reducedMotion ? 3 : 0);
    const [holding, setHolding] = useState<boolean>(false);
    const [clickPulse, setClickPulse] = useState<boolean>(false);

    const holdingRef = useRef<boolean>(false);
    const completedRef = useRef<boolean>(reducedMotion);
    const progressRef = useRef<number>(reducedMotion ? 1 : 0);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);

    // Bidirectional prefers-reduced-motion sync
    useEffect(() => {
        if (reducedMotion) {
            if (rafRef.current !== null) {
                cancelAnimationFrame(rafRef.current);
                rafRef.current = null;
            }
            holdingRef.current = false;
            completedRef.current = true;
            progressRef.current = 1;
            setHolding(false);
            setProgress(1);
            setCompleted(true);
            setRevealedReadouts(3);
            setClickPulse(false);
        } else {
            completedRef.current = false;
            progressRef.current = 0;
            setCompleted(false);
            setProgress(0);
            setRevealedReadouts(0);
            setClickPulse(false);
        }
    }, [reducedMotion]);

    useEffect(() => {
        if (reducedMotion) {
            setRevealedReadouts(3);
            return;
        }
        if (!completed) {
            setRevealedReadouts(0);
            return;
        }

        setClickPulse(true);
        const tPulse = window.setTimeout(() => setClickPulse(false), 360);
        const t1 = window.setTimeout(() => setRevealedReadouts(1), 80);
        const t2 = window.setTimeout(() => setRevealedReadouts(2), 260);
        const t3 = window.setTimeout(() => setRevealedReadouts(3), 460);

        return () => {
            window.clearTimeout(tPulse);
            window.clearTimeout(t1);
            window.clearTimeout(t2);
            window.clearTimeout(t3);
        };
    }, [completed, reducedMotion]);

    const runStep = useCallback((now: number) => {
        const dt = Math.min(80, now - (lastTimeRef.current || now));
        lastTimeRef.current = now;

        if (holdingRef.current && !completedRef.current) {
            progressRef.current = Math.min(1, progressRef.current + dt / 1050);
            setProgress(progressRef.current);

            if (progressRef.current >= 1) {
                completedRef.current = true;
                holdingRef.current = false;
                setHolding(false);
                setCompleted(true);
                rafRef.current = null;
                lastTimeRef.current = 0;
                return;
            }

            rafRef.current = requestAnimationFrame(runStep);
            return;
        }

        if (!holdingRef.current && !completedRef.current) {
            const decay = 1 - Math.pow(1 - 0.14, dt / 16.667);
            progressRef.current = progressRef.current * (1 - decay) - 0.002 * (dt / 16.667);

            if (progressRef.current <= 0.002) {
                progressRef.current = 0;
                setProgress(0);
                rafRef.current = null;
                lastTimeRef.current = 0;
                return;
            }

            setProgress(progressRef.current);
            rafRef.current = requestAnimationFrame(runStep);
            return;
        }

        rafRef.current = null;
        lastTimeRef.current = 0;
    }, []);

    const startHold = useCallback(() => {
        if (reducedMotion || completedRef.current) return;
        holdingRef.current = true;
        setHolding(true);
        lastTimeRef.current = performance.now();
        if (rafRef.current === null) {
            rafRef.current = requestAnimationFrame(runStep);
        }
    }, [reducedMotion, runStep]);

    const endHold = useCallback(() => {
        if (reducedMotion || completedRef.current) return;
        holdingRef.current = false;
        setHolding(false);
        if (progressRef.current > 0 && rafRef.current === null) {
            lastTimeRef.current = performance.now();
            rafRef.current = requestAnimationFrame(runStep);
        }
    }, [reducedMotion, runStep]);

    const handleReset = useCallback(() => {
        if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        holdingRef.current = false;
        completedRef.current = false;
        progressRef.current = 0;
        setHolding(false);
        setCompleted(false);
        setRevealedReadouts(0);
        setProgress(0);
    }, []);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = Number(e.target.value) / 100;
        if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        progressRef.current = val;
        setProgress(val);
        if (val >= 0.99) {
            completedRef.current = true;
            setCompleted(true);
        } else {
            completedRef.current = false;
            setCompleted(false);
        }
    };

    const handleSliderRelease = () => {
        if (!completedRef.current && progressRef.current > 0 && !reducedMotion) {
            holdingRef.current = false;
            lastTimeRef.current = performance.now();
            if (rafRef.current === null) {
                rafRef.current = requestAnimationFrame(runStep);
            }
        }
    };

    useEffect(() => {
        return () => {
            if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    const tiltDeg = progress * 42;
    const linkageDropY = progress * 18;

    const readouts = [
        {
            index: 1,
            metric: '6 to 15 Pairs Stored',
            detail: 'Angled steel tray pockets fit men’s UK 11 sneakers, formal shoes, and everyday flats.',
        },
        {
            index: 2,
            metric: '152 mm Wall Projection',
            detail: 'Flush six-inch steel profile clears standard apartment entrance doors without obstruction.',
        },
        {
            index: 3,
            metric: '360 deg Cross-Ventilation',
            detail: 'Laser-cut X louvers on front panels and side frames vent damp monsoon air naturally.',
        },
    ];

    return (
        <RevealSection
            id="mechanical-proof"
            ariaLabelledby="mechanical-proof-heading"
            navTheme="white"
            className="bg-[var(--surface)] text-[var(--text-primary)] py-16 lg:py-24 px-4 sm:px-8 lg:px-12 border-t border-[var(--border-subtle)]"
        >
            <div className="max-w-7xl mx-auto">
                {/* Deep Graphite Architectural Mechanical Test Bench */}
                <div className="rounded-sm bg-[var(--canvas-dark)] text-[var(--text-on-dark)] p-6 sm:p-10 lg:p-12 border border-[var(--border-dark-subtle)]">
                    <MotionReveal
                        direction="up"
                        className="mb-10 flex flex-wrap items-end justify-between gap-6"
                    >
                        <div>
                            <div className="inline-flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[var(--accent-warm)]">
                                <LouverIcon size={20} />
                                <span>03 · Synchronized Pivot Bench · Interactive Test</span>
                            </div>
                            <h2
                                id="mechanical-proof-heading"
                                className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] mt-3 text-white leading-tight"
                            >
                                Test the Linked Steel Tilt Action.
                            </h2>
                        </div>
                        <p className="text-sm sm:text-base text-[var(--text-on-dark-muted)] max-w-[42ch]">
                            One internal steel linkage bar connects every shelf. Press and hold to
                            inspect the 42-degree synchronized tilt stroke from flush closed to open.
                        </p>
                    </MotionReveal>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                        {/* Left 7 cols: Studio Open Photo + Graphite Technical Cross-Section */}
                        <MotionReveal
                            direction="left"
                            delay={0.08}
                            className="lg:col-span-7 rounded-sm border border-[var(--border-dark-subtle)] bg-[var(--panel-dark)] overflow-hidden flex flex-col"
                        >
                            <div className="px-5 py-3.5 border-b border-[var(--border-dark-subtle)] flex flex-wrap items-center justify-between gap-3">
                                <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--text-on-dark-muted)]">
                                    Linked Pivot Telemetry
                                </span>
                                <div className="flex items-center gap-3 font-mono-tech text-xs">
                                    <span
                                        className="px-2.5 py-1 rounded-sm font-medium"
                                        style={{
                                            backgroundColor: completed
                                                ? 'var(--accent)'
                                                : 'rgba(247, 245, 240, 0.08)',
                                            color: '#FFFFFF',
                                        }}
                                    >
                                        TILT: {tiltDeg.toFixed(1)}° / 42.0°
                                    </span>
                                    <span className="text-[var(--text-on-dark-muted)]">152 MM</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                                <div className="sm:col-span-7 relative bg-white min-h-[260px] flex items-center justify-center overflow-hidden">
                                    <img
                                        src={studioOpenImage}
                                        alt="Studio photograph of Metal Magic 3-shelf cabinet with all three tilt-out drawers open holding nine pairs of shoes"
                                        width={1600}
                                        height={900}
                                        loading="lazy"
                                        className="w-full h-full object-cover object-right transition-transform duration-200"
                                        style={{
                                            transform: `scale(${1 + progress * 0.04})`,
                                        }}
                                    />
                                    <span className="absolute bottom-3 left-3 chip bg-[var(--canvas-dark)]/90 text-[var(--text-on-dark)] border border-white/15">
                                        9 Pairs · 3 Linked Tiers
                                    </span>
                                </div>

                                <div className="sm:col-span-5 p-5 flex flex-col justify-between bg-[#1A1D20] border-t sm:border-t-0 sm:border-l border-[var(--border-dark-subtle)]">
                                    <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-on-dark-muted)]">
                                        Side Cross-Section (mm)
                                    </div>

                                    <svg
                                        viewBox="0 0 220 310"
                                        role="img"
                                        aria-label={`Side profile mechanical linkage diagram tilted to ${tiltDeg.toFixed(0)} degrees`}
                                        className="w-full max-w-[210px] mx-auto my-2"
                                    >
                                        <line
                                            x1="36"
                                            y1="16"
                                            x2="36"
                                            y2="288"
                                            stroke="rgba(247,245,240,0.28)"
                                            strokeWidth="1.5"
                                            strokeDasharray="4 4"
                                        />
                                        <text
                                            x="10"
                                            y="156"
                                            fill="#B6B9BC"
                                            fontSize="8.5"
                                            fontFamily="JetBrains Mono, monospace"
                                            transform="rotate(-90 10 156)"
                                        >
                                            WALL MOUNT FLUSH
                                        </text>

                                        <rect
                                            x="40"
                                            y="24"
                                            width="56"
                                            height="248"
                                            rx="2"
                                            fill="#25292E"
                                            stroke="#F7F5F0"
                                            strokeWidth="1.6"
                                        />

                                        {/* Synchronized Linkage Rod in Burnished Copper */}
                                        <line
                                            x1="82"
                                            y1={46 + linkageDropY}
                                            x2="82"
                                            y2={236 + linkageDropY}
                                            stroke="#C97D4E"
                                            strokeWidth="2.8"
                                            strokeLinecap="round"
                                        />

                                        {[74, 154, 234].map((pivotY, i) => (
                                            <g
                                                key={pivotY}
                                                transform={`rotate(${tiltDeg} 92 ${pivotY})`}
                                            >
                                                <path
                                                    d={`M 48 ${pivotY - 48} L 92 ${pivotY - 52} L 92 ${pivotY} L 54 ${pivotY} Z`}
                                                    fill="rgba(247, 245, 240, 0.14)"
                                                    stroke="#E6E3DC"
                                                    strokeWidth="1.4"
                                                />
                                                <line
                                                    x1="94"
                                                    y1={pivotY - 54}
                                                    x2="94"
                                                    y2={pivotY + 2}
                                                    stroke="#F7F5F0"
                                                    strokeWidth="2.8"
                                                    strokeLinecap="round"
                                                />
                                                <circle cx="92" cy={pivotY} r="3.6" fill="#C97D4E" />
                                                <path
                                                    d={`M 58 ${pivotY - 8} L 82 ${pivotY - 40} L 87 ${pivotY - 36} L 67 ${pivotY - 6} Z`}
                                                    fill="rgba(201, 125, 78, 0.55)"
                                                />
                                                {i === 0 && (
                                                    <circle
                                                        cx="94"
                                                        cy={pivotY - 46}
                                                        r="4.2"
                                                        fill={completed ? '#C97D4E' : '#F7F5F0'}
                                                        stroke="#16181A"
                                                        strokeWidth="1.2"
                                                    />
                                                )}
                                            </g>
                                        ))}

                                        <line x1="40" y1="286" x2="96" y2="286" stroke="#C97D4E" strokeWidth="1.5" />
                                        <line x1="40" y1="281" x2="40" y2="291" stroke="#C97D4E" strokeWidth="1.5" />
                                        <line x1="96" y1="281" x2="96" y2="291" stroke="#C97D4E" strokeWidth="1.5" />
                                        <text
                                            x="44"
                                            y="302"
                                            fill="#F7F5F0"
                                            fontSize="9.5"
                                            fontFamily="JetBrains Mono, monospace"
                                        >
                                            152 MM
                                        </text>
                                    </svg>

                                    <div className="flex items-center justify-between text-[11px] font-mono-tech text-[var(--text-on-dark-muted)]">
                                        <span>Floor gap: 180 mm</span>
                                        <span className="text-[var(--accent-warm)]">
                                            {completed ? 'LATCHED OPEN' : holding ? 'TILTING...' : 'FLUSH CLOSED'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </MotionReveal>

                        {/* Right 5 cols: Warm Ivory Interactive Control Console */}
                        <MotionReveal
                            direction="right"
                            delay={0.14}
                            className="lg:col-span-5 rounded-sm bg-[var(--surface)] text-[var(--text-primary)] p-6 sm:p-7 flex flex-col justify-between gap-6"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                                        Interactive Tilt Control
                                    </span>
                                    {completed && !reducedMotion && (
                                        <button
                                            type="button"
                                            onClick={handleReset}
                                            className="inline-flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-[0.08em] text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                                        >
                                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Reset</span>
                                        </button>
                                    )}
                                </div>

                                <div className="mt-5">
                                    <button
                                        type="button"
                                        id="tilt-hold-btn"
                                        onPointerDown={(e) => {
                                            e.currentTarget.setPointerCapture?.(e.pointerId);
                                            startHold();
                                        }}
                                        onPointerUp={endHold}
                                        onPointerCancel={endHold}
                                        onPointerLeave={() => {
                                            if (holdingRef.current) endHold();
                                        }}
                                        onKeyDown={(e) => {
                                            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                                                e.preventDefault();
                                                startHold();
                                            }
                                        }}
                                        onKeyUp={(e) => {
                                            if (e.key === ' ' || e.key === 'Enter') {
                                                e.preventDefault();
                                                endHold();
                                            }
                                        }}
                                        disabled={completed}
                                        className={`relative w-full overflow-hidden rounded-sm border py-4 px-5 font-sans-heading font-semibold text-sm sm:text-base text-white transition-transform duration-150 select-none cursor-pointer disabled:cursor-default ${
                                            clickPulse ? 'scale-[1.02]' : holding ? 'scale-[0.985]' : ''
                                        }`}
                                        style={{
                                            borderColor: completed
                                                ? 'var(--canvas-dark)'
                                                : 'var(--accent)',
                                            backgroundColor: '#16181A',
                                        }}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-0 origin-left pointer-events-none"
                                            style={{
                                                backgroundColor: completed
                                                    ? '#2B3137'
                                                    : 'var(--accent)',
                                                transform: `scaleX(${progress})`,
                                            }}
                                        />
                                        <span className="relative z-10 flex items-center justify-center gap-2.5">
                                            {completed ? (
                                                <>
                                                    <Unlock className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
                                                    <span>42° Tilt Stroke Verified</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
                                                    <span>
                                                        {holding
                                                            ? `Tilting Linked Trays · ${Math.round(progress * 100)}%`
                                                            : 'Press & Hold to Tilt & Test'}
                                                    </span>
                                                </>
                                            )}
                                        </span>
                                    </button>

                                    {!reducedMotion && (
                                        <div className="mt-4">
                                            <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)] mb-1.5">
                                                <label htmlFor="tilt-range-handle">
                                                    Or drag tilt handle
                                                </label>
                                                <span className="font-semibold text-[var(--text-primary)]">
                                                    {Math.round(progress * 100)}%
                                                </span>
                                            </div>
                                            <input
                                                id="tilt-range-handle"
                                                type="range"
                                                min={0}
                                                max={100}
                                                value={Math.round(progress * 100)}
                                                onChange={handleSliderChange}
                                                onPointerUp={handleSliderRelease}
                                                onKeyUp={handleSliderRelease}
                                                className="w-full accent-[var(--accent)] cursor-pointer"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3" aria-live="polite">
                                {readouts.map((item) => {
                                    const lit = revealedReadouts >= item.index;
                                    return (
                                        <motion.div
                                            key={item.index}
                                            data-readout-lit={lit ? 'true' : 'false'}
                                            animate={{
                                                opacity: lit ? 1 : 0.45,
                                                y: lit ? 0 : 4,
                                            }}
                                            transition={{ duration: 0.3, ease: SECTION_EASE }}
                                            className="rounded-sm border px-4 py-3.5"
                                            style={{
                                                borderColor: lit
                                                    ? 'var(--text-primary)'
                                                    : 'var(--border-subtle)',
                                                backgroundColor: lit
                                                    ? 'var(--canvas)'
                                                    : '#FFFFFF',
                                            }}
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <span
                                                    className="font-mono-tech text-[10.5px] font-semibold px-2 py-0.5 rounded-sm text-white"
                                                    style={{
                                                        backgroundColor: lit
                                                            ? 'var(--accent)'
                                                            : '#6C7278',
                                                    }}
                                                >
                                                    0{item.index}
                                                </span>
                                                <h4 className="font-sans-heading font-semibold text-sm text-[var(--text-primary)]">
                                                    {item.metric}
                                                </h4>
                                            </div>
                                            <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                                                {item.detail}
                                            </p>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </MotionReveal>
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
