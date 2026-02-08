import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Daily Report - EVRARD Kyllian",
    description: "Application de suivi de rapport hebdomadaire",
    authors: [{ name: "EVRARD Kyllian" }],
    icons: {
        icon: "/favicon.ico",
    },
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr">
        <body>{children}</body>
        </html>
    );
}