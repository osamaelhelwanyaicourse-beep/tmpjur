import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "قمة المدرب - رحلة المدرب TOT",
  description: "لعبة استراتيجية تفاعلية لبرنامج رحلة المدرب - من متدرب مبتدئ إلى مدرب أسطورة",
  keywords: ["قمة المدرب", "TOT", "تدريب المدربين", "تلعيب", "gamification"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "oklch(0.20 0.022 75)",
              color: "oklch(0.96 0.012 80)",
              border: "1px solid oklch(0.78 0.16 75 / 0.3)",
              direction: "rtl",
              fontFamily: "Cairo, Tajawal, sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
