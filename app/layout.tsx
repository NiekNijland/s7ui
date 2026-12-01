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

export const metadata: Metadata = {
  title: "s7ui · classic desktop components for shadcn/ui",
  description:
    "1-bit components in the style of System 7 for shadcn/ui: windows, menus, file browser views, desk accessories. Original pixel art, accessible, copy-paste.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} h-full`}>
      <head>
        <link rel="preload" href="/fonts/s7-chrome.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/s7-text.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
