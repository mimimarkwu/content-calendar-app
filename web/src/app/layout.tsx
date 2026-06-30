import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Desk · Content Calendar",
  description: "Plan posts, track production, and prioritize by urgency.",
};

// Apply the saved palette before paint to avoid a flash. Static, developer-authored string.
const themeScript = `(function(){try{var t=localStorage.getItem('cc-theme')||'viridian';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="viridian" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
