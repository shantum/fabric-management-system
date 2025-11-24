export type FabricType = 'COTTON' | 'LINEN' | 'SILK' | 'POLYESTER' | 'BLEND' | 'WOOL' | 'OTHER';
export type UnitOfMeasure = 'METER' | 'YARD' | 'KG';

export interface Fabric {
    id: string;
    name: string;
    sku: string;
    type: FabricType;
    color: string;
    width: number; // in inches usually
    quantity: number; // current balance
    unit: UnitOfMeasure;
    costPerUnit: number;
    reorderLevel: number;
    supplier?: string;
    notes?: string;
}

export type TransactionType = 'INWARD' | 'CONSUMPTION' | 'ADJUSTMENT_LOSS' | 'ADJUSTMENT_GAIN' | 'RETURN';

export interface Transaction {
    id: string;
    fabricId: string;
    type: TransactionType;
    quantity: number; // positive for add, negative for remove usually, but we can store absolute and use type
    date: string; // ISO string
    referenceId?: string; // e.g. PO number, Production Order ID
    reason?: string;
    costAtTime?: number;
}

export interface Adjustment {
    id: string;
    fabricId: string;
    quantity: number; // difference
    reason: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    date: string;
}

export interface Product {
    sku: string;
    name: string; // This might be a specific variant name or full name
    mainProductName?: string; // Grouping name
    color?: string;
    size?: string;
    fabricCode: string; // Should match a Fabric SKU or ID
    consumption: number; // Amount of fabric consumed per unit
}
