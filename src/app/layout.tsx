import "@fontsource/mukta/400.css";
import "@fontsource/mukta/500.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/tiro-devanagari-marathi/400.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { I18nProvider } from "@/components/I18nProvider";
import { getMessages } from "@/i18n";
import { getLang } from "@/server/i18n";

export const metadata: Metadata = {
  title: "Management Master",
  description: "A simple helper for household work",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2F4A3A",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className="min-h-dvh">
        <I18nProvider lang={lang} messages={getMessages(lang)}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
