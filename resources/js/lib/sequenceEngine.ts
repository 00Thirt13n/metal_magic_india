import type { BuyerType, PricingBreakdown, ProductFinish, ProductModel } from '@/types/metalmagic';

export const VARIANT_FRAMES = [291, 293, 295, 297, 300] as const;

export function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
    if (edge0 === edge1) return x < edge0 ? 0 : 1;
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
}

/**
 * Seeded PRNG (mulberry32) for deterministic scatter-assemble text splits.
 */
export function createSeededPrng(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export interface FrameMappingResult {
    frame: number;
    isVariantZone: boolean;
    variantIndex: number;
}

const MOTION_KNOTS: ReadonlyArray<readonly [number, number]> = [
    [0.0, 1],
    [0.13, 26],
    [0.26, 60],
    [0.32, 85],
    [0.37, 98],
    [0.42, 120],
    [0.48, 152],
    [0.54, 168],
    [0.58, 186],
    [0.62, 206],
    [0.68, 228],
    [0.71, 245],
    [0.76, 265],
    [0.81, 282],
    [0.84, 290],
];

export function mapProgressToFrame(
    p: number,
    pinnedVariantFrame: number | null = null
): FrameMappingResult {
    const progress = clamp(p, 0, 1);

    if (progress > 0.84) {
        if (pinnedVariantFrame !== null) {
            const pinnedIdx = VARIANT_FRAMES.indexOf(
                pinnedVariantFrame as (typeof VARIANT_FRAMES)[number]
            );
            return {
                frame: pinnedVariantFrame,
                isVariantZone: true,
                variantIndex: pinnedIdx >= 0 ? pinnedIdx : 4,
            };
        }

        if (progress >= 0.94) {
            return {
                frame: VARIANT_FRAMES[VARIANT_FRAMES.length - 1],
                isVariantZone: true,
                variantIndex: VARIANT_FRAMES.length - 1,
            };
        }
        const local = clamp((progress - 0.84) / 0.10, 0, 0.9999);
        const variantIndex = Math.min(
            VARIANT_FRAMES.length - 2,
            Math.floor(local * (VARIANT_FRAMES.length - 1))
        );
        return {
            frame: VARIANT_FRAMES[variantIndex],
            isVariantZone: true,
            variantIndex,
        };
    }

    for (let i = 0; i < MOTION_KNOTS.length - 1; i++) {
        const [p0, f0] = MOTION_KNOTS[i];
        const [p1, f1] = MOTION_KNOTS[i + 1];
        if (progress >= p0 && progress <= p1) {
            const t = (progress - p0) / (p1 - p0);
            return {
                frame: Math.round(f0 + (f1 - f0) * t),
                isVariantZone: false,
                variantIndex: -1,
            };
        }
    }

    return { frame: 290, isVariantZone: false, variantIndex: -1 };
}

/**
 * Dynamic Adaptive Theme Polarity (--theme-dark: 0 = bright foyer/studio, 1 = dark macro steel)
 */
export function computeFrameDarkness(frame: number): number {
    if (frame <= 195) return 0;
    if (frame <= 206) return smoothstep(195, 206, frame);
    if (frame <= 234) return 1;
    if (frame <= 245) return 1 - smoothstep(234, 245, frame);
    return 0;
}

export function computePortraitFocalX(frame: number): number {
    if (frame <= 22) return 0.52;
    if (frame <= 32) return 0.52 + 0.22 * smoothstep(22, 32, frame);
    if (frame <= 145) return 0.74;
    if (frame <= 156) return 0.74 - 0.26 * smoothstep(145, 156, frame);
    if (frame <= 174) return 0.48;
    if (frame <= 185) return 0.48 + 0.20 * smoothstep(174, 185, frame);
    if (frame <= 198) return 0.68 - 0.18 * smoothstep(185, 198, frame);
    if (frame <= 235) return 0.50;
    if (frame <= 246) return 0.50 + 0.24 * smoothstep(235, 246, frame);
    return 0.74;
}

export function computeBandK(
    p: number,
    bandIndex: number,
    totalBands: number,
    a: number,
    b: number,
    loadK: number
): number {
    const f = Math.min(0.014, (b - a) / 5);

    if (bandIndex === 0) {
        if (p >= b) return 0;
        const fadeOut = p > b - f ? 1 - smoothstep(b - f, b, p) : 1;
        return p <= a + f ? Math.max(fadeOut, loadK) : fadeOut;
    }

    if (bandIndex === totalBands - 1) {
        if (p <= a) return 0;
        if (p < a + f) return smoothstep(a, a + f, p);
        return 1;
    }

    if (p <= a || p >= b) return 0;
    if (p < a + f) return smoothstep(a, a + f, p);
    if (p > b - f) return 1 - smoothstep(b - f, b, p);
    return 1;
}

export interface FrameDrawGeometry {
    cropX: number;
    cropY: number;
    cropW: number;
    cropH: number;
    drawX: number;
    drawY: number;
    drawW: number;
    drawH: number;
    isWhiteStudioFrame: boolean;
    viewBox: string;
}

/**
 * Pure deterministic framing solver shared by BOTH `<canvas>` drawOverscanCoverFrame
 * AND coordinate-locked `<svg>` technical annotation overlays.
 * Guarantees SVG callout endpoints map 1:1 to exact product-image pixels at EVERY viewport!
 */
export function computeFrameDrawGeometry(
    srcW: number,
    srcH: number,
    destWidth: number,
    destHeight: number,
    focalX: number,
    isPortraitMode: boolean,
    frameIndex = 1
): FrameDrawGeometry {
    const isWhiteStudioFrame =
        (frameIndex >= 27 && frameIndex <= 194) || frameIndex >= 246;
    const isMacroDarkFrame = frameIndex >= 195 && frameIndex <= 245;

    if (!isPortraitMode && isWhiteStudioFrame) {
        const cropX = 0;
        const cropY = 0;
        const cropW = srcW * 0.942;
        const cropH = srcH;

        const scale = Math.min(destWidth / cropW, destHeight / cropH);
        const fitScale = frameIndex >= 296 ? scale * 0.94 : scale * 0.985;
        const drawW = cropW * fitScale;
        const drawH = cropH * fitScale;

        const drawX = Math.max(0, destWidth - drawW - destWidth * 0.015);
        const drawY = Math.max(destHeight * 0.03, (destHeight - drawH) * 0.56);

        return {
            cropX,
            cropY,
            cropW,
            cropH,
            drawX,
            drawY,
            drawW,
            drawH,
            isWhiteStudioFrame: true,
            viewBox: `${cropX.toFixed(2)} ${cropY.toFixed(2)} ${cropW.toFixed(2)} ${cropH.toFixed(2)}`,
        };
    }

    const safeLeft = srcW * 0.004;
    const safeTop = isMacroDarkFrame ? srcH * 0.032 : srcH * 0.005;
    const safeW = srcW * 0.948;
    const safeH = isMacroDarkFrame ? srcH * 0.945 : srcH * 0.992;

    const destAspect = destWidth / destHeight;
    const safeAspect = safeW / safeH;

    let cropX = safeLeft;
    let cropY = safeTop;
    let cropW = safeW;
    let cropH = safeH;

    if (destAspect > safeAspect) {
        cropH = safeW / destAspect;
        const maxOffsetY = safeH - cropH;
        cropY = safeTop + maxOffsetY * (isMacroDarkFrame ? 0.45 : 0.95);
    } else {
        cropW = safeH * destAspect;
        const maxOffsetX = safeW - cropW;
        if (isPortraitMode) {
            const targetCenterX = srcW * focalX;
            const desiredLeft = targetCenterX - cropW * 0.5;
            cropX = clamp(desiredLeft, safeLeft, safeLeft + maxOffsetX);
        } else {
            cropX = safeLeft + maxOffsetX * 0.5;
        }
    }

    return {
        cropX,
        cropY,
        cropW,
        cropH,
        drawX: 0,
        drawY: 0,
        drawW: destWidth,
        drawH: destHeight,
        isWhiteStudioFrame: false,
        viewBox: `${cropX.toFixed(2)} ${cropY.toFixed(2)} ${cropW.toFixed(2)} ${cropH.toFixed(2)}`,
    };
}

export function drawOverscanCoverFrame(
    ctx: CanvasRenderingContext2D,
    source: ImageBitmap | HTMLImageElement,
    destWidth: number,
    destHeight: number,
    focalX: number,
    isPortraitMode: boolean,
    alpha = 1,
    frameIndex = 1
): void {
    const srcW = 'width' in source ? source.width : 1440;
    const srcH = 'height' in source ? source.height : 810;
    if (srcW <= 0 || srcH <= 0 || destWidth <= 0 || destHeight <= 0) return;

    const geom = computeFrameDrawGeometry(
        srcW,
        srcH,
        destWidth,
        destHeight,
        focalX,
        isPortraitMode,
        frameIndex
    );

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(
        source,
        geom.cropX,
        geom.cropY,
        geom.cropW,
        geom.cropH,
        geom.drawX,
        geom.drawY,
        geom.drawW,
        geom.drawH
    );

    if (geom.isWhiteStudioFrame && geom.drawX > 2) {
        const seamGrad = ctx.createLinearGradient(geom.drawX, 0, geom.drawX + 36, 0);
        seamGrad.addColorStop(0, '#FFFFFF');
        seamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = seamGrad;
        ctx.fillRect(geom.drawX - 2, geom.drawY, 40, geom.drawH);
    }

    ctx.restore();
}

export function formatFrameNumber(index: number): string {
    return String(clamp(Math.round(index), 1, 300)).padStart(3, '0');
}

/** Trade / volume discount rule shared by the single-cabinet and Quote Bag estimates. */
export function volumeDiscountPercent(quantity: number, buyerType: BuyerType): number {
    if (quantity >= 10 || (buyerType === 'bulk_dealer' && quantity >= 5)) return 12;
    if (quantity >= 5 || (buyerType === 'interior_designer' && quantity >= 3)) return 6;
    return 0;
}

export function estimateFactoryPrice(
    model: ProductModel,
    finish: ProductFinish,
    quantity: number,
    buyerType: BuyerType
): PricingBreakdown {
    const safeQuantity = Math.max(1, Math.min(500, Math.round(quantity) || 1));
    const unitPrice = Math.max(0, model.base_price_inr + finish.price_delta_inr);
    const subtotal = unitPrice * safeQuantity;

    const discountPercent = volumeDiscountPercent(safeQuantity, buyerType);

    const discountInr = Math.round(subtotal * (discountPercent / 100));
    return {
        unit_price_inr: unitPrice,
        subtotal_inr: subtotal,
        discount_percent: discountPercent,
        discount_inr: discountInr,
        estimated_total_inr: Math.max(0, subtotal - discountInr),
    };
}

export function formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}
