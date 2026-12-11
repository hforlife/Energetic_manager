import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PGI-EDM · Énergie du Mali",
  description: "Plateforme Intégrée de Gestion & Exploitation Réseau",
  // La traduction automatique du navigateur remplace les nœuds texte du DOM
  // par des balises <font>. React perd alors la référence de ses nœuds et
  // lève « Failed to execute 'removeChild' on 'Node' » au rendu suivant.
  // L'application est rédigée en français : on empêche la traduction de page.
  other: {
    google: "notranslate",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      translate="no"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
