import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    ChevronLeft,
    ChevronRight,
    MessageCircle,
    Minus,
    PackageCheck,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Truck,
    Wrench,
} from 'lucide-react';
import type {
    AssetsManifest,
    FactoryInfo,
    FaqItem,
    ProductFinish,
    ProductModel,
    QuoteConfirmation,
    SelectedConfig,
    WallType,
} from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { getProductGallery, getProductMeta, getStudioPlateForSelection } from '@/lib/productMeta';
import { formatInr } from '@/lib/sequenceEngine';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { useMotionContext } from '@/components/LenisProvider';
import { RevealSection } from '@/components/RevealSection';
import { FaqSection } from '@/components/FaqSection';
import { QuoteFormSection } from '@/components/QuoteFormSection';

interface ProductShowProps {
    product: ProductModel;
    models: ProductModel[];
    relatedModels: ProductModel[];
    finishes: ProductFinish[];
    faqs: FaqItem[];
    assets: AssetsManifest;
    factory: FactoryInfo;
    flash?: {
        quoteConfirmation?: QuoteConfirmation | null;
    };
    [key: string]: unknown;
}

const WALL_OPTIONS: { value: WallType; label: string; note: string }[] = [
    {
        value: 'concrete_brick',
        label: 'Solid Concrete / Red Brick',
        note: 'Includes heavy 8 mm nylon expansion bolts & galvanized screws',
    },
    {
        value: 'drywall_partition',
        label: 'AAC Block / Hollow / Partition',
        note: 'Includes load-spreading metal toggle anchors free of charge',
    },
    {
        value: 'unsure',
        label: 'Not Sure Yet',
        note: 'Includes standard RCC anchors plus installer wall-check guide',
    },
];

const ProductShowInner: React.FC<ProductShowProps> = ({
    product,
    models,
    relatedModels,
    finishes,
    faqs,
    factory,
}) => {
    const { props } = usePage<ProductShowProps>();
    const { addItem } = useQuoteBag();
    const { scrollToTarget, reducedMotion } = useMotionContext();

    const defaultFinish = useMemo(
        () => finishes.find((f) => f.is_default) ?? finishes[0],
        [finishes]
    );

    const [selectedFinishId, setSelectedFinishId] = useState<number>(defaultFinish?.id ?? 1);
    const [wallType, setWallType] = useState<WallType>('concrete_brick');
    const [quantity, setQuantity] = useState<number>(1);
    const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
    const [galleryStatus, setGalleryStatus] = useState<string>('');

    const trackRef = useRef<HTMLDivElement | null>(null);
    const settledIdxRef = useRef<number>(0);
    const hasInteractedRef = useRef<boolean>(false);
    const rafRef = useRef<number | null>(null);
    const settleTimerRef = useRef<number | null>(null);

    const selectedFinish = useMemo(
        () => finishes.find((f) => f.id === selectedFinishId) ?? defaultFinish,
        [defaultFinish, finishes, selectedFinishId]
    );

    const meta = useMemo(() => getProductMeta(product), [product]);
    const gallery = useMemo(
        () => getProductGallery(product, selectedFinish),
        [product, selectedFinish]
    );
    const activeSlide = gallery[activeSlideIdx] ?? gallery[0];

    const unitPrice = product.base_price_inr + (selectedFinish?.price_delta_inr ?? 0);
    const mrpPrice = product.mrp_inr + (selectedFinish?.price_delta_inr ?? 0);
    const savings = Math.max(0, mrpPrice - unitPrice);

    const [quoteConfig, setQuoteConfig] = useState<SelectedConfig>({
        modelId: product.id,
        finishId: defaultFinish?.id ?? 1,
        wallType: 'concrete_brick',
        quantity: 1,
        buyerType: 'homeowner',
    });

    const scrollGalleryTo = useCallback(
        (idx: number, smooth = true) => {
            const track = trackRef.current;
            if (!track) return;
            const safeIdx = ((idx % gallery.length) + gallery.length) % gallery.length;
            const child = track.children[safeIdx] as HTMLElement | undefined;
            if (!child) return;
            hasInteractedRef.current = true;
            setActiveSlideIdx(safeIdx);
            const targetLeft = child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2;
            track.scrollTo({
                left: targetLeft,
                behavior: !smooth || reducedMotion ? 'auto' : 'smooth',
            });
        },
        [gallery.length, reducedMotion]
    );

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        const computeNearest = () => {
            const center = track.scrollLeft + track.clientWidth / 2;
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let i = 0; i < track.children.length; i++) {
                const el = track.children[i] as HTMLElement;
                const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestIdx = i;
                }
            }
            return bestIdx;
        };

        const onSettled = () => {
            const idx = computeNearest();
            setActiveSlideIdx(idx);
            if (idx !== settledIdxRef.current) {
                settledIdxRef.current = idx;
                if (hasInteractedRef.current) {
                    const label = gallery[idx]?.label ?? `Photo ${idx + 1}`;
                    setGalleryStatus(`Image ${idx + 1} of ${gallery.length}: ${label}`);
                }
            }
        };

        const supportsScrollEnd = 'onscrollend' in window;

        const onScroll = () => {
            if (rafRef.current === null) {
                rafRef.current = window.requestAnimationFrame(() => {
                    rafRef.current = null;
                    const idx = computeNearest();
                    setActiveSlideIdx((prev) => (prev === idx ? prev : idx));
                });
            }
            if (!supportsScrollEnd) {
                if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
                settleTimerRef.current = window.setTimeout(onSettled, 140);
            }
        };

        track.addEventListener('scroll', onScroll, { passive: true });
        if (supportsScrollEnd) track.addEventListener('scrollend', onSettled);

        return () => {
            track.removeEventListener('scroll', onScroll);
            if (supportsScrollEnd) track.removeEventListener('scrollend', onSettled);
            if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
            if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
        };
    }, [gallery]);

    const syncFinish = (finishId: number) => {
        setSelectedFinishId(finishId);
        setQuoteConfig((prev) => ({ ...prev, finishId }));
        scrollGalleryTo(0, false);
    };

    const syncWallType = (nextWall: WallType) => {
        setWallType(nextWall);
        setQuoteConfig((prev) => ({ ...prev, wallType: nextWall }));
    };

    const syncQty = (nextQty: number) => {
        const safe = Math.min(500, Math.max(1, nextQty));
        setQuantity(safe);
        setQuoteConfig((prev) => ({ ...prev, quantity: safe }));
    };

    const handleAddToBag = () => {
        if (!selectedFinish) return;
        addItem({
            model: product,
            finish: selectedFinish,
            wallType,
            quantity,
        });
    };

    const handleDirectQuoteClick = () => {
        setQuoteConfig((prev) => ({
            ...prev,
            modelId: product.id,
            finishId: selectedFinish?.id ?? prev.finishId,
            wallType,
            quantity,
        }));
        scrollToTarget('#quote-form');
    };

    const whatsappHref = useMemo(() => {
        const digits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
        const text = [
            `Hello Metal Magic (India) Mumbai Factory Team,`,
            `I am viewing the ${product.name} (${product.height_mm}x${product.width_mm}x${product.depth_mm} mm, ${product.pair_capacity} pairs).`,
            `Preferred Finish: ${selectedFinish?.name ?? 'Dual-Tone White & Charcoal'}`,
            `Quantity: ${quantity} unit(s)`,
            `Estimated Factory Price: ${formatInr(unitPrice * quantity)}`,
            `Could you please confirm dispatch timeline and freight to my pincode?`,
        ].join('\n');
        return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
    }, [factory.whatsapp, product, quantity, selectedFinish?.name, unitPrice]);

    const productSchema = useMemo(
        () => ({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: `Metal Magic ${product.name} Wall-Mounted Steel Shoe Cabinet`,
            description: meta.editorialIntro,
            sku: product.slug.toUpperCase(),
            material: '0.8 mm Cold-Rolled Close-Annealed (CRCA) Mild Steel, Oven-Baked Powder Coat',
            brand: { '@type': 'Brand', name: 'Metal Magic (India)' },
            offers: {
                '@type': 'Offer',
                priceCurrency: 'INR',
                price: unitPrice,
                availability: 'https://schema.org/InStock',
                seller: { '@type': 'Organization', name: 'Metal Magic (India)' },
            },
        }),
        [meta.editorialIntro, product.name, product.slug, unitPrice]
    );

    return (
        <>
            <Head title={`${product.name} | Wall-Mounted Steel Shoe Storage`}>
                <meta
                    head-key="description"
                    name="description"
                    content={`${product.name} (${product.pair_capacity} pairs, ${product.height_mm}×${product.width_mm}×${product.depth_mm} mm) in 0.8 mm powder-coated CRCA steel. Direct Mumbai factory price ${formatInr(unitPrice)}.`}
                />
                <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
            </Head>

            {/* Primary Architectural Product Showcase */}
            <section
                data-nav-theme="ivory"
                className="bg-[#F3F0E9] pt-6 sm:pt-10 pb-16 lg:pb-24"
            >
                <div className="mm-container">
                    {/* Breadcrumbs */}
                    <nav aria-label="Breadcrumb" className="mb-6 lg:mb-8">
                        <ol className="flex flex-wrap items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#6C706E] list-none m-0 p-0">
                            <li>
                                <Link href="/" className="hover:text-[#191B1B] no-underline text-inherit">
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">/</li>
                            <li>
                                <Link
                                    href="/collection"
                                    className="hover:text-[#191B1B] no-underline text-inherit"
                                >
                                    Collection
                                </Link>
                            </li>
                            <li aria-hidden="true">/</li>
                            <li className="text-[#191B1B]" aria-current="page">
                                {product.name}
                            </li>
                        </ol>
                    </nav>

                    {/* Mobile-First Product Title + Price Summary Above Gallery */}
                    <div className="lg:hidden mb-5 space-y-2">
                        <span className="editorial-kicker">
                            {meta.editionCode} · {meta.subtitle}
                        </span>
                        <div className="flex items-baseline justify-between gap-3">
                            <h1 className="font-display text-4xl font-medium text-[#191B1B] leading-[1.02]">
                                {product.name}
                            </h1>
                            <div className="text-right shrink-0">
                                <div className="font-mono-tech text-xl font-semibold text-[#191B1B]">
                                    {formatInr(unitPrice)}
                                </div>
                                <div className="font-mono-tech text-[10.5px] line-through text-[#6C706E]">
                                    MRP {formatInr(mrpPrice)}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                        {/* Left 7 Columns: Accessible Scroll-Snap Touch-Swipeable Product Gallery */}
                        <div
                            role="region"
                            aria-roledescription="carousel"
                            aria-label={`${product.name} photographs`}
                            className="lg:col-span-7 space-y-4"
                        >
                            <div className="relative border border-[var(--border-subtle)] rounded-[2px] overflow-hidden bg-[#ECE9E4]">
                                {/* Prev / Next Controls before Track in DOM order */}
                                <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-20 flex items-center justify-between">
                                    <span className="chip !px-2.5 !py-1 sm:!px-3 sm:!py-1.5 !text-[9.5px] sm:!text-[10px] bg-[#191B1B]/86 text-[#FAFAF8] backdrop-blur-xs">
                                        0{activeSlideIdx + 1} / 0{gallery.length} · {activeSlide.label}
                                    </span>

                                    <div className="pointer-events-auto flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => scrollGalleryTo(activeSlideIdx - 1)}
                                            aria-label="Previous product photograph"
                                            className="w-10 h-10 rounded-[2px] bg-[#FAFAF8]/94 border border-[var(--border-subtle)] inline-flex items-center justify-center text-[#191B1B] hover:border-[#191B1B] cursor-pointer transition-colors"
                                        >
                                            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => scrollGalleryTo(activeSlideIdx + 1)}
                                            aria-label="Next product photograph"
                                            className="w-10 h-10 rounded-[2px] bg-[#FAFAF8]/94 border border-[var(--border-subtle)] inline-flex items-center justify-center text-[#191B1B] hover:border-[#191B1B] cursor-pointer transition-colors"
                                        >
                                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                        </button>
                                    </div>
                                </div>

                                <div
                                    ref={trackRef}
                                    tabIndex={0}
                                    role="group"
                                    aria-label="Product gallery slides"
                                    onKeyDown={(e) => {
                                        if (e.key === 'ArrowRight') {
                                            e.preventDefault();
                                            scrollGalleryTo(activeSlideIdx + 1);
                                        } else if (e.key === 'ArrowLeft') {
                                            e.preventDefault();
                                            scrollGalleryTo(activeSlideIdx - 1);
                                        }
                                    }}
                                    className="mm-pdp-carousel-track"
                                >
                                    {gallery.map((slide, idx) => (
                                        <div
                                            key={`${slide.id}-${slide.src}`}
                                            role="group"
                                            aria-roledescription="slide"
                                            aria-label={`${idx + 1} of ${gallery.length}: ${slide.label}`}
                                            className={`aspect-[4/3] sm:aspect-[16/11] flex items-center justify-center ${
                                                slide.isStudioPlate ? 'bg-[#ECE9E4]' : 'bg-[#191B1B]'
                                            }`}
                                        >
                                            <img
                                                src={slide.src}
                                                alt={slide.caption}
                                                width={1200}
                                                height={900}
                                                fetchPriority={idx === 0 ? 'high' : 'low'}
                                                loading={idx === 0 ? 'eager' : 'lazy'}
                                                decoding={idx === 0 ? 'sync' : 'async'}
                                                draggable={false}
                                                className={`w-full h-full object-center select-none ${
                                                    slide.isStudioPlate
                                                        ? 'object-contain'
                                                        : 'object-cover'
                                                }`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <p className="visually-hidden" role="status" aria-live="polite">
                                {galleryStatus}
                            </p>

                            <div className="flex items-center justify-between gap-4">
                                <p className="text-xs text-[#4D5150] font-mono-tech">
                                    {activeSlide.caption}
                                </p>
                                <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E] shrink-0">
                                    Swipe or Click
                                </span>
                            </div>

                            {/* Gallery Thumbnail Navigation Rail */}
                            <nav
                                aria-label="Choose a product photograph"
                                className="grid grid-cols-3 sm:grid-cols-6 gap-2.5"
                            >
                                {gallery.map((slide, idx) => {
                                    const active = idx === activeSlideIdx;
                                    return (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            onClick={() => scrollGalleryTo(idx)}
                                            aria-current={active ? 'true' : undefined}
                                            aria-label={`Show ${slide.label} photograph`}
                                            className={`group text-left rounded-[2px] border overflow-hidden bg-[#FAFAF8] cursor-pointer transition-all ${
                                                active
                                                    ? 'border-[#B9653D] ring-2 ring-[#B9653D]/35'
                                                    : 'border-[var(--border-subtle)] hover:border-[#191B1B]'
                                            }`}
                                        >
                                            <div
                                                className={`aspect-[4/3] overflow-hidden ${
                                                    slide.isStudioPlate
                                                        ? 'bg-[#ECE9E4]'
                                                        : 'bg-[#191B1B]'
                                                }`}
                                            >
                                                <img
                                                    src={slide.src}
                                                    alt=""
                                                    width={240}
                                                    height={180}
                                                    loading="lazy"
                                                    className={`w-full h-full ${
                                                        slide.isStudioPlate
                                                            ? 'object-contain'
                                                            : 'object-cover'
                                                    }`}
                                                />
                                            </div>
                                            <span
                                                className={`block px-1.5 py-1.5 font-mono-tech text-[9px] uppercase tracking-[0.08em] truncate ${
                                                    active
                                                        ? 'bg-[#191B1B] text-[#FAFAF8]'
                                                        : 'bg-[#FAFAF8] text-[#4D5150]'
                                                }`}
                                            >
                                                {slide.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>

                        {/* Right 5 Columns: Sticky Architectural Configuration & Purchase Rail */}
                        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 bg-[#FAFAF8] border border-[var(--border-subtle)] rounded-[2px] p-6 sm:p-8 shadow-[var(--shadow-card)]">
                            <div className="hidden lg:block space-y-3 pb-5 border-b border-[var(--border-subtle)]">
                                <span className="editorial-kicker">
                                    {meta.editionCode} · {meta.subtitle}
                                </span>
                                <h1 className="font-display text-4xl xl:text-[2.9rem] font-medium leading-[1.02] text-[#191B1B]">
                                    {product.name}
                                </h1>
                                <p className="text-sm text-[#2B2E2D] leading-snug">
                                    {meta.idealFor}.
                                </p>
                            </div>

                            <p className="lg:hidden text-sm text-[#2B2E2D] leading-snug pb-4 border-b border-[var(--border-subtle)]">
                                {meta.idealFor}.
                            </p>

                            {/* Pricing Ledger */}
                            <div className="hidden lg:flex items-end justify-between gap-4">
                                <div>
                                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#6C706E] block">
                                        Direct Mumbai Factory Price
                                    </span>
                                    <div
                                        data-testid="pdp-price"
                                        className="font-display text-4xl font-medium text-[#191B1B] mt-1 leading-none"
                                    >
                                        {formatInr(unitPrice)}
                                    </div>
                                    <span className="text-[11px] text-[#6C706E] block mt-1.5">
                                        Includes anchor kit &amp; twin keys · Freight confirmed by pincode
                                    </span>
                                </div>
                                <div className="text-right font-mono-tech text-xs">
                                    <div className="line-through text-[#6C706E]">
                                        MRP {formatInr(mrpPrice)}
                                    </div>
                                    {savings > 0 && (
                                        <span className="inline-block mt-1 px-2 py-0.5 rounded-[2px] bg-[#B9653D]/12 text-[#964D2B] font-medium">
                                            Save {formatInr(savings)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Key Dimension Trio */}
                            <dl className="grid grid-cols-3 gap-2 py-3.5 px-3 bg-[#F3F0E9] border border-[var(--border-subtle)] rounded-[2px] text-center font-mono-tech text-[11px]">
                                <div>
                                    <dt className="text-[#6C706E] uppercase text-[10px]">Capacity</dt>
                                    <dd className="font-semibold text-[#191B1B] mt-0.5">
                                        {product.pair_capacity} Pairs
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[#6C706E] uppercase text-[10px]">Depth</dt>
                                    <dd className="font-semibold text-[#964D2B] mt-0.5">
                                        {product.depth_mm} mm
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[#6C706E] uppercase text-[10px]">Height</dt>
                                    <dd className="font-semibold text-[#191B1B] mt-0.5">
                                        {product.height_mm} mm
                                    </dd>
                                </div>
                            </dl>

                            {/* Finish Swatches */}
                            <fieldset className="border-0 p-0 m-0 space-y-2.5">
                                <legend className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#4D5150]">
                                    Powder-Coat Finish:{' '}
                                    <strong className="text-[#191B1B]">{selectedFinish?.name}</strong>
                                </legend>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {finishes.map((finish) => {
                                        const active = finish.id === selectedFinish?.id;
                                        return (
                                            <button
                                                key={finish.id}
                                                type="button"
                                                onClick={() => syncFinish(finish.id)}
                                                aria-pressed={active}
                                                className={`flex items-center gap-2.5 p-2.5 rounded-[2px] border text-left cursor-pointer transition-colors ${
                                                    active
                                                        ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                        : 'bg-[#F3F0E9]/70 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]'
                                                }`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="w-6 h-6 rounded-full border border-black/15 shrink-0 overflow-hidden grid grid-cols-2"
                                                >
                                                    <span style={{ backgroundColor: finish.frame_hex }} />
                                                    <span style={{ backgroundColor: finish.door_hex }} />
                                                </span>
                                                <span className="min-w-0 leading-snug">
                                                    <span className="block text-[11.5px] sm:text-xs font-medium">
                                                        {finish.name}
                                                    </span>
                                                    <span
                                                        className={`block font-mono-tech text-[10px] mt-0.5 ${
                                                            active
                                                                ? 'text-[var(--mm-copper-light)]'
                                                                : 'text-[#6C706E]'
                                                        }`}
                                                    >
                                                        {finish.price_delta_inr === 0
                                                            ? 'Included'
                                                            : `+${formatInr(finish.price_delta_inr)}`}
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>

                            {/* Free Wall Anchor Kit Selector */}
                            <fieldset className="border-0 p-0 m-0 space-y-2">
                                <legend className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#4D5150]">
                                    Wall Surface (Free Anchor Kit)
                                </legend>
                                <div className="space-y-1.5">
                                    {WALL_OPTIONS.map((opt) => {
                                        const active = wallType === opt.value;
                                        return (
                                            <label
                                                key={opt.value}
                                                className={`mm-choice-card flex items-start gap-2.5 p-2.5 rounded-[2px] border-[1.5px] cursor-pointer transition-colors ${
                                                    active
                                                        ? 'border-[#191B1B] bg-white'
                                                        : 'border-[#141616]/25 bg-white hover:border-[#191B1B]'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="pdp_wall_type"
                                                    value={opt.value}
                                                    checked={active}
                                                    onChange={() => syncWallType(opt.value)}
                                                    className="mt-1 accent-[#B9653D]"
                                                />
                                                <span className="text-xs leading-snug">
                                                    <strong className="block text-[#191B1B]">
                                                        {opt.label}
                                                    </strong>
                                                    <span className="text-[#4D5150]">{opt.note}</span>
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </fieldset>

                            {/* Quantity + Conversion Buttons */}
                            <div className="space-y-3 pt-2">
                                <div className="flex items-center gap-3">
                                    <div className="inline-flex items-center border border-[var(--border-interactive)] rounded-[2px] bg-white">
                                        <button
                                            type="button"
                                            onClick={() => syncQty(quantity - 1)}
                                            aria-label="Decrease quantity"
                                            className="w-10 h-11 inline-flex items-center justify-center text-[#191B1B] hover:bg-[#F3F0E9] cursor-pointer"
                                        >
                                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                        </button>
                                        <span
                                            data-testid="pdp-qty"
                                            className="w-10 text-center font-mono-tech text-sm font-semibold"
                                        >
                                            {quantity}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => syncQty(quantity + 1)}
                                            aria-label="Increase quantity"
                                            className="w-10 h-11 inline-flex items-center justify-center text-[#191B1B] hover:bg-[#F3F0E9] cursor-pointer"
                                        >
                                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        data-testid="pdp-add-to-bag"
                                        onClick={handleAddToBag}
                                        className="btn btn-primary flex-1 py-3.5 text-[11px]"
                                    >
                                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                                        <span>Add to Quote Bag</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleDirectQuoteClick}
                                        className="btn btn-secondary py-3 text-[11px]"
                                    >
                                        <span>Request Factory Quote</span>
                                    </button>
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-ghost-light py-3 text-[11px]"
                                    >
                                        <MessageCircle
                                            className="w-4 h-4 text-[#B9653D]"
                                            aria-hidden="true"
                                        />
                                        <span>Ask on WhatsApp</span>
                                    </a>
                                </div>
                            </div>

                            {/* Verified Assurances */}
                            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs text-[#4D5150]">
                                <div className="flex items-center gap-2.5">
                                    <PackageCheck className="w-4 h-4 text-[#B9653D] shrink-0" aria-hidden="true" />
                                    <span>{factory.dispatch_lead_time} · Ships assembled</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <Wrench className="w-4 h-4 text-[#B9653D] shrink-0" aria-hidden="true" />
                                    <span>{meta.mountingPoints} concealed rear keyhole anchor points</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <ShieldCheck className="w-4 h-4 text-[#B9653D] shrink-0" aria-hidden="true" />
                                    <span>6% off on 5+ units · 12% off on 10+ units</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Engineering Highlights, Corridor Clearance, Specifications & Shipping */}
            <RevealSection
                navTheme="white"
                className="bg-[#FAFAF8] mm-section border-t border-[var(--border-subtle)]"
            >
                <div className="mm-container grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-5 space-y-7">
                        <div className="space-y-4">
                            <span className="editorial-kicker">Construction Details</span>
                            <h2 className="type-section text-[#191B1B]">
                                Engineered for Everyday Order.
                            </h2>
                            <ul className="space-y-3 list-none m-0 p-0">
                                {meta.highlights.map((line) => (
                                    <li
                                        key={line}
                                        className="flex items-start gap-2.5 text-sm text-[#4D5150] leading-relaxed"
                                    >
                                        <span className="w-4 h-4 rounded-[2px] bg-[#B9653D] text-[#FAFAF8] inline-flex items-center justify-center shrink-0 mt-0.5">
                                            <Check className="w-3 h-3" aria-hidden="true" />
                                        </span>
                                        <span>{line}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Visual Corridor Clearance Proof Card */}
                        <div className="p-5 sm:p-6 bg-[#F3F0E9] border border-[var(--border-subtle)] rounded-[2px] space-y-4">
                            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#964D2B]">
                                950 mm Apartment Corridor Clearance
                            </div>
                            <div className="space-y-2.5">
                                <div>
                                    <div className="flex justify-between font-mono-tech text-[10.5px] mb-1">
                                        <span className="text-[#191B1B] font-medium">
                                            Metal Magic ({product.depth_mm} mm)
                                        </span>
                                        <span className="text-[#964D2B] font-medium">
                                            798 mm Walk Clear (84%)
                                        </span>
                                    </div>
                                    <div className="h-2.5 w-full bg-white border border-[var(--border-subtle)] rounded-full overflow-hidden">
                                        <div className="h-full bg-[#B9653D] w-[16%]" />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between font-mono-tech text-[10.5px] mb-1 text-[#6C706E]">
                                        <span>Standard Wood Cabinet (360 mm)</span>
                                        <span>590 mm Left (62%)</span>
                                    </div>
                                    <div className="h-2.5 w-full bg-white border border-[var(--border-subtle)] rounded-full overflow-hidden">
                                        <div className="h-full bg-[#6C706E]/55 w-[38%]" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-[#191B1B] text-[#FAFAF8] rounded-[2px] space-y-4">
                            <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Installation &amp; Pan-India Shipping</span>
                            </div>
                            <h3 className="font-display text-2xl font-medium text-[#FAFAF8]">
                                Straightforward 20-Minute Flush Mount
                            </h3>
                            <p className="text-sm text-[var(--text-on-dark-muted)] leading-relaxed">
                                Delivered fully assembled in a corner-guarded triple-layer carton
                                with a 1:1 paper drill template, free fasteners for{' '}
                                {meta.mountingPoints} concealed rear wall points, and twin keys per
                                lock.
                            </p>
                            <Link
                                href="/policies"
                                className="mm-link-underline text-[#FAFAF8] hover:text-[var(--mm-copper-light)]"
                            >
                                <span>Read Shipping &amp; Mounting Guide</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-7 space-y-5">
                        <span className="editorial-kicker">Verified Specification Ledger</span>
                        <h2 className="type-section text-[#191B1B]">
                            Dimensions, Steel Gauge &amp; Hardware.
                        </h2>

                        <div className="border border-[var(--border-subtle)] rounded-[2px] bg-white overflow-hidden">
                            <dl className="divide-y divide-[var(--border-subtle)] text-sm">
                                {[
                                    ['Model Edition', `${product.name} (${meta.editionCode})`],
                                    [
                                        'Overall Dimensions (H × W × D)',
                                        `${product.height_mm} × ${product.width_mm} × ${product.depth_mm} mm`,
                                    ],
                                    ['Wall Projection', `${product.depth_mm} mm (6 in flush mount)`],
                                    [
                                        'Footwear Capacity',
                                        `Up to ${product.pair_capacity} pairs across ${product.shelves_count} linked tilt-out trays`,
                                    ],
                                    [
                                        'Footwear Fit Range',
                                        'Fits up to men’s UK 11 sneakers, formal shoes, heels, and flats',
                                    ],
                                    [
                                        'Sheet Metal Gauge',
                                        `${product.steel_gauge_mm.toFixed(1)} mm Cold-Rolled Close-Annealed (CRCA) mild steel`,
                                    ],
                                    [
                                        'Surface Coating',
                                        selectedFinish?.finish_spec ??
                                            '7-Tank Zinc-Phosphated 200 °C Oven-Baked Powder Coat',
                                    ],
                                    ['Net Steel Weight', `${product.weight_kg.toFixed(1)} kg`],
                                    ['Locking Architecture', meta.lockDescription],
                                    [
                                        'Ventilation',
                                        'Laser-cut X louvers across all drawer fronts and both side panels',
                                    ],
                                    [
                                        'Wall Anchor Points',
                                        `${meta.mountingPoints} concealed rear keyhole mounting slots`,
                                    ],
                                    ['Manufactured In', `${factory.district}, ${factory.city}, India`],
                                ].map(([term, value]) => (
                                    <div
                                        key={term}
                                        className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-5 py-3.5"
                                    >
                                        <dt className="sm:col-span-5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#6C706E]">
                                            {term}
                                        </dt>
                                        <dd className="sm:col-span-7 text-[#191B1B] font-medium">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </div>
            </RevealSection>

            {/* Product FAQs */}
            <FaqSection
                faqs={faqs}
                heading={`Questions About the ${product.name}.`}
                subtitle="Clear facts on monsoon durability, UK 11 shoe sizing, wall mounting, and lock security."
            />

            {/* Direct Factory Quote Section */}
            <QuoteFormSection
                models={models}
                finishes={finishes}
                factory={factory}
                config={quoteConfig}
                onChangeConfig={(patch) => setQuoteConfig((prev) => ({ ...prev, ...patch }))}
                initialConfirmation={props.flash?.quoteConfirmation ?? null}
                kicker={`Direct Factory Desk · ${product.name}`}
                heading="Reserve Your Cabinet From Our Mumbai Floor."
                subheading="Confirm your finish, free wall fastener kit, and delivery pincode to receive confirmed dispatch dates and freight."
            />

            {/* Related Editions */}
            <RevealSection
                navTheme="white"
                className="bg-[#FAFAF8] mm-section border-t border-[var(--border-subtle)] pb-28 lg:pb-24"
            >
                <div className="mm-container">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                        <div className="space-y-2">
                            <span className="editorial-kicker">Other Proportions</span>
                            <h2 className="type-section text-[#191B1B]">
                                Explore Related Editions.
                            </h2>
                        </div>
                        <Link
                            href="/collection"
                            className="mm-link-underline text-[#191B1B] hover:text-[#964D2B]"
                        >
                            <span>View Full Collection</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {relatedModels.map((rel) => {
                            const relImg = getStudioPlateForSelection(rel, selectedFinish);
                            const relMeta = getProductMeta(rel);
                            return (
                                <Link
                                    key={rel.id}
                                    href={`/products/${rel.slug}`}
                                    className="mm-card overflow-hidden bg-[#FAFAF8] no-underline group flex flex-col"
                                >
                                    <div className="aspect-[4/3] bg-[#ECE9E4] border-b border-[var(--border-subtle)] overflow-hidden">
                                        <img
                                            src={relImg}
                                            alt={rel.name}
                                            width={720}
                                            height={540}
                                            loading="lazy"
                                            className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                        />
                                    </div>
                                    <div className="p-5 flex items-center justify-between gap-3">
                                        <div>
                                            <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#964D2B] block">
                                                {relMeta.editionCode} · {rel.pair_capacity} Pairs
                                            </span>
                                            <div className="font-display text-2xl font-medium text-[#191B1B] group-hover:text-[#964D2B] transition-colors mt-0.5">
                                                {rel.name}
                                            </div>
                                        </div>
                                        <div className="font-mono-tech text-sm font-semibold text-[#191B1B]">
                                            {formatInr(rel.base_price_inr)}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </RevealSection>

            {/* Dedicated Mobile Sticky Bottom Quick-Purchase Bar (< 1024px) */}
            <div
                className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#191B1B]/95 backdrop-blur-md border-t border-[var(--border-dark-subtle)] px-4 pt-3 flex items-center justify-between gap-3"
                style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
            >
                <div className="min-w-0">
                    <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[var(--mm-copper-light)] truncate">
                        {product.name} · {selectedFinish?.name.split(' ')[0]}
                    </div>
                    <div className="font-mono-tech text-base font-semibold text-[#FAFAF8]">
                        {formatInr(unitPrice * quantity)}
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={handleAddToBag}
                        className="btn btn-ivory text-[10.5px] py-2.5 px-4"
                    >
                        <span>+ Bag</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleDirectQuoteClick}
                        className="btn btn-secondary text-[10.5px] py-2.5 px-4"
                    >
                        <span>Quote</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default function ProductShow(props: ProductShowProps) {
    return (
        <SiteLayout assets={props.assets} factory={props.factory} hideMobileDock>
            <ProductShowInner {...props} />
        </SiteLayout>
    );
}
