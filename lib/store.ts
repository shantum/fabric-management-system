import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Fabric, Transaction, Adjustment, Product } from './types';

interface AppState {
    fabrics: Fabric[];
    transactions: Transaction[];
    adjustments: Adjustment[];
    products: Product[];

    addFabric: (fabric: Fabric) => void;
    updateFabricBalance: (id: string, quantityChange: number) => void;
    addTransaction: (transaction: Transaction) => void;
    addAdjustment: (adjustment: Adjustment) => void;
    approveAdjustment: (id: string) => void;
    importProducts: (products: Product[]) => void;
}

// Mock initial data
const initialFabrics: Fabric[] = [
    {
        id: '1',
        name: 'Premium Cotton 60s',
        sku: 'COT-60-WHT',
        type: 'COTTON',
        color: 'White',
        width: 60,
        quantity: 1250,
        unit: 'METER',
        costPerUnit: 4.50,
        reorderLevel: 500,
        supplier: 'FabriCo Ltd'
    },
    {
        id: '2',
        name: 'Linen Blend Natural',
        sku: 'LIN-BL-NAT',
        type: 'BLEND',
        color: 'Natural',
        width: 58,
        quantity: 320,
        unit: 'METER',
        costPerUnit: 8.20,
        reorderLevel: 200,
        supplier: 'Textile World'
    }
];

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            fabrics: initialFabrics,
            transactions: [],
            adjustments: [],
            products: [],

            addFabric: (fabric) => set((state) => ({
                fabrics: [...state.fabrics, fabric]
            })),

            updateFabricBalance: (id, quantityChange) => set((state) => ({
                fabrics: state.fabrics.map((f) =>
                    f.id === id ? { ...f, quantity: f.quantity + quantityChange } : f
                )
            })),

            addTransaction: (transaction) => {
                set((state) => ({ transactions: [...state.transactions, transaction] }));
                // Automatically update balance for confirmed transactions
                if (transaction.type === 'INWARD' || transaction.type === 'RETURN') {
                    get().updateFabricBalance(transaction.fabricId, transaction.quantity);
                } else if (transaction.type === 'CONSUMPTION') {
                    get().updateFabricBalance(transaction.fabricId, -transaction.quantity);
                }
            },

            addAdjustment: (adjustment) => set((state) => ({
                adjustments: [...state.adjustments, adjustment]
            })),

            approveAdjustment: (id) => {
                const adjustment = get().adjustments.find(a => a.id === id);
                if (adjustment && adjustment.status === 'PENDING') {
                    // Update status
                    set((state) => ({
                        adjustments: state.adjustments.map(a =>
                            a.id === id ? { ...a, status: 'APPROVED' } : a
                        )
                    }));
                    // Create transaction and update balance
                    const transaction: Transaction = {
                        id: crypto.randomUUID(),
                        fabricId: adjustment.fabricId,
                        type: adjustment.quantity < 0 ? 'ADJUSTMENT_LOSS' : 'ADJUSTMENT_GAIN',
                        quantity: Math.abs(adjustment.quantity),
                        date: new Date().toISOString(),
                        reason: adjustment.reason,
                        referenceId: adjustment.id
                    };

                    // If quantity is negative (loss), we subtract. If positive (gain/found), we add.
                    // The transaction logic above handles INWARD/CONSUMPTION. 
                    // Let's handle generic balance updates:
                    get().updateFabricBalance(adjustment.fabricId, adjustment.quantity);

                    // Log the transaction (we might need to adjust the addTransaction logic to not double count if we call updateFabricBalance here, 
                    // but addTransaction handles logic based on type. Let's just add the transaction record without side effects or make a specific "log" function)
                    // Actually, let's just push to transactions array directly to avoid double update if addTransaction has side effects.
                    set((state) => ({ transactions: [...state.transactions, transaction] }));
                }
            },

            importProducts: (newProducts) => set((state) => {
                const productMap = new Map(state.products.map(p => [p.sku, p]));

                newProducts.forEach(newP => {
                    const existingP = productMap.get(newP.sku);
                    if (existingP) {
                        // Merge logic: overwrite if new value is truthy (not empty string/null/undefined)
                        // If new value is empty, keep existing.
                        productMap.set(newP.sku, {
                            ...existingP,
                            name: newP.name || existingP.name,
                            mainProductName: newP.mainProductName || existingP.mainProductName,
                            color: newP.color || existingP.color,
                            size: newP.size || existingP.size,
                            fabricCode: newP.fabricCode || existingP.fabricCode,
                            consumption: newP.consumption || existingP.consumption
                        });
                    } else {
                        productMap.set(newP.sku, newP);
                    }
                });

                return { products: Array.from(productMap.values()) };
            })
        }),
        {
            name: 'fabric-storage',
        }
    )
);
