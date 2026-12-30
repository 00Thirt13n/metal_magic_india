import React from 'react';
import type { ProductFinish } from '@/types/metalmagic';

interface CabinetSilhouetteProps {
    shelvesCount: number;
    lockCount: number;
    heightMm: number;
    active?: boolean;
    className?: string;
}

/**
 * Minimal proportional architectural elevation drawing scaled to exact real height.
 * Communicates 2 / 3 / 4 / 5 shelf ratios and dual-lock geometry at a glance.
 */
export const CabinetSilhouette: React.FC<CabinetSilhouetteProps> = ({
    shelvesCount,
    lockCount,
    heightMm,
    active = false,
    className = '',
}) => {
    const maxHeightMm = 1690;
    const viewW = 44;
    const viewH = 66;
    const cabW = 24;
    const cabX = (viewW - cabW) / 2;
    const cabH = Math.max(24, Math.round((heightMm / maxHeightMm) * 58));
    const cabY = viewH - 3 - cabH;
    const trayGap = 1.6;
    const innerPad = 2.2;
    const usableH = cabH - innerPad * 2 - trayGap * (shelvesCount - 1);
    const trayH = usableH / shelvesCount;

    const frameStroke = active ? '#141616' : '#6A6E6B';
    const trayFill = active ? '#2A2D2C' : '#D5D1C8';
    const lockFill = active ? '#E49A74' : '#8F4524';

    return (
        <svg
            viewBox={`0 0 ${viewW} ${viewH}`}
            aria-hidden="true"
            className={`shrink-0 ${className}`}
        >
            {/* Subtle floor/wall datum line */}
            <line
                x1="4"
                y1={viewH - 2}
                x2={viewW - 4}
                y2={viewH - 2}
                stroke={active ? '#B9653D' : '#C8C3B8'}
                strokeWidth="1"
            />
            {/* Cabinet outer folded steel frame */}
            <rect
                x={cabX}
                y={cabY}
                width={cabW}
                height={cabH}
                rx="0.8"
                fill="#FFFFFF"
                stroke={frameStroke}
                strokeWidth={active ? '1.3' : '1'}
            />
            {/* Shelf compartments */}
            {Array.from({ length: shelvesCount }).map((_, idx) => {
                const y = cabY + innerPad + idx * (trayH + trayGap);
                const isLockTray = idx === 0 || (lockCount >= 2 && idx === 2);
                return (
                    <g key={idx}>
                        <rect
                            x={cabX + 2}
                            y={y}
                            width={cabW - 4}
                            height={Math.max(4, trayH)}
                            rx="0.4"
                            fill={trayFill}
                        />
                        {/* Subtle top pull lip highlight */}
                        <line
                            x1={cabX + 2.6}
                            y1={y + 1.1}
                            x2={cabX + cabW - 2.6}
                            y2={y + 1.1}
                            stroke={active ? 'rgba(255,255,255,0.22)' : 'rgba(20,22,22,0.14)'}
                            strokeWidth="0.6"
                        />
                        {/* Central chrome cam lock dot(s) */}
                        {isLockTray && (
                            <circle
                                cx={cabX + cabW / 2}
                                cy={y + Math.min(2.8, trayH * 0.35)}
                                r="1.15"
                                fill={lockFill}
                            />
                        )}
                    </g>
                );
            })}
        </svg>
    );
};

interface FinishSwatchProps {
    finish: Pick<ProductFinish, 'frame_hex' | 'door_hex'>;
    active?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

export const FinishSwatch: React.FC<FinishSwatchProps> = ({
    finish,
    active = false,
    size = 'md',
}) => {
    const sizeClasses = {
        sm: 'w-5 h-5',
        md: 'w-8 h-8',
        lg: 'w-11 h-11',
    }[size];

    const isTwoTone = finish.frame_hex.toLowerCase() !== finish.door_hex.toLowerCase();

    return (
        <span
            aria-hidden="true"
            className={`mm-cfg-swatch inline-grid shrink-0 rounded-full border border-black/15 ${sizeClasses} ${
                active ? 'ring-2 ring-[#B9653D] ring-offset-2 ring-offset-white' : ''
            } ${isTwoTone ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
            <span style={{ backgroundColor: finish.frame_hex }} />
            {isTwoTone && <span style={{ backgroundColor: finish.door_hex }} />}
        </span>
    );
};
