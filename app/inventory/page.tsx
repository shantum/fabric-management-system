"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Plus, Search, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function InventoryPage() {
    const fabrics = useStore((state) => state.fabrics);
    const [search, setSearch] = useState("");

    const filteredFabrics = fabrics.filter(f =>
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.sku.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
                    <p className="text-muted-foreground">Manage your fabric stock and levels.</p>
                </div>
                <Link href="/inventory/add">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Fabric
                    </Button>
                </Link>
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name or SKU..."
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="rounded-md border bg-card">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">SKU</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Name</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Type</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Color</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Balance</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Value</th>
                                <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Status</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {filteredFabrics.map((fabric) => {
                                const isLowStock = fabric.quantity <= fabric.reorderLevel;
                                return (
                                    <tr key={fabric.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <td className="p-4 align-middle font-medium">{fabric.sku}</td>
                                        <td className="p-4 align-middle">{fabric.name}</td>
                                        <td className="p-4 align-middle">{fabric.type}</td>
                                        <td className="p-4 align-middle">{fabric.color}</td>
                                        <td className="p-4 align-middle text-right font-mono">
                                            {fabric.quantity.toLocaleString()} {fabric.unit.toLowerCase()}s
                                        </td>
                                        <td className="p-4 align-middle text-right font-mono">
                                            ₹{(fabric.quantity * fabric.costPerUnit).toLocaleString()}
                                        </td>
                                        <td className="p-4 align-middle text-center">
                                            {isLowStock ? (
                                                <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                                                    <AlertCircle className="mr-1 h-3 w-3" />
                                                    Low Stock
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
                                                    In Stock
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
