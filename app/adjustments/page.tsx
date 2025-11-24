"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Adjustment } from "@/lib/types";
import { format } from "date-fns";

export default function AdjustmentsPage() {
    const { adjustments, fabrics, addAdjustment, approveAdjustment } = useStore();
    const [isAdding, setIsAdding] = useState(false);

    // Form state
    const [selectedFabricId, setSelectedFabricId] = useState("");
    const [quantity, setQuantity] = useState("");
    const [reason, setReason] = useState("");
    const [type, setType] = useState("LOSS"); // LOSS or GAIN

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFabricId || !quantity || !reason) return;

        const qty = Number(quantity);
        const finalQty = type === 'LOSS' ? -qty : qty;

        const newAdjustment: Adjustment = {
            id: crypto.randomUUID(),
            fabricId: selectedFabricId,
            quantity: finalQty,
            reason,
            status: 'PENDING',
            date: new Date().toISOString()
        };

        addAdjustment(newAdjustment);
        setIsAdding(false);
        // Reset form
        setQuantity("");
        setReason("");
        setSelectedFabricId("");
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Stock Adjustments</h1>
                    <p className="text-muted-foreground">Manually adjust stock for wastage, shrinkage, or loss.</p>
                </div>
                <Button onClick={() => setIsAdding(!isAdding)}>
                    {isAdding ? 'Cancel' : 'New Adjustment'}
                </Button>
            </div>

            {isAdding && (
                <Card className="border-dashed border-2">
                    <CardHeader>
                        <CardTitle className="text-lg">Create Adjustment Request</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="flex gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <label className="text-sm font-medium">Fabric</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    value={selectedFabricId}
                                    onChange={(e) => setSelectedFabricId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Fabric...</option>
                                    {fabrics.map(f => (
                                        <option key={f.id} value={f.id}>{f.name} ({f.sku})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-32 space-y-2">
                                <label className="text-sm font-medium">Type</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                >
                                    <option value="LOSS">Loss (-)</option>
                                    <option value="GAIN">Gain (+)</option>
                                </select>
                            </div>
                            <div className="w-32 space-y-2">
                                <label className="text-sm font-medium">Quantity</label>
                                <Input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    placeholder="0.00"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="flex-1 space-y-2">
                                <label className="text-sm font-medium">Reason</label>
                                <Input
                                    placeholder="e.g. Shrinkage during washing"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit">Submit</Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="rounded-md border bg-card">
                <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b">
                        <tr className="border-b transition-colors hover:bg-muted/50">
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Fabric</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Reason</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Adjustment</th>
                            <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Status</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {adjustments.length === 0 ? (
                            <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No adjustments recorded.</td></tr>
                        ) : (
                            adjustments.map((adj) => {
                                const fabric = fabrics.find(f => f.id === adj.fabricId);
                                return (
                                    <tr key={adj.id} className="border-b transition-colors hover:bg-muted/50">
                                        <td className="p-4 align-middle">{format(new Date(adj.date), 'MMM d, yyyy')}</td>
                                        <td className="p-4 align-middle font-medium">{fabric?.name}</td>
                                        <td className="p-4 align-middle">{adj.reason}</td>
                                        <td className={`p-4 align-middle text-right font-mono ${adj.quantity < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                            {adj.quantity > 0 ? '+' : ''}{adj.quantity}
                                        </td>
                                        <td className="p-4 align-middle text-center">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${adj.status === 'APPROVED'
                                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                                    : adj.status === 'REJECTED'
                                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                                        : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                }`}>
                                                {adj.status}
                                            </span>
                                        </td>
                                        <td className="p-4 align-middle text-right">
                                            {adj.status === 'PENDING' && (
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-green-600" onClick={() => approveAdjustment(adj.id)}>
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-red-600">
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
