import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nibpop · 素材库",
  description: "Nibpop 原创影音、动效和图形素材库",
  icons: { icon: "/brand/nibpop-icon.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try {const t=localStorage.getItem("nibpop-theme"); if(t==="dark"||t==="light") document.documentElement.dataset.theme=t} catch {}',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
