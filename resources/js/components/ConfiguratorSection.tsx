import React, { Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Box,
    Check,
    Crosshair,
    Home,
    Layers,
    Maximize2,
    Minimize2,
    Plus,
    RotateCcw,
    Ruler,
    ShieldCheck,
    ShoppingBag,
    Wind,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import type { ProductFinish, ProductModel, SelectedConfig, WallType } from '@/types/metalmagic';
import type {
    StudioCameraView,
    StudioHotspotId,
    StudioMode,
} from '@/components/ThreeRackCanvas';
import { estimateFactoryPrice, formatInr } from '@/lib/sequenceEngine';
import { getProductMeta, getStudioPlateForSelection } from '@/lib/productMeta';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { MotionReveal, RevealSection } from '@/components/RevealSection';
import { useMotionContext } from '@/components/LenisProvider';

// Strictly lazy-loaded so ZERO Three.js bytes load above the fold!
const LazyThreeRackCanvas = React.lazy(() => import('@/components/ThreeRackCanvas'));

interface ConfiguratorSectionProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    config: SelectedConfig;
    onChangeConfig: (patch: Partial<SelectedConfig>) => void;
    onLockInAndQuote: () => void;
    /**
     * Product-detail usage: pin the studio to `config.modelId`, hide the
     * proportion picker and the spec-sheet link (the user is already on it).
     */
    lockModel?: boolean;
    kicker?: string;
    heading?: React.ReactNode;
}

function detectWebGLSupport(): boolean {
    if (typeof document === 'undefined') return false;
    try {
        const canvas = document.createElement('canvas');
        return Boolean(
            window.WebGLRenderingContext &&
                (canvas.getContext('webgl2') || canvas.getContext('webgl'))
        );
    } catch {
        return false;
    }
}

const STUDIO_MODES: Array<{ id: StudioMode; code: string; label: string; shortLabel: string }> = [
    { id: 'overview', code: '01', label: 'Overview', shortLabel: 'Overview' },
    { id: 'construction', code: '02', label: 'Exploded CAD', shortLabel: 'Exploded' },
    { id: 'compartments', code: '03', label: 'Tilt Action', shortLabel: 'Tilt 42°' },
    { id: 'materials', code: '04', label: 'Materials', shortLabel: 'Materials' },
    { id: 'home_fit', code: '05', label: 'Corridor Fit', shortLabel: 'Home Fit' },
];

const WALL_FASTENER_KITS: Record<
    WallType,
    { label: string; badge: string; kitSummary: string }
> = {
    concrete_brick: {
        label: 'Concrete / Brick',
        badge: 'Included Free',
        kitSummary: 'Heavy 8 mm nylon expansion anchors, galvanized coach screws, and steel washers.',
    },
    drywall_partition: {
        label: 'AAC / Partition',
        badge: 'Upgraded Free',
        kitSummary:
            'Heavy-load metal toggle anchors with load-spreading backing washers for AAC & gypsum.',
    },
    unsure: {
        label: 'Not Sure',
        badge: 'Guidance Packed',
        kitSummary: 'Standard RCC brick anchors plus an installer wall-check guide packed inside.',
    },
};

const HOTSPOT_DETAILS: Record<
    StudioHotspotId,
    {
        number: string;
        title: string;
        spec: string;
        description: string;
        thumb: string;
    }
> = {
    lock: {
        number: '01',
        title: 'Central Chrome Cam Lock',
        spec: 'Single Turn · Twin Keys',
        description:
            'Flush stainless cylinder embedded in the top folded flange secures linked trays simultaneously (dual independent lock zones on the 5-shelf tower).',
        thumb: '/assets/sequence/desktop/frame-215.webp',
    },
    chassis: {
        number: '02',
        title: '152 mm Folded CRCA Steel Shell',
        spec: '0.8 mm Gauge · 200 °C Coat',
        description:
            'Precision-bent 0.8 mm mild steel treated with a 7-tank zinc phosphate wash and oven-baked matte powder coat that mounts flush to apartment walls.',
        thumb: '/assets/products/studio-3shelf.webp',
    },
    louvers: {
        number: '03',
        title: 'Laser-Cut X Ventilation Louvers',
        spec: 'Front & Side Cross-Airflow',
        description:
            'Matched front and side-frame louver channels keep fresh room air circulating through enclosed footwear during humid coastal monsoons.',
        thumb: '/assets/sequence/desktop/frame-215.webp',
    },
    pivot: {
        number: '04',
        title: 'Synchronized Steel Pivot Linkage',
        spec: '42° Controlled Tilt Stroke',
        description:
            'Internal vertical steel linkage bar connects every tilt tray on reinforced bolts and washers so one pull reveals all angled pockets smoothly.',
        thumb: '/assets/products/plate-exploded-cad-clean.webp',
    },
};

const MATERIAL_LAYERS = [
    {
        step: '01',
        name: '0.8 mm CRCA Steel Core',
        detail: 'Cold-rolled annealed sheet folded for structural rigidity; never swells in damp air.',
    },
    {
        step: '02',
        name: '7-Tank Zinc Phosphate Wash',
        detail: 'Degreased, de-rusted, and chemically passivated in Mumbai before coating.',
    },
    {
        step: '03',
        name: 'Electrostatic Polyester Coat',
        detail: 'Uniform fine-grain matte barrier bonded across inner pockets and outer chamfers.',
    },
    {
        step: '04',
        name: '200 °C Oven-Baked Cure',
        detail: 'Hardened finish that wipes clean with a damp cloth; zero termite or borer risk.',
    },
];

const CORRIDOR_PRESETS = [
    { mm: 900, label: '900 mm · Narrow Flat' },
    { mm: 1050, label: '1050 mm · Standard Hall' },
    { mm: 1200, label: '1200 mm · Spacious Foyer' },
];

export const ConfiguratorSection: React.FC<ConfiguratorSectionProps> = ({
    models,
    finishes,
    config,
    onChangeConfig,
    onLockInAndQuote,
    lockModel = false,
    kicker = '06 · Interactive 3D Studio',
    heading,
}) => {
    const { reducedMotion, ambientPaused } = useMotionContext();
    const { addItem } = useQuoteBag();
    const uid = useId();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const studioStageRef = useRef<HTMLDivElement | null>(null);
    const tabRefs = useRef<Partial<Record<StudioMode, HTMLButtonElement | null>>>({});

    const [shouldMount3D, setShouldMount3D] = useState(false);
    const [inViewport, setInViewport] = useState(false);
    const [webglAvailable, setWebglAvailable] = useState(true);
    const [force2DStudio, setForce2DStudio] = useState(false);

    const [studioMode, setStudioMode] = useState<StudioMode>('overview');
    const [cameraView, setCameraView] = useState<StudioCameraView>('perspective');
    const [zoomDelta, setZoomDelta] = useState<number>(0);
    const [cameraCommandNonce, setCameraCommandNonce] = useState<number>(0);
    const [explodeProgress, setExplodeProgress] = useState<number>(0);
    const [tiltProgress, setTiltProgress] = useState<number>(0);
    const [showDimensions, setShowDimensions] = useState(true);
    const [dimensionUnit, setDimensionUnit] = useState<'mm' | 'in'>('mm');
    const [airflowXray, setAirflowXray] = useState(false);
    const [materialXray, setMaterialXray] = useState(false);
    const [corridorWidthMm, setCorridorWidthMm] = useState<number>(1050);
    const [compareBulkyRack, setCompareBulkyRack] = useState<boolean>(true);
    const [showHotspots, setShowHotspots] = useState(true);
    const [activeHotspotId, setActiveHotspotId] = useState<StudioHotspotId | null>(null);

    const [fullscreenSupported, setFullscreenSupported] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const selectedModel = useMemo(
        () => models.find((m) => m.id === config.modelId) ?? models[1] ?? models[0],
        [models, config.modelId]
    );
    const selectedFinish = useMemo(
        () => finishes.find((f) => f.id === config.finishId) ?? finishes[0],
        [finishes, config.finishId]
    );
    const productMeta = useMemo(() => getProductMeta(selectedModel), [selectedModel]);

    const priceEstimate = useMemo(
        () => estimateFactoryPrice(selectedModel, selectedFinish, config.quantity, config.buyerType),
        [selectedModel, selectedFinish, config.quantity, config.buyerType]
    );

    useEffect(() => {
        setWebglAvailable(detectWebGLSupport());
        setFullscreenSupported(
            typeof document !== 'undefined' && Boolean(document.fullscreenEnabled)
        );

        const onFsChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener('fullscreenchange', onFsChange);

        const el = containerRef.current;
        if (!el || reducedMotion) {
            return () => document.removeEventListener('fullscreenchange', onFsChange);
        }

        // Efficient background processing: lazy-mount 3D near viewport & pause frameloop when off-screen!
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = Boolean(entries[0]?.isIntersecting);
                setInViewport(visible);
                if (visible) {
                    setShouldMount3D(true);
                }
            },
            { rootMargin: '260px 0px' }
        );

        observer.observe(el);
        return () => {
            observer.disconnect();
            document.removeEventListener('fullscreenchange', onFsChange);
        };
    }, [reducedMotion]);

    const handleSelectMode = useCallback((mode: StudioMode) => {
        setStudioMode(mode);
        setActiveHotspotId(null);
        setZoomDelta(0);

        if (mode === 'overview') {
            setExplodeProgress(0);
            setTiltProgress(0);
            setAirflowXray(false);
            setMaterialXray(false);
            setCameraView('perspective');
        } else if (mode === 'construction') {
            setExplodeProgress(0.85);
            setTiltProgress(0);
            setAirflowXray(false);
            setMaterialXray(false);
            setCameraView('perspective');
        } else if (mode === 'compartments') {
            setExplodeProgress(0);
            setTiltProgress(1);
            setAirflowXray(false);
            setMaterialXray(false);
            setCameraView('perspective');
        } else if (mode === 'materials') {
            setExplodeProgress(0);
            setTiltProgress(0);
            setAirflowXray(false);
            setMaterialXray(false);
            setCameraView('macro');
        } else if (mode === 'home_fit') {
            setExplodeProgress(0);
            setTiltProgress(0);
            setAirflowXray(false);
            setMaterialXray(false);
            setCompareBulkyRack(true);
            setCameraView('corridor');
        }

        setCameraCommandNonce((n) => n + 1);
        tabRefs.current[mode]?.scrollIntoView({
            block: 'nearest',
            inline: 'nearest',
        });
    }, []);

    const handleTabKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
            let nextIndex: number | null = null;
            if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % STUDIO_MODES.length;
            else if (e.key === 'ArrowLeft')
                nextIndex = (currentIndex - 1 + STUDIO_MODES.length) % STUDIO_MODES.length;
            else if (e.key === 'Home') nextIndex = 0;
            else if (e.key === 'End') nextIndex = STUDIO_MODES.length - 1;

            if (nextIndex !== null) {
                e.preventDefault();
                const targetMode = STUDIO_MODES[nextIndex].id;
                handleSelectMode(targetMode);
                tabRefs.current[targetMode]?.focus();
            }
        },
        [handleSelectMode]
    );

    const handleSelectCameraView = useCallback((view: StudioCameraView) => {
        setCameraView(view);
        setCameraCommandNonce((n) => n + 1);
    }, []);

    const handleZoomStep = useCallback((delta: number) => {
        setZoomDelta((prev) => Math.max(-0.9, Math.min(1.4, Number((prev + delta).toFixed(2)))));
        setCameraCommandNonce((n) => n + 1);
    }, []);

    const handleResetStudio = useCallback(() => {
        handleSelectMode('overview');
    }, [handleSelectMode]);

    const handleToggleFullscreen = useCallback(async () => {
        const el = studioStageRef.current;
        if (!el || !document.fullscreenEnabled) return;
        try {
            if (!document.fullscreenElement) {
                await el.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch {
            // Gracefully ignore blocked fullscreen permissions
        }
    }, []);

    const fallbackImageSrc = useMemo(
        () => getStudioPlateForSelection(selectedModel, selectedFinish),
        [selectedFinish, selectedModel]
    );

    const use3DViewport = shouldMount3D && webglAvailable && !reducedMotion && !force2DStudio;
    const savings = Math.max(
        0,
        selectedModel.mrp_inr + selectedFinish.price_delta_inr - priceEstimate.unit_price_inr
    );
    const activeHotspot =
        studioMode === 'overview' && activeHotspotId ? HOTSPOT_DETAILS[activeHotspotId] : null;

    const tiltDegrees = Math.round(tiltProgress * 42);
    const activeProjectionMm = Math.round(selectedModel.depth_mm + tiltProgress * 212);
    const clearWalkwayMm = Math.max(0, corridorWidthMm - activeProjectionMm);
    const walkwayPct = Math.round((clearWalkwayMm / corridorWidthMm) * 100);
    const bulkyWalkwayMm = Math.max(0, corridorWidthMm - 360);
    const pairsPerTier = Math.round(selectedModel.pair_capacity / selectedModel.shelves_count);

    const formatDim = (mm: number) =>
        dimensionUnit === 'mm' ? `${mm} mm` : `${(mm / 25.4).toFixed(1)} in`;

    return (
        <RevealSection
            id="configurator"
            ariaLabelledby="configurator-heading"
            navTheme="dark"
            deferred
            className="mm-bg-night text-[#FAFAF8] mm-section border-t border-[var(--border-dark-subtle)]"
        >
            <div ref={containerRef} className="mm-container">
                {/* Flagship Studio Header */}
                <MotionReveal
                    direction="up"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10 pb-9 border-b border-[var(--border-dark-subtle)]"
                >
                    <div className="lg:col-span-7 space-y-4">
                        <span className="editorial-kicker-dark">{kicker}</span>
                        <h2
                            id="configurator-heading"
                            className="type-editorial text-[#FAFAF8]"
                            style={{ maxWidth: '17ch' }}
                        >
                            {heading ?? (
                                <>
                                    Inspect Every Fold{' '}
                                    <span className="italic font-normal text-[#F3F0E9]/85">
                                        Before You Mount.
                                    </span>
                                </>
                            )}
                        </h2>
                    </div>

                    <div className="lg:col-span-5 space-y-2">
                        <p className="text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed max-w-[46ch]">
                            Rotate the real cabinet geometry in 360°, switch finishes in real time,
                            explode the steel shell, test the 42° tilt action, and measure exact
                            clearance inside your hallway.
                        </p>
                    </div>
                </MotionReveal>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                    {/* Left 8 Columns: Flagship Dark Architectural 3D Stage */}
                    <div
                        ref={studioStageRef}
                        data-testid="studio-stage-shell"
                        className={`lg:col-span-8 scroll-mt-24 border border-[var(--border-dark-interactive)] rounded-[2px] overflow-hidden flex flex-col bg-[#202222] ${
                            isFullscreen ? 'h-screen w-screen' : ''
                        }`}
                    >
                        {/* Top Minimal Studio Telemetry & Mode Bar */}
                        <div className="px-4 sm:px-5 py-3 bg-[#191B1B] border-b border-[var(--border-dark-subtle)] flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 font-mono-tech text-xs text-[#FAFAF8] min-w-0">
                                <span
                                    aria-hidden="true"
                                    className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0 inline-grid grid-cols-2 overflow-hidden"
                                >
                                    <span style={{ backgroundColor: selectedFinish.frame_hex }} />
                                    <span style={{ backgroundColor: selectedFinish.door_hex }} />
                                </span>
                                <span className="font-medium truncate">{selectedModel.name}</span>
                                <span className="opacity-30 hidden sm:inline">/</span>
                                <span className="text-[var(--mm-metallic)] hidden sm:inline">
                                    {selectedModel.height_mm} × {selectedModel.width_mm} ×{' '}
                                    {selectedModel.depth_mm} mm
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {webglAvailable && !reducedMotion && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShouldMount3D(true);
                                            setForce2DStudio((prev) => !prev);
                                        }}
                                        className="font-mono-tech text-[10px] uppercase tracking-[0.12em] px-2.5 py-1.5 rounded-[2px] border border-[var(--border-dark-subtle)] bg-[#252727] text-[#FAFAF8] hover:border-[var(--mm-copper)] transition-colors cursor-pointer"
                                    >
                                        {force2DStudio ? 'Live 3D' : 'Studio Plate'}
                                    </button>
                                )}
                                {fullscreenSupported && (
                                    <button
                                        type="button"
                                        onClick={handleToggleFullscreen}
                                        aria-label={
                                            isFullscreen
                                                ? 'Exit 3D Studio fullscreen'
                                                : 'Enter 3D Studio fullscreen'
                                        }
                                        data-testid="studio-fullscreen-btn"
                                        className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] px-2.5 py-1.5 rounded-[2px] border border-[var(--border-dark-subtle)] bg-[#252727] text-[#FAFAF8] hover:border-[var(--mm-copper)] transition-colors cursor-pointer"
                                    >
                                        {isFullscreen ? (
                                            <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                                        ) : (
                                            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                                        )}
                                        <span className="hidden sm:inline">
                                            {isFullscreen ? 'Exit' : 'Expand'}
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Accessible Single-Row Inspection Mode Tabs */}
                        <div
                            role="tablist"
                            aria-label="3D Studio inspection modes"
                            className="studio-tablist bg-[#252727] border-b border-[var(--border-dark-subtle)] px-2 sm:px-4"
                        >
                            {STUDIO_MODES.map((m, idx) => {
                                const selected = studioMode === m.id;
                                return (
                                    <button
                                        key={m.id}
                                        ref={(el) => {
                                            tabRefs.current[m.id] = el;
                                        }}
                                        id={`${uid}-tab-${m.id}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={selected}
                                        tabIndex={selected ? 0 : -1}
                                        data-studio-mode={m.id}
                                        onClick={() => handleSelectMode(m.id)}
                                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                                        className="studio-tab px-3 sm:px-4 py-3 text-xs font-medium cursor-pointer flex items-center gap-2"
                                    >
                                        <span
                                            className={`font-mono-tech text-[10px] tracking-[0.12em] ${
                                                selected
                                                    ? 'text-[var(--mm-copper-light)]'
                                                    : 'text-[var(--mm-metallic)]/70'
                                            }`}
                                        >
                                            {m.code}
                                        </span>
                                        <span className="hidden sm:inline">{m.label}</span>
                                        <span className="sm:hidden">{m.shortLabel}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Central 3D Product Centerpiece Canvas */}
                        <div
                            data-testid="configurator-viewport"
                            className={`relative isolate z-0 w-full overflow-hidden bg-[#202222] ${
                                isFullscreen
                                    ? 'flex-1 h-full'
                                    : 'h-[400px] sm:h-[520px] lg:h-[580px]'
                            }`}
                        >
                            {use3DViewport ? (
                                <Suspense
                                    fallback={
                                        <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center bg-[#202222]">
                                            <img
                                                src={fallbackImageSrc}
                                                alt={`${selectedModel.name} in ${selectedFinish.name}`}
                                                width={1200}
                                                height={900}
                                                className="max-h-72 rounded-[2px] object-contain"
                                            />
                                            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--mm-metallic)]">
                                                Initializing 3D Product Studio...
                                            </span>
                                        </div>
                                    }
                                >
                                    <LazyThreeRackCanvas
                                        studioMode={studioMode}
                                        shelvesCount={selectedModel.shelves_count}
                                        lockCount={selectedModel.lock_count}
                                        heightMm={selectedModel.height_mm}
                                        widthMm={selectedModel.width_mm}
                                        depthMm={selectedModel.depth_mm}
                                        frameHex={selectedFinish.frame_hex}
                                        doorHex={selectedFinish.door_hex}
                                        tiltProgress={tiltProgress}
                                        explodeProgress={explodeProgress}
                                        showDimensions={showDimensions}
                                        dimensionUnit={dimensionUnit}
                                        airflowXray={airflowXray}
                                        materialXray={materialXray}
                                        corridorWidthMm={corridorWidthMm}
                                        compareBulkyRack={compareBulkyRack}
                                        paused={ambientPaused}
                                        cameraView={cameraView}
                                        zoomDelta={zoomDelta}
                                        cameraCommandNonce={cameraCommandNonce}
                                        showHotspots={showHotspots}
                                        activeHotspotId={activeHotspotId}
                                        onSelectHotspot={(id) =>
                                            setActiveHotspotId((prev) => (prev === id ? null : id))
                                        }
                                        inViewport={inViewport || isFullscreen}
                                    />
                                </Suspense>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center relative bg-[#F3F0E9] overflow-hidden p-6">
                                    <img
                                        src={fallbackImageSrc}
                                        alt={`${selectedModel.name} wall-mounted steel shoe cabinet in ${selectedFinish.name}`}
                                        width={1200}
                                        height={900}
                                        loading="lazy"
                                        className="w-full max-h-[470px] object-contain"
                                    />
                                    <div className="absolute bottom-3.5 left-3.5 chip bg-[#191B1B]/90 text-[#FAFAF8]">
                                        Studio Elevation · {selectedFinish.name}
                                    </div>
                                </div>
                            )}

                            {/* Top-Left Minimal Mode Telemetry Pill */}
                            {use3DViewport && (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none hidden sm:inline-flex items-center gap-2 absolute top-3.5 left-3.5 chip bg-[#191B1B]/82 backdrop-blur-sm text-[#F3F0E9] border border-white/14"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#C4520F]" />
                                    <span>
                                        {studioMode === 'overview' && 'Drag to Orbit · Scroll to Zoom'}
                                        {studioMode === 'construction' &&
                                            `Exploded Assembly · ${Math.round(explodeProgress * 100)}%`}
                                        {studioMode === 'compartments' &&
                                            `Synchronized Tilt · ${tiltDegrees}° Stroke`}
                                        {studioMode === 'materials' &&
                                            'Macro Steel Study · 0.8 mm CRCA'}
                                        {studioMode === 'home_fit' &&
                                            `Corridor Simulator · ${formatDim(corridorWidthMm)}`}
                                    </span>
                                </div>
                            )}

                            {/* Top-Right Sleek Camera Presets + Zoom + Reset HUD */}
                            {use3DViewport && (
                                <div
                                    role="toolbar"
                                    aria-label="3D Studio camera controls"
                                    className="absolute top-3 right-3 z-20 flex flex-wrap items-center gap-1 bg-[#191B1B]/88 backdrop-blur-md border border-white/15 rounded-[2px] p-1"
                                >
                                    {(
                                        [
                                            { id: 'perspective', label: '3/4' },
                                            { id: 'front', label: 'Front' },
                                            { id: 'side', label: 'Side' },
                                        ] as { id: StudioCameraView; label: string }[]
                                    ).map((preset) => (
                                        <button
                                            key={preset.id}
                                            type="button"
                                            onClick={() => handleSelectCameraView(preset.id)}
                                            aria-pressed={cameraView === preset.id}
                                            data-camera-view={preset.id}
                                            className={`px-2.5 py-1.5 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.1em] cursor-pointer transition-colors ${
                                                cameraView === preset.id
                                                    ? 'bg-[#C4520F] text-[#FAFAF8]'
                                                    : 'text-[var(--mm-metallic)] hover:text-[#FAFAF8] hover:bg-white/8'
                                            }`}
                                        >
                                            {preset.label}
                                        </button>
                                    ))}

                                    <span
                                        aria-hidden="true"
                                        className="w-px h-4 bg-white/15 mx-0.5"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => handleZoomStep(-0.45)}
                                        aria-label="Zoom in 3D model"
                                        data-testid="studio-zoom-in"
                                        className="w-7 h-7 inline-flex items-center justify-center rounded-[2px] text-[#FAFAF8] hover:bg-white/10 cursor-pointer"
                                    >
                                        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleZoomStep(0.45)}
                                        aria-label="Zoom out 3D model"
                                        data-testid="studio-zoom-out"
                                        className="w-7 h-7 inline-flex items-center justify-center rounded-[2px] text-[#FAFAF8] hover:bg-white/10 cursor-pointer"
                                    >
                                        <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleResetStudio}
                                        aria-label="Reset 3D view"
                                        title="Reset view"
                                        data-testid="studio-reset-btn"
                                        className="w-7 h-7 inline-flex items-center justify-center rounded-[2px] text-[var(--mm-metallic)] hover:text-[var(--mm-copper-light)] hover:bg-white/10 cursor-pointer"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                </div>
                            )}

                            {/* Floating Active 3D Hotspot Detail Sheet */}
                            {activeHotspot && (
                                <div
                                    role="region"
                                    aria-label={`Selected feature: ${activeHotspot.title}`}
                                    data-testid="studio-hotspot-card"
                                    className="absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto sm:max-w-sm z-20 bg-[#191B1B]/95 backdrop-blur-md border border-[var(--mm-copper)]/60 rounded-[2px] p-4 shadow-2xl flex items-start gap-3.5"
                                >
                                    <img
                                        src={activeHotspot.thumb}
                                        alt={activeHotspot.title}
                                        width={84}
                                        height={64}
                                        className="w-16 h-16 rounded-[2px] border border-white/15 bg-[#F3F0E9] object-cover shrink-0 hidden sm:block"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-copper-light)]">
                                                {activeHotspot.number} · {activeHotspot.spec}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setActiveHotspotId(null)}
                                                aria-label="Close hotspot details"
                                                className="p-0.5 text-[var(--mm-metallic)] hover:text-[#FAFAF8] cursor-pointer"
                                            >
                                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                                            </button>
                                        </div>
                                        <h3 className="font-display text-xl font-medium text-[#FAFAF8] leading-snug mt-0.5">
                                            {activeHotspot.title}
                                        </h3>
                                        <p className="text-xs text-[var(--text-on-dark-muted)] leading-relaxed mt-1">
                                            {activeHotspot.description}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Contextual Bottom Engineering Drawer (Dark Graphite Surface) */}
                        <div
                            role="tabpanel"
                            aria-labelledby={`${uid}-tab-${studioMode}`}
                            data-testid="studio-engineering-panel"
                            className="bg-[#252727] border-t border-[var(--border-dark-subtle)] px-4 sm:px-6 py-4 sm:py-5"
                        >
                            {studioMode === 'overview' && (
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                                            Studio Inspection
                                        </div>
                                        <p className="text-xs sm:text-sm text-[var(--text-on-dark-muted)] leading-relaxed">
                                            Tap numbered hotspots on the 3D cabinet to inspect
                                            hardware, or toggle architectural dimensions and views.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowHotspots((prev) => {
                                                    if (prev) setActiveHotspotId(null);
                                                    return !prev;
                                                });
                                            }}
                                            aria-pressed={showHotspots}
                                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] text-[10.5px] font-mono-tech uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                                showHotspots
                                                    ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                    : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                            }`}
                                        >
                                            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Hotspots</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowDimensions((prev) => !prev)}
                                            aria-pressed={showDimensions}
                                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] text-[10.5px] font-mono-tech uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                                showDimensions
                                                    ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                    : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                            }`}
                                        >
                                            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Dimensions</span>
                                        </button>
                                        {showDimensions && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDimensionUnit((prev) =>
                                                        prev === 'mm' ? 'in' : 'mm'
                                                    )
                                                }
                                                className="px-2.5 py-2 rounded-[2px] text-[10.5px] font-mono-tech uppercase border border-[var(--border-dark-subtle)] bg-[#191B1B] text-[#FAFAF8] cursor-pointer hover:border-[var(--mm-copper)]"
                                            >
                                                {dimensionUnit}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}

                            {studioMode === 'construction' && (
                                <div className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <label
                                                    htmlFor={`${uid}-explode-range`}
                                                    className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#FAFAF8] flex items-center gap-1.5"
                                                >
                                                    <Layers
                                                        className="w-3.5 h-3.5 text-[var(--mm-copper-light)]"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Exploded Steel Assembly</span>
                                                </label>
                                                <span className="font-mono-tech text-xs font-medium text-[var(--mm-copper-light)]">
                                                    {Math.round(explodeProgress * 100)}%
                                                </span>
                                            </div>
                                            <input
                                                id={`${uid}-explode-range`}
                                                data-testid="studio-explode-slider"
                                                type="range"
                                                min={0}
                                                max={100}
                                                step={1}
                                                value={Math.round(explodeProgress * 100)}
                                                onChange={(e) =>
                                                    setExplodeProgress(Number(e.target.value) / 100)
                                                }
                                                style={
                                                    {
                                                        '--attr-min': 0,
                                                        '--attr-max': 100,
                                                        '--control-value': Math.round(
                                                            explodeProgress * 100
                                                        ),
                                                    } as React.CSSProperties
                                                }
                                                className="studio-range"
                                            />
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            {[
                                                { label: 'Assembled', val: 0 },
                                                { label: 'Exploded', val: 0.85 },
                                            ].map((btn) => (
                                                <button
                                                    key={btn.label}
                                                    type="button"
                                                    onClick={() => setExplodeProgress(btn.val)}
                                                    className={`px-3 py-1.5 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.1em] border cursor-pointer transition-colors ${
                                                        Math.abs(explodeProgress - btn.val) < 0.15
                                                            ? 'bg-[#C4520F] text-[#FAFAF8] border-[#C4520F]'
                                                            : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                                    }`}
                                                >
                                                    {btn.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[var(--border-dark-subtle)] text-xs text-[var(--text-on-dark-muted)]">
                                        <div>
                                            <strong className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--mm-copper-light)] block mb-1">
                                                01 · Folded Chassis
                                            </strong>
                                            Single-gauge 0.8 mm CRCA steel folded with reinforced caps.
                                        </div>
                                        <div>
                                            <strong className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--mm-copper-light)] block mb-1">
                                                02 · Steel Linkage
                                            </strong>
                                            Galvanized tie rods synchronize every tilt tray cleanly.
                                        </div>
                                        <div>
                                            <strong className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--mm-copper-light)] block mb-1">
                                                03 · {productMeta.mountingPoints}-Point Anchor
                                            </strong>
                                            Concealed rear keyhole slots bolt flush to masonry or AAC.
                                        </div>
                                    </div>
                                </div>
                            )}

                            {studioMode === 'compartments' && (
                                <div className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <label
                                                    htmlFor={`${uid}-tilt-range`}
                                                    className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#FAFAF8] flex items-center gap-1.5"
                                                >
                                                    <Box
                                                        className="w-3.5 h-3.5 text-[var(--mm-copper-light)]"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Synchronized Compartment Tilt</span>
                                                </label>
                                                <span className="font-mono-tech text-xs font-medium text-[var(--mm-copper-light)]">
                                                    {tiltDegrees}° · {formatDim(activeProjectionMm)}
                                                </span>
                                            </div>
                                            <input
                                                id={`${uid}-tilt-range`}
                                                data-testid="studio-tilt-slider"
                                                type="range"
                                                min={0}
                                                max={42}
                                                step={1}
                                                value={tiltDegrees}
                                                onChange={(e) =>
                                                    setTiltProgress(Number(e.target.value) / 42)
                                                }
                                                style={
                                                    {
                                                        '--attr-min': 0,
                                                        '--attr-max': 42,
                                                        '--control-value': tiltDegrees,
                                                    } as React.CSSProperties
                                                }
                                                className="studio-range"
                                            />
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTiltProgress((p) => (p > 0.5 ? 0 : 1))
                                                }
                                                className="px-3 py-2 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.1em] border border-[var(--border-dark-subtle)] bg-[#191B1B] text-[#FAFAF8] hover:border-[var(--mm-copper)] cursor-pointer"
                                            >
                                                {tiltProgress > 0.5 ? 'Close (0°)' : 'Open (42°)'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setAirflowXray((prev) => !prev)}
                                                aria-pressed={airflowXray}
                                                data-testid="studio-airflow-btn"
                                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] text-[10px] font-mono-tech uppercase tracking-[0.1em] border cursor-pointer transition-colors ${
                                                    airflowXray
                                                        ? 'bg-[#C4520F] text-[#FAFAF8] border-[#C4520F]'
                                                        : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                                }`}
                                            >
                                                <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                                                <span>Airflow X-Ray</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[var(--border-dark-subtle)] text-xs">
                                        <div>
                                            <span className="font-mono-tech text-[10px] uppercase text-[var(--mm-metallic)] block">
                                                Capacity
                                            </span>
                                            <strong className="text-[#FAFAF8] font-medium">
                                                {selectedModel.pair_capacity} Pairs ({pairsPerTier}/tier)
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="font-mono-tech text-[10px] uppercase text-[var(--mm-metallic)] block">
                                                Footwear Fit
                                            </span>
                                            <strong className="text-[#FAFAF8] font-medium">
                                                Up to Men’s UK 11
                                            </strong>
                                        </div>
                                        <div>
                                            <span className="font-mono-tech text-[10px] uppercase text-[var(--mm-metallic)] block">
                                                Airflow
                                            </span>
                                            <strong className="text-[#FAFAF8] font-medium">
                                                Front + Side Louvers
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {studioMode === 'materials' && (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                                                4-Layer Mumbai Steel Finish
                                            </div>
                                            <p className="text-xs text-[var(--text-on-dark-muted)] mt-0.5">
                                                Inspect powder-coat texture or toggle X-Ray shell view.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setMaterialXray((prev) => !prev)}
                                            aria-pressed={materialXray}
                                            data-testid="studio-shell-xray-btn"
                                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] text-[10px] font-mono-tech uppercase tracking-[0.1em] border cursor-pointer transition-colors ${
                                                materialXray
                                                    ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                    : 'bg-[#191B1B] text-[#FAFAF8] border-[var(--border-dark-subtle)] hover:border-[var(--mm-copper)]'
                                            }`}
                                        >
                                            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>{materialXray ? 'Solid Coat' : 'Shell X-Ray'}</span>
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                                        {MATERIAL_LAYERS.map((layer) => (
                                            <div
                                                key={layer.step}
                                                className="bg-[#191B1B] border border-[var(--border-dark-subtle)] rounded-[2px] p-3"
                                            >
                                                <div className="font-mono-tech text-[9.5px] text-[var(--mm-copper-light)] tracking-[0.14em]">
                                                    LAYER {layer.step}
                                                </div>
                                                <div className="font-medium text-xs text-[#FAFAF8] mt-1">
                                                    {layer.name}
                                                </div>
                                                <p className="text-[11px] text-[var(--text-on-dark-muted)] mt-1 leading-relaxed">
                                                    {layer.detail}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {studioMode === 'home_fit' && (
                                <div className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <label
                                                    htmlFor={`${uid}-corridor-range`}
                                                    className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#FAFAF8] flex items-center gap-1.5"
                                                >
                                                    <Home
                                                        className="w-3.5 h-3.5 text-[var(--mm-copper-light)]"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Your Corridor Width</span>
                                                </label>
                                                <span className="font-mono-tech text-xs font-medium text-[var(--mm-copper-light)]">
                                                    {formatDim(corridorWidthMm)}
                                                </span>
                                            </div>
                                            <input
                                                id={`${uid}-corridor-range`}
                                                data-testid="studio-corridor-slider"
                                                type="range"
                                                min={800}
                                                max={1500}
                                                step={25}
                                                value={corridorWidthMm}
                                                onChange={(e) =>
                                                    setCorridorWidthMm(Number(e.target.value))
                                                }
                                                style={
                                                    {
                                                        '--attr-min': 800,
                                                        '--attr-max': 1500,
                                                        '--control-value': corridorWidthMm,
                                                    } as React.CSSProperties
                                                }
                                                className="studio-range"
                                            />
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => setCompareBulkyRack((prev) => !prev)}
                                                aria-pressed={compareBulkyRack}
                                                data-testid="studio-compare-bulky"
                                                className={`px-3 py-2 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                                    compareBulkyRack
                                                        ? 'bg-[#C4520F] text-[#FAFAF8] border-[#C4520F]'
                                                        : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)]'
                                                }`}
                                            >
                                                vs 360 mm Wood
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTiltProgress((p) => (p > 0.5 ? 0 : 1))
                                                }
                                                aria-pressed={tiltProgress > 0.5}
                                                className={`px-3 py-2 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                                    tiltProgress > 0.5
                                                        ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                        : 'bg-[#191B1B] text-[#FAFAF8] border-[var(--border-dark-subtle)]'
                                                }`}
                                            >
                                                {tiltProgress > 0.5 ? 'Close' : 'Open (42°)'}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {CORRIDOR_PRESETS.map((preset) => (
                                            <button
                                                key={preset.mm}
                                                type="button"
                                                onClick={() => setCorridorWidthMm(preset.mm)}
                                                className={`px-2.5 py-1 rounded-[2px] font-mono-tech text-[10px] uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                                    corridorWidthMm === preset.mm
                                                        ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                        : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                                }`}
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--border-dark-subtle)]">
                                        <div className="bg-[#191B1B] border border-[var(--border-dark-subtle)] rounded-[2px] px-3 py-2.5">
                                            <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[var(--mm-metallic)]">
                                                Clear Walkway
                                            </div>
                                            <div className="font-mono-tech text-sm font-semibold text-[#FAFAF8] mt-0.5">
                                                {formatDim(clearWalkwayMm)}{' '}
                                                <span className="text-[10.5px] font-normal text-[var(--mm-copper-light)]">
                                                    ({walkwayPct}% free)
                                                </span>
                                            </div>
                                        </div>
                                        <div className="bg-[#191B1B] border border-[var(--border-dark-subtle)] rounded-[2px] px-3 py-2.5">
                                            <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[var(--mm-metallic)]">
                                                vs 360 mm Wood
                                            </div>
                                            <div className="font-mono-tech text-sm font-semibold text-[var(--mm-copper-light)] mt-0.5">
                                                +208 mm{' '}
                                                <span className="text-[10.5px] font-normal text-[var(--mm-metallic)]">
                                                    (wood: {formatDim(bulkyWalkwayMm)})
                                                </span>
                                            </div>
                                        </div>
                                        <div className="bg-[#191B1B] border border-[var(--border-dark-subtle)] rounded-[2px] px-3 py-2.5">
                                            <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[var(--mm-metallic)]">
                                                Floor Mop Gap
                                            </div>
                                            <div className="font-mono-tech text-sm font-semibold text-[#FAFAF8] mt-0.5">
                                                100 mm{' '}
                                                <span className="text-[10.5px] font-normal text-[var(--mm-metallic)]">
                                                    wall-hung clear
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right 4 Columns: Sleek Graphite Specification & Live Pricing Rail */}
                    <div className="lg:col-span-4 border border-[var(--border-dark-subtle)] rounded-[2px] p-5 sm:p-6 flex flex-col justify-between gap-6 bg-[#252727]">
                        <div className="space-y-5">
                            {/* 01 Proportion Selector (or pinned model summary on product pages) */}
                            {lockModel ? (
                                <div
                                    data-testid="studio-locked-model"
                                    className="rounded-[2px] border border-[var(--border-dark-subtle)] bg-[#191B1B] p-4"
                                >
                                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                                        {productMeta.editionCode} · {productMeta.subtitle}
                                    </div>
                                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                                        <span className="font-display text-2xl font-medium text-[#FAFAF8] leading-tight">
                                            {selectedModel.name}
                                        </span>
                                        <span className="font-mono-tech text-[11px] text-[var(--mm-metallic)] shrink-0">
                                            {selectedModel.shelves_count} tiers
                                        </span>
                                    </div>
                                    <dl className="mt-3 grid grid-cols-2 gap-2 font-mono-tech text-[10px]">
                                        <div>
                                            <dt className="uppercase text-[var(--mm-metallic)]">Capacity</dt>
                                            <dd className="text-[#FAFAF8] mt-0.5">
                                                {selectedModel.pair_capacity} pairs
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="uppercase text-[var(--mm-metallic)]">H × W × D</dt>
                                            <dd className="text-[#FAFAF8] mt-0.5">
                                                {selectedModel.height_mm}×{selectedModel.width_mm}×
                                                {selectedModel.depth_mm}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            ) : (
                            <fieldset className="border-0 p-0 m-0">
                                <legend className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)] mb-2.5">
                                    01 · Proportion &amp; Capacity
                                </legend>
                                <div className="grid grid-cols-2 gap-2">
                                    {models.map((model) => {
                                        const active = model.id === selectedModel.id;
                                        return (
                                            <button
                                                key={model.id}
                                                type="button"
                                                onClick={() => onChangeConfig({ modelId: model.id })}
                                                aria-pressed={active}
                                                data-model-slug={model.slug}
                                                className={`text-left p-3 rounded-[2px] border transition-colors cursor-pointer ${
                                                    active
                                                        ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                        : 'bg-[#191B1B] text-[#FAFAF8] border-[var(--border-dark-subtle)] hover:border-white/40'
                                                }`}
                                            >
                                                <div className="font-semibold text-xs leading-tight">
                                                    {model.name}
                                                </div>
                                                <div
                                                    className={`font-mono-tech text-[10px] mt-1 ${
                                                        active
                                                            ? 'text-[#4D5150]'
                                                            : 'text-[var(--mm-metallic)]'
                                                    }`}
                                                >
                                                    {model.pair_capacity} Pairs · {model.height_mm} mm
                                                </div>
                                                <div
                                                    className={`font-mono-tech text-xs font-semibold mt-1.5 ${
                                                        active
                                                            ? 'text-[#A8440E]'
                                                            : 'text-[var(--mm-copper-light)]'
                                                    }`}
                                                >
                                                    {formatInr(model.base_price_inr)}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>
                            )}

                            {/* 02 Powder-Coat Finish */}
                            <fieldset className="border-0 p-0 m-0">
                                <legend className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)] mb-2.5">
                                    {lockModel ? '01' : '02'} · Oven-Baked Finish
                                </legend>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                                    {finishes.map((finish) => {
                                        const active = finish.id === selectedFinish.id;
                                        return (
                                            <button
                                                key={finish.id}
                                                type="button"
                                                onClick={() =>
                                                    onChangeConfig({ finishId: finish.id })
                                                }
                                                aria-pressed={active}
                                                data-finish-slug={finish.slug}
                                                className={`flex items-center justify-between gap-2.5 text-left px-3 py-2.5 rounded-[2px] border transition-colors cursor-pointer ${
                                                    active
                                                        ? 'bg-[#FAFAF8] text-[#191B1B] border-[#FAFAF8]'
                                                        : 'bg-[#191B1B] text-[#FAFAF8] border-[var(--border-dark-subtle)] hover:border-white/40'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2.5 min-w-0">
                                                    <span
                                                        aria-hidden="true"
                                                        className="w-6 h-6 rounded-full border border-black/20 shrink-0 overflow-hidden grid grid-cols-2"
                                                    >
                                                        <span
                                                            style={{
                                                                backgroundColor: finish.frame_hex,
                                                            }}
                                                        />
                                                        <span
                                                            style={{
                                                                backgroundColor: finish.door_hex,
                                                            }}
                                                        />
                                                    </span>
                                                    <span className="font-medium text-xs truncate">
                                                        {finish.name}
                                                    </span>
                                                </span>
                                                <span
                                                    className={`font-mono-tech text-[10px] shrink-0 ${
                                                        active
                                                            ? 'text-[#A8440E]'
                                                            : 'text-[var(--mm-metallic)]'
                                                    }`}
                                                >
                                                    {finish.price_delta_inr === 0
                                                        ? 'Included'
                                                        : `+${formatInr(finish.price_delta_inr)}`}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>

                            {/* 03 Wall Fastener Kit */}
                            <fieldset className="border-0 p-0 m-0">
                                <legend className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)] mb-2">
                                    {lockModel ? '02' : '03'} · Wall Surface (Free Anchor Kit)
                                </legend>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {(
                                        ['concrete_brick', 'drywall_partition', 'unsure'] as WallType[]
                                    ).map((wallKey) => {
                                        const active = config.wallType === wallKey;
                                        return (
                                            <button
                                                key={wallKey}
                                                type="button"
                                                onClick={() => onChangeConfig({ wallType: wallKey })}
                                                aria-pressed={active}
                                                className={`px-2 py-2 rounded-[2px] text-[10.5px] font-medium border cursor-pointer transition-colors text-center ${
                                                    active
                                                        ? 'bg-[#C4520F] text-[#FAFAF8] border-[#C4520F]'
                                                        : 'bg-[#191B1B] text-[var(--mm-metallic)] border-[var(--border-dark-subtle)] hover:text-[#FAFAF8]'
                                                }`}
                                            >
                                                {WALL_FASTENER_KITS[wallKey].label}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="mt-2.5 rounded-[2px] bg-[#191B1B] border border-[var(--border-dark-subtle)] px-3 py-2.5 text-[11.5px] text-[var(--text-on-dark-muted)] flex items-start gap-2">
                                    <ShieldCheck
                                        className="w-3.5 h-3.5 text-[var(--mm-copper-light)] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>{WALL_FASTENER_KITS[config.wallType].kitSummary}</span>
                                </div>
                            </fieldset>

                            {/* Compact Live Spec Summary */}
                            <dl className="grid grid-cols-3 gap-2 py-3 px-3 rounded-[2px] bg-[#191B1B] border border-[var(--border-dark-subtle)] text-center font-mono-tech text-[10px]">
                                <div>
                                    <dt className="text-[var(--mm-metallic)] uppercase">Depth</dt>
                                    <dd className="text-[#FAFAF8] font-medium mt-0.5">
                                        {selectedModel.depth_mm} mm
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[var(--mm-metallic)] uppercase">Weight</dt>
                                    <dd className="text-[#FAFAF8] font-medium mt-0.5">
                                        {selectedModel.weight_kg.toFixed(1)} kg
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[var(--mm-metallic)] uppercase">Locks</dt>
                                    <dd className="text-[#FAFAF8] font-medium mt-0.5">
                                        {selectedModel.lock_count > 1 ? '2 Zones' : '1 Central'}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Live Factory Estimate & Conversion Actions */}
                        <div className="pt-5 border-t border-[var(--border-dark-subtle)] space-y-4">
                            <div className="flex items-end justify-between gap-3">
                                <div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)] block">
                                        Direct Mumbai Factory Price
                                    </span>
                                    <div
                                        data-testid="configurator-price"
                                        className="font-display text-4xl font-medium text-[#FAFAF8] leading-none mt-1"
                                    >
                                        {formatInr(priceEstimate.unit_price_inr)}
                                    </div>
                                </div>
                                <div className="text-right font-mono-tech text-[11px]">
                                    <div className="line-through text-[var(--mm-metallic)]">
                                        MRP{' '}
                                        {formatInr(
                                            selectedModel.mrp_inr + selectedFinish.price_delta_inr
                                        )}
                                    </div>
                                    {savings > 0 && (
                                        <div className="text-[var(--mm-copper-light)] font-medium mt-0.5">
                                            Save {formatInr(savings)}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <button
                                    type="button"
                                    data-testid="configurator-add-bag"
                                    onClick={() =>
                                        addItem({
                                            model: selectedModel,
                                            finish: selectedFinish,
                                            wallType: config.wallType,
                                            quantity: config.quantity,
                                        })
                                    }
                                    className="btn btn-ivory w-full py-3.5 text-[11px]"
                                >
                                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                                    <Plus className="w-3 h-3 -ml-1.5" aria-hidden="true" />
                                    <span>Add Configuration to Bag</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={onLockInAndQuote}
                                    className="btn btn-secondary w-full py-3.5 text-[11px]"
                                >
                                    <span>Request Factory Quote</span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                            </div>

                            <div className="flex items-center justify-between text-[11px] pt-1">
                                <span className="inline-flex items-center gap-1.5 text-[var(--mm-metallic)]">
                                    <Check
                                        className="w-3.5 h-3.5 text-[var(--mm-copper-light)]"
                                        aria-hidden="true"
                                    />
                                    <span>48h Mumbai dispatch</span>
                                </span>
                                {!lockModel && (
                                    <Link
                                        href={`/products/${selectedModel.slug}`}
                                        className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#FAFAF8] hover:text-[var(--mm-copper-light)] no-underline transition-colors"
                                    >
                                        Full Spec Sheet →
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RevealSection>
    );
};
