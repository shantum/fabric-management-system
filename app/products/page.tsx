"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Search, FileDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function ProductsPage() {
    const products = useStore((state) => state.products);
    const [search, setSearch] = useState("");

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        p.fabricCode.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Master Barcode Sheet</h1>
                    <p className="text-muted-foreground">Database of all products and their fabric consumption.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/products/import">
                        <Button variant="outline">
                            <Upload className="mr-2 h-4 w-4" />
                            Import CSV
                        </Button>
                    </Link>
                    <Button variant="secondary">
                        <FileDown className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                </div>
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search products..."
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
                            <tr className="border-b transition-colors hover:bg-muted/50">
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Product SKU</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Name</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Main Product</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Color</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Size</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Fabric Code</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Consumption</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                                        No products found. Import a CSV to get started.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr key={product.sku} className="border-b transition-colors hover:bg-muted/50">
                                        <td className="p-4 align-middle font-medium">{product.sku}</td>
                                        <td className="p-4 align-middle">{product.name}</td>
                                        <td className="p-4 align-middle text-muted-foreground">{product.mainProductName || '-'}</td>
                                        <td className="p-4 align-middle text-muted-foreground">{product.color || '-'}</td>
                                        <td className="p-4 align-middle text-muted-foreground">{product.size || '-'}</td>
                                        <td className="p-4 align-middle font-mono text-muted-foreground">{product.fabricCode}</td>
                                        <td className="p-4 align-middle text-right font-mono">
                                            {product.consumption}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
