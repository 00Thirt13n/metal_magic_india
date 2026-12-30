import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface MotionContextValue {
    reducedMotion: boolean;
    ambientPaused: boolean;
    toggleAmbientPaused: () => void;
    /** Freeze page scrolling cleanly while a full-screen overlay is shown. */
    setScrollLocked: (locked: boolean) => void;
    scrollToTarget: (
        target: string | number | HTMLElement,
        options?: { offset?: number; immediate?: boolean }
    ) => void;
}

const MotionContext = createContext<MotionContextValue>({
    reducedMotion: false,
    ambientPaused: false,
    toggleAmbientPaused: () => {},
    setScrollLocked: () => {},
    scrollToTarget: () => {},
});

export const useMotionContext = () => useContext(MotionContext);

interface LenisProviderProps {
    children: React.ReactNode;
}

/**
 * Provides native browser scrolling with reduced-motion awareness and crisp anchor
 * navigation — zero wheel-scroll hijacking or heavy third-party scroll loops.
 */
export const LenisProvider: React.FC<LenisProviderProps> = ({ children }) => {
    const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [ambientPaused, setAmbientPaused] = useState<boolean>(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = (event: MediaQueryListEvent) => {
            setReducedMotion(event.matches);
        };
        setReducedMotion(mql.matches);
        mql.addEventListener('change', onChange);
        return () => {
            mql.removeEventListener('change', onChange);
        };
    }, []);

    useEffect(() => {
        if (typeof document === 'undefined') return;
        const syncPaused = () => {
            const shouldPause = document.hidden || ambientPaused || reducedMotion;
            document.body.classList.toggle('paused', shouldPause);
        };
        syncPaused();
        document.addEventListener('visibilitychange', syncPaused);
        return () => {
            document.removeEventListener('visibilitychange', syncPaused);
            document.body.classList.remove('paused');
        };
    }, [ambientPaused, reducedMotion]);

    const toggleAmbientPaused = useCallback(() => {
        setAmbientPaused((prev) => !prev);
    }, []);

    const setScrollLocked = useCallback((locked: boolean) => {
        if (typeof document !== 'undefined') {
            document.documentElement.style.overflow = locked ? 'hidden' : '';
        }
    }, []);

    const scrollToTarget = useCallback(
        (
            target: string | number | HTMLElement,
            options?: { offset?: number; immediate?: boolean }
        ) => {
            if (typeof window === 'undefined') return;
            const offset = options?.offset ?? -76;
            const immediate = options?.immediate ?? reducedMotion;
            const behavior: ScrollBehavior = immediate ? 'auto' : 'smooth';

            if (typeof target === 'number') {
                window.scrollTo({
                    top: Math.max(0, target + offset),
                    behavior,
                });
                return;
            }

            const el =
                typeof target === 'string'
                    ? (document.querySelector(target) as HTMLElement | null)
                    : target;
            if (el) {
                const top = el.getBoundingClientRect().top + window.scrollY + offset;
                window.scrollTo({
                    top: Math.max(0, top),
                    behavior,
                });
            }
        },
        [reducedMotion]
    );

    return (
        <MotionContext.Provider
            value={{
                reducedMotion,
                ambientPaused,
                toggleAmbientPaused,
                setScrollLocked,
                scrollToTarget,
            }}
        >
            {children}
        </MotionContext.Provider>
    );
};
