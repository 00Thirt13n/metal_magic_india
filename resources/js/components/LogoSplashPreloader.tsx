import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useMotionContext } from '@/components/LenisProvider';

interface LogoSplashPreloaderProps {
    logoSrc: string;
    heroReady: boolean;
    onDocked: () => void;
    enabled?: boolean;
}

const SESSION_KEY = 'mm_logo_splash_docked_v2';

/**
 * Restrained Warm-Ivory Preloader featuring the circular Metal Magic emblem
 * spinning calmly while the opening foyer frame decodes, then decelerating
 * and docking cleanly into #nav-brand-logo-slot in the transparent header.
 * Runs once per browser session so inner-page navigation stays instantaneous.
 */
export const LogoSplashPreloader: React.FC<LogoSplashPreloaderProps> = ({
    logoSrc,
    heroReady,
    onDocked,
    enabled = true,
}) => {
    const { reducedMotion } = useMotionContext();
    const [done, setDone] = useState<boolean>(() => {
        if (!enabled || typeof window === 'undefined') return true;
        try {
            return window.sessionStorage.getItem(SESSION_KEY) === '1';
        } catch {
            return false;
        }
    });
    const [pct, setPct] = useState(0);

    const backdropRef = useRef<HTMLDivElement | null>(null);
    const logoWrapRef = useRef<HTMLDivElement | null>(null);
    const metaRef = useRef<HTMLDivElement | null>(null);
    const ringRef = useRef<SVGSVGElement | null>(null);
    const dockedStartedRef = useRef(false);
    const spinTweenRef = useRef<gsap.core.Tween | null>(null);
    const heroReadyRef = useRef(heroReady);

    useEffect(() => {
        heroReadyRef.current = heroReady;
    }, [heroReady]);

    useEffect(() => {
        if (!enabled || reducedMotion || done) {
            onDocked();
            if (!done) setDone(true);
        }
    }, [done, enabled, onDocked, reducedMotion]);

    useEffect(() => {
        if (!enabled || reducedMotion || done) return;

        const logoEl = logoWrapRef.current;
        const backdropEl = backdropRef.current;
        const metaEl = metaRef.current;
        const ringEl = ringRef.current;
        if (!logoEl || !backdropEl) return;

        spinTweenRef.current = gsap.to(logoEl, {
            rotation: '+=360',
            duration: 1.05,
            ease: 'none',
            repeat: -1,
            transformOrigin: '50% 50%',
        });

        const progressProxy = { value: 0 };
        const startTime = performance.now();

        const triggerDock = () => {
            if (dockedStartedRef.current) return;
            dockedStartedRef.current = true;

            spinTweenRef.current?.kill();
            const currentRot = Number(gsap.getProperty(logoEl, 'rotation')) || 0;
            const landingRot = Math.ceil(currentRot / 360) * 360 + 360;

            const startRect = logoEl.getBoundingClientRect();
            const targetEl = document.getElementById('nav-brand-logo-slot');
            const targetRect = targetEl?.getBoundingClientRect();

            const tl = gsap.timeline({
                onComplete: () => {
                    try {
                        window.sessionStorage.setItem(SESSION_KEY, '1');
                    } catch {
                        // Ignore sessionStorage restrictions
                    }
                    onDocked();
                    setDone(true);
                },
            });

            if (metaEl) {
                tl.to(metaEl, { opacity: 0, y: 10, duration: 0.22, ease: 'power2.out' }, 0);
            }
            if (ringEl) {
                tl.to(ringEl, { opacity: 0, scale: 1.12, duration: 0.24, ease: 'power2.out' }, 0);
            }

            if (targetRect && targetRect.width > 0 && startRect.width > 0) {
                const dx =
                    targetRect.left + targetRect.width / 2 - (startRect.left + startRect.width / 2);
                const dy =
                    targetRect.top + targetRect.height / 2 - (startRect.top + startRect.height / 2);
                const scaleRatio = targetRect.width / startRect.width;

                tl.to(
                    logoEl,
                    {
                        x: dx,
                        y: dy,
                        scale: scaleRatio,
                        rotation: landingRot,
                        duration: 0.72,
                        ease: 'power4.inOut',
                    },
                    0.05
                );
            } else {
                tl.to(
                    logoEl,
                    {
                        scale: 0.35,
                        opacity: 0,
                        rotation: landingRot,
                        duration: 0.5,
                        ease: 'power3.inOut',
                    },
                    0.05
                );
            }

            tl.to(
                backdropEl,
                {
                    opacity: 0,
                    duration: 0.48,
                    ease: 'power2.out',
                },
                0.24
            );
        };

        const progressTween = gsap.to(progressProxy, {
            value: 100,
            duration: 0.85,
            ease: 'power2.out',
            onUpdate: () => {
                setPct(Math.round(progressProxy.value));
            },
            onComplete: () => {
                const checkReady = () => {
                    const elapsed = performance.now() - startTime;
                    if (heroReadyRef.current || elapsed >= 1150) {
                        triggerDock();
                    } else {
                        window.setTimeout(checkReady, 60);
                    }
                };
                checkReady();
            },
        });

        const safetyTimer = window.setTimeout(() => {
            setPct(100);
            triggerDock();
        }, 1500);

        return () => {
            window.clearTimeout(safetyTimer);
            progressTween.kill();
            spinTweenRef.current?.kill();
        };
    }, [done, enabled, onDocked, reducedMotion]);

    if (done || reducedMotion || !enabled) return null;

    const circumference = 2 * Math.PI * 94;
    const strokeOffset = circumference * (1 - pct / 100);

    return (
        <div
            data-testid="logo-splash-preloader"
            aria-label="Loading Metal Magic India"
            role="status"
            className="fixed inset-0 z-[90] pointer-events-none flex items-center justify-center"
        >
            {/* Warm Ivory Architectural Backdrop */}
            <div
                ref={backdropRef}
                className="absolute inset-0 bg-[#F6F4EF] pointer-events-auto"
            />

            <div className="relative z-10 flex flex-col items-center justify-center">
                <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center">
                    <svg
                        ref={ringRef}
                        viewBox="0 0 212 212"
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full -rotate-90"
                    >
                        <circle
                            cx="106"
                            cy="106"
                            r="94"
                            fill="none"
                            stroke="rgba(22, 24, 26, 0.08)"
                            strokeWidth="2"
                        />
                        <circle
                            cx="106"
                            cy="106"
                            r="94"
                            fill="none"
                            stroke="#A85428"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeOffset}
                        />
                    </svg>

                    <div
                        ref={logoWrapRef}
                        className="w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center will-change-transform"
                    >
                        <img
                            src={logoSrc}
                            alt="Metal Magic India emblem"
                            width={512}
                            height={512}
                            decoding="sync"
                            className="w-full h-full object-contain"
                        />
                    </div>
                </div>

                <div ref={metaRef} className="mt-5 text-center">
                    <div className="font-display text-2xl font-semibold tracking-tight text-[#16181A]">
                        Metal Magic <span className="italic font-normal text-[#A85428]">(India)</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-center gap-2.5 font-mono-tech text-[10.5px] tracking-[0.18em] uppercase text-[#52585E]">
                        <span>Mumbai Steel Craft</span>
                        <span className="text-[#A85428]">{pct}%</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
