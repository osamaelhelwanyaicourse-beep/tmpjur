# 🚀 دليل البدء السريع — قمة المدرب

<div dir="rtl">

## 1️⃣ التثبيت السريع (3 خطوات)

```bash
# فك ضغط المشروع
unzip qimat-al-mudarib.zip
cd qimat-al-mudarib

# إعداد تلقائي (يشتغل بـ SQLite محليًا)
./setup.sh

# تشغيل المشروع
npm run dev
```

افتح المتصفح: **http://localhost:3000**

---

## 2️⃣ الحسابات الاختبارية

سجّل حسابات جديدة عبر صفحة التسجيل، أو استخدم هذه الجاهزة:

| الدور | البريد | كلمة المرور | الوصف |
|------|--------|------------|------|
| 🧗 متدرب | sara@test.com | 123456 | متسلق |
| 🎓 مدرب | trainer@test.com | 123456 | تحكم كامل |
| 📋 منسّق | coord@test.com | 123456 | إدارة |

---

## 3️⃣ النشر على Vercel (5 دقائق)

### أ) إنشاء قاعدة PostgreSQL مجانية
1. اذهب إلى [neon.tech](https://neon.tech) وسجّل حسابًا
2. أنشئ مشروعًا جديدًا
3. انسخ `Connection string`

### ب) رفع الكود على GitHub
```bash
./push-github.sh
```

### ج) النشر على Vercel
1. اذهب إلى [vercel.com](https://vercel.com)
2. اضغط «Add New Project»
3. اختر مستودع GitHub
4. في Environment Variables، أضف:
   - `DATABASE_URL` = رابط PostgreSQL من Neon
5. استبدل `prisma/schema.prisma` بـ `prisma/schema.postgresql.prisma`
6. اضغط «Deploy» ✅

أو استخدم السكريبت:
```bash
./deploy-vercel.sh
```

---

## 4️⃣ الأوامر المفيدة

```bash
npm run dev          # تشغيل التطوير
npm run build        # بناء للإنتاج
npm run lint         # فحص الكود
npm run db:push      # تحديث قاعدة البيانات
npm run db:generate  # توليد Prisma Client
npm run db:seed      # تهيئة البيانات الأولية
```

---

## 5️⃣ هيكل المشروع

```
qimat-al-mudarib/
├── src/
│   ├── app/api/        # 35 API route
│   ├── components/     # 91 مكون React
│   └── lib/            # المنطق والإعدادات
├── prisma/             # مخطط قاعدة البيانات
├── public/             # الملفات الثابتة
├── README.md           # التوثيق الكامل
├── setup.sh            # إعداد سريع
└── package.json
```

---

## ❓ مشاكل شائعة

### المشكلة: `prisma generate` فشل
**الحل**: احذف `node_modules` وأعد التثبيت
```bash
rm -rf node_modules && npm install && npx prisma generate
```

### المشكلة: `Module not found`
**الحل**: تأكد من تشغيل `npm install` أولًا

### المشكلة: قاعدة البيانات لا تعمل
**الحل**: تأكد من ملف `.env`
```bash
cat .env  # يجب أن يحتوي DATABASE_URL
```

---

📚 **للتوثيق الكامل**: راجع [README.md](README.md)

</div>
