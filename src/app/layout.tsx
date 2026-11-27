import type { Metadata } from "next";
import Script from "next/script";
import { Great_Vibes, Montserrat, Playfair_Display } from "next/font/google";
import { DEFAULT_THEME, THEME_STORAGE_KEY, themes } from "@/config/themes";
import MotionRoot from "@/components/shared/MotionRoot";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import "./globals.css";

const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var ids=${JSON.stringify(themes.map((theme) => theme.id))};document.documentElement.dataset.theme=ids.indexOf(t)>=0?t:${JSON.stringify(DEFAULT_THEME)};}catch(e){document.documentElement.dataset.theme=${JSON.stringify(DEFAULT_THEME)};}`;

const script = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
});
const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});
const sans = Montserrat({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Patio de Juegos 💖",
  description:
    "Juegos, sorpresas y cartas de invitación para fechas especiales.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <body
        className={`${script.variable} ${serif.variable} ${sans.variable} antialiased`}
      >
        <Script id="patio-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <ThemeProvider>
          <MotionRoot>{children}</MotionRoot>
          <ThemeSwitcher />
        </ThemeProvider>
      </body>
    </html>
  );
}
