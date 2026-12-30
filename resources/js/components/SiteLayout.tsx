import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { MotionConfig, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { Check, FileText, Layers, LayoutGrid, ShoppingBag, X } from 'lucide-react';
import type { AssetsManifest, FactoryInfo } from '@/types/metalmagic';
import { LenisProvider, useMotionContext } from '@/components/LenisProvider';
import { QuoteBagProvider, useQuoteBag } from '@/context/QuoteBagContext';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { QuoteBagDrawer } from '@/components/QuoteBagDrawer';
import { LogoSplashPreloader } from '@/components/LogoSplashPreloader';
import { SECTION_EASE } from '@/components/RevealSection';

/**
 * Inertia remounts the layout on every visit. The first mount belongs to the brand
 * splash; later mounts are in-app navigations and get a short content fade instead.
 * Opacity only: a transform here would become the containing block for the hero's
 * fixed/pinned scroll scenes.
 */
let layoutHasMounted = false;

interface SiteLayoutProps {
    assets: AssetsManifest;
    factory: FactoryInfo;
    transparentOverHero?: boolean;
    hideMobileDock?: boolean;
    children: React.ReactNode;
}

const BagToast: React.FC = () => {
    const { lastAddedLabel, openBag, dismissToast } = useQuoteBag();
    if (!lastAddedLabel) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 left-5 sm:left-auto z-50 sm:max-w-sm bg-[#191B1B] text-[#FAFAF8] border border-[var(--border-dark-interactive)] rounded-[2px] shadow-2xl px-4 py-3.5 flex items-center gap-3"
        >
            <span className="w-7 h-7 rounded-[2px] bg-[var(--mm-copper)] text-[#FAFAF8] inline-flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--mm-copper-light)]">
                    Added to Quote Bag
                </div>
                <div className="text-xs font-medium text-[#FAFAF8] truncate">{lastAddedLabel}</div>
            </div>
            <button
                type="button"
                onClick={() => {
                    dismissToast();
                    openBag();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--mm-copper-light)] hover:text-[#FAFAF8] whitespace-nowrap cursor-pointer"
            >
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View</span>
            </button>
            <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="p-1 text-white/60 hover:text-white cursor-pointer"
            >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
        </div>
    );
};

const MobileBottomDock: React.FC = () => {
    const { url } = usePage();
    const { scrollToTarget } = useMotionContext();
    const { totalUnits, openBag } = useQuoteBag();
    const pathname = url.split('?')[0].split('#')[0] || '/';
    const isHome = pathname === '/';

    return (
        <nav
            aria-label="Mobile quick actions"
            className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#191B1B]/95 backdrop-blur-md border-t border-white/12 px-2 py-1.5"
            style={{ paddingBottom: 'calc(0.4rem + env(safe-area-inset-bottom, 0px))' }}
        >
            <div className="grid grid-cols-4 gap-1 max-w-lg mx-auto">
                <Link
                    href="/collection"
                    onClick={(e) => {
                        if (isHome) {
                            e.preventDefault();
                            scrollToTarget('#collection');
                        }
                    }}
                    className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md text-[#D4D3CE] hover:text-white no-underline min-h-[48px]"
                >
                    <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]">
                        Models
                    </span>
                </Link>

                <Link
                    href="/#the-transformation"
                    onClick={(e) => {
                        if (isHome) {
                            e.preventDefault();
                            scrollToTarget('#the-transformation');
                        }
                    }}
                    className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[2px] text-[#D4D3CE] hover:text-white no-underline min-h-[48px]"
                >
                    <Layers className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]">
                        Compare
                    </span>
                </Link>

                <Link
                    href="/contact#quote-form"
                    onClick={(e) => {
                        if (isHome || pathname === '/contact') {
                            e.preventDefault();
                            scrollToTarget('#quote-form');
                        }
                    }}
                    className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md bg-[#B9653D] text-[#FAFAF8] no-underline min-h-[48px] shadow-xs"
                >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em] font-semibold">
                        Quote
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={openBag}
                    className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md text-[#D4D3CE] hover:text-white cursor-pointer min-h-[48px]"
                >
                    <span className="relative">
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        {totalUnits > 0 && (
                            <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#B9653D] text-[#FAFAF8] font-mono-tech text-[9px] font-semibold inline-flex items-center justify-center">
                                {totalUnits}
                            </span>
                        )}
                    </span>
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.1em]">
                        Bag
                    </span>
                </button>
            </div>
        </nav>
    );
};

const SiteLayoutInner: React.FC<SiteLayoutProps> = ({
    assets,
    factory,
    transparentOverHero = false,
    hideMobileDock = false,
    children,
}) => {
    const brandLogo = assets.brands.logo_512 ?? assets.brands.emblem_192;
    const [isInAppVisit] = useState(() => layoutHasMounted);

    useEffect(() => {
        layoutHasMounted = true;
    }, []);

    return (
        <MotionConfig reducedMotion="user">
            <LogoSplashPreloader />

            <a href="#main" className="skip-link visually-hidden">
                Skip to main content
            </a>

            <SiteHeader emblemSrc={brandLogo} transparentOverHero={transparentOverHero} />

            <main
                id="main"
                tabIndex={-1}
                className={`focus:outline-none bg-[var(--canvas)] min-h-screen ${
                    transparentOverHero ? '' : 'pt-[82px]'
                }`}
            >
                <motion.div
                    initial={isInAppVisit ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.32, ease: SECTION_EASE }}
                >
                    {children}
                </motion.div>
            </main>

            <SiteFooter emblemSrc={brandLogo} factory={factory} />

            <QuoteBagDrawer factory={factory} />
            {!hideMobileDock && <MobileBottomDock />}
            <BagToast />
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        background: '#191B1B',
                        color: '#FAFAF8',
                        border: '1px solid rgba(243, 240, 233, 0.16)',
                        borderRadius: '4px',
                        fontFamily: "'Manrope', system-ui, sans-serif",
                    },
                }}
            />
        </MotionConfig>
    );
};

export const SiteLayout: React.FC<SiteLayoutProps> = (props) => {
    return (
        <LenisProvider>
            <QuoteBagProvider>
                <SiteLayoutInner {...props} />
            </QuoteBagProvider>
        </LenisProvider>
    );
};
