import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ProductFinish, ProductModel, QuoteBagItem, WallType } from '@/types/metalmagic';
import { getStudioPlateForSelection } from '@/lib/productMeta';

const STORAGE_KEY = 'mm_quote_bag_v1';

interface QuoteBagContextValue {
    items: QuoteBagItem[];
    totalUnits: number;
    subtotalInr: number;
    isOpen: boolean;
    lastAddedLabel: string | null;
    openBag: () => void;
    closeBag: () => void;
    addItem: (params: {
        model: ProductModel;
        finish: ProductFinish;
        wallType?: WallType;
        quantity?: number;
    }) => void;
    updateQuantity: (key: string, quantity: number) => void;
    removeItem: (key: string) => void;
    clearBag: () => void;
    dismissToast: () => void;
}

const QuoteBagContext = createContext<QuoteBagContextValue>({
    items: [],
    totalUnits: 0,
    subtotalInr: 0,
    isOpen: false,
    lastAddedLabel: null,
    openBag: () => {},
    closeBag: () => {},
    addItem: () => {},
    updateQuantity: () => {},
    removeItem: () => {},
    clearBag: () => {},
    dismissToast: () => {},
});

export const useQuoteBag = () => useContext(QuoteBagContext);

function readStoredItems(): QuoteBagItem[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (entry) =>
                entry &&
                typeof entry.key === 'string' &&
                typeof entry.modelId === 'number' &&
                typeof entry.finishId === 'number' &&
                typeof entry.quantity === 'number'
        );
    } catch {
        return [];
    }
}

export const QuoteBagProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<QuoteBagItem[]>(() => readStoredItems());
    const [isOpen, setIsOpen] = useState(false);
    const [lastAddedLabel, setLastAddedLabel] = useState<string | null>(null);

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {
            // Ignore quota or storage restrictions gracefully
        }
    }, [items]);

    useEffect(() => {
        if (!lastAddedLabel) return;
        const timer = window.setTimeout(() => setLastAddedLabel(null), 3800);
        return () => window.clearTimeout(timer);
    }, [lastAddedLabel]);

    const openBag = useCallback(() => setIsOpen(true), []);
    const closeBag = useCallback(() => setIsOpen(false), []);
    const dismissToast = useCallback(() => setLastAddedLabel(null), []);

    const addItem = useCallback(
        ({
            model,
            finish,
            wallType = 'concrete_brick',
            quantity = 1,
        }: {
            model: ProductModel;
            finish: ProductFinish;
            wallType?: WallType;
            quantity?: number;
        }) => {
            const safeQty = Math.max(1, Math.min(500, Math.round(quantity) || 1));
            const key = `${model.id}:${finish.id}:${wallType}`;
            const unitPriceInr = Math.max(0, model.base_price_inr + finish.price_delta_inr);
            const imageSrc = getStudioPlateForSelection(model, finish);

            setItems((prev) => {
                const existingIdx = prev.findIndex((entry) => entry.key === key);
                if (existingIdx >= 0) {
                    return prev.map((entry, idx) =>
                        idx === existingIdx
                            ? { ...entry, quantity: Math.min(500, entry.quantity + safeQty) }
                            : entry
                    );
                }
                return [
                    ...prev,
                    {
                        key,
                        modelId: model.id,
                        modelSlug: model.slug,
                        modelName: model.name,
                        shelvesCount: model.shelves_count,
                        pairCapacity: model.pair_capacity,
                        dimensions: `${model.height_mm} x ${model.width_mm} x ${model.depth_mm} mm`,
                        finishId: finish.id,
                        finishSlug: finish.slug,
                        finishName: finish.name,
                        frameHex: finish.frame_hex,
                        doorHex: finish.door_hex,
                        unitPriceInr,
                        wallType,
                        quantity: safeQty,
                        imageSrc,
                    },
                ];
            });

            setLastAddedLabel(`${model.name} (${finish.name})`);
        },
        []
    );

    const updateQuantity = useCallback((key: string, quantity: number) => {
        if (quantity <= 0) {
            setItems((prev) => prev.filter((item) => item.key !== key));
            return;
        }
        const safeQty = Math.min(500, Math.max(1, Math.round(quantity)));
        setItems((prev) =>
            prev.map((item) => (item.key === key ? { ...item, quantity: safeQty } : item))
        );
    }, []);

    const removeItem = useCallback((key: string) => {
        setItems((prev) => prev.filter((item) => item.key !== key));
    }, []);

    const clearBag = useCallback(() => {
        setItems([]);
    }, []);

    const { totalUnits, subtotalInr } = useMemo(() => {
        return items.reduce(
            (acc, item) => ({
                totalUnits: acc.totalUnits + item.quantity,
                subtotalInr: acc.subtotalInr + item.unitPriceInr * item.quantity,
            }),
            { totalUnits: 0, subtotalInr: 0 }
        );
    }, [items]);

    return (
        <QuoteBagContext.Provider
            value={{
                items,
                totalUnits,
                subtotalInr,
                isOpen,
                lastAddedLabel,
                openBag,
                closeBag,
                addItem,
                updateQuantity,
                removeItem,
                clearBag,
                dismissToast,
            }}
        >
            {children}
        </QuoteBagContext.Provider>
    );
};
