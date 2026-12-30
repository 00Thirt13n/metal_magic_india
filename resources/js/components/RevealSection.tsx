import React from 'react';

export type NavSectionTheme = 'ivory' | 'white' | 'dark' | 'hero-dark' | 'hero-light';

interface RevealSectionProps {
    id?: string;
    ariaLabelledby?: string;
    className?: string;
    navTheme?: NavSectionTheme;
    deferred?: boolean;
    children: React.ReactNode;
}

export const SECTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Renders sections immediately at full opacity (zero scroll-triggered text fading)
 * so every heading and specification reads crisply the moment it enters view.
 */
export const RevealSection: React.FC<RevealSectionProps> = ({
    id,
    ariaLabelledby,
    className = '',
    navTheme,
    deferred = false,
    children,
}) => {
    const combinedClass = `${deferred ? 'mm-deferred-section ' : ''}${className}`.trim();

    return (
        <section
            id={id}
            aria-labelledby={ariaLabelledby}
            data-nav-theme={navTheme}
            className={combinedClass}
        >
            {children}
        </section>
    );
};

interface MotionRevealProps {
    children: React.ReactNode;
    className?: string;
    direction?: 'up' | 'left' | 'right' | 'scale' | 'none';
    delay?: number;
    duration?: number;
}

export const MotionReveal: React.FC<MotionRevealProps> = ({
    children,
    className = '',
}) => {
    return <div className={className}>{children}</div>;
};
