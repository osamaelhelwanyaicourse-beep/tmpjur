/**
 * سكريبت تهيئة قاعدة البيانات (Seed)
 * يشغّل تلقائيًا عند أول تسجيل، لكن يمكن تشغيله يدويًا:
 *   npm run db:seed
 */
import { db } from "./db";
import {
  BADGES,
  TEAMS,
  SURPRISE_CARDS,
  SESSIONS,
} from "./game-config";

async function seedGame() {
  console.log("🌱 بدء تهيئة قاعدة البيانات...");

  // 1) الفرق
  console.log("  ✓ إنشاء الفرق...");
  for (const t of TEAMS) {
    const exists = await db.team.findFirst({ where: { name: t.name } });
    if (!exists) {
      await db.team.create({
        data: { name: t.name, icon: t.icon, color: t.color },
      });
    }
  }

  // 2) الشارات
  console.log("  ✓ إنشاء الشارات...");
  for (const b of BADGES) {
    const exists = await db.badge.findUnique({ where: { code: b.code } });
    if (!exists) {
      await db.badge.create({
        data: {
          code: b.code,
          name: b.name,
          description: b.description,
          type: b.type,
          icon: b.icon,
          points: b.points,
          campId: b.campId ?? null,
        },
      });
    }
  }

  // 3) بطاقات المفاجآت
  console.log("  ✓ إنشاء بطاقات المفاجآت...");
  for (const c of SURPRISE_CARDS) {
    const exists = await db.surpriseCard.findUnique({ where: { code: c.code } });
    if (!exists) {
      await db.surpriseCard.create({
        data: {
          code: c.code,
          name: c.name,
          description: c.description,
          type: c.type,
          value: c.value,
          icon: c.icon,
          rarity: c.rarity,
        },
      });
    }
  }

  // 4) المحتوى التعليمي للجلسات
  console.log("  ✓ إنشاء المحتوى التعليمي...");
  for (const s of SESSIONS) {
    const existing = await db.sessionContent.findFirst({
      where: { sessionId: s.id, title: s.title },
    });
    if (!existing) {
      if (s.templates && s.templates.length > 0) {
        await db.sessionContent.create({
          data: {
            sessionId: s.id,
            campId: s.campId,
            title: `قالب: ${s.templates[0]}`,
            description: `قالب جاهز للاستخدام في ${s.title}`,
            type: "template",
            content: `# ${s.templates[0]}\n\nاستخدم هذا القالب في ${s.title}.`,
            isExclusive: false,
          },
        });
      }
      if (s.references && s.references.length > 0) {
        await db.sessionContent.create({
          data: {
            sessionId: s.id,
            campId: s.campId,
            title: `مرجع: ${s.references[0]}`,
            description: `مرجع مفيد لـ ${s.title}`,
            type: "reference",
            content: s.references[0],
            isExclusive: false,
          },
        });
      }
      if (s.tools && s.tools.length > 0) {
        await db.sessionContent.create({
          data: {
            sessionId: s.id,
            campId: s.campId,
            title: `أداة: ${s.tools[0]}`,
            description: `أداة تفاعلية موصى بها في ${s.title}`,
            type: "tool",
            content: s.tools[0],
            isExclusive: false,
          },
        });
      }
    }
  }

  // 5) تحديات البوابات
  console.log("  ✓ إنشاء تحديات البوابات...");
  const gateChallenges = [
    { campId: 1, type: "question", question: "ما عدد عناصر Persona الجيدة؟", options: JSON.stringify(["اسم وعمر فقط", "اسم، عمر، وظيفة، تحديات، أهداف، صورة", "اسم وتعليبのみ", "وصف عام للفئة"]), correctAnswer: "اسم، عمر، وظيفة، تحديات، أهداف، صورة", explanation: "Persona الجيدة تحتوي على هذه العناصر الستة.", points: 10, order: 1 },
    { campId: 1, type: "question", question: "ما الذي يجب أن تتضمنه بطاقة الحقيبة؟", options: JSON.stringify(["عنوان الحقيبة وفئتها وعددها", "اسم المدرب فقط", "قائمة الحضور", "الجدول الزمني الكامل"]), correctAnswer: "عنوان الحقيبة وفئتها وعددها", explanation: "بطاقة الحقيبة تُعرّف بالحقيبة وفئتها.", points: 10, order: 2 },
    { campId: 2, type: "question", question: "ماذا تعني SMART في صياغة الأهداف؟", options: JSON.stringify(["Specific, Measurable, Achievable, Relevant, Time-bound", "Simple, Modern, Active, Real, True", "Smart Method Only", "نظام ذكي"]), correctAnswer: "Specific, Measurable, Achievable, Relevant, Time-bound", explanation: "SMART معيار لصياغة الأهداف بوضوح.", points: 10, order: 1 },
    { campId: 2, type: "question", question: "مكونات ABCD في صياغة الهدف؟", options: JSON.stringify(["Audience, Behavior, Condition, Degree", "Apple, Banana, Cherry, Date", "Always Be Closing Deals", "Action, Build, Create, Deliver"]), correctAnswer: "Audience, Behavior, Condition, Degree", explanation: "ABCD: الجمهور، السلوك، الشرط، الدرجة.", points: 10, order: 2 },
    { campId: 3, type: "question", question: "ما هو نموذج SBI؟", options: JSON.stringify(["Situation, Behavior, Impact", "Super Basic Instructions", "Standard Business Index", "Sales Boosting Initiative"]), correctAnswer: "Situation, Behavior, Impact", explanation: "SBI: الموقف، السلوك، الأثر — لنقد فعال.", points: 10, order: 1 },
    { campId: 3, type: "question", question: "ما الفرق بين السؤال المغلق والمفتوح؟", options: JSON.stringify(["المغلق له إجابة محددة، المفتوح يسمح بالتفصيل", "لا فرق", "المغلق أفضل دائمًا", "المفتوح أصعب"]), correctAnswer: "المغلق له إجابة محددة، المفتوح يسمح بالتفصيل", explanation: "لكل نوع استخدامه في التدريب.", points: 10, order: 2 },
    { campId: 4, type: "question", question: "ما عدد الشرائح الموصى به للوحدة الواحدة؟", options: JSON.stringify(["8 شرائح", "20 شريحة", "شريحة واحدة", "أكثر من 50"]), correctAnswer: "8 شرائح", explanation: "8 شرائح هو الرقم الأمثل للتركيز.", points: 10, order: 1 },
    { campId: 4, type: "question", question: "ما مبادئ Mayer للتصميم التعليمي؟", options: JSON.stringify(["ترابط الوسائط، الإشارات، التكرار، التنوع", "الألوان الزاهية فقط", "النصوص الكثيرة", "الصور العشوائية"]), correctAnswer: "ترابط الوسائط، الإشارات، التكرار، التنوع", explanation: "مبادئ Mayer توجه التصميم التعليمي الفعّال.", points: 10, order: 2 },
    { campId: 5, type: "question", question: "ما هو التدريب الهجين؟", options: JSON.stringify(["مزج الحضوري والرقمي", "تدريب أونلاين فقط", "تدريب حضوري فقط", "تدريب ذاتي فقط"]), correctAnswer: "مزج الحضوري والرقمي", explanation: "التعلم الهجين يدمج بين الحضوري والرقمي.", points: 10, order: 1 },
    { campId: 5, type: "question", question: "كيف تتحقق من مخرجات الذكاء الاصطناعي؟", options: JSON.stringify(["بمراجعة المصادر والتحقق من الحقائق", "بالقبول كما هو", "بالتجاهل", "بإعادة الطلب فقط"]), correctAnswer: "بمراجعة المصادر والتحقق من الحقائق", explanation: "التحقق ضروري لأن الذكاء الاصطناعي قد يخطئ.", points: 10, order: 2 },
    { campId: 6, type: "question", question: "ما هي مستويات كيركباتريك للتقييم؟", options: JSON.stringify(["رد الفعل، التعلّم، السلوك، النتائج", "حضور، نقاط، شهادة، توظيف", "بداية، وسط، نهاية", "تقييم 1، 2، 3، 4"]), correctAnswer: "رد الفعل، التعلّم، السلوك، النتائج", explanation: "نموذج كيركباتريك يقيس 4 مستويات: Reaction, Learning, Behavior, Results.", points: 10, order: 1 },
    { campId: 6, type: "question", question: "ما مدة عرض الحقيبة في معرض القمة؟", options: JSON.stringify(["8 دقائق", "30 دقيقة", "ساعة كاملة", "5 دقائق فقط"]), correctAnswer: "8 دقائق", explanation: "مدة العرض المحددة في القمة 8 دقائق.", points: 10, order: 2 },
  ];

  for (const gc of gateChallenges) {
    const existing = await db.gateChallenge.findFirst({
      where: { campId: gc.campId, question: gc.question },
    });
    if (!existing) {
      await db.gateChallenge.create({ data: gc as any });
    }
  }

  console.log("✅ تمت تهيئة قاعدة البيانات بنجاح!");
  console.log(`   - ${TEAMS.length} فريق`);
  console.log(`   - ${BADGES.length} شارة`);
  console.log(`   - ${SURPRISE_CARDS.length} بطاقة مفاجأة`);
  console.log(`   - ${SESSIONS.length} جلسة بمحتواها`);
  console.log(`   - ${gateChallenges.length} تحدّي بوابة`);
}

seedGame()
  .catch((e) => {
    console.error("❌ خطأ في التهيئة:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
