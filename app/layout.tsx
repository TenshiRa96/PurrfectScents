import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AppFrame } from "@/components/app-frame";
import { CONTACT } from "@/core/catalog";
import { StoreProvider } from "@/core/store";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(CONTACT.site),
  title: "Purrfect Scents",
  description:
    "E-shop pentru lumânări parfumate, odorizante de dulap, wax melts și colecții personalizate realizate manual în România.",
  openGraph: {
    title: "Purrfect Scents",
    description:
      "Handmade în România, ceară naturală și colecții cu suflet pentru case, cadouri și evenimente.",
    url: CONTACT.site,
    siteName: "Purrfect Scents",
    locale: "ro_RO",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro">
      <body>
        <StoreProvider>
          <AppFrame>{children}</AppFrame>
        </StoreProvider>
      </body>
    </html>
  );
}
