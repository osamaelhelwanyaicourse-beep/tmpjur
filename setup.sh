#!/usr/bin/env bash
# ====================================
# سكريبت إعداد سريع - قمة المدرب
# Quick Setup Script - Qimat Al-Mudarib
# ====================================
set -e

echo "🏔️  إعداد مشروع قمة المدرب"
echo "================================"

# التحقق من Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js غير مثبت. يرجى تثبيت Node.js 18+ من https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ يحتاج Node.js 18+. الإصدار الحالي: $(node -v)"
    exit 1
fi
echo "✓ Node.js $(node -v)"

# تثبيت الاعتماديات
echo ""
echo "📦 تثبيت الاعتماديات..."
npm install

# إعداد البيئة
echo ""
echo "⚙️  إعداد متغيرات البيئة..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✓ تم إنشاء .env من .env.example"
else
    echo "✓ .env موجود بالفعل"
fi

# إعداد قاعدة البيانات
echo ""
echo "🗄️  إعداد قاعدة البيانات (SQLite للتطوير)..."
npx prisma generate
npx prisma db push --accept-data-loss

echo ""
echo "✅ تم الإعداد بنجاح!"
echo ""
echo "🚀 لتشغيل المشروع:"
echo "   npm run dev"
echo ""
echo "📱 ثم افتح: http://localhost:3000"
echo ""
echo "📚 لمعرفة المزيد، راجع README.md"
