import React, { useCallback, useMemo, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import type {
    AssetsManifest,
    FactoryInfo,
    FaqItem,
    FeatureFlags,
    HeroSlide,
    ProductFinish,
    ProductModel,
    QuoteConfirmation,
    SelectedConfig,
    Testimonial,
} from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { HeroCarouselSection } from '@/components/HeroCarouselSection';
import { EditorialProblemSection } from '@/components/EditorialProblemSection';
import { TransformationSection } from '@/components/TransformationSection';
import { CollectionGridSection } from '@/components/CollectionGridSection';
import { ProductDesignStorySection } from '@/components/ProductDesignStorySection';
import { CraftsmanshipEditorialSection } from '@/components/CraftsmanshipEditorialSection';
import { RealHomesSection } from '@/components/RealHomesSection';
import { TestimonialsSection } from '@/components/TestimonialsSection';
import { TrustConfidenceSection } from '@/components/TrustConfidenceSection';
import { FinalStatementSection } from '@/components/FinalStatementSection';
import { QuoteFormSection } from '@/components/QuoteFormSection';

interface HomePageProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    testimonials: Testimonial[];
    faqs: FaqItem[];
    heroSlides: HeroSlide[];
    features?: FeatureFlags;
    assets: AssetsManifest;
    factory: FactoryInfo;
    flash?: {
        quoteConfirmation?: QuoteConfirmation | null;
    };
    [key: string]: unknown;
}

const HomeInner: React.FC<HomePageProps> = ({
    models,
    finishes,
    testimonials,
    faqs,
    heroSlides,
    factory,
    assets,
}) => {
    const { props } = usePage<HomePageProps>();

    const defaultModel = useMemo(
        () => models.find((m) => m.slug === '3-shelf-foyer') ?? models[0],
        [models]
    );
    const defaultFinish = useMemo(
        () => finishes.find((f) => f.is_default) ?? finishes[0],
        [finishes]
    );

    const [config, setConfig] = useState<SelectedConfig>({
        modelId: defaultModel?.id ?? 1,
        finishId: defaultFinish?.id ?? 1,
        wallType: 'concrete_brick',
        quantity: 1,
        buyerType: 'homeowner',
    });

    const handleChangeConfig = useCallback((patch: Partial<SelectedConfig>) => {
        setConfig((prev) => ({ ...prev, ...patch }));
    }, []);

    const handleQuickSelectModel = useCallback(
        (modelSlug: string, finishSlug?: string) => {
            const matchedModel = models.find((m) => m.slug === modelSlug);
            const matchedFinish = finishSlug
                ? finishes.find((f) => f.slug === finishSlug)
                : undefined;
            setConfig((prev) => ({
                ...prev,
                modelId: matchedModel?.id ?? prev.modelId,
                finishId: matchedFinish?.id ?? prev.finishId,
            }));
        },
        [finishes, models]
    );

    const handleBulkRequest = useCallback(() => {
        setConfig((prev) => ({
            ...prev,
            buyerType: 'bulk_dealer',
            quantity: Math.max(5, prev.quantity),
        }));
    }, []);

    const faqSchema = useMemo(
        () => ({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                },
            })),
        }),
        [faqs]
    );

    const foyerImage = assets.showcase.foyer_3shelf || '/assets/showcase/lifestyle-foyer-3shelf.webp';
    const foyerBeforeImage = assets.showcase.foyer_before || '/assets/showcase/foyer-before.webp';
    const problemImage = assets.showcase.problem_entryway || '/assets/showcase/problem-entryway.webp';
    const corridor4Image =
        assets.showcase.corridor_4shelf || '/assets/showcase/lifestyle-corridor-4shelf.webp';
    const corridor5Image =
        assets.showcase.corridor_5shelf || '/assets/showcase/lifestyle-corridor-5shelf.webp';
    const galleryWalnutImage =
        assets.showcase.gallery_walnut || '/assets/showcase/lifestyle-gallery-walnut.webp';

    return (
        <>
            <Head title="Thoughtfully Engineered Wall-Mounted Steel Storage">
                <meta
                    head-key="description"
                    name="description"
                    content="Slim 152 mm wall-mounted powder-coated CRCA steel shoe storage manufactured in Mumbai. Reclaim entryway space with cross-ventilated, lockable architectural cabinets."
                />
                <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
            </Head>

            {/* HERO — OPTIMIZED ARCHITECTURAL SHOWCASE CAROUSEL (Deep Charcoal) */}
            <HeroCarouselSection
                slides={heroSlides}
                models={models}
                finishes={finishes}
                factory={factory}
                onSelectSlideConfig={handleQuickSelectModel}
            />

            {/* SECTION 01 — THE PROBLEM (Warm Ivory · Editorial Entryway Narrative) */}
            <EditorialProblemSection problemImage={problemImage} />

            {/* SECTION 02 — THE TRANSFORMATION (Deep Charcoal · Interactive Before/After Slider) */}
            <TransformationSection beforeImage={foyerBeforeImage} afterImage={foyerImage} />

            {/* SECTION 03 — THE PRODUCT COLLECTION (Soft White · Asymmetric Curated Gallery) */}
            <CollectionGridSection models={models} finishes={finishes} />

            {/* SECTION 04 — PRODUCT DESIGN STORY (Graphite · Coordinate-Locked SVG + Tilt Study) */}
            <ProductDesignStorySection />

            {/* SECTION 05 — CRAFTSMANSHIP EDITORIAL (Warm Ivory · Built for Ten Monsoons) */}
            <CraftsmanshipEditorialSection />

            {/* SECTION 06 — DESIGNED FOR REAL HOMES (Soft White · Contextual Interiors & Mobile Reel) */}
            <RealHomesSection
                foyerImage={foyerImage}
                corridor4Image={corridor4Image}
                corridor5Image={corridor5Image}
                galleryWalnutImage={galleryWalnutImage}
                onQuickSelectModel={handleQuickSelectModel}
            />

            {/* SECTION 07 — VERIFIED HOMES & TRADE VOICES (Deep Charcoal · Customer Reviews) */}
            <TestimonialsSection testimonials={testimonials} factory={factory} />

            {/* SECTION 08 — TRUST & CUSTOMER CONFIDENCE (Soft White · Factory, Mounting, Support & FAQ) */}
            <TrustConfidenceSection
                factory={factory}
                faqs={faqs}
                onRequestBulkQuote={handleBulkRequest}
            />

            {/* FINAL BRAND STATEMENT (Deep Charcoal · Minimal Editorial Statement) */}
            <FinalStatementSection />

            {/* DIRECT MUMBAI FACTORY QUOTE DESK (Warm Ivory · Preserves All Quote & Bag Commerce) */}
            <QuoteFormSection
                models={models}
                finishes={finishes}
                factory={factory}
                config={config}
                onChangeConfig={handleChangeConfig}
                initialConfirmation={props.flash?.quoteConfirmation ?? null}
                kicker="Direct Factory Desk"
                heading="Get Your Factory Quote."
                subheading="Instant INR estimate with free wall anchors and 48-hour Mumbai dispatch."
            />
        </>
    );
};

export default function Home(props: HomePageProps) {
    return (
        <SiteLayout assets={props.assets} factory={props.factory} transparentOverHero>
            <HomeInner {...props} />
        </SiteLayout>
    );
}
