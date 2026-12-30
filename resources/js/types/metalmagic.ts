export interface ProductModel {
    id: number;
    slug: string;
    name: string;
    shelves_count: number;
    pair_capacity: number;
    height_mm: number;
    width_mm: number;
    depth_mm: number;
    steel_gauge_mm: number;
    lock_count: number;
    weight_kg: number;
    base_price_inr: number;
    mrp_inr: number;
    preview_frame_index: number;
    showcase_image_path: string | null;
    is_featured: boolean;
    sort_order: number;
}

export interface ProductFinish {
    id: number;
    slug: string;
    name: string;
    frame_hex: string;
    door_hex: string;
    finish_spec: string;
    price_delta_inr: number;
    preview_frame_index: number;
    is_default: boolean;
    sort_order: number;
}

export type ThemePolarity = 'dark_foyer' | 'light_studio' | 'dark_macro';

export type EntranceType =
    | 'blur_sharp'
    | 'grid_snap'
    | 'drift_down'
    | 'scatter_assemble'
    | 'word_punch'
    | 'weave'
    | 'word_rise_settle';

export interface StoryChapter {
    id: number;
    chapter_number: number;
    slug: string;
    kicker: string;
    headline: string;
    subline: string;
    scroll_start: number;
    scroll_end: number;
    frame_start: number;
    frame_end: number;
    theme_polarity: ThemePolarity;
    entrance_type: EntranceType;
    is_active: boolean;
}

export interface Testimonial {
    id: number;
    customer_name: string;
    city: string;
    buyer_type: 'Homeowner' | 'Interior Designer' | 'Society Bulk';
    rating: number;
    quote: string;
    model_purchased: string;
    is_featured: boolean;
}

export interface FaqItem {
    id: number;
    question: string;
    answer: string;
    category: 'durability' | 'installation' | 'sizing' | 'shipping';
    sort_order: number;
}

export interface SequenceTier {
    min_width: number;
    width: number;
    height: number;
    base_path: string;
    pattern: string;
    total_bytes_approx: number;
}

export interface SequenceVariantPlate {
    frame: number;
    label: string;
    model_slug: string;
    finish_slug: string;
}

export interface SequenceManifest {
    frame_count: number;
    poster_avif: string;
    poster_webp: string;
    poster_width: number;
    poster_height: number;
    tiers: {
        desktop: SequenceTier;
        tablet: SequenceTier;
        mobile: SequenceTier;
    };
    variants: SequenceVariantPlate[];
}

export interface FactoryInfo {
    name: string;
    city: string;
    district: string;
    address: string;
    phone: string;
    whatsapp: string;
    email: string;
    hours: string;
    dispatch_lead_time: string;
    rating?: {
        score: string;
        count: string;
        platforms: string;
    };
}

export interface HeroSlide {
    id: string;
    index: string;
    kicker: string;
    headline: string;
    headline_emphasis: string;
    subline: string;
    model_slug: string;
    finish_slug: string;
    badge: string;
    short_label: string;
    alt: string;
    object_position: string;
    base_path: string;
    widths: number[];
}

export interface FeatureFlags {
    studio_3d: boolean;
    boot_splash: boolean;
}

export interface AssetsManifest {
    brands: {
        logo_512?: string;
        emblem_192: string;
        emblem_square: string;
        og_image: string;
    };
    showcase: {
        foyer_3shelf: string;
        foyer_before?: string;
        problem_entryway?: string;
        corridor_4shelf?: string;
        corridor_5shelf: string;
        gallery_walnut?: string;
        foyer_open_3shelf?: string;
        studio_open_3shelf: string;
    };
}

export type BuyerType = 'homeowner' | 'interior_designer' | 'bulk_dealer';
export type WallType = 'concrete_brick' | 'drywall_partition' | 'unsure';

export interface PricingBreakdown {
    unit_price_inr: number;
    subtotal_inr: number;
    discount_percent: number;
    discount_inr: number;
    estimated_total_inr: number;
}

export interface QuoteConfirmation {
    id: number;
    reference_code: string;
    model_name: string;
    finish_name: string;
    finish_door_hex: string;
    finish_frame_hex: string;
    dimensions: string;
    quantity: number;
    buyer_type: BuyerType;
    wall_type: WallType;
    pricing: PricingBreakdown;
    bag_summary?: string[];
    customer_name: string;
    phone: string;
    city: string;
    pincode: string;
    whatsapp_url: string;
    created_at: string;
}

export interface SelectedConfig {
    modelId: number;
    finishId: number;
    wallType: WallType;
    quantity: number;
    buyerType: BuyerType;
}

export interface QuoteBagItem {
    key: string;
    modelId: number;
    modelSlug: string;
    modelName: string;
    shelvesCount: number;
    pairCapacity: number;
    dimensions: string;
    finishId: number;
    finishSlug: string;
    finishName: string;
    frameHex: string;
    doorHex: string;
    unitPriceInr: number;
    wallType: WallType;
    quantity: number;
    imageSrc: string;
}
