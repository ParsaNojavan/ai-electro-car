import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vazirmatn",
});

export const metadata: Metadata = {
  title: "EV Routing AI | مسیریابی هوشمند خودروی برقی",
  description:
    "شبیه‌ساز و تحلیلگر ۷ الگوریتم جستجوی ناآگاهانه و آگاهانه روی نقشه شهری با مدیریت شارژ باتری",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" className="dark" suppressHydrationWarning>
      <body
        className={`${vazirmatn.className} bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 antialiased transition-colors duration-200 selection:bg-emerald-500/30`}
      >
        {children}
      </body>
    </html>
  );
}