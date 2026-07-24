import type { Metadata } from "next";
import AppLayout from "@/components/Layout/AppLayout";
import { DataProvider } from "@/context/DataContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "TSINJO AINA",
  description: "Application d’administration pour la gestion des membres d’une organisation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <DataProvider>
          <AppLayout>{children}</AppLayout>
        </DataProvider>
      </body>
    </html>
  );
}
