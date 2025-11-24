"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { RefreshCw, FileSpreadsheet } from "lucide-react";
import { fetchProductionLog } from "@/lib/googleSheets";
import { useState } from "react";
import { Transaction } from "@/lib/types";
import { format } from "date-fns";

export default function ConsumptionPage() {
    const { transactions, fabrics, addTransaction } = useStore();
    const [isSyncing, setIsSyncing] = useState(false);

    const consumptionTransactions = transactions
        .filter(t => t.type === 'CONSUMPTION')
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            const sheetRows = await fetchProductionLog();

            let newCount = 0;
            sheetRows.forEach(row => {
                // Find fabric by SKU
                const fabric = fabrics.find(f => f.sku === row.sku);
                if (!fabric) return; // Skip if SKU not found

                // Check if transaction already exists (deduplication by referenceId)
                const exists = transactions.some(t => t.referenceId === row.productionOrderId);
                if (exists) return;

                const transaction: Transaction = {
                    id: crypto.randomUUID(),
                    fabricId: fabric.id,
                    type: 'CONSUMPTION',
                    quantity: row.quantityConsumed,
                    date: row.date,
                    referenceId: row.productionOrderId,
                    reason: `Production Order ${row.productionOrderId}`,
                    costAtTime: fabric.costPerUnit
                };

                addTransaction(transaction);
                newCount++;
            });

            alert(`Sync complete. ${newCount} new records found.`);
        } catch (error) {
            console.error("Sync failed", error);
            alert("Failed to sync with Google Sheets.");
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Consumption Log</h1>
                    <p className="text-muted-foreground">Track fabric usage from production.</p>
                </div>
                <Button onClick={handleSync} disabled={isSyncing}>
                    <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Syncing...' : 'Sync from Sheets'}
                </Button>
            </div>

            <div className="rounded-md border bg-card">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Fabric</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">SKU</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Reference</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Quantity</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Cost Impact</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {consumptionTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                        No consumption records found. Sync to fetch data.
                                    </td>
                                </tr>
                            ) : (
                                consumptionTransactions.map((t) => {
                                    const fabric = fabrics.find(f => f.id === t.fabricId);
                                    return (
                                        <tr key={t.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                            <td className="p-4 align-middle">{format(new Date(t.date), 'MMM d, yyyy')}</td>
                                            <td className="p-4 align-middle font-medium">{fabric?.name || 'Unknown'}</td>
                                            <td className="p-4 align-middle text-muted-foreground">{fabric?.sku}</td>
                                            <td className="p-4 align-middle">
                                                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                    {t.referenceId}
                                                </span>
                                            </td>
                                            <td className="p-4 align-middle text-right font-mono text-red-600">
                                                -{t.quantity} {fabric?.unit.toLowerCase()}s
                                            </td>
                                            <td className="p-4 align-middle text-right font-mono text-muted-foreground">
                                                ₹{((t.costAtTime || 0) * t.quantity).toFixed(2)}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
