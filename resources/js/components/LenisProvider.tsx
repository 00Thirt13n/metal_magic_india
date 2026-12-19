import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MotionContextValue {
    reducedMotion: boolean;
    ambientPaused: boolean;
    toggleAmbientPaused: () => void;
    scrollToTarget: (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => void;
}

const MotionContext = createContext<MotionContextValue>({
    reducedMotion: false,
    ambientPaused: false,
    toggleAmbientPaused: () => {},
    scrollToTarget: () => {},
});

export const useMotionContext = () => useContext(MotionContext);

interface LenisProviderProps {
    children: React.ReactNode;
}

export const LenisProvider: React.FC<LenisProviderProps> = ({ children }) => {
    const lenisRef = useRef<Lenis | null>(null);
    const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [ambientPaused, setAmbientPaused] = useState<boolean>(false);

    // Bidirectional live listener for prefers-reduced-motion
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

    // Pause ALL CSS ambient loops on hidden tabs OR WCAG 2.2.2 user toggle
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

    // Synchronize Lenis (autoRaf: false) strictly to gsap.ticker with lagSmoothing(0)
    useEffect(() => {
        if (typeof window === 'undefined') return;

        if (reducedMotion) {
            if (lenisRef.current) {
                lenisRef.current.destroy();
                lenisRef.current = null;
            }
            return;
        }

        const lenis = new Lenis({
            autoRaf: false,
            lerp: 0.12,
            smoothWheel: true,
            syncTouch: false,
        });

        lenisRef.current = lenis;
        lenis.on('scroll', ScrollTrigger.update);

        const tickerCallback = (timeSeconds: number) => {
            lenis.raf(timeSeconds * 1000);
        };

        gsap.ticker.lagSmoothing(0);
        gsap.ticker.add(tickerCallback);

        return () => {
            gsap.ticker.remove(tickerCallback);
            lenis.off('scroll', ScrollTrigger.update);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [reducedMotion]);

    const toggleAmbientPaused = useCallback(() => {
        setAmbientPaused((prev) => !prev);
    }, []);

    const scrollToTarget = useCallback(
        (
            target: string | number | HTMLElement,
            options?: { offset?: number; immediate?: boolean }
        ) => {
            const offset = options?.offset ?? -64;
            const immediate = options?.immediate ?? reducedMotion;

            if (lenisRef.current && !reducedMotion) {
                lenisRef.current.scrollTo(target, {
                    offset,
                    immediate,
                    duration: immediate ? 0 : 1.05,
                });
                return;
            }

            if (typeof target === 'number') {
                window.scrollTo({
                    top: Math.max(0, target + offset),
                    behavior: immediate ? 'auto' : 'smooth',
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
                    behavior: immediate ? 'auto' : 'smooth',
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
                scrollToTarget,
            }}
        >
            {children}
        </MotionContext.Provider>
    );
};
