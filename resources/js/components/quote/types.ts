import { z } from 'zod';
import type { BuyerType, ProductFinish, ProductModel, WallType } from '@/types/metalmagic';
import { getProductMeta, getStudioPlateForSelection } from '@/lib/productMeta';

export type QuoteStepId = 'cabinet' | 'order' | 'delivery' | 'summary';
export type GalleryViewMode = 'studio' | 'room' | 'open';

export interface StepDefinition {
    id: QuoteStepId;
    index: number;
    code: string;
    label: string;
    shortLabel: string;
    heading: string;
}

export const QUOTE_STEPS: StepDefinition[] = [
    {
        id: 'cabinet',
        index: 0,
        code: '01',
        label: 'Cabinet & Finish',
        shortLabel: 'Cabinet',
        heading: 'Configure your cabinet',
    },
    {
        id: 'order',
        index: 1,
        code: '02',
        label: 'Order Details',
        shortLabel: 'Order',
        heading: 'Select order details',
    },
    {
        id: 'delivery',
        index: 2,
        code: '03',
        label: 'Delivery',
        shortLabel: 'Delivery',
        heading: 'Delivery information',
    },
    {
        id: 'summary',
        index: 3,
        code: '04',
        label: 'Price & Quote',
        shortLabel: 'Quote',
        heading: 'Your quotation summary',
    },
];

export const quoteFormSchema = z.object({
    customer_name: z
        .string()
        .trim()
        .min(2, 'Enter your full name (at least 2 characters).')
        .max(120, 'Name must be under 120 characters.'),
    phone: z
        .string()
        .trim()
        .refine((val) => {
            const digits = val
                .replace(/\D+/g, '')
                .replace(/^91(?=\d{10}$)/, '')
                .replace(/^0(?=\d{10}$)/, '');
            return /^[6-9]\d{9}$/.test(digits);
        }, 'Enter a valid 10-digit Indian mobile or WhatsApp number.'),
    email: z
        .string()
        .trim()
        .refine(
            (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
            'Enter a valid email address (for example you@example.in) or leave blank.'
        ),
    city: z
        .string()
        .trim()
        .min(2, 'Enter your delivery city (for example Mumbai or Pune).')
        .max(80, 'City name must be under 80 characters.'),
    pincode: z
        .string()
        .trim()
        .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian pincode.'),
    notes: z.string().max(1000, 'Notes must be under 1000 characters.'),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export interface BuyerOptionMeta {
    value: BuyerType;
    label: string;
    subtitle: string;
    ruleBadge: string;
    description: string;
    suggestedQty: number;
}

export const BUYER_OPTIONS: BuyerOptionMeta[] = [
    {
        value: 'homeowner',
        label: 'Homeowner',
        subtitle: '1–4 residential units',
        ruleBadge: '6% off 5+',
        description: 'Direct factory pricing with 6% off at 5+ units and 12% off at 10+.',
        suggestedQty: 1,
    },
    {
        value: 'interior_designer',
        label: 'Studio',
        subtitle: 'Architects & designers',
        ruleBadge: '6% off 3+',
        description: 'Trade slab unlocks 6% off from 3 units and 12% off from 10 units.',
        suggestedQty: 3,
    },
    {
        value: 'bulk_dealer',
        label: 'Bulk',
        subtitle: 'Societies & dealers',
        ruleBadge: '12% off 5+',
        description: 'Project pricing unlocks 12% off from 5 units for lobbies or dealers.',
        suggestedQty: 5,
    },
];

export interface WallOptionMeta {
    value: WallType;
    label: string;
    shortKit: string;
    kitSummary: string;
}

export const WALL_OPTIONS: WallOptionMeta[] = [
    {
        value: 'concrete_brick',
        label: 'Concrete / Brick',
        shortKit: '8 mm RCC expansion anchors',
        kitSummary:
            'Heavy 8 mm nylon expansion anchors, galvanized coach screws, and washers included free.',
    },
    {
        value: 'drywall_partition',
        label: 'AAC / Partition',
        shortKit: 'Metal toggle anchor kit',
        kitSummary:
            'Heavy-load metal toggle anchors with load-spreading washers included free.',
    },
    {
        value: 'unsure',
        label: 'Not sure',
        shortKit: 'RCC kit + check guide',
        kitSummary:
            'Standard RCC brick anchors plus an installer wall-check guide packed inside.',
    },
];

export const FINISH_META: Record<string, { shortLabel: string; description: string }> = {
    'dual-tone-white-charcoal': {
        shortLabel: 'Two-Tone',
        description: 'White shell with matte charcoal doors',
    },
    'walnut-coffee-brown': {
        shortLabel: 'Walnut',
        description: 'Warm matte coffee-brown finish',
    },
    'midnight-navy-blue': {
        shortLabel: 'Navy',
        description: 'Deep matte architectural navy',
    },
    'matte-architectural-ivory': {
        shortLabel: 'Ivory',
        description: 'Soft neutral matte ivory tone',
    },
};

export function getFinishShortLabel(finish: ProductFinish): string {
    return FINISH_META[finish.slug]?.shortLabel ?? finish.name.split(' ')[0];
}

export function getFinishDescription(finish: ProductFinish): string {
    return FINISH_META[finish.slug]?.description ?? finish.finish_spec;
}

export function getCsrfToken(): string {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
    return meta?.content ?? '';
}

export interface DiscountGoalState {
    appliedPercent: number;
    nextPercent: number | null;
    nextThreshold: number | null;
    unitsRemaining: number;
    progressRatio: number;
    summaryText: string;
}

export function computeDiscountGoal(buyerType: BuyerType, quantity: number): DiscountGoalState {
    const qty = Math.max(1, quantity);

    if (qty >= 10 || (buyerType === 'bulk_dealer' && qty >= 5)) {
        return {
            appliedPercent: 12,
            nextPercent: null,
            nextThreshold: null,
            unitsRemaining: 0,
            progressRatio: 1,
            summaryText: 'Maximum 12% volume discount applied.',
        };
    }

    if (buyerType === 'bulk_dealer') {
        const remaining = 5 - qty;
        return {
            appliedPercent: 0,
            nextPercent: 12,
            nextThreshold: 5,
            unitsRemaining: remaining,
            progressRatio: qty / 5,
            summaryText: `Add ${remaining} more unit${remaining > 1 ? 's' : ''} to unlock 12% bulk off.`,
        };
    }

    if (buyerType === 'interior_designer') {
        if (qty >= 3) {
            const remaining = 10 - qty;
            return {
                appliedPercent: 6,
                nextPercent: 12,
                nextThreshold: 10,
                unitsRemaining: remaining,
                progressRatio: Math.min(1, qty / 10),
                summaryText: `6% studio discount applied. Add ${remaining} more for 12% off.`,
            };
        }
        const remaining = 3 - qty;
        return {
            appliedPercent: 0,
            nextPercent: 6,
            nextThreshold: 3,
            unitsRemaining: remaining,
            progressRatio: qty / 3,
            summaryText: `Add ${remaining} more unit${remaining > 1 ? 's' : ''} to unlock 6% studio off.`,
        };
    }

    // Homeowner
    if (qty >= 5) {
        const remaining = 10 - qty;
        return {
            appliedPercent: 6,
            nextPercent: 12,
            nextThreshold: 10,
            unitsRemaining: remaining,
            progressRatio: Math.min(1, qty / 10),
            summaryText: `6% volume discount applied. Add ${remaining} more for 12% off.`,
        };
    }

    const remaining = 5 - qty;
    return {
        appliedPercent: 0,
        nextPercent: 6,
        nextThreshold: 5,
        unitsRemaining: remaining,
        progressRatio: qty / 5,
        summaryText: `Add ${remaining} more unit${remaining > 1 ? 's' : ''} to unlock 6% off.`,
    };
}

export interface PreviewAsset {
    src: string;
    alt: string;
    isStudio: boolean;
    isIvoryBackdrop: boolean;
    captionNote: string | null;
}

export function resolvePreviewAsset(
    model: ProductModel,
    finish: ProductFinish,
    viewMode: GalleryViewMode
): PreviewAsset {
    const meta = getProductMeta(model);
    const isNonDualToneOnOtherTier =
        model.shelves_count !== 3 && finish.slug !== 'dual-tone-white-charcoal';

    if (viewMode === 'room') {
        const isWalnut = finish.slug === 'walnut-coffee-brown';
        const src = isWalnut ? '/assets/showcase/lifestyle-gallery-walnut.webp' : meta.lifestyleImage;
        const captionNote =
            isWalnut && model.shelves_count !== 3
                ? 'Walnut finish shown installed on the 3-Shelf edition.'
                : !isWalnut && model.shelves_count === 2
                  ? 'Entryway context shown with the 3-Shelf edition.'
                  : !isWalnut && isNonDualToneOnOtherTier
                    ? 'Installed silhouette shown in Two-Tone finish.'
                    : null;
        return {
            src,
            alt: `${model.name} mounted in an apartment entryway`,
            isStudio: false,
            isIvoryBackdrop: false,
            captionNote,
        };
    }

    if (viewMode === 'open') {
        return {
            src: '/assets/products/studio-open-trays.webp',
            alt: 'Tilt-out folded steel trays holding everyday footwear',
            isStudio: true,
            isIvoryBackdrop: false,
            captionNote: '42° synchronized tilt trays demonstrated on the 3-Shelf edition.',
        };
    }

    const src = getStudioPlateForSelection(model, finish);
    const isIvoryPlate = src.includes('studio-ivory-3shelf');
    const isNonDualTone = finish.slug !== 'dual-tone-white-charcoal';
    const captionNote =
        isNonDualTone && model.shelves_count !== 3
            ? `${model.shelves_count}-Shelf cabinet shown in Two-Tone; ${getFinishShortLabel(finish)} available to order.`
            : null;

    return {
        src,
        alt: `${model.name} in ${finish.name}`,
        isStudio: true,
        isIvoryBackdrop: isIvoryPlate,
        captionNote,
    };
}
