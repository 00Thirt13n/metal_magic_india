import React, { useEffect, useMemo, useRef } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { FactoryInfo } from '@/types/metalmagic';
import { useQuoteBag } from '@/context/QuoteBagContext';
import { formatInr } from '@/lib/sequenceEngine';
import { useMotionContext } from '@/components/LenisProvider';

interface QuoteBagDrawerProps {
    factory: FactoryInfo;
}

const WALL_LABELS = {
    concrete_brick: 'Concrete / Brick Kit',
    drywall_partition: 'AAC / Partition Toggle Kit',
    unsure: 'Dual Guidance Kit',
} as const;

/**
 * Accessible native modal <dialog> Quote Bag Drawer.
 * Follows Modern Web Guidance: uses showModal(), native top layer,
 * native Esc/focus restoration, and CSS overscroll-behavior containment
 * without locking html/body overflow.
 */
export const QuoteBagDrawer: React.FC<QuoteBagDrawerProps> = ({ factory }) => {
    const { items, totalUnits, subtotalInr, isOpen, closeBag, updateQuantity, removeItem, clearBag } =
        useQuoteBag();
    const { scrollToTarget } = useMotionContext();
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const pressedOutsideRef = useRef(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    const discountPercent = totalUnits >= 10 ? 12 : totalUnits >= 5 ? 6 : 0;
    const discountInr = Math.round(subtotalInr * (discountPercent / 100));
    const estimatedTotal = Math.max(0, subtotalInr - discountInr);

    const whatsappHref = useMemo(() => {
        const digits = (factory.whatsapp || '919820456789').replace(/\D+/g, '');
        const lines = [
            'Hello Metal Magic (India) Mumbai Factory Team,',
            'I would like a direct factory quote for my shortlisted cabinets:',
            ...items.map(
                (item, idx) =>
                    `${idx + 1}. ${item.modelName} (${item.finishName}) x ${item.quantity} [${WALL_LABELS[item.wallType]}] - ${formatInr(item.unitPriceInr * item.quantity)}`
            ),
            `Total Units: ${totalUnits}`,
            `Estimated Factory Total: ${formatInr(estimatedTotal)}`,
        ];
        return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
    }, [estimatedTotal, factory.whatsapp, items, totalUnits]);

    const handleProceedToQuote = () => {
        closeBag();
        const quoteEl = document.getElementById('quote-form');
        if (quoteEl) {
            window.setTimeout(() => scrollToTarget('#quote-form'), 80);
            return;
        }
        router.visit('/contact#quote-form');
    };

    const isPointerOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        return (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
        );
    };

    return (
        <dialog
            ref={dialogRef}
            id="quote-bag-drawer"
            aria-labelledby="quote-bag-title"
            onClose={() => {
                if (isOpen) closeBag();
            }}
            onPointerDown={(e) => {
                pressedOutsideRef.current = isPointerOutside(e);
            }}
            onPointerUp={(e) => {
                if (pressedOutsideRef.current && isPointerOutside(e)) {
                    closeBag();
                }
                pressedOutsideRef.current = false;
            }}
            className="mm-drawer-dialog"
        >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4 bg-[var(--canvas)]">
                <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] block">
                        Factory Shortlist
                    </span>
                    <h1
                        id="quote-bag-title"
                        className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight mt-0.5"
                    >
                        Your Quote Bag ({totalUnits})
                    </h1>
                </div>
                <button
                    type="button"
                    autoFocus
                    onClick={closeBag}
                    aria-label="Close quote bag"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors cursor-pointer"
                >
                    <X className="w-4 h-4" aria-hidden="true" />
                </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
                {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                        <div className="w-14 h-14 rounded-full bg-[var(--panel)] flex items-center justify-center text-[var(--text-secondary)]">
                            <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <div className="space-y-1.5">
                            <p className="font-display text-2xl text-[var(--text-primary)]">
                                Your shortlist is empty.
                            </p>
                            <p className="text-sm text-[var(--text-secondary)] max-w-[30ch] mx-auto">
                                Add one or multiple steel shoe racks to request a combined factory
                                quote or society bulk estimate.
                            </p>
                        </div>
                        <Link
                            href="/collection"
                            onClick={closeBag}
                            className="btn btn-primary mt-2 text-xs"
                        >
                            <span>Explore Collection</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {items.map((item) => (
                            <article
                                key={item.key}
                                className="flex gap-4 pb-4 border-b border-[var(--border-subtle)] last:border-b-0"
                            >
                                <Link
                                    href={`/products/${item.modelSlug}`}
                                    onClick={closeBag}
                                    className="w-20 h-24 bg-[#ECE9E4] border border-[var(--border-subtle)] rounded-[2px] overflow-hidden shrink-0 flex items-center justify-center p-1"
                                >
                                    <img
                                        src={item.imageSrc}
                                        alt={`${item.modelName} in ${item.finishName}`}
                                        width={160}
                                        height={192}
                                        className="w-full h-full object-contain"
                                    />
                                </Link>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <Link
                                            href={`/products/${item.modelSlug}`}
                                            onClick={closeBag}
                                            className="font-semibold text-sm text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors no-underline truncate"
                                        >
                                            {item.modelName}
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => removeItem(item.key)}
                                            aria-label={`Remove ${item.modelName} from quote bag`}
                                            className="p-1 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                        </button>
                                    </div>

                                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                                        <span
                                            aria-hidden="true"
                                            className="w-3 h-3 rounded-full border border-black/15 shrink-0 inline-grid grid-cols-2 overflow-hidden"
                                        >
                                            <span style={{ backgroundColor: item.frameHex }} />
                                            <span style={{ backgroundColor: item.doorHex }} />
                                        </span>
                                        <span className="truncate">{item.finishName}</span>
                                    </div>

                                    <div className="font-mono-tech text-[10.5px] text-[var(--text-muted)] mt-1">
                                        {item.dimensions} · {WALL_LABELS[item.wallType]}
                                    </div>

                                    <div className="mt-3 flex items-center justify-between gap-3">
                                        <div className="inline-flex items-center border border-[var(--border-subtle)] rounded-sm bg-white">
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                                aria-label={`Decrease quantity for ${item.modelName}`}
                                                className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--canvas)] cursor-pointer"
                                            >
                                                <Minus className="w-3 h-3" aria-hidden="true" />
                                            </button>
                                            <span className="w-8 text-center font-mono-tech text-xs font-semibold">
                                                {item.quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                                aria-label={`Increase quantity for ${item.modelName}`}
                                                className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--canvas)] cursor-pointer"
                                            >
                                                <Plus className="w-3 h-3" aria-hidden="true" />
                                            </button>
                                        </div>

                                        <span className="font-mono-tech text-sm font-semibold text-[var(--text-primary)]">
                                            {formatInr(item.unitPriceInr * item.quantity)}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer Totals & Conversion Actions */}
            {items.length > 0 && (
                <div className="px-6 py-5 border-t border-[var(--border-subtle)] bg-[var(--canvas)] space-y-4">
                    <dl className="space-y-2 text-sm">
                        <div className="flex items-center justify-between text-[var(--text-secondary)]">
                            <dt>Factory Subtotal ({totalUnits} units)</dt>
                            <dd className="font-mono-tech">{formatInr(subtotalInr)}</dd>
                        </div>
                        {discountPercent > 0 && (
                            <div className="flex items-center justify-between text-[var(--accent)] font-medium">
                                <dt>Volume Slab ({discountPercent}% off)</dt>
                                <dd className="font-mono-tech">-{formatInr(discountInr)}</dd>
                            </div>
                        )}
                        <div className="flex items-baseline justify-between pt-2.5 border-t border-[var(--border-subtle)]">
                            <dt className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                                Estimated Factory Total
                            </dt>
                            <dd
                                data-testid="bag-drawer-total"
                                className="font-display text-2xl font-semibold text-[var(--text-primary)]"
                            >
                                {formatInr(estimatedTotal)}
                            </dd>
                        </div>
                    </dl>

                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        Direct from Sakinaka, Mumbai. Final dispatch date and insured pan-India
                        freight are confirmed with your quote before any payment.
                    </p>

                    <div className="space-y-2.5">
                        <button
                            type="button"
                            onClick={handleProceedToQuote}
                            className="btn btn-primary w-full py-3.5 text-xs uppercase tracking-[0.08em]"
                        >
                            <span>Request Official Factory Quote</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost-light w-full py-3 text-xs"
                        >
                            <MessageCircle className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                            <span>Send Shortlist on WhatsApp</span>
                        </a>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px]">
                        <Link
                            href="/collection"
                            onClick={closeBag}
                            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4"
                        >
                            Continue Exploring
                        </Link>
                        <button
                            type="button"
                            onClick={clearBag}
                            className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                        >
                            Clear Shortlist
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
};
