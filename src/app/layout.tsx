import type { Metadata } from "next";
import {
  Barlow_Condensed,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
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

export const metadata: Metadata = {
  title: "S.Paulo Construtora | Engenharia & Construção em Teresina - PI",
  description:
    "+15 anos construindo sonhos com segurança em Teresina - PI e região. Projetos arquitetônicos e estruturais, construção residencial, administração de obras e financiamento Caixa (terreno + construção).",
  openGraph: {
    title: "S.Paulo Construtora | Teresina - PI",
    description:
      "Do projeto 3D à entrega das chaves. Conheça nossas maquetes interativas e solicite seu orçamento on-line.",
    locale: "pt_BR",
    type: "website",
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
        {children}
      </body>
    </html>
  );
}
