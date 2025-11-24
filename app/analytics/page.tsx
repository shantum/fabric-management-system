"use client";

import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { differenceInDays, subDays } from "date-fns";

export default function AnalyticsPage() {
    const { fabrics, transactions } = useStore();

    // Calculate consumption stats per fabric
    const fabricStats = fabrics.map(fabric => {
        // Get consumption transactions for this fabric in the last 30 days
        const thirtyDaysAgo = subDays(new Date(), 30);
        const recentConsumptions = transactions.filter(t =>
            t.fabricId === fabric.id &&
            t.type === 'CONSUMPTION' &&
            new Date(t.date) >= thirtyDaysAgo
        );

        const totalConsumed = recentConsumptions.reduce((sum, t) => sum + t.quantity, 0);
        const avgDailyConsumption = totalConsumed / 30; // Simple average over 30 days

        // Days until stockout
        const daysRemaining = avgDailyConsumption > 0
            ? Math.floor(fabric.quantity / avgDailyConsumption)
            : 999; // Infinite if no consumption

        return {
            name: fabric.name,
            sku: fabric.sku,
            balance: fabric.quantity,
            consumed30d: totalConsumed,
            dailyRate: avgDailyConsumption.toFixed(2),
            daysRemaining: daysRemaining === 999 ? '∞' : daysRemaining,
            reorderStatus: daysRemaining < 14 ? 'Critical' : daysRemaining < 30 ? 'Warning' : 'OK'
        };
    }).sort((a, b) => (typeof a.daysRemaining === 'number' ? a.daysRemaining : 9999) - (typeof b.daysRemaining === 'number' ? b.daysRemaining : 9999));

    // Data for charts
    const topConsumed = [...fabricStats]
        .sort((a, b) => b.consumed30d - a.consumed30d)
        .slice(0, 5);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">Consumption trends and reorder predictions.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Top Consumption (30d)</CardTitle>
                        <CardDescription>Fabrics with highest usage recently.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topConsumed}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="sku" fontSize={12} />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="consumed30d" fill="#3b82f6" name="Consumed Qty" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Reorder Predictions</CardTitle>
                        <CardDescription>Estimated days until stockout based on 30-day average.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="h-10 px-4 text-left font-medium">Fabric</th>
                                        <th className="h-10 px-4 text-right font-medium">Current Balance</th>
                                        <th className="h-10 px-4 text-right font-medium">30d Usage</th>
                                        <th className="h-10 px-4 text-right font-medium">Daily Rate</th>
                                        <th className="h-10 px-4 text-right font-medium">Days Remaining</th>
                                        <th className="h-10 px-4 text-center font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {fabricStats.map((stat) => (
                                        <tr key={stat.sku} className="border-b hover:bg-muted/50">
                                            <td className="p-3 font-medium">{stat.name} <span className="text-muted-foreground text-xs">({stat.sku})</span></td>
                                            <td className="p-3 text-right">{stat.balance.toLocaleString()}</td>
                                            <td className="p-3 text-right">{stat.consumed30d.toLocaleString()}</td>
                                            <td className="p-3 text-right">{stat.dailyRate}</td>
                                            <td className="p-3 text-right font-bold">{stat.daysRemaining}</td>
                                            <td className="p-3 text-center">
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${stat.reorderStatus === 'Critical' ? 'bg-red-100 text-red-700' :
                                                        stat.reorderStatus === 'Warning' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-green-100 text-green-700'
                                                    }`}>
                                                    {stat.reorderStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
