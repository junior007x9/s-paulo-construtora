import type { Metadata } from "next";
import {
  Barlow_Condensed,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { StructuredData } from "@/components/StructuredData";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://spauloconstrutora.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "S.Paulo Construtora | Engenharia & Construção em Teresina - PI",
  description:
    "+15 anos construindo sonhos com segurança em Teresina - PI e região. Padrões Ouro, Confort e Diamante, maquetes 3D interativas, panorama de ambientes e financiamento Caixa (terreno + construção).",
  keywords: [
    "construtora em Teresina",
    "construção financiada Caixa Teresina",
    "terreno e construção Caixa Piauí",
    "S.Paulo Construtora",
    "casa Terras Alphaville Teresina",
    "engenheiro civil Teresina",
    "projeto arquitetônico e estrutural Teresina",
  ],
  openGraph: {
    title: "S.Paulo Construtora | Construindo Sonhos com Segurança",
    description:
      "Do projeto 3D à entrega das chaves em Teresina - PI. Explore o Panorama Interativo, Maquete 3D e simule seu financiamento Caixa.",
    url: SITE_URL,
    siteName: "S.Paulo Construtora",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "S.Paulo Construtora | Engenharia & Construção em Teresina - PI",
    description:
      "Padrões Ouro, Confort e Diamante com acompanhamento técnico e financiamento Caixa em Teresina - PI.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} ${barlowCondensed.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#07162e] text-[#172030] antialiased selection:bg-[#10438f] selection:text-white">
        <StructuredData />
        {children}
      </body>
    </html>
  );
}
