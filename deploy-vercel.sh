#!/usr/bin/env bash
# ====================================
# سكريبت النشر على Vercel - قمة المدرب
# Deploy to Vercel - Qimat Al-Mudarib
# ====================================
set -e

echo "🚀 نشر قمة المدرب على Vercel"
echo "================================"

# التحقق من Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "📦 تثبيت Vercel CLI..."
    npm install -g vercel
fi

# التحقق من DATABASE_URL
if [ ! -f .env ]; then
    echo "❌ ملف .env غير موجود. شغّل setup.sh أولاً"
    exit 1
fi

# استبدال SQLite بـ PostgreSQL للنشر
echo ""
echo "📝 تبديل قاعدة البيانات إلى PostgreSQL..."
cp prisma/schema.prisma prisma/schema.sqlite.backup.prisma
cp prisma/schema.postgresql.prisma prisma/schema.prisma

echo "⚠️  تأكد من ضبط DATABASE_URL في Vercel بقاعدة PostgreSQL من Neon أو Supabase"
echo ""
echo "رابط إنشاء قاعدة PostgreSQL مجانية:"
echo "  - Neon:    https://neon.tech"
echo "  - Supabase: https://supabase.com"
echo ""

# النشر
echo "🔄 بدء النشر..."
vercel --prod

# استعادة SQLite للتطوير المحلي
echo ""
echo "🔙 استعادة SQLite للتطوير المحلي..."
cp prisma/schema.sqlite.backup.prisma prisma/schema.prisma
rm prisma/schema.sqlite.backup.prisma

echo ""
echo "✅ تم النشر! اذهب إلى لوحة تحكم Vercel لإضافة DATABASE_URL"
echo "   https://vercel.com/dashboard"
