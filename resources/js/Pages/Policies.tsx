import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, PackageCheck, ShieldCheck, Truck, Wrench } from 'lucide-react';
import type { AssetsManifest, FactoryInfo, FaqItem } from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { FaqSection } from '@/components/FaqSection';

interface PoliciesPageProps {
    faqs: FaqItem[];
    assets: AssetsManifest;
    factory: FactoryInfo;
}

export default function Policies({ faqs, assets, factory }: PoliciesPageProps) {
    return (
        <SiteLayout assets={assets} factory={factory}>
            <Head title="Shipping, Mounting & Care Policies">
                <meta
                    head-key="description"
                    name="description"
                    content="Pan-India shipping timelines, wall-mounting anchor kit guidance, transit damage replacement policy, steel care instructions, and inquiry privacy details for Metal Magic (India)."
                />
            </Head>

            <section
                data-nav-theme="dark"
                className="bg-[#191B1B] text-[#FAFAF8] pt-12 sm:pt-16 pb-14 lg:pb-18 border-b border-[var(--border-dark-subtle)] mm-dark-surface-grain"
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
                                Shipping &amp; Policies
                            </li>
                        </ol>
                    </nav>

                    <div className="max-w-3xl space-y-4">
                        <span className="editorial-kicker-dark">Transparency &amp; Care</span>
                        <h1 className="type-statement text-[#FAFAF8]">
                            Shipping, Mounting{' '}
                            <span className="italic font-normal text-[#F3F0E9]/85">&amp; Care.</span>
                        </h1>
                        <p className="text-base text-[var(--text-on-dark-muted)] leading-relaxed max-w-[54ch]">
                            Clear, plain-language details on how your steel cabinet is packed,
                            dispatched from Sakinaka, mounted on Indian apartment walls, and
                            supported if any transit issue occurs.
                        </p>
                    </div>
                </div>
            </section>

            {/* Policy Blocks */}
            <section data-nav-theme="ivory" className="bg-[#F3F0E9] mm-section-sm">
                <div className="mm-container grid grid-cols-1 md:grid-cols-2 gap-7">
                    <article id="shipping" className="mm-card p-7 sm:p-8 space-y-4 bg-[#FAFAF8]">
                        <Truck className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                        <h2 className="font-display text-3xl font-medium text-[#191B1B]">
                            Dispatch &amp; Pan-India Shipping
                        </h2>
                        <ul className="space-y-2.5 text-sm text-[#4D5150] leading-relaxed list-disc pl-5">
                            <li>
                                Standard stocked finishes dispatch within 48 hours from{' '}
                                {factory.district}, {factory.city}.
                            </li>
                            <li>
                                Delivery across Mumbai, Navi Mumbai, Thane, Pune, Bengaluru, Delhi
                                NCR, Hyderabad, Ahmedabad, and pan-India pin codes typically takes
                                2 to 6 working days after dispatch.
                            </li>
                            <li>
                                Cabinets ship fully assembled inside triple-layer corrugated cartons
                                reinforced with edge guards to prevent shipping dents.
                            </li>
                            <li>
                                Exact freight charges are confirmed upfront on your quote before you
                                confirm payment or dispatch.
                            </li>
                        </ul>
                    </article>

                    <article id="installation" className="mm-card p-7 sm:p-8 space-y-4 bg-[#FAFAF8]">
                        <Wrench className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                        <h2 className="font-display text-3xl font-medium text-[#191B1B]">
                            Wall Mounting &amp; Fastener Kits
                        </h2>
                        <ul className="space-y-2.5 text-sm text-[#4D5150] leading-relaxed list-disc pl-5">
                            <li>
                                2-shelf, 3-shelf, and 4-shelf models mount using four concealed rear
                                keyhole anchor points; the tall 5-shelf tower uses six points.
                            </li>
                            <li>
                                Solid RCC concrete and red-brick walls use the included heavy 8 mm
                                expansion sleeve bolts and galvanized screws.
                            </li>
                            <li>
                                AAC blocks, hollow bricks, or gypsum partition walls receive
                                heavy-load metal toggle anchors with backing washers at no extra
                                cost when selected in your quote.
                            </li>
                            <li>
                                Every box includes a 1:1 paper drill template so any local handyman
                                or carpenter completes wall installation in ~20 minutes.
                            </li>
                        </ul>
                    </article>

                    <article id="returns" className="mm-card p-7 sm:p-8 space-y-4 bg-[#FAFAF8]">
                        <PackageCheck className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                        <h2 className="font-display text-3xl font-medium text-[#191B1B]">
                            Transit Inspection &amp; Returns
                        </h2>
                        <ul className="space-y-2.5 text-sm text-[#4D5150] leading-relaxed list-disc pl-5">
                            <li>
                                Please inspect the outer carton and cabinet panels upon delivery.
                                Report any transit dent, missing fastener kit, or lock alignment
                                issue to our Sakinaka desk with photographs within 48 hours of
                                receipt.
                            </li>
                            <li>
                                Verified transit-damaged units or defective hardware components are
                                repaired or replaced directly from our Mumbai workshop.
                            </li>
                            <li>
                                Because custom RAL powder-coat color runs for bulk and architectural
                                orders are baked specifically to order, custom-color runs are
                                non-returnable unless damaged in transit.
                            </li>
                        </ul>
                    </article>

                    <article id="care-privacy" className="mm-card p-7 sm:p-8 space-y-4 bg-[#FAFAF8]">
                        <ShieldCheck className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                        <h2 className="font-display text-3xl font-medium text-[#191B1B]">
                            Steel Care &amp; Inquiry Privacy
                        </h2>
                        <ul className="space-y-2.5 text-sm text-[#4D5150] leading-relaxed list-disc pl-5">
                            <li>
                                Wipe the matte powder-coat surface with a soft dry or lightly
                                dampened microfiber cloth. Avoid abrasive scouring pads or acid
                                cleaners.
                            </li>
                            <li>
                                The 7-tank zinc-phosphate powder coat is engineered for humid
                                corridors and foyers; for exterior balconies, mount beneath an
                                overhead chajja or roof cover away from direct driving rain.
                            </li>
                            <li>
                                Name, phone, email, city, and pincode details submitted through our
                                quote forms are used strictly to prepare your estimate, pack the
                                right wall hardware, and coordinate delivery. We never sell or share
                                customer inquiry records.
                            </li>
                        </ul>
                    </article>
                </div>

                <div className="mm-container mt-10">
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8 bg-[#191B1B] text-[#FAFAF8] rounded-[2px]">
                        <p className="text-sm text-[var(--text-on-dark-secondary)]">
                            Have a specific site constraint or custom corridor measurement question?
                        </p>
                        <Link href="/contact" className="btn btn-ivory text-[11px]">
                            <span>Contact Mumbai Factory Desk</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            <FaqSection faqs={faqs} />
        </SiteLayout>
    );
}
