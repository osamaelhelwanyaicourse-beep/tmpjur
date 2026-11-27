#!/usr/bin/env bash
# ====================================
# سكريبت الرفع على GitHub - قمة المدرب
# Push to GitHub - Qimat Al-Mudarib
# ====================================

echo "📤 رفع قمة المدرب على GitHub"
echo "================================"

# التحقق من git
if ! command -v git &> /dev/null; then
    echo "❌ git غير مثبت"
    exit 1
fi

# تهيئة git إن لم تكن مهيأة
if [ ! -d .git ]; then
    echo "📦 تهيئة git..."
    git init
    git branch -M main
fi

# إضافة الكود
echo ""
echo "➕ إضافة الملفات..."
git add .

# أول commit
echo "💾 عمل commit..."
read -p "اكتب رسالة الـ commit (أو اضغط Enter لرسالة افتراضية): " msg
msg=${msg:-"🏔️ Initial commit: قمة المدرب - نظام تلعيب TOT كامل"}

git commit -m "$msg" 2>/dev/null || echo "ℹ️  لا توجد تغييرات جديدة"

# طلب رابط المستودع
echo ""
echo "🔗 اكتب رابط مستودع GitHub (مثل: https://github.com/USERNAME/qimat-al-mudarib.git)"
read -p "أو اضغط Enter لتخطي هذه الخطوة: " repo_url

if [ -n "$repo_url" ]; then
    # إضافة remote
    if git remote get-url origin &>/dev/null; then
        git remote set-url origin "$repo_url"
    else
        git remote add origin "$repo_url"
    fi
    
    echo ""
    echo "🚀 رفع الكود..."
    git push -u origin main
    
    echo ""
    echo "✅ تم الرفع بنجاح!"
    echo "   رابط المستودع: $repo_url"
else
    echo ""
    echo "ℹ️  لرفع الكود يدويًا:"
    echo "   git remote add origin https://github.com/USERNAME/qimat-al-mudarib.git"
    echo "   git push -u origin main"
fi
