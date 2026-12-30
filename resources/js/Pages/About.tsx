import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Check } from 'lucide-react';
import type { AssetsManifest, FactoryInfo, ProductFinish, ProductModel } from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { MotionReveal } from '@/components/RevealSection';
import { formatInr } from '@/lib/sequenceEngine';
import { getStudioPlateForSelection } from '@/lib/productMeta';

interface AboutPageProps {
    models?: ProductModel[];
    finishes?: ProductFinish[];
    assets: AssetsManifest;
    factory: FactoryInfo;
}

const WORKSHOP_METRICS = [
    { value: '0.8 mm', label: 'CRCA Steel Gauge', sub: 'Cold-rolled annealed sheet' },
    { value: '7-Tank', label: 'Zinc-Phosphate Wash', sub: 'Coastal corrosion defense' },
    { value: '200 °C', label: 'Oven-Baked Cure', sub: 'Fine-grain matte powder coat' },
    { value: '48 Hrs', label: 'Mumbai Dispatch', sub: 'Direct from Sakinaka floor' },
];

const MANUFACTURING_STAGES = [
    {
        step: '01',
        title: '0.8 mm CRCA Steel Sheet',
        body: 'Uniform cold-rolled mild steel folded for daily rigidity.',
    },
    {
        step: '02',
        title: 'CNC Folding & Laser X Louvers',
        body: '152 mm wall frames punched with front and side cross-vents.',
    },
    {
        step: '03',
        title: '7-Tank Zinc-Phosphate Bath',
        body: 'Anti-rust pre-treatment built for humid coastal homes.',
    },
    {
        step: '04',
        title: '200 °C Oven-Baked Powder Coat',
        body: 'Fine-grain matte barrier resistant to scuffs and peeling.',
    },
    {
        step: '05',
        title: 'Linkage, Cam Lock & Carton Check',
        body: 'Assembled with twin keys and corner-guarded for dispatch.',
    },
];

export default function About({ models = [], finishes = [], assets, factory }: AboutPageProps) {
    const defaultModel = models.find((m) => m.slug === '3-shelf-foyer') ?? models[0];
    const [activeFinishIdx, setActiveFinishIdx] = useState<number>(0);
    const activeFinish = finishes[activeFinishIdx] ?? finishes[0];

    return (
        <SiteLayout assets={assets} factory={factory}>
            <Head title="Craftsmanship & Mumbai Factory">
                <meta
                    head-key="description"
                    name="description"
                    content="Inside Metal Magic (India) in Sakinaka, Mumbai: how we stamp, phosphate, and powder-coat 0.8 mm CRCA wall-mounted steel shoe cabinets for Indian homes."
                />
            </Head>

            {/* Dark Editorial Opening */}
            <section
                data-nav-theme="dark"
                className="bg-[#191B1B] text-[#FAFAF8] pt-12 sm:pt-16 pb-14 lg:pb-20 border-b border-[var(--border-dark-subtle)] mm-dark-surface-grain"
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
                                Craftsmanship
                            </li>
                        </ol>
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
                        <div className="lg:col-span-7 space-y-4">
                            <span className="editorial-kicker-dark">Metal Magic (India) · Mumbai</span>
                            <h1 className="type-statement text-[#FAFAF8]">
                                Thoughtfully Engineered Storage.{' '}
                                <span className="italic font-normal text-[#F3F0E9]/85">
                                    Beautifully Designed Living.
                                </span>
                            </h1>
                        </div>
                        <p className="lg:col-span-5 text-base text-[#F0EEE8] leading-snug">
                            Fabricated at our unit in {factory.district}, {factory.city}—built to
                            turn narrow Indian apartment entryways into calm, floor-clear spaces.
                        </p>
                    </div>

                    {/* Workshop Verified Credentials Strip */}
                    <dl className="mt-12 pt-8 border-t border-[var(--border-dark-subtle)] grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {WORKSHOP_METRICS.map((m) => (
                            <div key={m.label} className="space-y-1">
                                <dd className="font-display text-3xl sm:text-4xl font-medium text-[#FAFAF8] leading-none">
                                    {m.value}
                                </dd>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-copper-light)] pt-1">
                                    {m.label}
                                </dt>
                                <p className="text-xs text-[var(--mm-metallic)]">{m.sub}</p>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* Architectural Story & Genuine Installation Photography */}
            <section
                data-nav-theme="white"
                className="bg-[#FAFAF8] mm-section border-b border-[var(--border-subtle)]"
            >
                <div className="mm-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <MotionReveal direction="left" className="lg:col-span-7">
                        <div className="border border-[var(--border-subtle)] rounded-[2px] overflow-hidden bg-[#EAE5DC]">
                            <img
                                src={assets.showcase.foyer_3shelf}
                                alt="Metal Magic 3-shelf powder-coated steel shoe rack installed in a bright modern Indian foyer"
                                width={1600}
                                height={900}
                                fetchPriority="high"
                                className="w-full aspect-[16/10] object-cover"
                            />
                        </div>
                    </MotionReveal>
                    <MotionReveal direction="right" delay={0.08} className="lg:col-span-5 space-y-5">
                        <span className="editorial-kicker">Why We Build in Steel</span>
                        <h2 className="type-section text-[#191B1B]">
                            Built for Ten Monsoons and Compact Floor Plans.
                        </h2>
                        <p className="text-sm sm:text-base text-[#2B2E2D] leading-relaxed">
                            Indian apartments face narrow corridors and humid coastal monsoons.
                            Engineered wood swells and consumes over a foot of walkway width.
                            Folded 0.8 mm steel stays rigid at 152 mm depth, floats above skirting,
                            and vents naturally through laser-cut louvers.
                        </p>
                    </MotionReveal>
                </div>
            </section>

            {/* Interactive Oven-Baked Finishes Study */}
            {finishes.length > 0 && defaultModel && activeFinish && (
                <section
                    data-nav-theme="ivory"
                    className="bg-[#F3F0E9] mm-section border-b border-[var(--border-subtle)]"
                >
                    <div className="mm-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        <div className="lg:col-span-5 space-y-6">
                            <div className="space-y-3">
                                <span className="editorial-kicker">200 °C Oven-Baked Palette</span>
                                <h2 className="type-section text-[#191B1B]">
                                    Architectural Powder-Coat Finishes.
                                </h2>
                                <p className="text-sm text-[#4D5150] leading-relaxed">
                                    Every finish is electrostatically applied over a 7-tank
                                    zinc-phosphate undercoat and cured at 200 °C for a calm,
                                    fine-grain matte surface.
                                </p>
                            </div>

                            <div className="space-y-2.5" role="radiogroup" aria-label="Preview powder-coat finishes">
                                {finishes.map((finish, idx) => {
                                    const active = idx === activeFinishIdx;
                                    return (
                                        <button
                                            key={finish.id}
                                            type="button"
                                            onClick={() => setActiveFinishIdx(idx)}
                                            aria-pressed={active}
                                            className={`w-full flex items-center justify-between gap-4 p-3.5 rounded-[2px] border text-left cursor-pointer transition-colors ${
                                                active
                                                    ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B]'
                                                    : 'bg-[#FAFAF8] text-[#191B1B] border-[var(--border-subtle)] hover:border-[#191B1B]'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <span
                                                    aria-hidden="true"
                                                    className="w-7 h-7 rounded-full border border-black/15 shrink-0 overflow-hidden grid grid-cols-2"
                                                >
                                                    <span style={{ backgroundColor: finish.frame_hex }} />
                                                    <span style={{ backgroundColor: finish.door_hex }} />
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="text-sm font-medium truncate">
                                                        {finish.name}
                                                    </div>
                                                    <div
                                                        className={`font-mono-tech text-[10px] mt-0.5 ${
                                                            active
                                                                ? 'text-[var(--mm-metallic)]'
                                                                : 'text-[#6C706E]'
                                                        }`}
                                                    >
                                                        {finish.finish_spec}
                                                    </div>
                                                </div>
                                            </div>
                                            <span
                                                className={`font-mono-tech text-[10.5px] shrink-0 ${
                                                    active
                                                        ? 'text-[var(--mm-copper-light)]'
                                                        : 'text-[#964D2B]'
                                                }`}
                                            >
                                                {finish.price_delta_inr === 0
                                                    ? 'Standard'
                                                    : `+${formatInr(finish.price_delta_inr)}`}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <div className="border border-[var(--border-subtle)] rounded-[2px] bg-[#ECE9E4] overflow-hidden">
                                <img
                                    src={getStudioPlateForSelection(defaultModel, activeFinish)}
                                    alt={`${defaultModel.name} finished in ${activeFinish.name}`}
                                    width={1200}
                                    height={900}
                                    loading="lazy"
                                    className="w-full aspect-[4/3] object-contain"
                                />
                                <div className="px-5 py-3.5 bg-[#FAFAF8] border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                                    <span className="font-mono-tech text-[11px] text-[#191B1B]">
                                        Preview: <strong>{activeFinish.name}</strong> · 3-Shelf Foyer
                                    </span>
                                    <Link
                                        href="/collection"
                                        className="mm-link-underline text-[#191B1B] hover:text-[#964D2B]"
                                    >
                                        <span>See Across All 4 Models</span>
                                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 5-Stage Mumbai Workshop Process + Hardware Visual Diptych */}
            <section data-nav-theme="white" className="bg-[#FAFAF8] mm-section">
                <div className="mm-container">
                    <div className="max-w-2xl space-y-3 mb-12">
                        <span className="editorial-kicker">Inside Our Sakinaka Floor</span>
                        <h2 className="type-editorial text-[#191B1B]">
                            Five Disciplined Stages of Fabrication.
                        </h2>
                    </div>

                    {/* Visual Hardware & Engineering Diptych */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
                        <figure className="m-0 border border-[var(--border-subtle)] rounded-[2px] overflow-hidden bg-[#191B1B]">
                            <img
                                src="/assets/sequence/desktop/frame-215.webp"
                                alt="Macro view of flush chrome cam lock, twin keys, matte powder coat, and laser-cut X louvers"
                                width={1440}
                                height={810}
                                loading="lazy"
                                className="w-full aspect-[16/10] object-cover"
                            />
                            <figcaption className="px-5 py-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#D4D3CE]">
                                Flush Chrome Cam Lock · Laser-Cut X Louvers
                            </figcaption>
                        </figure>
                        <figure className="m-0 border border-[var(--border-subtle)] rounded-[2px] overflow-hidden bg-[#ECE9E4]">
                            <img
                                src="/assets/products/plate-exploded-cad-clean.webp"
                                alt="Exploded architectural diagram of the folded 0.8 mm CRCA steel body and linked trays"
                                width={1200}
                                height={900}
                                loading="lazy"
                                className="w-full aspect-[16/10] object-contain"
                            />
                            <figcaption className="px-5 py-3 bg-[#191B1B] font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#D4D3CE]">
                                0.8 mm Folded CRCA Chassis · Steel Pivot Washers
                            </figcaption>
                        </figure>
                    </div>

                    <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                        {MANUFACTURING_STAGES.map((stage) => (
                            <div
                                key={stage.step}
                                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline"
                            >
                                <span className="md:col-span-2 font-mono-tech text-xs text-[#964D2B]">
                                    STAGE {stage.step}
                                </span>
                                <h3 className="md:col-span-4 font-display text-2xl sm:text-3xl font-medium text-[#191B1B]">
                                    {stage.title}
                                </h3>
                                <p className="md:col-span-6 text-sm sm:text-base text-[#4D5150] leading-relaxed">
                                    {stage.body}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-14 p-8 sm:p-10 bg-[#191B1B] text-[#FAFAF8] rounded-[2px] flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--mm-copper-light)]">
                                Direct Factory Access
                            </span>
                            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#FAFAF8]">
                                Ready to measure your entrance wall?
                            </h2>
                            <p className="text-sm text-[var(--text-on-dark-muted)] max-w-[48ch]">
                                Compare all four proportions in our collection or speak directly
                                with our Sakinaka desk for project guidance.
                            </p>
                            <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 font-mono-tech text-[10.5px] text-[#D4D3CE]">
                                <span className="inline-flex items-center gap-1.5">
                                    <Check className="w-3.5 h-3.5 text-[var(--mm-copper-light)]" aria-hidden="true" />
                                    Free wall-matched fasteners
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Check className="w-3.5 h-3.5 text-[var(--mm-copper-light)]" aria-hidden="true" />
                                    Ships fully assembled
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <Link href="/collection" className="btn btn-ivory text-[11px]">
                                <span>Explore Collection</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                            <Link href="/contact" className="btn btn-ghost-dark text-[11px]">
                                Contact Factory Desk
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
