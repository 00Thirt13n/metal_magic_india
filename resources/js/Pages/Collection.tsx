import React, { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Plus, ShoppingBag, SlidersHorizontal } from 'lucide-react';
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
                className="mm-bg-night text-[#FAFAF8] pt-12 sm:pt-16 pb-14 lg:pb-18 border-b border-[var(--border-dark-subtle)]"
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
                                The <span className="italic font-normal text-[#F3F0E9]">Collection.</span>
                            </h1>
                        </div>
                        <p className="lg:col-span-5 text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed max-w-[44ch]">
                            Four disciplined vertical proportions sharing the exact same 152 mm
                            wall projection, 0.8 mm CRCA mild steel construction, oven-baked finish,
                            and cross-ventilated louvers.
                        </p>
                    </div>
                </div>
            </section>

            {/* Filter, Finish Preview & Sort Bar */}
            <section
                data-nav-theme="white"
                aria-label="Filter and sort collection"
                className="mm-bg-mist border-b border-[var(--border-subtle)] py-5"
            >
                <div className="mm-container flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#6C706E] mr-1">
                            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Filter:</span>
                        </span>
                        {(
                            [
                                { id: 'all', label: 'All Editions (4)' },
                                { id: 'compact', label: 'Compact (2–3)' },
                                { id: 'tall', label: 'Tall (4–5)' },
                            ] as { id: TierFilter; label: string }[]
                        ).map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setTierFilter(opt.id)}
                                aria-pressed={tierFilter === opt.id}
                                className={`px-3 py-1.5 rounded-[2px] text-xs font-medium border cursor-pointer transition-colors ${
                                    tierFilter === opt.id
                                        ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                        : 'bg-[#F3F0E9] text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}

                        <span className="hidden sm:inline text-[var(--border-interactive)] mx-1">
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
                                className={`px-3 py-1.5 rounded-[2px] text-xs font-medium border cursor-pointer transition-colors ${
                                    lockFilter === opt.id
                                        ? 'bg-[#C4520F] text-[#FAFAF8] border-[#C4520F]'
                                        : 'bg-[#F3F0E9] text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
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
                                            className={`w-6 h-6 rounded-full p-0.5 border cursor-pointer transition-transform ${
                                                active
                                                    ? 'border-[#C4520F] scale-115'
                                                    : 'border-[var(--border-interactive)]'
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
            <section data-nav-theme="ivory" className="mm-bg-warm mm-section-sm">
                <div className="mm-container">
                    <div className="mb-8 flex items-center justify-between text-xs text-[#4D5150]">
                        <span>
                            Showing <strong className="text-[#191B1B]">{filteredModels.length}</strong> of{' '}
                            {models.length} editions in{' '}
                            <strong className="text-[#191B1B]">{activeFinish?.name}</strong>
                        </span>
                        {(tierFilter !== 'all' || lockFilter !== 'all') && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#A8440E] hover:underline cursor-pointer"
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
                                                    className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                                />
                                                <span className="absolute top-4 left-4 chip bg-[#191B1B]/86 text-[#FAFAF8]">
                                                    {meta.editionCode} · {model.pair_capacity} Pairs
                                                </span>
                                                <span className="absolute bottom-4 right-4 font-mono-tech text-[10px] px-2.5 py-1 bg-[#FAFAF8]/92 text-[#191B1B] rounded-[2px]">
                                                    {model.height_mm} × {model.width_mm} × {model.depth_mm} mm
                                                </span>
                                            </Link>

                                            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                                                <div className="space-y-3">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#A8440E]">
                                                                {meta.differentiator}
                                                            </span>
                                                            <h2 className="type-card text-[#191B1B] mt-1">
                                                                <Link
                                                                    href={`/products/${model.slug}`}
                                                                    className="text-inherit hover:text-[#A8440E] no-underline transition-colors"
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

                                                    <p className="text-sm text-[#4D5150] leading-relaxed">
                                                        {meta.editorialIntro}
                                                    </p>

                                                    <dl className="grid grid-cols-3 gap-2 pt-3 font-mono-tech text-[11px] border-t border-[var(--border-subtle)]">
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[10px]">Weight</dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {model.weight_kg.toFixed(1)} kg
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[10px]">Steel</dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {model.steel_gauge_mm.toFixed(1)} mm CRCA
                                                            </dd>
                                                        </div>
                                                        <div>
                                                            <dt className="text-[#6C706E] uppercase text-[10px]">Locks</dt>
                                                            <dd className="text-[#191B1B] font-medium mt-0.5">
                                                                {model.lock_count > 1 ? 'Dual Cam' : 'Central Cam'}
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
                                                        <ShoppingBag className="w-3.5 h-3.5 text-[#C4520F]" aria-hidden="true" />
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

            {/* Responsive Sizing Matrix */}
            <section
                data-nav-theme="white"
                className="mm-bg-mist mm-section-sm border-t border-[var(--border-subtle)]"
            >
                <div className="mm-container">
                    <div className="mb-10 space-y-2">
                        <span className="editorial-kicker">Sizing Matrix</span>
                        <h2 className="type-section text-[#191B1B]">
                            Compare Proportions &amp; Capacity at a Glance.
                        </h2>
                    </div>

                    <div className="md:hidden space-y-3">
                        {models.map((m) => (
                            <article
                                key={m.id}
                                className="bg-white border border-[var(--border-subtle)] rounded-[2px] p-4 space-y-3"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <Link
                                        href={`/products/${m.slug}`}
                                        className="font-semibold text-[#191B1B] hover:text-[#A8440E] no-underline"
                                    >
                                        {m.name}
                                    </Link>
                                    <span className="font-mono-tech text-sm font-semibold text-[#191B1B] shrink-0">
                                        {formatInr(m.base_price_inr)}
                                    </span>
                                </div>
                                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 font-mono-tech text-[11px] text-[#4D5150]">
                                    <div>
                                        <dt className="uppercase tracking-[0.12em] text-[#6C706E]">Capacity</dt>
                                        <dd className="mt-1">
                                            {m.pair_capacity} pairs · {m.shelves_count} tiers
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="uppercase tracking-[0.12em] text-[#6C706E]">Weight</dt>
                                        <dd className="mt-1">{m.weight_kg.toFixed(1)} kg</dd>
                                    </div>
                                    <div className="col-span-2">
                                        <dt className="uppercase tracking-[0.12em] text-[#6C706E]">Dimensions</dt>
                                        <dd className="mt-1">
                                            {m.height_mm} × {m.width_mm} × {m.depth_mm} mm
                                        </dd>
                                    </div>
                                    <div className="col-span-2">
                                        <dt className="uppercase tracking-[0.12em] text-[#6C706E]">Security</dt>
                                        <dd className="mt-1">
                                            {m.lock_count > 1
                                                ? 'Dual Cam Locks (4 Keys)'
                                                : 'Central Cam Lock (2 Keys)'}
                                        </dd>
                                    </div>
                                </dl>
                            </article>
                        ))}
                    </div>

                    <div className="hidden md:block overflow-x-auto border border-[var(--border-subtle)] rounded-[2px] bg-white">
                        <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-[#191B1B] text-[#FAFAF8] font-mono-tech text-[10.5px] uppercase tracking-[0.14em]">
                                    <th scope="col" className="py-4 px-5">Edition</th>
                                    <th scope="col" className="py-4 px-5">Capacity</th>
                                    <th scope="col" className="py-4 px-5">Dimensions (H × W × D)</th>
                                    <th scope="col" className="py-4 px-5">Net Weight</th>
                                    <th scope="col" className="py-4 px-5">Security</th>
                                    <th scope="col" className="py-4 px-5 text-right">Factory Price</th>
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
                                                className="text-[#191B1B] hover:text-[#A8440E] no-underline"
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
                                            {m.lock_count > 1 ? 'Dual Cam Locks (4 Keys)' : 'Central Cam Lock (2 Keys)'}
                                        </td>
                                        <td className="py-4 px-5 font-mono-tech font-semibold text-right text-[#191B1B]">
                                            {formatInr(m.base_price_inr)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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
