import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Download, ExternalLink, LogOut, Save, Search } from 'lucide-react';
import type { FactoryInfo, ProductFinish, ProductModel } from '@/types/metalmagic';
import { formatInr } from '@/lib/sequenceEngine';

interface AdminQuoteRow {
    id: number;
    reference_code: string;
    model_name: string;
    finish_name: string;
    finish_door_hex: string;
    quantity: number;
    buyer_type: string;
    wall_type: string;
    estimated_total_inr: number;
    customer_name: string;
    phone: string;
    email: string | null;
    city: string;
    pincode: string;
    notes: string | null;
    status: string;
    whatsapp_url: string;
    created_at: string;
}

interface AdminQuotesProps {
    quotes: AdminQuoteRow[];
    stats: {
        total_leads: number;
        new_leads: number;
        pipeline_inr: number;
        converted_inr: number;
    };
    filters: {
        status: string;
        buyer_type: string;
        search: string;
    };
    statuses: string[];
    buyerTypes: string[];
    models: ProductModel[];
    finishes: ProductFinish[];
    factory: FactoryInfo;
    assets: {
        brands: {
            logo_512?: string;
            emblem_192: string;
        };
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

const STATUS_BADGE: Record<string, string> = {
    new: 'bg-[#FBF1EA] text-[#8C421C] border-[#C97D4E]',
    contacted: 'bg-[#ECE8E0] text-[#16181A] border-[#9CA1A6]',
    quoted: 'bg-[#F6F4EF] text-[#1F3549] border-[#1F3549]',
    converted: 'bg-[#16181A] text-[#F7F5F0] border-[#16181A]',
    archived: 'bg-white text-[#6C7278] border-[#D8D3C8]',
};

export default function AdminQuotes({
    quotes,
    stats,
    filters,
    statuses,
    buyerTypes,
    models,
    finishes,
    factory,
    assets,
}: AdminQuotesProps) {
    const { props } = usePage<AdminQuotesProps>();

    const [activeTab, setActiveTab] = useState<'leads' | 'catalog'>('leads');
    const [searchText, setSearchText] = useState(filters.search);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [buyerFilter, setBuyerFilter] = useState(filters.buyer_type);

    const [modelDrafts, setModelDrafts] = useState<
        Record<number, { base_price_inr: number; mrp_inr: number }>
    >(() =>
        Object.fromEntries(
            models.map((m) => [m.id, { base_price_inr: m.base_price_inr, mrp_inr: m.mrp_inr }])
        )
    );
    const [finishDrafts, setFinishDrafts] = useState<
        Record<number, { price_delta_inr: number; finish_spec: string }>
    >(() =>
        Object.fromEntries(
            finishes.map((f) => [
                f.id,
                { price_delta_inr: f.price_delta_inr, finish_spec: f.finish_spec },
            ])
        )
    );

    const applyFilters = (e?: React.FormEvent) => {
        e?.preventDefault();
        router.get(
            '/admin/quotes',
            {
                status: statusFilter || undefined,
                buyer_type: buyerFilter || undefined,
                search: searchText || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleStatusChange = (quoteId: number, nextStatus: string) => {
        router.patch(
            `/admin/quotes/${quoteId}/status`,
            { status: nextStatus },
            { preserveScroll: true }
        );
    };

    const handleSaveModel = (modelId: number) => {
        const draft = modelDrafts[modelId];
        if (!draft) return;
        router.patch(`/admin/models/${modelId}`, draft, { preserveScroll: true });
    };

    const handleSaveFinish = (finishId: number) => {
        const draft = finishDrafts[finishId];
        if (!draft) return;
        router.patch(`/admin/finishes/${finishId}`, draft, { preserveScroll: true });
    };

    const exportHref = statusFilter
        ? `/admin/quotes/export.csv?status=${encodeURIComponent(statusFilter)}`
        : '/admin/quotes/export.csv';

    const logoSrc = assets.brands.logo_512 ?? assets.brands.emblem_192;

    return (
        <>
            <Head title="Factory Quote Dashboard" />
            <div className="min-h-screen bg-[var(--canvas)] text-[var(--text-primary)]">
                {/* Deep Graphite Architectural Header */}
                <header className="bg-[var(--canvas-dark)] text-[var(--text-on-dark)] border-b border-[var(--border-dark-subtle)] px-5 sm:px-8 py-4">
                    <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3 group">
                            <img
                                src={logoSrc}
                                alt="Metal Magic India emblem"
                                width={40}
                                height={40}
                                className="w-10 h-10 object-contain nav-logo-spin"
                            />
                            <div>
                                <h1 className="font-display font-semibold text-2xl text-white leading-tight">
                                    Sakinaka Factory Quote Desk
                                </h1>
                                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[var(--accent-warm)]">
                                    {factory.name} · Lead &amp; Catalog Console
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href="/"
                                className="font-mono-tech text-xs text-[var(--text-on-dark-muted)] hover:text-white underline underline-offset-4"
                            >
                                View Public Site
                            </Link>
                            <a href={exportHref} className="btn btn-secondary text-xs py-2 px-4">
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Export CSV</span>
                            </a>
                            <button
                                type="button"
                                onClick={() => router.post('/admin/logout')}
                                className="btn btn-ghost-dark text-xs py-2 px-4"
                            >
                                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </header>

                <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
                    {props.flash?.success && (
                        <div
                            role="status"
                            className="rounded-2xl border border-[var(--primary)] bg-white text-[var(--primary)] px-5 py-3.5 text-sm font-semibold shadow-sm"
                        >
                            {props.flash.success}
                        </div>
                    )}

                    <section aria-label="Pipeline metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="mm-card p-5">
                            <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                                Total Inquiries
                            </div>
                            <div className="font-display font-extrabold text-3xl mt-1 text-[var(--primary)]">
                                {stats.total_leads}
                            </div>
                        </div>
                        <div className="mm-card p-5">
                            <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--secondary-text)]">
                                New Uncontacted
                            </div>
                            <div className="font-display font-extrabold text-3xl mt-1 text-[var(--secondary)]">
                                {stats.new_leads}
                            </div>
                        </div>
                        <div className="mm-card p-5">
                            <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                                Active Pipeline
                            </div>
                            <div className="font-display font-extrabold text-2xl sm:text-3xl mt-1 text-[var(--text-primary)]">
                                {formatInr(stats.pipeline_inr)}
                            </div>
                        </div>
                        <div className="mm-card p-5">
                            <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--primary)]">
                                Converted Orders
                            </div>
                            <div className="font-display font-extrabold text-2xl sm:text-3xl mt-1 text-[var(--primary)]">
                                {formatInr(stats.converted_inr)}
                            </div>
                        </div>
                    </section>

                    <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
                        <button
                            type="button"
                            onClick={() => setActiveTab('leads')}
                            aria-pressed={activeTab === 'leads'}
                            className={`px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                                activeTab === 'leads'
                                    ? 'bg-[var(--primary)] text-white shadow-sm'
                                    : 'bg-white text-[var(--text-primary)] border border-[var(--border-subtle)]'
                            }`}
                        >
                            Incoming Quote Leads ({quotes.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('catalog')}
                            aria-pressed={activeTab === 'catalog'}
                            className={`px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
                                activeTab === 'catalog'
                                    ? 'bg-[var(--primary)] text-white shadow-sm'
                                    : 'bg-white text-[var(--text-primary)] border border-[var(--border-subtle)]'
                            }`}
                        >
                            Edit Product Prices &amp; Finishes
                        </button>
                    </div>

                    {activeTab === 'leads' ? (
                        <section aria-label="Quote leads table" className="space-y-4">
                            <search>
                                <form
                                    onSubmit={applyFilters}
                                    className="flex flex-wrap items-end gap-3 bg-white p-4 rounded-2xl border border-[var(--border-subtle)] shadow-sm"
                                >
                                    <div className="flex-1 min-w-[200px]">
                                        <label
                                            htmlFor="filter-search"
                                            className="block font-mono-tech text-[11px] uppercase text-[var(--primary)] font-semibold mb-1"
                                        >
                                            Search Ref / Name / Phone / City
                                        </label>
                                        <input
                                            id="filter-search"
                                            type="search"
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                            className="mm-input py-2 min-h-[42px]"
                                            placeholder="MM-2026-... or Mumbai"
                                        />
                                    </div>
                                    <div className="w-40">
                                        <label
                                            htmlFor="filter-status"
                                            className="block font-mono-tech text-[11px] uppercase text-[var(--primary)] font-semibold mb-1"
                                        >
                                            Status
                                        </label>
                                        <select
                                            id="filter-status"
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                            className="mm-input py-2 min-h-[42px]"
                                        >
                                            <option value="">All Statuses</option>
                                            {statuses.map((st) => (
                                                <option key={st} value={st}>
                                                    {st}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-44">
                                        <label
                                            htmlFor="filter-buyer"
                                            className="block font-mono-tech text-[11px] uppercase text-[var(--primary)] font-semibold mb-1"
                                        >
                                            Buyer Type
                                        </label>
                                        <select
                                            id="filter-buyer"
                                            value={buyerFilter}
                                            onChange={(e) => setBuyerFilter(e.target.value)}
                                            className="mm-input py-2 min-h-[42px]"
                                        >
                                            <option value="">All Buyers</option>
                                            {buyerTypes.map((bt) => (
                                                <option key={bt} value={bt}>
                                                    {bt.replace('_', ' ')}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <button type="submit" className="btn btn-primary py-2.5 px-5 text-sm">
                                        <Search className="w-4 h-4" aria-hidden="true" />
                                        <span>Filter</span>
                                    </button>
                                </form>
                            </search>

                            <div className="overflow-x-auto mm-card bg-white">
                                <table className="w-full min-w-[960px] text-left border-collapse">
                                    <caption className="visually-hidden">
                                        Incoming direct factory quote requests
                                    </caption>
                                    <thead>
                                        <tr className="bg-[var(--panel)] border-b border-[var(--border-subtle)] font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--primary)]">
                                            <th scope="col" className="py-4 px-5">Reference</th>
                                            <th scope="col" className="py-4 px-5">Customer &amp; City</th>
                                            <th scope="col" className="py-4 px-5">Configuration</th>
                                            <th scope="col" className="py-4 px-5">Estimate</th>
                                            <th scope="col" className="py-4 px-5">Status</th>
                                            <th scope="col" className="py-4 px-5">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {quotes.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="py-10 text-center text-sm text-[var(--text-secondary)]"
                                                >
                                                    No quote leads match the active filters.
                                                </td>
                                            </tr>
                                        ) : (
                                            quotes.map((q) => (
                                                <tr
                                                    key={q.id}
                                                    className="border-b border-[var(--border-subtle)] last:border-b-0 align-top hover:bg-[var(--panel)]/40"
                                                >
                                                    <td className="py-4 px-5">
                                                        <div className="font-mono-tech font-bold text-sm text-[var(--primary)]">
                                                            {q.reference_code}
                                                        </div>
                                                        <div className="font-mono-tech text-[11px] text-[var(--text-secondary)] mt-0.5">
                                                            {q.created_at}
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-5">
                                                        <div className="font-bold text-sm">
                                                            {q.customer_name}
                                                        </div>
                                                        <div className="font-mono-tech text-xs text-[var(--text-secondary)]">
                                                            +91 {q.phone} · {q.city} ({q.pincode})
                                                        </div>
                                                        <div className="text-xs text-[var(--text-secondary)] mt-0.5 capitalize">
                                                            {q.buyer_type.replace('_', ' ')} · Wall:{' '}
                                                            {q.wall_type.replace('_', ' ')}
                                                        </div>
                                                        {q.notes && (
                                                            <p className="text-xs text-[var(--text-secondary)] italic mt-1 max-w-xs">
                                                                &ldquo;{q.notes}&rdquo;
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-5">
                                                        <div className="font-bold text-sm">
                                                            {q.model_name} × {q.quantity}
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mt-1">
                                                            <span
                                                                className="w-3 h-3 rounded-full border border-black/20"
                                                                style={{ backgroundColor: q.finish_door_hex }}
                                                            />
                                                            <span>{q.finish_name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-5 font-mono-tech font-bold text-sm text-[var(--text-primary)]">
                                                        {formatInr(q.estimated_total_inr)}
                                                    </td>
                                                    <td className="py-4 px-5">
                                                        <select
                                                            aria-label={`Status for ${q.reference_code}`}
                                                            value={q.status}
                                                            onChange={(e) =>
                                                                handleStatusChange(q.id, e.target.value)
                                                            }
                                                            className={`px-3 py-1.5 rounded-full text-xs font-mono-tech font-semibold uppercase border cursor-pointer ${
                                                                STATUS_BADGE[q.status] ?? ''
                                                            }`}
                                                        >
                                                            {statuses.map((st) => (
                                                                <option key={st} value={st}>
                                                                    {st}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className="py-4 px-5">
                                                        <a
                                                            href={q.whatsapp_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-xs font-mono-tech font-semibold text-[var(--secondary-text)] hover:underline"
                                                        >
                                                            <span>WhatsApp</span>
                                                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                                        </a>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    ) : (
                        <section aria-label="Catalog pricing management" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="mm-card p-6 space-y-4">
                                <h2 className="font-display font-bold text-xl text-[var(--primary)]">
                                    Product Models (MySQL)
                                </h2>
                                <div className="space-y-3">
                                    {models.map((m) => (
                                        <div
                                            key={m.id}
                                            className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--panel)] flex flex-wrap items-end gap-3"
                                        >
                                            <div className="w-full sm:w-auto sm:flex-1">
                                                <div className="font-display font-bold text-sm">
                                                    {m.name}
                                                </div>
                                                <div className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                                                    {m.pair_capacity} Pairs · {m.height_mm} mm
                                                </div>
                                            </div>
                                            <div className="w-28">
                                                <label
                                                    htmlFor={`model-base-${m.id}`}
                                                    className="block font-mono-tech text-[10px] uppercase text-[var(--primary)] font-semibold"
                                                >
                                                    Factory INR
                                                </label>
                                                <input
                                                    id={`model-base-${m.id}`}
                                                    type="number"
                                                    value={modelDrafts[m.id]?.base_price_inr ?? m.base_price_inr}
                                                    onChange={(e) =>
                                                        setModelDrafts((prev) => ({
                                                            ...prev,
                                                            [m.id]: {
                                                                ...prev[m.id],
                                                                base_price_inr: Number(e.target.value),
                                                            },
                                                        }))
                                                    }
                                                    className="mm-input py-1.5 min-h-[38px] font-mono-tech text-sm"
                                                />
                                            </div>
                                            <div className="w-28">
                                                <label
                                                    htmlFor={`model-mrp-${m.id}`}
                                                    className="block font-mono-tech text-[10px] uppercase text-[var(--primary)] font-semibold"
                                                >
                                                    MRP INR
                                                </label>
                                                <input
                                                    id={`model-mrp-${m.id}`}
                                                    type="number"
                                                    value={modelDrafts[m.id]?.mrp_inr ?? m.mrp_inr}
                                                    onChange={(e) =>
                                                        setModelDrafts((prev) => ({
                                                            ...prev,
                                                            [m.id]: {
                                                                ...prev[m.id],
                                                                mrp_inr: Number(e.target.value),
                                                            },
                                                        }))
                                                    }
                                                    className="mm-input py-1.5 min-h-[38px] font-mono-tech text-sm"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleSaveModel(m.id)}
                                                className="btn btn-primary py-2 px-4 text-xs"
                                            >
                                                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                                                <span>Save</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="mm-card p-6 space-y-4">
                                <h2 className="font-display font-bold text-xl text-[var(--primary)]">
                                    Powder-Coat Finishes (MySQL)
                                </h2>
                                <div className="space-y-3">
                                    {finishes.map((f) => (
                                        <div
                                            key={f.id}
                                            className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--panel)] flex flex-wrap items-end gap-3"
                                        >
                                            <div className="w-full sm:w-auto sm:flex-1 flex items-center gap-2.5">
                                                <span
                                                    className="w-7 h-7 rounded-full border border-black/20 shrink-0 grid grid-cols-2 overflow-hidden"
                                                    aria-hidden="true"
                                                >
                                                    <span style={{ backgroundColor: f.frame_hex }} />
                                                    <span style={{ backgroundColor: f.door_hex }} />
                                                </span>
                                                <div>
                                                    <div className="font-display font-bold text-sm">
                                                        {f.name}
                                                    </div>
                                                    <div className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                                                        {f.door_hex}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="w-28">
                                                <label
                                                    htmlFor={`finish-delta-${f.id}`}
                                                    className="block font-mono-tech text-[10px] uppercase text-[var(--primary)] font-semibold"
                                                >
                                                    Delta INR
                                                </label>
                                                <input
                                                    id={`finish-delta-${f.id}`}
                                                    type="number"
                                                    value={finishDrafts[f.id]?.price_delta_inr ?? f.price_delta_inr}
                                                    onChange={(e) =>
                                                        setFinishDrafts((prev) => ({
                                                            ...prev,
                                                            [f.id]: {
                                                                ...prev[f.id],
                                                                price_delta_inr: Number(e.target.value),
                                                            },
                                                        }))
                                                    }
                                                    className="mm-input py-1.5 min-h-[38px] font-mono-tech text-sm"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleSaveFinish(f.id)}
                                                className="btn btn-primary py-2 px-4 text-xs"
                                            >
                                                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                                                <span>Save</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}
                </main>
            </div>
        </>
    );
}
