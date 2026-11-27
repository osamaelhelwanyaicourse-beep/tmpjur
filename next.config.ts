import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel يدير output تلقائيًا - لا حاجة لـ standalone
  // output: "standalone",
  reactStrictMode: false,
  // دعم النطاقات الفرعية للمعاينة
  allowedDevOrigins: ["*.space-z.ai", "*.vercel.app"],
  // إعدادات الأمان
  poweredByHeader: false,
  // ضغط الاستجابات
  compress: true,
  // إعداد الصور
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
