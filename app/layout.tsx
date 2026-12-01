import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"

import "./fonts.css"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
})

const TITLE = "s7ui · Apple System 7-style components for shadcn/ui"
const DESCRIPTION =
  "A shadcn/ui registry that recreates Apple's System 7, the classic Mac OS desktop of 1991, for React and Tailwind: windows, menus, file browser views, desk accessories, control panels and more. Original 1-bit pixel art and fonts, accessible, copy-paste."

export const metadata: Metadata = {
  metadataBase: new URL("https://s7ui.nijland.cc"),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Apple System 7",
    "System 7 UI",
    "classic Mac OS",
    "Macintosh",
    "shadcn",
    "shadcn registry",
    "React components",
    "Tailwind CSS",
    "retro UI",
    "1-bit",
    "pixel art",
  ],
  authors: [{ name: "Niek Nijland", url: "https://nijland.cc" }],
  openGraph: {
    type: "website",
    url: "/",
    siteName: "s7ui",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      { url: "/og.png", width: 2880, height: 1720, alt: "s7ui: an Apple System 7-style desktop built with React" },
    ],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.png"] },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} h-full [--s7-sheet-top:calc(var(--s7-menubar-height)+1px)]`}
    >
      <head>
        <link rel="preload" href="/fonts/s7-chrome.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/s7-text.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
