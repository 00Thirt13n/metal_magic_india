import React, { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Check, Plus, ShieldCheck, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import type { AssetsManifest, FactoryInfo, ProductFinish, ProductModel } from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { getProductMeta, getStudioPlateForSelection } from '@/lib/productMeta';
import { formatInr } from '@/lib/sequenceEngine';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { MotionReveal } from '@/components/RevealSection';

interface CollectionPageProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    assets: AssetsManifest;
    factory: FactoryInfo;
}

type TierFilter = 'all' | 'compact' | 'tall';
type LockFilter = 'all' | 'single' | 'dual';
type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'capacity_desc';

const CollectionInner: React.FC<CollectionPageProps> = ({ models, finishes }) => {
    const { addItem } = useQuoteBag();
    const defaultFinish = finishes.find((f) => f.is_default) ?? finishes[0];

    const [tierFilter, setTierFilter] = useState<TierFilter>('all');
    const [lockFilter, setLockFilter] = useState<LockFilter>('all');
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [activeFinishId, setActiveFinishId] = useState<number>(defaultFinish?.id ?? 1);

    const activeFinish = useMemo(
        () => finishes.find((f) => f.id === activeFinishId) ?? defaultFinish,
        [activeFinishId, defaultFinish, finishes]
    );

    const filteredModels = useMemo(() => {
        const list = models.filter((model) => {
            if (tierFilter === 'compact' && model.shelves_count > 3) return false;
            if (tierFilter === 'tall' && model.shelves_count < 4) return false;
            if (lockFilter === 'single' && model.lock_count !== 1) return false;
            if (lockFilter === 'dual' && model.lock_count < 2) return false;
            return true;
        });

        return [...list].sort((a, b) => {
            if (sortBy === 'price_asc') return a.base_price_inr - b.base_price_inr;
            if (sortBy === 'price_desc') return b.base_price_inr - a.base_price_inr;
            if (sortBy === 'capacity_desc') return b.pair_capacity - a.pair_capacity;
            return a.sort_order - b.sort_order;
        });
    }, [lockFilter, models, sortBy, tierFilter]);

    const resetFilters = () => {
        setTierFilter('all');
        setLockFilter('all');
        setSortBy('featured');
    };

    const maxHeightMm = useMemo(
        () => Math.max(...models.map((m) => m.height_mm), 1690),
        [models]
    );

    return (
        <>
            <Head title="Collection | Wall-Mounted Steel Shoe Storage">
                <meta
                    head-key="description"
                    name="description"
                    content="Explore all four slim 152 mm wall-mounted CRCA steel shoe storage editions from Metal Magic (India): 2-Shelf Compact, 3-Shelf Foyer, 4-Shelf Urban, and 5-Shelf Family Tower."
                />
            </Head>

            {/* Deep Charcoal Architectural Collection Opening */}
            <section
                data-nav-theme="dark"
                className="bg-[#191B1B] text-[#FAFAF8] pt-12 sm:pt-16 pb-12 lg:pb-16 border-b border-[var(--border-dark-subtle)] mm-dark-surface-grain"
            >
                <div className="mm-container">
                    <nav aria-label="Breadcrumb" className="mb-6">
                        <ol className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[var(--mm-metallic)] list-none m-0 p-0">
                            <li>
                                <Link href="/" className="hover:text-[#FAFAF8] no-underline text-inherit">
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">/</li>
                            <li className="text-[#FAFAF8]" aria-current="page">
                                Collection
                            </li>
                        </ol>
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                        <div className="lg:col-span-7 space-y-4">
                            <span className="editorial-kicker-dark">
                                Wall-Mounted Steel Architecture
                            </span>
                            <h1 className="type-statement text-[#FAFAF8]">
                                The{' '}
                                <span className="italic font-normal text-[#F3F0E9]">
                                    Collection.
                                </span>
                            </h1>
                        </div>
                        <p className="lg:col-span-5 text-sm sm:text-base text-[#F0EEE8] leading-snug max-w-[38ch]">
                            Four vertical sizes. Same 152 mm slim CRCA steel profile and 200 °C
                            oven-baked coat.
                        </p>
                    </div>

                    {/* Crisp Spec Ribbon */}
                    <dl className="mt-10 pt-6 border-t border-[var(--border-dark-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-5 font-mono-tech text-[11px]">
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                Uniform Depth
                            </dt>
                            <dd className="text-[#FAFAF8] font-medium mt-1">152 mm (6 Inches)</dd>
                        </div>
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                Capacities
                            </dt>
                            <dd className="text-[#FAFAF8] font-medium mt-1">6 · 9 · 12 · 15 Pairs</dd>
                        </div>
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                Steel &amp; Coat
                            </dt>
                            <dd className="text-[#FAFAF8] font-medium mt-1">0.8 mm CRCA · 200 °C</dd>
                        </div>
                        <div>
                            <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                Factory Dispatch
                            </dt>
                            <dd className="text-[var(--mm-copper-light)] font-medium mt-1">
                                48h Mumbai · Free Anchors
                            </dd>
                        </div>
                    </dl>
                </div>
            </section>

            {/* Sticky Filter, Finish Preview & Sort Bar */}
            <section
                data-nav-theme="white"
                aria-label="Filter and sort collection"
                className="sticky top-[64px] z-20 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[var(--border-subtle)] py-3.5 shadow-[0_8px_24px_-20px_rgba(25,27,27,0.35)]"
            >
                <div className="mm-container flex flex-col xl:flex-row xl:items-center xl:flex-nowrap justify-between gap-3">
                    <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E] mr-0.5 shrink-0">
                            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tier:</span>
                        </span>
                        {(
                            [
                                { id: 'all', label: `All (${models.length})` },
                                { id: 'compact', label: 'Compact (2–3)' },
                                { id: 'tall', label: 'Tall (4–5)' },
                            ] as { id: TierFilter; label: string }[]
                        ).map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setTierFilter(opt.id)}
                                aria-pressed={tierFilter === opt.id}
                                className={`px-2.5 py-1.5 rounded-[2px] text-[11.5px] font-medium border whitespace-nowrap cursor-pointer transition-colors ${
                                    tierFilter === opt.id
                                        ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                        : 'bg-[#F3F0E9] text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}

                        <span className="hidden sm:inline text-[var(--border-interactive)] mx-0.5">
                            /
                        </span>

                        {(
                            [
                                { id: 'all', label: 'Any Lock' },
                                { id: 'single', label: 'Single Lock' },
                                { id: 'dual', label: 'Dual Lock' },
                            ] as { id: LockFilter; label: string }[]
                        ).map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setLockFilter(opt.id)}
                                aria-pressed={lockFilter === opt.id}
                                className={`px-2.5 py-1.5 rounded-[2px] text-[11.5px] font-medium border whitespace-nowrap cursor-pointer transition-colors ${
                                    lockFilter === opt.id
                                        ? 'bg-[#B9653D] text-[#FAFAF8] border-[#B9653D]'
                                        : 'bg-[#F3F0E9] text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap xl:flex-nowrap items-center justify-between xl:justify-end gap-3 shrink-0">
                        {/* Finish Swatches + Live Active Finish Label */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E]">
                                Finish:
                            </span>
                            <div className="flex items-center gap-1.5">
                                {finishes.map((finish) => {
                                    const active = finish.id === activeFinish?.id;
                                    return (
                                        <button
                                            key={finish.id}
                                            type="button"
                                            onClick={() => setActiveFinishId(finish.id)}
                                            aria-label={`Preview all cabinets in ${finish.name}`}
                                            aria-pressed={active}
                                            title={finish.name}
                                            className={`w-7 h-7 rounded-full p-0.5 border cursor-pointer transition-transform ${
                                                active
                                                    ? 'border-[#B9653D] scale-110 ring-2 ring-[#B9653D]/25'
                                                    : 'border-[var(--border-interactive)] hover:border-[#191B1B]'
                                            }`}
                                        >
                                            <span className="w-full h-full rounded-full overflow-hidden grid grid-cols-2 border border-black/15">
                                                <span style={{ backgroundColor: finish.frame_hex }} />
                                                <span style={{ backgroundColor: finish.door_hex }} />
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            {activeFinish && (
                                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#F3F0E9] border border-[var(--border-subtle)] font-mono-tech text-[10px] text-[#191B1B]">
                                    <span>{activeFinish.name}</span>
                                    <span className="text-[#964D2B]">
                                        {activeFinish.price_delta_inr === 0
                                            ? 'Included'
                                            : `+${formatInr(activeFinish.price_delta_inr)}`}
                                    </span>
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="collection-sort"
                                className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E]"
                            >
                                Sort:
                            </label>
                            <select
                                id="collection-sort"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                className="bg-[#F3F0E9] border border-[var(--border-subtle)] rounded-[2px] px-3 py-1.5 text-xs font-medium text-[#191B1B] cursor-pointer"
                            >
                                <option value="featured">Recommended Order</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                                <option value="capacity_desc">Capacity: High to Low</option>
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* Product Gallery Grid */}
            <section data-nav-theme="ivory" className="bg-[#F3F0E9] mm-section-sm">
                <div className="mm-container">
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4D5150]">
                        <span>
                            Showing <strong className="text-[#191B1B]">{filteredModels.length}</strong> of{' '}
                            {models.length} editions in{' '}
                            <strong className="text-[#191B1B]">{activeFinish?.name}</strong>
                        </span>
                        {(tierFilter !== 'all' || lockFilter !== 'all') && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#964D2B] hover:underline cursor-pointer"
                            >
                                Reset Filters
                            </button>
                        )}
                    </div>

                    {filteredModels.length === 0 ? (
                        <div className="mm-card p-12 text-center space-y-4">
                            <p className="font-display text-3xl text-[#191B1B]">
                                No cabinets match that exact filter combination.
                            </p>
                            <p className="text-sm text-[#4D5150]">
                                Dual cam locks are engineered specifically for our full-height
                                5-Shelf Family Tower.
                            </p>
                            <button type="button" onClick={resetFilters} className="btn btn-primary text-xs">
                                Show All Four Editions
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                            {filteredModels.map((model, idx) => {
                                const meta = getProductMeta(model);
                                const unitPrice =
                                    model.base_price_inr + (activeFinish?.price_delta_inr ?? 0);
                                const mrpPrice =
                                    model.mrp_inr + (activeFinish?.price_delta_inr ?? 0);
                                const savings = Math.max(0, mrpPrice - unitPrice);
                                const imageSrc = getStudioPlateForSelection(model, activeFinish);

                                return (
                                    <MotionReveal key={model.id} direction="up" delay={(idx % 2) * 0.06}>
                                        <article className="mm-card h-full flex flex-col overflow-hidden bg-[#FAFAF8] group">
                                            <Link
                                                href={`/products/${model.slug}`}
                                                className="relative block bg-[#ECE9E4] aspect-[4/3] overflow-hidden border-b border-[var(--border-subtle)]"
                                            >
                                                <img
                                                    src={imageSrc}
                                                    alt={`${model.name} in ${activeFinish?.name ?? 'Dual-Tone'}`}
                                                    width={1200}
                                                    height={900}
                                                    fetchPriority={idx === 0 ? 'high' : undefined}
                                                    loading={idx < 2 ? 'eager' : 'lazy'}
                                                    className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                                />
                                                <span className="absolute top-4 left-4 chip bg-[#191B1B]/88 text-[#FAFAF8]">
                                                    {meta.editionCode} · {model.pair_capacity} Pairs
                                                </span>
                                                {savings > 0 && (
                                                    <span className="absolute top-4 right-4 chip bg-[#B9653D] text-[#FAFAF8]">
                                                        Save {formatInr(savings)}
                                                    </span>
                                                )}
                                                <span className="absolute bottom-4 right-4 font-mono-tech text-[10px] px-2.5 py-1 bg-[#FAFAF8]/94 text-[#191B1B] border border-[#191B1B]/10 rounded-[2px]">
                                                    {model.height_mm} × {model.width_mm} × {model.depth_mm} mm
                                                </span>
                                            </Link>

                                            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                                                <div className="space-y-4">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#964D2B]">
                                                                {meta.differentiator}
                                                            </span>
                                                            <h2 className="type-card text-[#191B1B] mt-1">
                                                                <Link
                                                                    href={`/products/${model.slug}`}
                                                                    className="text-inherit hover:text-[#964D2B] no-underline transition-colors"
                                                                >
                                                                    {model.name}
                                                                </Link>
                                                            </h2>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <div className="font-mono-tech text-xl font-semibold text-[#191B1B]">
                                                                {formatInr(unitPrice)}
                                                            </div>
                                                            <div className="font-mono-tech text-[11px] line-through text-[#6C706E]">
                                                                MRP {formatInr(mrpPrice)}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <p className="text-sm text-[#2B2E2D] leading-snug">
                                                        {meta.idealFor}.
                                                    </p>

                                                    <dl className="grid grid-cols-4 gap-2 pt-3.5 font-mono-tech text-[11px] border-t border-[var(--border-subtle)]">
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[9.5px]">
                                                                Weight
                                                            </dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {model.weight_kg.toFixed(1)} kg
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[9.5px]">
                                                                Steel
                                                            </dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {model.steel_gauge_mm.toFixed(1)} mm
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[9.5px]">
                                                                Locks
                                                            </dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {model.lock_count > 1 ? 'Dual Cam' : 'Central'}
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[9.5px]">
                                                                Anchors
                                                            </dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {meta.mountingPoints} Points
                                                            </dd>
                                                        </div>
                                                    </dl>
                                                </div>

                                                <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
                                                    <Link
                                                        href={`/products/${model.slug}`}
                                                        className="btn btn-primary flex-1 text-[11px] py-3"
                                                    >
                                                        <span>Explore Details</span>
                                                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (!activeFinish) return;
                                                            addItem({
                                                                model,
                                                                finish: activeFinish,
                                                                wallType: 'concrete_brick',
                                                                quantity: 1,
                                                            });
                                                        }}
                                                        className="btn btn-ghost-light text-[11px] py-3 px-4"
                                                    >
                                                        <ShoppingBag className="w-3.5 h-3.5 text-[#B9653D]" aria-hidden="true" />
                                                        <Plus className="w-3 h-3 -ml-1" aria-hidden="true" />
                                                        <span>Add</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    </MotionReveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Proportional Sizing Matrix */}
            <section
                data-nav-theme="white"
                className="bg-[#FAFAF8] mm-section-sm border-t border-[var(--border-subtle)]"
            >
                <div className="mm-container">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                        <div className="space-y-2">
                            <span className="editorial-kicker">Sizing Matrix</span>
                            <h2 className="type-section text-[#191B1B]">
                                Compare Proportions &amp; Capacity at a Glance.
                            </h2>
                        </div>
                        <p className="text-sm text-[#4D5150] max-w-[44ch] leading-relaxed">
                            Every model measures 500 mm wide and 152 mm deep—only vertical height
                            scales with your family’s daily footwear count.
                        </p>
                    </div>

                    {/* Visual Height Scale Preview */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                        {models.map((m) => {
                            const heightPct = Math.round((m.height_mm / maxHeightMm) * 100);
                            return (
                                <Link
                                    key={m.id}
                                    href={`/products/${m.slug}`}
                                    className="group p-4 bg-[#F3F0E9]/70 border border-[var(--border-subtle)] hover:border-[#B9653D] rounded-[2px] no-underline flex flex-col justify-between gap-4 transition-colors"
                                >
                                    <div className="h-28 flex items-end justify-center pt-2">
                                        <div
                                            aria-hidden="true"
                                            style={{ height: `${heightPct}%` }}
                                            className="w-12 bg-[#191B1B] group-hover:bg-[#B9653D] rounded-[2px] transition-colors flex flex-col justify-evenly p-1.5"
                                        >
                                            {Array.from({ length: m.shelves_count }).map((_, i) => (
                                                <span
                                                    key={i}
                                                    className="block h-[2px] w-full bg-[#FAFAF8]/65"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div className="font-display text-lg font-medium text-[#191B1B] group-hover:text-[#964D2B]">
                                            {m.name}
                                        </div>
                                        <div className="font-mono-tech text-[10.5px] text-[#6C706E] mt-0.5">
                                            {m.height_mm} mm H · {m.pair_capacity} Pairs
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="overflow-x-auto border border-[var(--border-subtle)] rounded-[2px] bg-white">
                        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                            <caption className="visually-hidden">
                                Metal Magic wall-mounted steel shoe cabinet specifications comparison
                            </caption>
                            <thead>
                                <tr className="bg-[#191B1B] text-[#FAFAF8] font-mono-tech text-[10.5px] uppercase tracking-[0.14em]">
                                    <th scope="col" className="py-4 px-5">Edition</th>
                                    <th scope="col" className="py-4 px-5">Capacity</th>
                                    <th scope="col" className="py-4 px-5">Dimensions (H × W × D)</th>
                                    <th scope="col" className="py-4 px-5">Net Weight</th>
                                    <th scope="col" className="py-4 px-5">Security</th>
                                    <th scope="col" className="py-4 px-5 text-right">Factory Price</th>
                                    <th scope="col" className="py-4 px-5 text-right">Inspect</th>
                                </tr>
                            </thead>
                            <tbody>
                                {models.map((m) => (
                                    <tr
                                        key={m.id}
                                        className="border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[#F3F0E9]/60"
                                    >
                                        <th scope="row" className="py-4 px-5 font-semibold">
                                            <Link
                                                href={`/products/${m.slug}`}
                                                className="text-[#191B1B] hover:text-[#964D2B] no-underline"
                                            >
                                                {m.name}
                                            </Link>
                                        </th>
                                        <td className="py-4 px-5 font-mono-tech text-xs text-[#4D5150]">
                                            {m.pair_capacity} Pairs ({m.shelves_count} Tiers)
                                        </td>
                                        <td className="py-4 px-5 font-mono-tech text-xs text-[#4D5150]">
                                            {m.height_mm} × {m.width_mm} × {m.depth_mm} mm
                                        </td>
                                        <td className="py-4 px-5 font-mono-tech text-xs text-[#4D5150]">
                                            {m.weight_kg.toFixed(1)} kg
                                        </td>
                                        <td className="py-4 px-5 text-xs text-[#4D5150]">
                                            {m.lock_count > 1
                                                ? 'Dual Cam Locks (4 Keys)'
                                                : 'Central Cam Lock (2 Keys)'}
                                        </td>
                                        <td className="py-4 px-5 font-mono-tech font-semibold text-right text-[#191B1B]">
                                            {formatInr(m.base_price_inr)}
                                        </td>
                                        <td className="py-4 px-5 text-right">
                                            <Link
                                                href={`/products/${m.slug}`}
                                                className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#964D2B] hover:text-[#191B1B] no-underline"
                                            >
                                                Details →
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Direct Factory Trade & Assurance Footnote */}
                    <div className="mt-8 p-6 bg-[#191B1B] text-[#FAFAF8] rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="w-5 h-5 text-[var(--mm-copper-light)] shrink-0 mt-0.5" aria-hidden="true" />
                            <div className="text-xs sm:text-sm text-[var(--text-on-dark-secondary)]">
                                <strong className="text-[#FAFAF8]">Ordering 5+ cabinets?</strong>{' '}
                                Automatic 6% slab on 5+ units (3+ for interior studios) and 12% off on 10+ units directly from our Sakinaka floor.
                            </div>
                        </div>
                        <Link href="/contact#quote-form" className="btn btn-ivory text-[11px] py-2.5 px-5 shrink-0">
                            <Check className="w-3.5 h-3.5 text-[#B9653D]" aria-hidden="true" />
                            <span>Request Bulk Estimate</span>
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
};

export default function Collection(props: CollectionPageProps) {
    return (
        <SiteLayout assets={props.assets} factory={props.factory}>
            <CollectionInner {...props} />
        </SiteLayout>
    );
}
