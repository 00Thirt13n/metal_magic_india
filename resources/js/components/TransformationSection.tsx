import React, { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { RevealSection } from '@/components/RevealSection';

interface TransformationSectionProps {
    beforeImage: string;
    afterImage: string;
}

const TRANSFORMATION_METRICS = [
    { value: '0 sq ft', label: 'Floor Used' },
    { value: '152 mm', label: 'Wall Depth' },
    { value: '9 Pairs', label: 'Up to UK 11' },
    { value: '20 Min', label: 'Flush Mount' },
];

export const TransformationSection: React.FC<TransformationSectionProps> = ({
    beforeImage,
    afterImage,
}) => {
    const [splitPct, setSplitPct] = useState<number>(52);
    const [dragging, setDragging] = useState<boolean>(false);
    const frameRef = useRef<HTMLDivElement | null>(null);

    const updateSplitFromClientX = useCallback((clientX: number) => {
        const el = frameRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
        setSplitPct(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
    }, []);

    return (
        <RevealSection
            id="the-transformation"
            ariaLabelledby="transformation-heading"
            navTheme="dark"
            className="bg-[#191B1B] text-[#FAFAF8] mm-section border-t border-[var(--border-dark-subtle)] mm-dark-surface-grain"
        >
            <div className="mm-container">
                {/* Clean Minimal Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                    <div className="space-y-3">
                        <span className="editorial-kicker-dark">02 · Before &amp; After</span>
                        <h2 id="transformation-heading" className="type-editorial text-[#FAFAF8]">
                            Six Inches of Steel.{' '}
                            <span className="italic font-normal text-[#E49A74]">
                                Floor Reclaimed.
                            </span>
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div
                            role="group"
                            aria-label="Comparison view presets"
                            className="inline-flex items-center gap-1.5 bg-[#252727] p-1 rounded-[2px] border border-white/20"
                        >
                            {[
                                { label: 'Before', pct: 88 },
                                { label: 'Split', pct: 50 },
                                { label: 'After', pct: 12 },
                            ].map((preset) => {
                                const active = Math.abs(splitPct - preset.pct) < 10;
                                return (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => setSplitPct(preset.pct)}
                                        aria-pressed={active}
                                        className={`px-3.5 py-1.5 rounded-[2px] font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                            active
                                                ? 'bg-[#B9653D] text-[#FAFAF8]'
                                                : 'text-[#E6E5E0] hover:text-white'
                                        }`}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Interactive Before / After Slider */}
                <div
                    ref={frameRef}
                    data-testid="before-after-stage"
                    onPointerDown={(e) => {
                        setDragging(true);
                        e.currentTarget.setPointerCapture?.(e.pointerId);
                        updateSplitFromClientX(e.clientX);
                    }}
                    onPointerMove={(e) => {
                        if (!dragging) return;
                        updateSplitFromClientX(e.clientX);
                    }}
                    onPointerUp={() => setDragging(false)}
                    onPointerCancel={() => setDragging(false)}
                    className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[640px] rounded-[2px] overflow-hidden border border-white/25 bg-[#252727] select-none touch-pan-y cursor-ew-resize"
                >
                    <img
                        src={afterImage}
                        alt="After installing Metal Magic 3-shelf wall-mounted steel shoe cabinet"
                        width={1600}
                        height={900}
                        loading="lazy"
                        draggable={false}
                        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                    />

                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            clipPath: `inset(0 ${(100 - splitPct).toFixed(2)}% 0 0)`,
                        }}
                    >
                        <img
                            src={beforeImage}
                            alt="Before Metal Magic: everyday shoes scattered across the foyer floor"
                            width={1600}
                            height={900}
                            loading="lazy"
                            draggable={false}
                            className="w-full h-full object-cover object-center"
                        />
                    </div>

                    <div className="pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-5 z-10 chip bg-[#191B1B]/90 text-[#FAFAF8] border border-white/20">
                        Before
                    </div>
                    <div className="pointer-events-none absolute top-3 right-3 sm:top-5 sm:right-5 z-10 chip bg-[#B9653D] text-[#FAFAF8]">
                        After · 152 mm
                    </div>

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#FAFAF8] shadow-[0_0_24px_rgba(0,0,0,0.65)]"
                        style={{ left: `${splitPct}%`, transform: 'translateX(-50%)' }}
                    >
                        <div
                            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#191B1B] border-2 border-[#FAFAF8] text-[#FAFAF8] flex items-center justify-center shadow-2xl transition-transform duration-150 ${
                                dragging ? 'scale-110 border-[#E49A74]' : ''
                            }`}
                        >
                            <MoveHorizontal className="w-5 h-5" />
                        </div>
                    </div>

                    <input
                        type="range"
                        min={4}
                        max={96}
                        step={1}
                        value={Math.round(splitPct)}
                        aria-label="Compare before cluttered entryway and after Metal Magic installation"
                        aria-valuetext={`${Math.round(splitPct)} percent before, ${100 - Math.round(splitPct)} percent after`}
                        onChange={(e) => setSplitPct(Number(e.target.value))}
                        className="compare-range-input"
                    />
                </div>

                {/* Compact Metrics Strip */}
                <dl className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-7 border-t border-[var(--border-dark-subtle)]">
                    {TRANSFORMATION_METRICS.map((metric) => (
                        <div key={metric.label} className="space-y-1">
                            <dd className="font-display text-3xl sm:text-4xl font-medium text-[#FAFAF8] leading-none">
                                {metric.value}
                            </dd>
                            <dt className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#E49A74] pt-1">
                                {metric.label}
                            </dt>
                        </div>
                    ))}
                </dl>
            </div>
        </RevealSection>
    );
};
