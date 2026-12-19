import React, { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Check, ShoppingBag, X } from 'lucide-react';
import type { AssetsManifest, FactoryInfo } from '@/types/metalmagic';
import { LenisProvider } from '@/components/LenisProvider';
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

const SiteLayoutInner: React.FC<SiteLayoutProps> = ({
    assets,
    factory,
    transparentOverHero = false,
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
            <BagToast />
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
