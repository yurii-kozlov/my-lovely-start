import type { Metadata, Viewport } from "next";
import { Marck_Script, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const marck = Marck_Script({
  variable: "--font-marck",
  weight: "400",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "My lovely star",
  description: "Зоряне небо",
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: "Сузір'я",
    statusBarStyle: "black-translucent",
  },
  icons: { icon: "/icons/192" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B1026",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={`${nunito.variable} ${marck.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
