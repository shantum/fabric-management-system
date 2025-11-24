import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Fabric Management System",
    description: "Manage your fabric inventory, consumption, and costs.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={cn(inter.className, "h-screen w-screen overflow-hidden bg-background")}>
                <div className="flex h-full">
                    <Sidebar />
                    <main className="flex-1 overflow-y-auto bg-muted/20">
                        <div className="container mx-auto p-8">
                            {children}
                        </div>
                    </main>
                </div>
            </body>
        </html>
    );
}
