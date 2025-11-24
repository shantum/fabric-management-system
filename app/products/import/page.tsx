"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Papa from "papaparse";
import { Product } from "@/lib/types";
import { UploadCloud, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ImportProductsPage() {
    const importProducts = useStore((state) => state.importProducts);
    const router = useRouter();
    const [previewData, setPreviewData] = useState<Product[]>([]);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.errors.length > 0) {
                    setError("Error parsing CSV: " + results.errors[0].message);
                    return;
                }

                // Validate and map data
                const products: Product[] = [];
                // SKU is the only strictly required field for an update, but for a new record we might want more.
                // However, user wants to be able to populate blank fields later. So let's just require SKU.
                const requiredFields = ['sku'];

                // Check headers
                const headers = results.meta.fields || [];
                const missingFields = requiredFields.filter(field => !headers.includes(field));

                if (missingFields.length > 0) {
                    // Try to map loosely if exact match fails? For now strict.
                    // Actually, let's be lenient and check the first row keys
                    if (results.data.length > 0) {
                        const firstRow = results.data[0] as any;
                        const rowKeys = Object.keys(firstRow);
                        // Simple mapping check
                    }
                    // If still missing, error
                    if (missingFields.length > 0) {
                        setError(`Missing required columns: ${missingFields.join(', ')}`);
                        return;
                    }
                }

                try {
                    results.data.forEach((row: any) => {
                        if (row.sku) {
                            products.push({
                                sku: row.sku,
                                name: row.name || '',
                                mainProductName: row.mainProductName || '',
                                color: row.color || '',
                                size: row.size || '',
                                fabricCode: row.fabricCode || '',
                                consumption: row.consumption ? Number(row.consumption) : 0
                            });
                        }
                    });
                    setPreviewData(products);
                    setError(null);
                } catch (err) {
                    setError("Invalid data format in CSV.");
                }
            },
            error: (err) => {
                setError("Failed to read file: " + err.message);
            }
        });
    };

    const handleImport = () => {
        importProducts(previewData);
        router.push('/products');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Import Products</h1>
                <p className="text-muted-foreground">Upload a CSV file to bulk import product data.</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Upload CSV</CardTitle>
                        <CardDescription>
                            File should have headers: <code>sku, name, mainProductName, color, size, fabricCode, consumption</code>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors relative">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-muted-foreground">CSV files only</p>
                            </div>
                            <input
                                type="file"
                                accept=".csv"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleFileUpload}
                            />
                        </div>
                        {error && (
                            <div className="mt-4 p-3 rounded-md bg-red-50 text-red-700 text-sm flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Preview</CardTitle>
                        <CardDescription>
                            {previewData.length > 0 ? `${previewData.length} products found` : 'No data loaded'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px] overflow-auto">
                        {previewData.length > 0 ? (
                            <div className="space-y-2">
                                {previewData.slice(0, 10).map((p, i) => (
                                    <div key={i} className="flex items-center justify-between p-2 rounded border bg-background text-sm">
                                        <div>
                                            <p className="font-medium">{p.name || <i>(No Name)</i>}</p>
                                            <p className="text-xs text-muted-foreground">{p.sku}</p>
                                            <p className="text-xs text-muted-foreground">{p.mainProductName} {p.color} {p.size}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-mono">{p.consumption || '-'}</p>
                                            <p className="text-xs text-muted-foreground">{p.fabricCode}</p>
                                        </div>        </div>
                                ))}
                                {previewData.length > 10 && (
                                    <p className="text-center text-xs text-muted-foreground pt-2">...and {previewData.length - 10} more</p>
                                )}
                            </div>
                        ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                                Upload a file to see preview
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button onClick={handleImport} disabled={previewData.length === 0}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Import {previewData.length} Products
                </Button>
            </div>
        </div>
    );
}
