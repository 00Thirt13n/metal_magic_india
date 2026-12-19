import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { AssetsManifest, FactoryInfo } from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { MotionReveal } from '@/components/RevealSection';

interface AboutPageProps {
    assets: AssetsManifest;
    factory: FactoryInfo;
}

const MANUFACTURING_STAGES = [
    {
        step: '01',
        title: '0.8 mm CRCA Sheet Selection',
        body: 'We start with uniform cold-rolled close-annealed mild steel sheet rather than thin recycled scrap sheet, giving every tray structural stiffness under daily adult footwear loads.',
    },
    {
        step: '02',
        title: 'Precision Folding & Laser X Louvers',
        body: 'Frames and drawer faces are CNC-folded to exact 152 mm tolerances and punched with signature front and side X ventilation patterns for continuous natural cross-airflow.',
    },
    {
        step: '03',
        title: '7-Tank Zinc-Phosphate Pre-Treatment',
        body: 'Before color touches the steel, every panel passes through degreasing, derusting, and zinc-phosphate conditioning baths designed for humid Indian coastal climates.',
    },
    {
        step: '04',
        title: '200 °C Oven-Baked Powder Coat',
        body: 'Epoxy-polyester powder is electrostatically bonded and cured at 200 °C to form a calm, fine-grain matte surface that resists bubbling, peeling, and daily scuffs.',
    },
    {
        step: '05',
        title: 'Linkage, Cam Lock & Carton Inspection',
        body: 'Each unit is assembled with synchronized internal steel linkage rods, chrome cam locks with twin keys, and packed in triple-layer corner-guarded cartons before leaving Sakinaka.',
    },
];

export default function About({ assets, factory }: AboutPageProps) {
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
                className="bg-[#191B1B] text-[#FAFAF8] pt-12 sm:pt-16 pb-16 lg:pb-24 border-b border-[var(--border-dark-subtle)] mm-dark-surface-grain"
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
                        <p className="lg:col-span-5 text-base text-[var(--text-on-dark-muted)] leading-relaxed">
                            Built at our industrial fabrication unit in {factory.district},{' '}
                            {factory.city}, Metal Magic focuses on one everyday architectural
                            challenge: turning narrow Indian apartment entryways into calm,
                            uncluttered living spaces.
                        </p>
                    </div>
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
                                className="w-full aspect-[16/10] object-cover"
                            />
                        </div>
                    </MotionReveal>
                    <MotionReveal direction="right" delay={0.08} className="lg:col-span-5 space-y-5">
                        <span className="editorial-kicker">Why We Build in Steel</span>
                        <h2 className="type-section text-[#191B1B]">
                            Built for Ten Monsoons and Compact Floor Plans.
                        </h2>
                        <p className="text-sm sm:text-base text-[#4D5150] leading-relaxed">
                            Indian urban apartments face two realities rarely accounted for in
                            imported flat-pack furniture: tight entryway widths and months of high
                            coastal humidity. Engineered wood absorbs dampness and consumes over a
                            foot of passage width.
                        </p>
                        <p className="text-sm sm:text-base text-[#4D5150] leading-relaxed">
                            Folded 0.8 mm steel allows a cabinet only 152 mm deep to stay rigid for
                            years, float cleanly above floor skirting for daily mopping, and breathe
                            naturally through laser-cut louvers.
                        </p>
                    </MotionReveal>
                </div>
            </section>

            {/* 5-Stage Mumbai Workshop Process */}
            <section data-nav-theme="ivory" className="bg-[#F3F0E9] mm-section">
                <div className="mm-container">
                    <div className="max-w-2xl space-y-3 mb-14">
                        <span className="editorial-kicker">Inside Our Sakinaka Floor</span>
                        <h2 className="type-editorial text-[#191B1B]">
                            Five Disciplined Stages of Fabrication.
                        </h2>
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
