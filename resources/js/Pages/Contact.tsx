import React, { useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { Building2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type {
    AssetsManifest,
    FactoryInfo,
    ProductFinish,
    ProductModel,
    QuoteConfirmation,
    SelectedConfig,
} from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { QuoteFormSection } from '@/components/QuoteFormSection';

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

const ContactInner: React.FC<ContactPageProps> = ({ models, finishes, factory }) => {
    const { props } = usePage<ContactPageProps>();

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
                        <p className="lg:col-span-5 text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed">
                            Speak directly with our Mumbai workshop for wall measurement guidance,
                            individual residential orders, architectural specifications, or housing
                            society group dispatches.
                        </p>
                    </div>
                </div>
            </section>

            {/* Factory Information Columns */}
            <section
                data-nav-theme="white"
                className="bg-[#FAFAF8] mm-section-sm border-b border-[var(--border-subtle)]"
            >
                <div className="mm-container grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="mm-card p-6 sm:p-7 space-y-3 bg-[#F3F0E9]/65">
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

                    <div className="mm-card p-6 sm:p-7 space-y-3 bg-[#F3F0E9]/65">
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

                    <div className="mm-card p-6 sm:p-7 space-y-3 bg-[#F3F0E9]/65">
                        <Building2 className="w-5 h-5 text-[#B9653D]" aria-hidden="true" />
                        <h2 className="font-display text-2xl font-medium text-[#191B1B]">
                            Trade &amp; Society Orders
                        </h2>
                        <p className="text-sm text-[#4D5150] leading-relaxed">
                            Interior studios receive 6% off from 3+ units. Housing societies and
                            regional dealers receive 6% off at 5+ units and 12% off at 10+ units,
                            with optional custom RAL powder-coat runs.
                        </p>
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
                kicker="Submit Specification"
                heading="Request Your Direct Factory Quote."
                subheading="Share your wall type, desired cabinet or Quote Bag shortlist, and delivery pincode. Our Mumbai desk confirms exact freight and dispatch timelines."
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
