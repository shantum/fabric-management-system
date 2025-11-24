import { Transaction } from "./types";

// Simulating a row from the Google Sheet
interface SheetRow {
    date: string;
    sku: string;
    quantityConsumed: number;
    productionOrderId: string;
}

const MOCK_SHEET_DATA: SheetRow[] = [
    {
        date: new Date().toISOString(),
        sku: 'COT-60-WHT',
        quantityConsumed: 120,
        productionOrderId: 'PO-1001'
    },
    {
        date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        sku: 'LIN-BL-NAT',
        quantityConsumed: 45,
        productionOrderId: 'PO-1002'
    },
    {
        date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        sku: 'COT-60-WHT',
        quantityConsumed: 200,
        productionOrderId: 'PO-1003'
    }
];

export async function fetchProductionLog(): Promise<SheetRow[]> {
    // Simulate network delay
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(MOCK_SHEET_DATA);
        }, 1500);
    });
}
