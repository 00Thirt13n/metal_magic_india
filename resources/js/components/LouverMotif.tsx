import React from 'react';

interface LouverIconProps {
    className?: string;
    size?: number;
}

/**
 * Hand-authored geometric >X< laser-cut ventilation louver motif
 * matching the sheet-metal cutouts on Metal Magic cabinet doors.
 */
export const LouverIcon: React.FC<LouverIconProps> = ({ className = '', size = 28 }) => (
    <svg
        width={size}
        height={Math.round(size * 0.48)}
        viewBox="0 0 56 26"
        fill="none"
        aria-hidden="true"
        className={className}
    >
        <path
            d="M3 4H14M42 4H53M3 22H14M42 22H53"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
        />
        <path
            d="M17 5.5L25.5 13L17 20.5M39 5.5L30.5 13L39 20.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

interface LouverDividerProps {
    dark?: boolean;
    label?: string;
}

export const LouverDivider: React.FC<LouverDividerProps> = ({ dark = false, label }) => (
    <div
        aria-hidden="true"
        className={`w-full py-5 px-6 flex items-center justify-center gap-4 ${
            dark
                ? 'bg-[var(--canvas-dark)] text-[var(--text-on-dark-muted)]'
                : 'bg-[var(--canvas)] text-[var(--text-secondary)]'
        }`}
    >
        <span
            className="h-px flex-1 max-w-xs"
            style={{
                backgroundColor: dark ? 'rgba(247,245,240,0.14)' : 'rgba(22,24,26,0.12)',
            }}
        />
        <span className="louver-divider-mark inline-flex items-center gap-3">
            <LouverIcon size={26} className="text-[var(--accent)]" />
            {label && (
                <span className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase">
                    {label}
                </span>
            )}
            <LouverIcon size={26} className="text-[var(--text-muted)]" />
        </span>
        <span
            className="h-px flex-1 max-w-xs"
            style={{
                backgroundColor: dark ? 'rgba(247,245,240,0.14)' : 'rgba(22,24,26,0.12)',
            }}
        />
    </div>
);
