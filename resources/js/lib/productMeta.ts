import type { ProductFinish, ProductModel } from '@/types/metalmagic';
import { formatFrameNumber } from '@/lib/sequenceEngine';

export interface ProductEditorialMeta {
    subtitle: string;
    editionCode: string;
    differentiator: string;
    idealFor: string;
    editorialIntro: string;
    mountingPoints: number;
    lockDescription: string;
    highlights: string[];
    primaryStudioImage: string;
    lifestyleImage: string;
}

const MODEL_META_BY_SLUG: Record<string, ProductEditorialMeta> = {
    '2-shelf-compact': {
        subtitle: 'Compact Entryway Edition',
        editionCode: 'MM-02',
        differentiator: '710 mm Low Profile · Fits Behind Swing Doors',
        idealFor: 'Studio apartments, behind-the-door alcoves, and bedroom foyers',
        editorialIntro:
            'Proportioned for compact Indian apartment thresholds where every millimeter of clearance counts. Two synchronized tilt-out steel drawers house six everyday pairs inside a quiet 152 mm wall projection.',
        mountingPoints: 4,
        lockDescription:
            'Single central chrome cam lock securing both linked shelves (twin brass-nickel keys included).',
        highlights: [
            '152 mm (6 in) flush wall profile clears standard inward-swinging entrance doors',
            'Synchronized internal steel linkage tilts both trays open in one balanced pull',
            '0.8 mm heavy-gauge CRCA mild steel with 7-tank zinc-phosphate anti-rust bath',
            'Front and side laser-cut X louvers drive continuous natural air exchange',
        ],
        primaryStudioImage: '/assets/products/studio-2shelf.webp',
        lifestyleImage: '/assets/showcase/lifestyle-foyer-3shelf.webp',
    },
    '3-shelf-foyer': {
        subtitle: 'Signature Foyer Edition',
        editionCode: 'MM-03',
        differentiator: 'Waist-Height Console Silhouette · 9 Pairs',
        idealFor: '2BHK & 3BHK main entrances and narrow urban foyers',
        editorialIntro:
            'Our signature proportion for modern urban Indian homes. Standing 1030 mm tall at natural console height, its flat top edge accepts a key tray while enclosing nine daily pairs behind three ventilated steel faces.',
        mountingPoints: 4,
        lockDescription:
            'Single central chrome cam lock securing all three linked tiers (twin brass-nickel keys included).',
        highlights: [
            'Waist-height 1030 mm architectural stance suited to apartment foyers and landings',
            'Stores up to 9 pairs including men’s UK 11 running shoes, formal derbies, and flats',
            'Oven-baked 200 °C epoxy-polyester powder coat built for humid coastal monsoons',
            'Wall-hung above skirting so daily sweeping and mopping pass underneath unimpeded',
        ],
        primaryStudioImage: '/assets/products/studio-3shelf.webp',
        lifestyleImage: '/assets/showcase/lifestyle-foyer-3shelf.webp',
    },
    '4-shelf-urban': {
        subtitle: 'Extended Family Edition',
        editionCode: 'MM-04',
        differentiator: '12-Pair Vertical Capacity · 152 mm Depth',
        idealFor: 'Active households, minimalist corridors, and family entrances',
        editorialIntro:
            'Engineered to organize twelve everyday pairs within the exact same six-inch projection. Four synchronized steel trays turn an unused strip of hallway plaster into calm, lockable architectural storage.',
        mountingPoints: 4,
        lockDescription:
            'Single central chrome cam lock deadbolting all four linked trays in one turn (twin keys included).',
        highlights: [
            '12-pair family capacity across four synchronized tilt-out folded steel trays',
            'Reinforced internal linkage rod and steel pivot washers engineered for daily load',
            'Flush wall mounting across RCC concrete, red brick, or AAC block partitions',
            'Cross-ventilated laser-cut X louvers prevent trapped odor during rainy months',
        ],
        primaryStudioImage: '/assets/products/studio-4shelf.webp',
        lifestyleImage: '/assets/showcase/lifestyle-corridor-4shelf.webp',
    },
    '5-shelf-family-tower': {
        subtitle: 'Architectural Dual-Lock Tower',
        editionCode: 'MM-05',
        differentiator: 'Dual Independent Cam Locks · 15 Pairs',
        idealFor: 'Joint families, shared apartment lobbies, and full-height corridors',
        editorialIntro:
            'Full-height architectural capacity engineered for balanced everyday weight. Five compartments divide into two independent locked zones so fifteen pairs remain light to tilt open and secure in shared passages.',
        mountingPoints: 6,
        lockDescription:
            'Dual independent chrome cam locks: upper lock secures Shelves 1–2; lower lock secures Shelves 3–5 (four keys included).',
        highlights: [
            '15-pair capacity in a refined 1690 mm vertical silhouette at just 152 mm depth',
            'Dual-zone linkage divides loaded footwear into two effortless opening zones',
            'Six concealed rear keyhole anchor points for rigid full-height wall mounting',
            'Preferred architectural specification for shared lobbies and joint-family homes',
        ],
        primaryStudioImage: '/assets/products/studio-5shelf.webp',
        lifestyleImage: '/assets/showcase/lifestyle-corridor-5shelf.webp',
    },
};

export function getProductMeta(model: ProductModel): ProductEditorialMeta {
    return (
        MODEL_META_BY_SLUG[model.slug] ?? {
            subtitle: 'Wall-Mounted Steel Storage',
            editionCode: `MM-0${model.shelves_count}`,
            differentiator: `${model.pair_capacity} Pairs · ${model.depth_mm} mm Depth`,
            idealFor: 'Modern Indian apartment foyers and corridors',
            editorialIntro:
                'Folded from 0.8 mm CRCA mild steel with an oven-baked powder-coat finish, engineered to reclaim entryway floor space.',
            mountingPoints: model.shelves_count >= 5 ? 6 : 4,
            lockDescription:
                model.lock_count > 1
                    ? 'Dual independent chrome cam locks with twin keys per lock.'
                    : 'Central chrome cam lock with twin keys included.',
            highlights: [
                `${model.depth_mm} mm slim wall-mounted projection`,
                `${model.steel_gauge_mm.toFixed(1)} mm CRCA steel construction`,
                `${model.pair_capacity}-pair angled compartment capacity`,
                'Cross-ventilated laser-cut X louvers',
            ],
            primaryStudioImage: `/assets/sequence/desktop/frame-${formatFrameNumber(model.preview_frame_index || 295)}.webp`,
            lifestyleImage: model.showcase_image_path || '/assets/showcase/lifestyle-foyer-3shelf.webp',
        }
    );
}

/**
 * Maps each authentic model + finish selection to our cleaned Warm Ivory studio photography,
 * ensuring 2-Shelf Compact shows an authentic 2-compartment cabinet and every finish
 * (including Matte Architectural Ivory) displays an accurate visual representation.
 */
export function getStudioPlateForSelection(model: ProductModel, finish?: ProductFinish): string {
    if (model.shelves_count === 2) return '/assets/products/studio-2shelf.webp';
    if (model.shelves_count === 5) return '/assets/products/studio-5shelf.webp';
    if (model.shelves_count === 4) return '/assets/products/studio-4shelf.webp';
    if (finish?.slug === 'walnut-coffee-brown') return '/assets/products/studio-walnut-3shelf.webp';
    if (finish?.slug === 'midnight-navy-blue') return '/assets/products/studio-navy-3shelf.webp';
    if (finish?.slug === 'matte-architectural-ivory')
        return '/assets/products/studio-ivory-3shelf.webp';
    return '/assets/products/studio-3shelf.webp';
}

export interface ProductGallerySlide {
    id: string;
    src: string;
    label: string;
    caption: string;
    isStudioPlate?: boolean;
}

export function getProductGallery(
    model: ProductModel,
    selectedFinish?: ProductFinish
): ProductGallerySlide[] {
    const meta = getProductMeta(model);
    const finishPlate = getStudioPlateForSelection(model, selectedFinish);
    const walnutLifestyle =
        selectedFinish?.slug === 'walnut-coffee-brown'
            ? '/assets/showcase/lifestyle-gallery-walnut.webp'
            : meta.lifestyleImage;

    return [
        {
            id: 'studio-finish',
            src: finishPlate,
            label: 'Studio Profile',
            caption: `${model.name} studio elevation in ${selectedFinish?.name ?? 'Dual-Tone White & Charcoal'} (${model.height_mm} × ${model.width_mm} × ${model.depth_mm} mm).`,
            isStudioPlate: true,
        },
        {
            id: 'lifestyle-context',
            src: walnutLifestyle,
            label: 'In Living Space',
            caption: `Wall-mounted installation preserving clear walkways and open floor skirting at 152 mm projection.`,
        },
        {
            id: 'open-trays-foyer',
            src: '/assets/showcase/lifestyle-foyer-open-trays.webp',
            label: 'Open Trays',
            caption: 'Synchronized 42° tilt-out folded steel trays open inside a bright foyer, storing everyday sneakers, formal shoes, heels, and sandals.',
        },
        {
            id: 'exploded-engineering',
            src: '/assets/products/plate-exploded-cad-clean.webp',
            label: 'Exploded Build',
            caption: 'Exploded construction study of the 0.8 mm CRCA steel chassis, synchronized linkage, and reinforced pivot hardware.',
            isStudioPlate: true,
        },
        {
            id: 'cam-lock',
            src: '/assets/sequence/desktop/frame-215.webp',
            label: 'Lock & Louvers',
            caption: 'Close-up of the flush chrome central cam lock, twin keys, matte powder-coat grain, and laser-cut X louvers.',
        },
        {
            id: 'corridor-context',
            src:
                model.shelves_count >= 5
                    ? '/assets/showcase/lifestyle-corridor-4shelf.webp'
                    : '/assets/showcase/lifestyle-corridor-5shelf.webp',
            label: 'Corridor Scale',
            caption: 'Flush corridor installation demonstrating how Metal Magic aligns cleanly with modern interior joinery.',
        },
    ];
}
