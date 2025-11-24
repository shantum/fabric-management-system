"use client";

import { Card } from "@/components/ui/card";
import { Package, AlertTriangle, TrendingDown, DollarSign } from "lucide-react";
import { useStore } from "@/lib/store";
import { format } from "date-fns";

export default function Home() {
    const { fabrics, transactions } = useStore();

    // Calculations
    const totalValue = fabrics.reduce((sum, f) => sum + (f.quantity * f.costPerUnit), 0);
    const lowStockCount = fabrics.filter(f => f.quantity <= f.reorderLevel).length;
    const activeFabricsCount = fabrics.length;

    // Monthly consumption (simple sum of all consumption transactions)
    // In a real app, filter by date range
    const totalConsumption = transactions
        .filter(t => t.type === 'CONSUMPTION')
        .reduce((sum, t) => sum + t.quantity, 0);

    const recentTransactions = [...transactions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);

    const lowStockItems = fabrics
        .filter(f => f.quantity <= f.reorderLevel)
        .slice(0, 5);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">Overview of your fabric inventory and status.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Total Inventory Value</h3>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        <div className="text-2xl font-bold">₹{totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <p className="text-xs text-muted-foreground">Current asset value</p>
                    </div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Low Stock Items</h3>
                        <AlertTriangle className={`h-4 w-4 ${lowStockCount > 0 ? 'text-red-500' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="p-6 pt-0">
                        <div className="text-2xl font-bold">{lowStockCount}</div>
                        <p className="text-xs text-muted-foreground">Requires attention</p>
                    </div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Active Fabrics</h3>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        <div className="text-2xl font-bold">{activeFabricsCount}</div>
                        <p className="text-xs text-muted-foreground">In stock</p>
                    </div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Total Consumption</h3>
                        <TrendingDown className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        <div className="text-2xl font-bold">{totalConsumption.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Units consumed (All time)</p>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-4 rounded-xl border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-col space-y-1.5">
                        <h3 className="font-semibold leading-none tracking-tight">Recent Activity</h3>
                        <p className="text-sm text-muted-foreground">Latest transactions and adjustments.</p>
                    </div>
                    <div className="p-6 pt-0">
                        <div className="space-y-4">
                            {recentTransactions.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No recent activity.</p>
                            ) : (
                                recentTransactions.map(t => {
                                    const fabric = fabrics.find(f => f.id === t.fabricId);
                                    const isNegative = t.type === 'CONSUMPTION' || t.type === 'ADJUSTMENT_LOSS';
                                    return (
                                        <div key={t.id} className="flex items-center">
                                            <div className="ml-4 space-y-1">
                                                <p className="text-sm font-medium leading-none">{fabric?.name || 'Unknown Fabric'}</p>
                                                <p className="text-sm text-muted-foreground">{t.type.replace('_', ' ')} • {format(new Date(t.date), 'MMM d')}</p>
                                            </div>
                                            <div className={`ml-auto font-medium ${isNegative ? 'text-red-600' : 'text-green-600'}`}>
                                                {isNegative ? '-' : '+'}{t.quantity}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
                <div className="col-span-3 rounded-xl border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 flex flex-col space-y-1.5">
                        <h3 className="font-semibold leading-none tracking-tight">Reorder Alerts</h3>
                        <p className="text-sm text-muted-foreground">Items below safety stock.</p>
                    </div>
                    <div className="p-6 pt-0">
                        <div className="space-y-4">
                            {lowStockItems.length === 0 ? (
                                <p className="text-sm text-muted-foreground">All stock levels healthy.</p>
                            ) : (
                                lowStockItems.map(f => (
                                    <div key={f.id} className="flex items-center justify-between rounded-lg border p-3 shadow-sm bg-red-50/50">
                                        <div className="space-y-0.5">
                                            <p className="text-sm font-medium">{f.name}</p>
                                            <p className="text-xs text-muted-foreground">Current: {f.quantity} | Min: {f.reorderLevel}</p>
                                        </div>
                                        <span className="text-xs font-bold text-red-600">ORDER NOW</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
