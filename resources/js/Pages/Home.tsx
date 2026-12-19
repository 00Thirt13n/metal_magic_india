import React, { useCallback, useMemo, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import type {
    AssetsManifest,
    FactoryInfo,
    FaqItem,
    ProductFinish,
    ProductModel,
    QuoteConfirmation,
    SelectedConfig,
    SequenceManifest,
    StoryChapter,
    Testimonial,
} from '@/types/metalmagic';
import { SiteLayout } from '@/components/SiteLayout';
import { useMotionContext } from '@/components/LenisProvider';
import { CanvasSequenceHero } from '@/components/CanvasSequenceHero';
import { EditorialProblemSection } from '@/components/EditorialProblemSection';
import { TransformationSection } from '@/components/TransformationSection';
import { CollectionGridSection } from '@/components/CollectionGridSection';
import { ProductDesignStorySection } from '@/components/ProductDesignStorySection';
import { CraftsmanshipEditorialSection } from '@/components/CraftsmanshipEditorialSection';
import { ConfiguratorSection } from '@/components/ConfiguratorSection';
import { RealHomesSection } from '@/components/RealHomesSection';
import { TrustConfidenceSection } from '@/components/TrustConfidenceSection';
import { FinalStatementSection } from '@/components/FinalStatementSection';
import { QuoteFormSection } from '@/components/QuoteFormSection';

interface HomePageProps {
    models: ProductModel[];
    finishes: ProductFinish[];
    chapters: StoryChapter[];
    testimonials: Testimonial[];
    faqs: FaqItem[];
    sequenceManifest: SequenceManifest;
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
    chapters,
    faqs,
    sequenceManifest,
    factory,
    assets,
}) => {
    const { props } = usePage<HomePageProps>();
    const { scrollToTarget } = useMotionContext();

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

    const handleLockInAndQuote = useCallback(() => {
        scrollToTarget('#quote-form');
    }, [scrollToTarget]);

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

    const selectedModel = useMemo(
        () => models.find((m) => m.id === config.modelId) ?? defaultModel,
        [config.modelId, defaultModel, models]
    );
    const selectedFinish = useMemo(
        () => finishes.find((f) => f.id === config.finishId) ?? defaultFinish,
        [config.finishId, defaultFinish, finishes]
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

            {/* SECTION 01 — PINNED 300-FRAME 3D SCROLLYTELLING HERO */}
            <CanvasSequenceHero
                chapters={chapters}
                models={models}
                finishes={finishes}
                sequenceManifest={sequenceManifest}
                onSelectVariant={handleQuickSelectModel}
                selectedModelSlug={selectedModel?.slug ?? '3-shelf-foyer'}
                selectedFinishSlug={selectedFinish?.slug ?? 'dual-tone-white-charcoal'}
            />

            {/* SECTION 02 — THE PROBLEM (Warm Ivory · Editorial Entryway Narrative) */}
            <EditorialProblemSection problemImage={problemImage} />

            {/* SECTION 03 — THE TRANSFORMATION (Deep Charcoal · Interactive Before/After Slider) */}
            <TransformationSection beforeImage={foyerBeforeImage} afterImage={foyerImage} />

            {/* SECTION 04 — THE PRODUCT COLLECTION (Soft White · Asymmetric Curated Gallery) */}
            <CollectionGridSection models={models} finishes={finishes} />

            {/* SECTION 05 — PRODUCT DESIGN STORY (Graphite · Coordinate-Locked SVG + Tilt Study) */}
            <ProductDesignStorySection />

            {/* SECTION 06 — CRAFTSMANSHIP EDITORIAL (Warm Ivory · Built for Ten Monsoons) */}
            <CraftsmanshipEditorialSection />

            {/* SECTION 07 — 3D STUDIO (Deep Charcoal · Flagship Interactive 3D Centerpiece) */}
            <ConfiguratorSection
                models={models}
                finishes={finishes}
                config={config}
                onChangeConfig={handleChangeConfig}
                onLockInAndQuote={handleLockInAndQuote}
            />

            {/* SECTION 08 — DESIGNED FOR REAL HOMES (Warm Ivory · Contextual Interiors & Mobile Reel) */}
            <RealHomesSection
                foyerImage={foyerImage}
                corridor4Image={corridor4Image}
                corridor5Image={corridor5Image}
                galleryWalnutImage={galleryWalnutImage}
                onQuickSelectModel={handleQuickSelectModel}
            />

            {/* SECTION 09 — TRUST & CUSTOMER CONFIDENCE (Soft White · Factory, Mounting, Support & FAQ) */}
            <TrustConfidenceSection
                factory={factory}
                faqs={faqs}
                onRequestBulkQuote={handleBulkRequest}
            />

            {/* SECTION 10 — FINAL BRAND STATEMENT (Deep Charcoal · Minimal Editorial Statement) */}
            <FinalStatementSection />

            {/* DIRECT MUMBAI FACTORY QUOTE DESK (Warm Ivory · Preserves All Quote & Bag Commerce) */}
            <QuoteFormSection
                models={models}
                finishes={finishes}
                factory={factory}
                config={config}
                onChangeConfig={handleChangeConfig}
                initialConfirmation={props.flash?.quoteConfirmation ?? null}
                kicker="Direct Sakinaka Factory Desk"
                heading="Configure Your Direct Factory Quote."
                subheading="Receive confirmed INR factory pricing, free wall-matched anchor hardware, and 48-hour Mumbai dispatch timelines directly from our workshop desk."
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
