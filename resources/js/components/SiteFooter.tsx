import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import type { FactoryInfo } from '@/types/metalmagic';

interface SiteFooterProps {
    emblemSrc: string;
    factory: FactoryInfo;
}

const COLLECTION_LINKS = [
    { href: '/collection', label: 'Explore All Editions' },
    { href: '/products/2-shelf-compact', label: '2-Shelf Compact · 6 Pairs' },
    { href: '/products/3-shelf-foyer', label: '3-Shelf Foyer · 9 Pairs' },
    { href: '/products/4-shelf-urban', label: '4-Shelf Urban · 12 Pairs' },
    { href: '/products/5-shelf-family-tower', label: '5-Shelf Family Tower · 15 Pairs' },
];

const BRAND_LINKS = [
    { href: '/about', label: 'Craftsmanship & Workshop' },
    { href: '/#configurator', label: 'Interactive 3D Studio' },
    { href: '/policies', label: 'Shipping & Wall Mounting' },
    { href: '/policies#returns', label: 'Returns & Steel Care' },
    { href: '/contact', label: 'Factory Desk & Trade' },
    { href: '/admin/quotes', label: 'Staff Quote Console' },
];

export const SiteFooter: React.FC<SiteFooterProps> = ({ emblemSrc, factory }) => {
    const whatsappDigits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
    const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello Metal Magic (India) Mumbai Factory Team, I would like assistance choosing a wall-mounted steel shoe cabinet.'
    )}`;

    return (
        <footer
            data-nav-theme="dark"
            className="bg-[#131515] text-[#FAFAF8] border-t border-[var(--border-dark-subtle)] pt-16 lg:pt-24 pb-10"
        >
            <div className="mm-container">
                {/* Architectural Brand Signature Row */}
                <div className="pb-12 lg:pb-16 border-b border-[var(--border-dark-subtle)] flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                    <div className="space-y-4">
                        <Link href="/" className="inline-flex items-center gap-3.5 no-underline group">
                            <img
                                src={emblemSrc}
                                alt="Metal Magic India emblem"
                                width={44}
                                height={44}
                                loading="lazy"
                                className="w-11 h-11 object-contain transition-transform duration-700 ease-out group-hover:rotate-90"
                            />
                            <div>
                                <div className="font-display text-3xl sm:text-4xl font-medium text-[#FAFAF8] leading-none tracking-[-0.02em]">
                                    Metal Magic <span className="italic text-[var(--mm-copper-light)]">(India)</span>
                                </div>
                                <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[var(--mm-metallic)] mt-1.5">
                                    Thoughtfully Engineered Storage · Beautifully Designed Living
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ivory text-[11px] py-3 px-5"
                        >
                            <span>WhatsApp Factory Desk</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <Link
                            href="/contact#quote-form"
                            className="btn btn-ghost-dark text-[11px] py-3 px-5"
                        >
                            <span>Trade &amp; Society Pricing</span>
                        </Link>
                    </div>
                </div>

                {/* Structured 4-Column Architectural Directory */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 py-14 border-b border-[var(--border-dark-subtle)]">
                    {/* Brand & Factory Details */}
                    <div className="lg:col-span-5 space-y-5">
                        <p className="text-sm text-[var(--text-on-dark-muted)] leading-relaxed max-w-[44ch]">
                            Slim 152 mm wall-mounted CRCA steel shoe storage stamped, zinc-phosphated,
                            and oven-baked at 200 °C in Sakinaka, Mumbai. Designed for modern Indian
                            apartments, narrow passages, and ten coastal monsoons.
                        </p>

                        <address className="not-italic space-y-2.5 text-xs text-[var(--text-on-dark-muted)] pt-1">
                            <div className="flex items-start gap-2.5">
                                <MapPin
                                    className="w-3.5 h-3.5 text-[var(--mm-copper-light)] shrink-0 mt-0.5"
                                    aria-hidden="true"
                                />
                                <span className="max-w-[44ch] leading-relaxed">{factory.address}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <Phone
                                    className="w-3.5 h-3.5 text-[var(--mm-copper-light)] shrink-0"
                                    aria-hidden="true"
                                />
                                <a
                                    href={`tel:${factory.phone.replace(/\s+/g, '')}`}
                                    className="font-mono-tech text-[#FAFAF8] hover:text-[var(--mm-copper-light)] no-underline transition-colors"
                                >
                                    {factory.phone}
                                </a>
                                <span className="opacity-35">·</span>
                                <span>{factory.hours}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail
                                    className="w-3.5 h-3.5 text-[var(--mm-copper-light)] shrink-0"
                                    aria-hidden="true"
                                />
                                <a
                                    href={`mailto:${factory.email}`}
                                    className="font-mono-tech text-[#FAFAF8] hover:text-[var(--mm-copper-light)] no-underline transition-colors"
                                >
                                    {factory.email}
                                </a>
                            </div>
                        </address>
                    </div>

                    {/* Collection Links */}
                    <div className="lg:col-span-3">
                        <h2 className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[var(--mm-copper-light)] mb-5">
                            The Collection
                        </h2>
                        <ul className="space-y-3 text-sm list-none m-0 p-0">
                            {COLLECTION_LINKS.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-[var(--text-on-dark-secondary)] hover:text-[#FAFAF8] no-underline transition-colors"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Brand, Care & Policies */}
                    <div className="lg:col-span-2">
                        <h2 className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[var(--mm-copper-light)] mb-5">
                            Brand &amp; Care
                        </h2>
                        <ul className="space-y-3 text-sm list-none m-0 p-0">
                            {BRAND_LINKS.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-[var(--text-on-dark-secondary)] hover:text-[#FAFAF8] no-underline transition-colors"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Direct Dispatch Specs */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[var(--mm-copper-light)]">
                            Direct Dispatch
                        </h2>
                        <dl className="space-y-3 text-xs">
                            <div>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                    Lead Time
                                </dt>
                                <dd className="text-[#FAFAF8] mt-0.5">48h Mumbai Dispatch</dd>
                            </div>
                            <div>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                    Profile Depth
                                </dt>
                                <dd className="text-[#FAFAF8] mt-0.5">152 mm (6 Inches)</dd>
                            </div>
                            <div>
                                <dt className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--mm-metallic)]">
                                    Construction
                                </dt>
                                <dd className="text-[#FAFAF8] mt-0.5">0.8 mm CRCA · 200 °C Coat</dd>
                            </div>
                        </dl>
                    </div>
                </div>

                {/* Bottom Copyright & Architectural Spec Line */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--mm-metallic)]">
                    <span>
                        &copy; {new Date().getFullYear()} {factory.name}. Manufactured in Sakinaka,
                        Andheri East, Mumbai.
                    </span>
                    <div className="flex flex-wrap items-center gap-4 font-mono-tech text-[10px] uppercase tracking-[0.16em]">
                        <Link
                            href="/policies#shipping"
                            className="text-inherit hover:text-[#FAFAF8] no-underline transition-colors"
                        >
                            Shipping
                        </Link>
                        <span className="opacity-30">·</span>
                        <Link
                            href="/policies#returns"
                            className="text-inherit hover:text-[#FAFAF8] no-underline transition-colors"
                        >
                            Returns
                        </Link>
                        <span className="opacity-30">·</span>
                        <Link
                            href="/policies#care-privacy"
                            className="text-inherit hover:text-[#FAFAF8] no-underline transition-colors"
                        >
                            Privacy
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};
