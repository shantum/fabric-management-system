"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Fabric, FabricType, UnitOfMeasure } from "@/lib/types";

export default function AddFabricPage() {
    const addFabric = useStore((state) => state.addFabric);
    const router = useRouter();

    const [formData, setFormData] = useState<Partial<Fabric>>({
        type: 'COTTON',
        unit: 'METER',
        quantity: 0,
        costPerUnit: 0,
        reorderLevel: 0,
        width: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.sku) return;

        const newFabric: Fabric = {
            id: crypto.randomUUID(),
            name: formData.name,
            sku: formData.sku,
            type: formData.type as FabricType,
            color: formData.color || '',
            width: Number(formData.width),
            quantity: Number(formData.quantity),
            unit: formData.unit as UnitOfMeasure,
            costPerUnit: Number(formData.costPerUnit),
            reorderLevel: Number(formData.reorderLevel),
            supplier: formData.supplier || '',
        };

        addFabric(newFabric);
        router.push('/inventory');
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Log Incoming Fabric</h1>
                <p className="text-muted-foreground">Add a new fabric batch to your inventory.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Fabric Details</CardTitle>
                    <CardDescription>Enter the specifications for the new fabric.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Fabric Name</label>
                                <Input name="name" placeholder="e.g. Premium Cotton" required onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">SKU</label>
                                <Input name="sku" placeholder="e.g. COT-001" required onChange={handleChange} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Type</label>
                                <select
                                    name="type"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    onChange={handleChange}
                                    value={formData.type}
                                >
                                    <option value="COTTON">Cotton</option>
                                    <option value="LINEN">Linen</option>
                                    <option value="SILK">Silk</option>
                                    <option value="POLYESTER">Polyester</option>
                                    <option value="WOOL">Wool</option>
                                    <option value="BLEND">Blend</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Color</label>
                                <Input name="color" placeholder="e.g. Navy Blue" onChange={handleChange} />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Initial Quantity</label>
                                <Input name="quantity" type="number" min="0" required onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Unit</label>
                                <select
                                    name="unit"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    onChange={handleChange}
                                    value={formData.unit}
                                >
                                    <option value="METER">Meter</option>
                                    <option value="YARD">Yard</option>
                                    <option value="KG">Kg</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Width (inches)</label>
                                <Input name="width" type="number" min="0" onChange={handleChange} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Cost per Unit (₹)</label>
                                <Input name="costPerUnit" type="number" min="0" step="0.01" required onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Reorder Level</label>
                                <Input name="reorderLevel" type="number" min="0" required onChange={handleChange} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Supplier</label>
                            <Input name="supplier" placeholder="Supplier Name" onChange={handleChange} />
                        </div>

                        <div className="flex justify-end gap-4">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                            <Button type="submit">Log Fabric</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
