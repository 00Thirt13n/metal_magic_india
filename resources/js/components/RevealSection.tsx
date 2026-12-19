import React from 'react';
import { motion } from 'framer-motion';
import { useMotionContext } from '@/components/LenisProvider';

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

export const RevealSection: React.FC<RevealSectionProps> = ({
    id,
    ariaLabelledby,
    className = '',
    navTheme,
    deferred = false,
    children,
}) => {
    const { reducedMotion } = useMotionContext();
    const combinedClass = `${deferred ? 'mm-deferred-section ' : ''}${className}`.trim();

    if (reducedMotion || deferred) {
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
    }

    return (
        <motion.section
            id={id}
            aria-labelledby={ariaLabelledby}
            data-nav-theme={navTheme}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.52, ease: SECTION_EASE }}
            className={combinedClass}
        >
            {children}
        </motion.section>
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
    direction = 'up',
    delay = 0,
    duration = 0.52,
}) => {
    const { reducedMotion } = useMotionContext();

    if (reducedMotion) {
        return <div className={className}>{children}</div>;
    }

    const initial =
        direction === 'left'
            ? { opacity: 0, x: -18, y: 0, scale: 1 }
            : direction === 'right'
              ? { opacity: 0, x: 18, y: 0, scale: 1 }
              : direction === 'scale'
                ? { opacity: 0, x: 0, y: 12, scale: 0.985 }
                : direction === 'none'
                  ? { opacity: 0, x: 0, y: 0, scale: 1 }
                  : { opacity: 0, x: 0, y: 16, scale: 1 };

    return (
        <motion.div
            initial={initial}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration, delay, ease: SECTION_EASE }}
            className={className}
        >
            {children}
        </motion.div>
    );
};
