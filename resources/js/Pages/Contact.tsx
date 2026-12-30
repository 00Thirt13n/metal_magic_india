import React, { useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    Building2,
    Clock,
    Compass,
    Home,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
} from 'lucide-react';
import type {
    AssetsManifest,
    BuyerType,
    FactoryInfo,
    ProductFinish,
    ProductModel,
    QuoteConfirmation,
    SelectedConfig,
} from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { QuoteFormSection } from '@/components/QuoteFormSection';
import { useMotionContext } from '@/components/LenisProvider';

interface ContactPageProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    assets: AssetsManifest;
    factory: FactoryInfo;
    flash?: {
        quoteConfirmation?: QuoteConfirmation | null;
    };
    [key: string]: unknown;
}

const INQUIRY_PATHS: Array<{
    buyerType: BuyerType;
    defaultQty: number;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    tag: string;
    title: string;
    detail: string;
    cta: string;
}> = [
    {
        buyerType: 'homeowner',
        defaultQty: 1,
        icon: Home,
        tag: 'Residential · 1–4 Units',
        title: 'Individual Home Order',
        detail: 'Confirm finish, free wall anchors, and pincode freight.',
        cta: 'Start Home Quote',
    },
    {
        buyerType: 'interior_designer',
        defaultQty: 3,
        icon: Compass,
        tag: 'Architects & Studios · 6% Off 3+',
        title: 'Interior Turnkey Specification',
        detail: 'Trade slabs from 3+ units with scheduled site delivery.',
        cta: 'Start Trade Inquiry',
    },
    {
        buyerType: 'bulk_dealer',
        defaultQty: 10,
        icon: Building2,
        tag: 'Housing Societies & Dealers · Up to 12% Off',
        title: 'Society Group & Bulk Dispatch',
        detail: 'Lobby tower packages with up to 12% off and custom RAL.',
        cta: 'Start Bulk Quote',
    },
];

const ContactInner: React.FC<ContactPageProps> = ({ models, finishes, factory }) => {
    const { props } = usePage<ContactPageProps>();
    const { scrollToTarget } = useMotionContext();

    const defaultModel = useMemo(
        () => models.find((m) => m.slug === '3-shelf-foyer') ?? models[0],
        [models]
    );
    const defaultFinish = useMemo(
        () => finishes.find((f) => f.is_default) ?? finishes[0],
        [finishes]
    );

    const [config, setConfig] = useState<SelectedConfig>({
        modelId: defaultModel?.id ?? 1,
        finishId: defaultFinish?.id ?? 1,
        wallType: 'concrete_brick',
        quantity: 1,
        buyerType: 'homeowner',
    });

    const whatsappDigits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
    const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello Metal Magic (India) Mumbai Factory Team, I would like assistance choosing a wall-mounted steel shoe cabinet.'
    )}`;

    const handleSelectPath = (buyerType: BuyerType, defaultQty: number) => {
        setConfig((prev) => ({
            ...prev,
            buyerType,
            quantity: defaultQty,
        }));
        scrollToTarget('#quote-form');
    };

    return (
        <>
            <Head title="Contact & Mumbai Factory Desk">
                <meta
                    head-key="description"
                    name="description"
                    content="Contact the Metal Magic (India) factory desk in Sakinaka, Andheri East, Mumbai for direct factory quotes, wall mounting advice, and interior trade or housing society orders."
                />
            </Head>

            {/* Dark Editorial Header */}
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
                                Contact
                            </li>
                        </ol>
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                        <div className="lg:col-span-7 space-y-4">
                            <span className="editorial-kicker-dark">Sakinaka, Mumbai</span>
                            <h1 className="type-statement text-[#FAFAF8]">
                                Direct{' '}
                                <span className="italic font-normal text-[#F3F0E9]/85">
                                    Factory Desk.
                                </span>
                            </h1>
                        </div>
                        <p className="lg:col-span-5 text-sm sm:text-base text-[#F0EEE8] leading-snug">
                            Direct Mumbai factory support for homes, interior studios, and housing
                            societies. Typical reply under 2 hours.
                        </p>
                    </div>
                </div>
            </section>

            {/* Quick Inquiry Path Selector + Factory Direct Coordinates */}
            <section
                data-nav-theme="white"
                className="bg-[#FAFAF8] mm-section-sm border-b border-[var(--border-subtle)]"
            >
                <div className="mm-container space-y-12">
                    {/* Interactive Inquiry Paths */}
                    <div>
                        <div className="mb-6 space-y-1.5">
                            <span className="editorial-kicker">Select Your Inquiry Desk</span>
                            <h2 className="type-section text-[#191B1B]">
                                How Can Our Workshop Help Today?
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {INQUIRY_PATHS.map((path) => {
                                const Icon = path.icon;
                                const active = config.buyerType === path.buyerType;
                                return (
                                    <button
                                        key={path.buyerType}
                                        type="button"
                                        onClick={() => handleSelectPath(path.buyerType, path.defaultQty)}
                                        className={`text-left p-6 rounded-[2px] border flex flex-col justify-between gap-5 cursor-pointer transition-all ${
                                            active
                                                ? 'bg-[#191B1B] text-[#FAFAF8] border-[#191B1B] shadow-[var(--shadow-card-hover)]'
                                                : 'bg-[#F3F0E9]/65 text-[#191B1B] border-[var(--border-subtle)] hover:border-[#B9653D]'
                                        }`}
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className={`w-9 h-9 rounded-[2px] inline-flex items-center justify-center ${
                                                        active
                                                            ? 'bg-[#B9653D] text-[#FAFAF8]'
                                                            : 'bg-[#FAFAF8] text-[#B9653D] border border-[var(--border-subtle)]'
                                                    }`}
                                                >
                                                    <Icon className="w-4 h-4" aria-hidden />
                                                </span>
                                                <span
                                                    className={`font-mono-tech text-[9.5px] uppercase tracking-[0.14em] ${
                                                        active
                                                            ? 'text-[var(--mm-copper-light)]'
                                                            : 'text-[#964D2B]'
                                                    }`}
                                                >
                                                    {path.tag}
                                                </span>
                                            </div>
                                            <h3 className="font-display text-2xl font-medium">
                                                {path.title}
                                            </h3>
                                            <p
                                                className={`text-sm leading-relaxed ${
                                                    active
                                                        ? 'text-[var(--text-on-dark-muted)]'
                                                        : 'text-[#4D5150]'
                                                }`}
                                            >
                                                {path.detail}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] ${
                                                active
                                                    ? 'text-[var(--mm-copper-light)]'
                                                    : 'text-[#191B1B]'
                                            }`}
                                        >
                                            <span>{path.cta}</span>
                                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Factory Information Columns */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[var(--border-subtle)]">
                        <div className="mm-card p-6 sm:p-7 space-y-3 bg-[#FAFAF8]">
                            <MapPin className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                            <h2 className="font-display text-2xl font-medium text-[#191B1B]">
                                Mumbai Manufacturing Unit
                            </h2>
                            <address className="not-italic text-sm text-[#4D5150] leading-relaxed">
                                {factory.address}
                            </address>
                            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#6C706E] pt-1">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{factory.hours}</span>
                            </div>
                        </div>

                        <div className="mm-card p-6 sm:p-7 space-y-3 bg-[#FAFAF8]">
                            <Phone className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                            <h2 className="font-display text-2xl font-medium text-[#191B1B]">
                                Phone, WhatsApp &amp; Email
                            </h2>
                            <div className="space-y-2 text-sm">
                                <a
                                    href={`tel:${factory.phone.replace(/\s+/g, '')}`}
                                    className="block font-mono-tech text-[#191B1B] hover:text-[#964D2B] no-underline"
                                >
                                    {factory.phone}
                                </a>
                                <a
                                    href={`mailto:${factory.email}`}
                                    className="flex items-center gap-2 font-mono-tech text-xs text-[#4D5150] hover:text-[#964D2B] no-underline"
                                >
                                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{factory.email}</span>
                                </a>
                            </div>
                            <div className="pt-2">
                                <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-secondary text-[11px] py-2.5 px-4"
                                >
                                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                    <span>Message on WhatsApp</span>
                                </a>
                            </div>
                        </div>

                        <div className="mm-card p-6 sm:p-7 space-y-3 bg-[#FAFAF8]">
                            <Building2 className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                            <h2 className="font-display text-2xl font-medium text-[#191B1B]">
                                Dispatch &amp; Wall Advice
                            </h2>
                            <p className="text-sm text-[#4D5150] leading-relaxed">
                                {factory.dispatch_lead_time}. Share a quick photo of your foyer wall
                                on WhatsApp if you want us to verify clearance behind a swing door
                                or select the ideal AAC toggle fasteners.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Live Direct Quote & Bag Inquiry Form */}
            <QuoteFormSection
                models={models}
                finishes={finishes}
                factory={factory}
                config={config}
                onChangeConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
                initialConfirmation={props.flash?.quoteConfirmation ?? null}
                kicker="Direct Factory Desk"
                heading="Request Your Quote."
                subheading="Confirm cabinet, finish, and pincode for instant factory pricing."
            />
        </>
    );
};

export default function Contact(props: ContactPageProps) {
    return (
        <SiteLayout assets={props.assets} factory={props.factory}>
            <ContactInner {...props} />
        </SiteLayout>
    );
}
