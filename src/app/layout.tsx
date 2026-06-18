import type { Metadata, Viewport } from "next";
import { Inter, Sora, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { LanguageProvider } from "@/i18n/context";
import { ThemeProvider } from './ThemeProvider';
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const sora = Sora({ 
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const viewport: Viewport = {
  themeColor: "#1a1a2e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_TITLE || "Claw Virtual Office",
  description: process.env.NEXT_PUBLIC_AGENT_DESCRIPTION || "Your AI co-pilot, powered by OpenClaw",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Read preferences from cookies for server-side rendering (prevents flash)
  const cookieStore = await cookies();
  const themePref = cookieStore.get('feicontrol-theme')?.value;
  const langPref = cookieStore.get('feicontrol-language')?.value;
  const stylePref = cookieStore.get('feicontrol-office-style')?.value;

  // Resolve language
  const serverLang = (langPref === 'zh' ? 'zh-CN' : 'en');

  // For 'system' preference, don't set data-theme server-side — let the
  // inline script be the single source of truth so the visibility:hidden
  // CSS trick can prevent a flash of the wrong theme.
  const isExplicitTheme = themePref === 'light' || themePref === 'dark';
  const htmlAttrs: Record<string, string> = {
    lang: serverLang,
  };
  if (isExplicitTheme) {
    htmlAttrs['data-theme'] = themePref!;
  }
  // Set office style for SSR (prevents flash of wrong style)
  if (stylePref === 'modern' || stylePref === 'trendy' || stylePref === 'business') {
    htmlAttrs['data-style'] = stylePref;
  }

  const themeScript = `
    (function() {
      try {
        var stored = localStorage.getItem('feicontrol-theme');
        var theme;
        if (stored === 'light' || stored === 'dark') {
          theme = stored;
        } else {
          theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
        }
        document.documentElement.setAttribute('data-theme', theme);
        var style = localStorage.getItem('feicontrol-office-style');
        if (style === 'modern' || style === 'trendy' || style === 'business') {
          document.documentElement.setAttribute('data-style', style);
        }
        var lang = localStorage.getItem('feicontrol-language') || 'en';
        document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
      } catch(e) {}
    })();
  `.replace(/\s+/g, ' ');

  return (
    <html {...htmlAttrs} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <style dangerouslySetInnerHTML={{ __html: 'html:not([data-theme]) body{visibility:hidden}' }} />
      </head>
      <body
        className={`${inter.variable} ${sora.variable} ${jetbrainsMono.variable} font-sans`}
        style={{
          backgroundColor: 'var(--background)',
          color: 'var(--foreground)',
          fontFamily: 'var(--font-body)'
        }}
      >
        <ThemeProvider><LanguageProvider>{children}</LanguageProvider></ThemeProvider>
      </body>
    </html>
  );
}
