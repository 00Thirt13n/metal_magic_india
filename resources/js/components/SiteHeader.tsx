import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react';
import { useMotionContext } from '@/components/LenisProvider';
import { useQuoteBag } from '@/context/QuoteBagContext';
import type { NavSectionTheme } from '@/components/RevealSection';

interface SiteHeaderProps {
    emblemSrc: string;
    transparentOverHero?: boolean;
}

const PRIMARY_NAV = [
    { href: '/collection', label: 'Collection' },
    { href: '/#configurator', label: '3D Studio', homeHash: '#configurator' },
    { href: '/about', label: 'Craftsmanship' },
    { href: '/policies', label: 'Shipping & Care' },
    { href: '/contact', label: 'Contact' },
];

/**
 * Adaptive Section-Aware Navigation:
 * - Transparent over hero imagery (`hero-dark`) with clean top legibility and soft-white ink.
 * - Dynamically inspects the underlying `[data-nav-theme]` section intersecting y = 36px
 *   so text, logo, borders, and CTA adapt seamlessly between dark charcoal, warm ivory, and soft white.
 * - Compacts smoothly on scroll without flickering or layout shift.
 */
export const SiteHeader: React.FC<SiteHeaderProps> = ({
    emblemSrc,
    transparentOverHero = false,
}) => {
    const { url } = usePage();
    const { scrollToTarget } = useMotionContext();
    const { totalUnits, openBag } = useQuoteBag();

    const [scrolledDown, setScrolledDown] = useState(false);
    const [detectedTheme, setDetectedTheme] = useState<NavSectionTheme>(() => {
        if (!transparentOverHero) return 'ivory';
        if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1024px)').matches) {
            return 'ivory';
        }
        return 'hero-dark';
    });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const mobileDialogRef = useRef<HTMLDialogElement | null>(null);
    const pressedOutsideRef = useRef(false);
    const rafProbeRef = useRef<number | null>(null);

    const pathname = url.split('?')[0].split('#')[0] || '/';
    const isHome = pathname === '/';

    const resolveUnderlyingTheme = useCallback(() => {
        if (typeof window === 'undefined') return;
        const y = window.scrollY;
        const isCompact = y > 40;
        setScrolledDown(isCompact);

        const themedNodes = Array.from(
            document.querySelectorAll<HTMLElement>('[data-nav-theme]')
        );
        const probeY = 38;
        let matched: NavSectionTheme | null = null;

        for (const el of themedNodes) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= probeY && rect.bottom >= probeY) {
                const raw = el.getAttribute('data-nav-theme') as NavSectionTheme | null;
                if (raw) matched = raw;
            }
        }

        if (matched === 'hero-dark') {
            setDetectedTheme(isCompact ? 'dark' : 'hero-dark');
        } else if (matched === 'hero-light') {
            setDetectedTheme(isCompact ? 'white' : 'hero-light');
        } else if (matched) {
            setDetectedTheme(matched);
        } else {
            setDetectedTheme(transparentOverHero && !isCompact ? 'hero-dark' : 'ivory');
        }
    }, [transparentOverHero]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const scheduleProbe = () => {
            if (rafProbeRef.current !== null) return;
            rafProbeRef.current = window.requestAnimationFrame(() => {
                rafProbeRef.current = null;
                resolveUnderlyingTheme();
            });
        };

        resolveUnderlyingTheme();

        const themedNodes = Array.from(
            document.querySelectorAll<HTMLElement>('[data-nav-theme]')
        );
        const observer = new IntersectionObserver(scheduleProbe, {
            rootMargin: '-12px 0px -88% 0px',
            threshold: [0, 0.1, 0.5, 1],
        });
        themedNodes.forEach((node) => observer.observe(node));

        window.addEventListener('scroll', scheduleProbe, { passive: true });
        window.addEventListener('resize', scheduleProbe, { passive: true });
        window.addEventListener('hashchange', scheduleProbe);
        window.addEventListener('mm:nav-theme-sync', scheduleProbe);

        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', scheduleProbe);
            window.removeEventListener('resize', scheduleProbe);
            window.removeEventListener('hashchange', scheduleProbe);
            window.removeEventListener('mm:nav-theme-sync', scheduleProbe);
            if (rafProbeRef.current !== null) {
                window.cancelAnimationFrame(rafProbeRef.current);
                rafProbeRef.current = null;
            }
        };
    }, [pathname, resolveUnderlyingTheme]);

    useEffect(() => {
        const dialog = mobileDialogRef.current;
        if (!dialog) return;
        if (mobileMenuOpen && !dialog.open) {
            dialog.showModal();
        } else if (!mobileMenuOpen && dialog.open) {
            dialog.close();
        }
    }, [mobileMenuOpen]);

    const handleNavClick = (e: React.MouseEvent, homeHash?: string) => {
        if (homeHash && isHome) {
            e.preventDefault();
            setMobileMenuOpen(false);
            scrollToTarget(homeHash);
        } else {
            setMobileMenuOpen(false);
        }
    };

    const isRouteActive = (href: string) => {
        if (href.startsWith('/#')) return false;
        if (href === '/collection') {
            return pathname === '/collection' || pathname.startsWith('/products/');
        }
        return pathname === href;
    };

    const isHeroDark = detectedTheme === 'hero-dark' && !scrolledDown;
    const isHeroLight = detectedTheme === 'hero-light' && !scrolledDown;
    const isDarkText = !(detectedTheme === 'dark' || detectedTheme === 'hero-dark');
    const isDarkSurface = detectedTheme === 'dark';

    const headerSurfaceClass = isHeroDark
        ? 'bg-gradient-to-b from-[#191B1B]/68 via-[#191B1B]/28 to-transparent border-b border-transparent'
        : isHeroLight
          ? 'bg-transparent border-b border-transparent'
          : isDarkSurface
            ? 'bg-[#191B1B]/90 backdrop-blur-md border-b border-[rgba(243,240,233,0.12)]'
            : detectedTheme === 'white'
              ? 'bg-[#FAFAF8]/92 backdrop-blur-md border-b border-[var(--border-subtle)]'
              : 'bg-[#F3F0E9]/92 backdrop-blur-md border-b border-[var(--border-subtle)]';

    return (
        <>
            <header
                data-transparent={isHeroDark || isHeroLight ? 'true' : 'false'}
                data-header-theme={detectedTheme}
                data-header-compact={scrolledDown ? 'true' : 'false'}
                className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,color,box-shadow] duration-200 ease-out ${headerSurfaceClass}`}
            >
                {/* Hairline Muted Copper Scroll Progress Indicator */}
                <div
                    aria-hidden="true"
                    className="scroll-progress-bar h-[2px] w-full origin-left bg-[image:var(--grad-brand-line)]"
                    style={{ transform: 'scaleX(0)' }}
                />

                <div
                    className={`mm-container flex items-center justify-between gap-2 sm:gap-4 transition-[height] duration-300 ease-out ${
                        scrolledDown ? 'h-[64px] sm:h-[66px]' : 'h-[72px] sm:h-[82px]'
                    }`}
                >
                    {/* Architectural Brand Lockup */}
                    <Link
                        href="/"
                        onClick={(e) => {
                            if (isHome) {
                                e.preventDefault();
                                scrollToTarget(0, { offset: 0 });
                            }
                        }}
                        className="flex items-center gap-2 sm:gap-3 min-w-0 shrink no-underline group transition-colors duration-200"
                        style={{
                            color: isDarkText ? 'var(--mm-charcoal)' : 'var(--mm-soft-white)',
                        }}
                    >
                        <span
                            id="nav-brand-logo-slot"
                            className={`relative flex items-center justify-center shrink-0 rounded-full transition-[width,height] duration-300 ${
                                scrolledDown ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-8 h-8 sm:w-10 sm:h-10'
                            }`}
                        >
                            <img
                                src={emblemSrc}
                                alt="Metal Magic India emblem"
                                width={40}
                                height={40}
                                className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:rotate-90"
                            />
                        </span>

                        <div className="leading-none min-w-0">
                            <span className="font-display font-semibold text-[1.2rem] sm:text-[1.52rem] tracking-[-0.015em] block whitespace-nowrap">
                                Metal Magic
                            </span>
                            <span
                                className="hidden sm:block font-mono-tech text-[9px] tracking-[0.22em] uppercase mt-1 whitespace-nowrap transition-colors duration-200"
                                style={{
                                    color: isDarkText ? 'var(--text-muted)' : 'var(--mm-metallic)',
                                }}
                            >
                                Mumbai · Architectural Steel
                            </span>
                        </div>
                    </Link>

                    {/* Primary Desktop Navigation */}
                    <nav aria-label="Primary" className="hidden lg:flex items-center">
                        <ul className="flex items-center gap-6 xl:gap-8 list-none m-0 p-0">
                            {PRIMARY_NAV.map((item) => {
                                const active = isRouteActive(item.href);
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            onClick={(e) => handleNavClick(e, item.homeHash)}
                                            aria-current={active ? 'page' : undefined}
                                            className={`group/nav relative py-2 whitespace-nowrap text-[13px] font-medium tracking-[0.03em] no-underline transition-colors duration-200 ${
                                                !isDarkText
                                                    ? active
                                                        ? 'text-[#FAFAF8]'
                                                        : 'text-[#FAFAF8]/82 hover:text-[#FAFAF8]'
                                                    : active
                                                      ? 'text-[#191B1B]'
                                                      : 'text-[#4D5150] hover:text-[#191B1B]'
                                            }`}
                                        >
                                            <span>{item.label}</span>
                                            <span
                                                aria-hidden="true"
                                                className={`absolute bottom-0 inset-x-0 h-[1.5px] bg-[var(--mm-copper)] origin-left transition-transform duration-300 ease-out ${
                                                    active
                                                        ? 'scale-x-100'
                                                        : 'scale-x-0 group-hover/nav:scale-x-100'
                                                }`}
                                            />
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* Right Utility & Conversion Actions */}
                    <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={openBag}
                            aria-haspopup="dialog"
                            aria-controls="quote-bag-drawer"
                            data-testid="header-bag-trigger"
                            className="relative inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 h-9 sm:h-10 rounded-[2px] border transition-colors duration-250 cursor-pointer"
                            style={{
                                borderColor: !isDarkText
                                    ? 'rgba(250, 250, 248, 0.28)'
                                    : 'var(--border-subtle)',
                                backgroundColor: !isDarkText
                                    ? 'rgba(25, 27, 27, 0.28)'
                                    : 'rgba(250, 250, 248, 0.85)',
                                color: !isDarkText ? '#FAFAF8' : 'var(--mm-charcoal)',
                            }}
                        >
                            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                            <span className="hidden sm:inline font-mono-tech text-[11px] uppercase tracking-[0.12em]">
                                Bag
                            </span>
                            <span
                                data-testid="header-bag-count"
                                className={`min-w-[1.25rem] h-5 px-1 inline-flex items-center justify-center rounded-[2px] font-mono-tech text-[11px] font-medium ${
                                    totalUnits > 0
                                        ? 'bg-[var(--mm-copper)] text-[#FAFAF8]'
                                        : !isDarkText
                                          ? 'bg-white/15 text-[#FAFAF8]'
                                          : 'bg-[var(--panel)] text-[var(--text-secondary)]'
                                }`}
                            >
                                {totalUnits}
                            </span>
                        </button>

                        <Link
                            href={isHome ? '#quote-form' : '/contact#quote-form'}
                            onClick={(e) => {
                                if (isHome) {
                                    e.preventDefault();
                                    scrollToTarget('#quote-form');
                                }
                            }}
                            className={`hidden sm:inline-flex btn whitespace-nowrap text-[11px] py-2.5 px-4 ${
                                !isDarkText ? 'btn-ivory' : 'btn-primary'
                            }`}
                        >
                            Request Quote
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-nav-dialog"
                            aria-label="Open navigation menu"
                            className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-[2px] border transition-colors duration-250 cursor-pointer"
                            style={{
                                borderColor: !isDarkText
                                    ? 'rgba(250, 250, 248, 0.32)'
                                    : 'var(--border-subtle)',
                                backgroundColor: !isDarkText
                                    ? 'rgba(25, 27, 27, 0.32)'
                                    : 'rgba(250, 250, 248, 0.9)',
                                color: !isDarkText ? '#FAFAF8' : 'var(--mm-charcoal)',
                            }}
                        >
                            <Menu className="w-5 h-5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Architectural Deep-Charcoal Native Modal <dialog> Mobile Navigation Drawer */}
            <dialog
                ref={mobileDialogRef}
                id="mobile-nav-dialog"
                aria-label="Mobile navigation"
                onClose={() => {
                    if (mobileMenuOpen) setMobileMenuOpen(false);
                }}
                onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    pressedOutsideRef.current =
                        e.clientX < rect.left ||
                        e.clientX > rect.right ||
                        e.clientY < rect.top ||
                        e.clientY > rect.bottom;
                }}
                onPointerUp={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const outside =
                        e.clientX < rect.left ||
                        e.clientX > rect.right ||
                        e.clientY < rect.top ||
                        e.clientY > rect.bottom;
                    if (pressedOutsideRef.current && outside) {
                        setMobileMenuOpen(false);
                    }
                    pressedOutsideRef.current = false;
                }}
                className="mm-drawer-dialog !bg-[#191B1B] !text-[#FAFAF8]"
            >
                <div className="px-6 py-5 border-b border-[var(--border-dark-subtle)] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img
                            src={emblemSrc}
                            alt=""
                            width={34}
                            height={34}
                            className="w-8 h-8 object-contain"
                        />
                        <div>
                            <span className="font-display text-xl font-semibold text-[#FAFAF8] block leading-none">
                                Metal Magic
                            </span>
                            <span className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[var(--mm-metallic)] block mt-1">
                                Mumbai · Architectural Steel
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        autoFocus
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation menu"
                        className="w-10 h-10 inline-flex items-center justify-center rounded-[2px] border border-[var(--border-dark-interactive)] bg-[#252727] text-[#FAFAF8] cursor-pointer"
                    >
                        <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>

                <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-7">
                    <ul className="space-y-1 list-none m-0 p-0">
                        <li>
                            <Link
                                href="/"
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center justify-between py-4 border-b border-[var(--border-dark-subtle)] font-display text-3xl no-underline ${
                                    isHome ? 'text-[var(--mm-copper-light)] italic' : 'text-[#FAFAF8]'
                                }`}
                            >
                                <span>Home</span>
                                <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[var(--mm-metallic)]">
                                    00
                                </span>
                            </Link>
                        </li>
                        {PRIMARY_NAV.map((item, idx) => {
                            const active = isRouteActive(item.href);
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={(e) => handleNavClick(e, item.homeHash)}
                                        className={`flex items-center justify-between py-4 border-b border-[var(--border-dark-subtle)] font-display text-3xl no-underline ${
                                            active
                                                ? 'text-[var(--mm-copper-light)] italic'
                                                : 'text-[#FAFAF8]'
                                        }`}
                                    >
                                        <span>{item.label}</span>
                                        <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[var(--mm-metallic)]">
                                            0{idx + 1}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="mt-8 space-y-3">
                        <Link
                            href="/contact#quote-form"
                            onClick={() => setMobileMenuOpen(false)}
                            className="btn btn-ivory w-full py-3.5 text-xs"
                        >
                            <span>Request Factory Quote</span>
                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => {
                                setMobileMenuOpen(false);
                                window.setTimeout(() => openBag(), 50);
                            }}
                            className="btn btn-ghost-dark w-full py-3.5 text-xs"
                        >
                            <ShoppingBag className="w-4 h-4 text-[var(--mm-copper-light)]" aria-hidden="true" />
                            <span>Open Quote Bag ({totalUnits})</span>
                        </button>
                    </div>
                </nav>

                <div className="px-6 py-4 border-t border-[var(--border-dark-subtle)] bg-[#131515] font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-metallic)] flex items-center justify-between">
                    <span>Sakinaka, Mumbai 400072</span>
                    <span className="text-[var(--mm-copper-light)]">152 MM</span>
                </div>
            </dialog>
        </>
    );
};
