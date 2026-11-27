// إعدادات اللعبة "قمة المدرب" - Game Configuration (المحدّث)

// ====== الأدوار ======
export type UserRole = "trainee" | "trainer" | "coordinator";

export const ROLE_LABELS: Record<UserRole, string> = {
  trainee: "متدرب",
  trainer: "مدرب",
  coordinator: "منسّق",
};

export const ROLE_ICONS: Record<UserRole, string> = {
  trainee: "🧗",
  trainer: "🎓",
  coordinator: "📋",
};

// ====== خريطة المعسكرات ======
export interface Camp {
  id: number;
  name: string;
  subtitle: string;
  sessions: number[];
  minXP: number;
  maxXP: number;
  projectOutput: string;
  gateName: string;
  gateChallenge: string;
  gatePassScore: number;
  color: string;
  icon: string;
  altitude: number;
}

export const CAMPS: Camp[] = [
  {
    id: 1,
    name: "معسكر القاعدة",
    subtitle: "اعرف نفسك وفئتك",
    sessions: [1, 2],
    minXP: 210,
    maxXP: 300,
    projectOutput: "بطاقة الحقيبة + ملف الفئة",
    gateName: "بوابة الهوية",
    gateChallenge: "عرض 3 دقائق لفكرة الحقيبة وفئتها أمام الزملاء بقائمة معايير",
    gatePassScore: 70,
    color: "amber",
    icon: "🥾",
    altitude: 10,
  },
  {
    id: 2,
    name: "معسكر الانطلاق",
    subtitle: "الافتتاحية والأهداف",
    sessions: [3, 4, 5],
    minXP: 315,
    maxXP: 450,
    projectOutput: "سيناريو الافتتاحية + Personas + أهداف الحقيبة",
    gateName: "بوابة البوصلة",
    gateChallenge: "افتتاحية 5 دقائق + 5 أهداف مصاغة بـ SMART وABCD ومصفوفة المواءمة",
    gatePassScore: 70,
    color: "orange",
    icon: "🧭",
    altitude: 25,
  },
  {
    id: 3,
    name: "معسكر الأدوات",
    subtitle: "الأسلوب والتواصل",
    sessions: [6, 7],
    minXP: 210,
    maxXP: 300,
    projectOutput: "مصفوفة الأساليب + بنك الأسئلة وسيناريو المواقف",
    gateName: "بوابة اللغة",
    gateChallenge: "جلسة مصغرة 7 دقائق بأسلوب مختار مع تقديم تغذية راجعة SBI لزميل",
    gatePassScore: 70,
    color: "rose",
    icon: "🛠️",
    altitude: 42,
  },
  {
    id: 4,
    name: "معسكر المصنع",
    subtitle: "المحتوى والأنشطة",
    sessions: [8, 9],
    minXP: 210,
    maxXP: 300,
    projectOutput: "مسودة الحقيبة (دليل مدرب لوحدة + 8 شرائح) + 3 أنشطة",
    gateName: "بوابة المصنع",
    gateChallenge: "مراجعة أقران لمسودة الحقيبة بنموذج التقييم وتحقيق 70% فأكثر",
    gatePassScore: 70,
    color: "violet",
    icon: "🏭",
    altitude: 60,
  },
  {
    id: 5,
    name: "معسكر العالم الرقمي",
    subtitle: "الرقمنة والذكاء الاصطناعي",
    sessions: [10, 11, 12, 13],
    minXP: 420,
    maxXP: 600,
    projectOutput: "النسخة الهجينة + أدوات تفاعل + وحدة مصغرة + نسخة مطورة بالذكاء الاصطناعي",
    gateName: "بوابة الرقمي",
    gateChallenge: "جلسة رقمية 10 دقائق بأداة تفاعل حية، مع سجل تحقق من مخرجات الذكاء الاصطناعي",
    gatePassScore: 70,
    color: "cyan",
    icon: "🌐",
    altitude: 80,
  },
  {
    id: 6,
    name: "القمة",
    subtitle: "القياس والتخرج",
    sessions: [14],
    minXP: 105,
    maxXP: 150,
    projectOutput: "الحقيبة النهائية + منظومة التقييم",
    gateName: "بوابة القمة",
    gateChallenge: "معرض الحقائب (8 دقائق) أمام لجنة، والحصول على 35 من 50 فأكثر",
    gatePassScore: 70,
    color: "emerald",
    icon: "🏔️",
    altitude: 100,
  },
];

// ====== الجلسات (14 جلسة) ======
export interface SessionInfo {
  id: number;
  campId: number;
  title: string;
  topic: string;
  description?: string;
  objectives?: string[];
  templates?: string[];
  tools?: string[];
  references?: string[];
}

export const SESSIONS: SessionInfo[] = [
  {
    id: 1,
    campId: 1,
    title: "الجلسة 1: الانطلاق وبناء الفرق",
    topic: "تقديم البرنامج، تشكيل القبائل، تسليم بطاقة المتسلق",
    description: "تعريف المتدربين بالبرنامج ونظام التلعيب، تشكيل القبائل، توزيع بطاقات المتسلق.",
    objectives: [
      "فهم هيكل البرنامج ونظام التلعيب",
      "تشكيل فرق القبائل واختيار الاسم",
      "تسليم بطاقة المتسلق الأولى",
    ],
    templates: ["بطاقة المتسلق", "قائمة معايير فكرة الحقيبة"],
    tools: ["Miro - لوحة خريطة الجبل"],
    references: ["دليل المتدرب - الفصل الأول"],
  },
  {
    id: 2,
    campId: 1,
    title: "الجلسة 2: تحليل الفئة المستهدفة",
    topic: "بناء ملف الفئة وPersonas",
    description: "تحليل الفئة المستهدفة، بناء Personas، تحديد الاحتياجات التدريبية.",
    objectives: [
      "بناء 3 Personas للفئة المستهدفة",
      "تحديد الاحتياجات التدريبية لكل Persona",
      "إنشاء ملف الفئة الكامل",
    ],
    templates: ["قالب Personas", "جدول تحليل الاحتياجات"],
    tools: ["Canva - تصميم Personas"],
    references: ["مقال: كيف تبني Persona تدريبية فعالة"],
  },
  {
    id: 3,
    campId: 2,
    title: "الجلسة 3: الافتتاحية الجذابة",
    topic: "تصميم سيناريو الافتتاحية",
    description: "تصميم افتتاحية تجذب الانتباه وتبني الثقة وتثير الفضول.",
    objectives: [
      "تصميم سيناريو افتتاحية كامل",
      "اختيار نشاط كسر الجليد المناسب",
      "بناء عقد تعلم مع المتدربين",
    ],
    templates: ["قالب سيناريو الافتتاحية", "بنك أنشطة كسر الجليد"],
    tools: ["Mentimeter - تصويت حي"],
    references: ["كتاب: فن الافتتاحات القوية"],
  },
  {
    id: 4,
    campId: 2,
    title: "الجلسة 4: صياغة الأهداف",
    topic: "SMART و ABCD",
    description: "صياغة أهداف تدريبية واضحة وفق معايير SMART و ABCD.",
    objectives: [
      "صياغة 5 أهداف بمعايير SMART",
      "صياغة نفس الأهداف بصيغة ABCD",
      "تمييز الأهداف الضعيفة وإصلاحها",
    ],
    templates: ["قالب أهداف SMART", "قالب أهداف ABCD"],
    tools: ["Google Sheets - قائمة المعايير"],
    references: ["دليل صياغة الأهداف التدريبية"],
  },
  {
    id: 5,
    campId: 2,
    title: "الجلسة 5: مصفوفة المواءمة",
    topic: "ربط الأهداف بالأنشطة والتقييم",
    description: "بناء مصفوفة مواءمة تربط الأهداف بالأنشطة وأدوات التقييم.",
    objectives: [
      "بناء مصفوفة مواءمة كاملة",
      "ربط كل هدف بنشاط ومؤشر تقييم",
      "اكتشاف الفجوات في التصميم",
    ],
    templates: ["قالب مصفوفة المواءمة"],
    tools: ["Google Sheets - مصفوفة المواءمة"],
    references: ["نموذج المواءمة التدريبية"],
  },
  {
    id: 6,
    campId: 3,
    title: "الجلسة 6: أساليب التدريب",
    topic: "مصفوفة الأساليب واختيار الأنسب",
    description: "استكشاف أساليب التدريب المختلفة واختيار الأنسب لكل هدف.",
    objectives: [
      "بناء مصفوفة أساليب مكتملة",
      "اختيار الأسلوب الأنسب لكل هدف",
      "تبرير اختيارات الأسلوب",
    ],
    templates: ["مصفوفة أساليب التدريب"],
    tools: ["Kahoot - مسابقة الأساليب"],
    references: ["دليل أساليب التدريب الحديثة"],
  },
  {
    id: 7,
    campId: 3,
    title: "الجلسة 7: فنون التواصل",
    topic: "بنك الأسئلة وتغذية راجعة SBI",
    description: "بناء بنك أسئلة فعال، تقديم تغذية راجعة بمنهج SBI.",
    objectives: [
      "بناء بنك أسئلة (20 سؤالًا على الأقل)",
      "تقديم تغذية راجعة SBI لزميل",
      "تحليل نموذج تغذية راجعة فعّال",
    ],
    templates: ["قالب SBI", "بنك الأسئلة"],
    tools: ["Mentimeter - تغذية راجعة"],
    references: ["نموذج SBI للتغذية الراجعة"],
  },
  {
    id: 8,
    campId: 4,
    title: "الجلسة 8: بناء المحتوى",
    topic: "دليل المدرب والشرائح",
    description: "بناء دليل المدرب وتصميم الشرائح وفق مبادئ التصميم التعليمي.",
    objectives: [
      "بناء دليل مدرب لوحدة كاملة",
      "تصميم 8 شرائح على الأقل",
      "تطبيق مبادئ التصميم التعليمي",
    ],
    templates: ["قالب دليل المدرب", "قالب الشرائح"],
    tools: ["Canva - تصميم الشرائح", "PowerPoint"],
    references: ["مبادئ التصميم التعليمي - Mayer"],
  },
  {
    id: 9,
    campId: 4,
    title: "الجلسة 9: تصميم الأنشطة",
    topic: "أنشطة تفاعلية وتجارب تعلم",
    description: "تصميم أنشطة تفاعلية تخدم الأهداف وتناسب الفئة.",
    objectives: [
      "تصميم 3 أنشطة تفاعلية على الأقل",
      "ربط الأنشطة بالأهداف",
      "تجربة نشاط مع مجموعة",
    ],
    templates: ["قالب تصميم نشاط", "بنك الأنشطة"],
    tools: ["Miro - لوحة تصميم الأنشطة"],
    references: ["دليل تصميم الأنشطة التفاعلية"],
  },
  {
    id: 10,
    campId: 5,
    title: "الجلسة 10: الرحلة الهجينة",
    topic: "تصميم النسخة الهجينة",
    description: "تصميم تجربة تعلم هجينة بين الحضوري والرقمي.",
    objectives: [
      "تصميم نسخة هجينة للحقيبة",
      "توزيع الأنشطة بين الحضوري والرقمي",
      "اختيار أدوات التفاعل المناسبة",
    ],
    templates: ["قالب النسخة الهجينة"],
    tools: ["Zoom / Teams", "Miro"],
    references: ["دليل التدريب الهجين"],
  },
  {
    id: 11,
    campId: 5,
    title: "الجلسة 11: أدوات التفاعل",
    topic: "Mentimeter, Kahoot, Miro",
    description: "استخدام أدوات التفاعل الرقمية لتعزيز التعلّم.",
    objectives: [
      "إتقان 3 أدوات تفاعل",
      "تصميم نشاط بأداة تفاعل حية",
      "تقييم فعالية كل أداة",
    ],
    templates: ["دليل مقارنة الأدوات"],
    tools: ["Mentimeter", "Kahoot", "Miro", "Padlet"],
    references: ["دليل أدوات التفاعل الرقمي"],
  },
  {
    id: 12,
    campId: 5,
    title: "الجلسة 12: الذكاء الاصطناعي 1",
    topic: "توليد المحتوى بالذكاء الاصطناعي",
    description: "استخدام أدوات الذكاء الاصطناعي لتوليد محتوى تدريبي.",
    objectives: [
      "توليد محتوى تدريبي بالذكاء الاصطناعي",
      "تحقق من مخرجات الذكاء الاصطناعي",
      "بناء وحدة مصغرة بمساعدة الذكاء الاصطناعي",
    ],
    templates: ["دليل Prompt للتدريب", "سجل التحقق من مخرجات AI"],
    tools: ["ChatGPT", "Claude", "Gemini"],
    references: ["دليل الذكاء الاصطناعي للتدريب"],
  },
  {
    id: 13,
    campId: 5,
    title: "الجلسة 13: الذكاء الاصطناعي 2",
    topic: "تطوير الحقيبة بالذكاء الاصطناعي",
    description: "تطوير الحقيبة التدريبية باستخدام أدوات الذكاء الاصطناعي المتقدمة.",
    objectives: [
      "تطوير نسخة مطورة بالذكاء الاصطناعي",
      "دمج الذكاء الاصطناعي في الأنشطة",
      "تقييم أثر الذكاء الاصطناعي على الحقيبة",
    ],
    templates: ["قالب التطوير بالذكاء الاصطناعي"],
    tools: ["Midjourney - صور", "Synthesia - فيديو", "Notion AI"],
    references: ["أفضل ممارسات الذكاء الاصطناعي في التدريب"],
  },
  {
    id: 14,
    campId: 6,
    title: "الجلسة 14: معرض القمة",
    topic: "التقييم النهائي ومعرض الحقائب",
    description: "معرض الحقائب النهائية أمام لجنة، التقييم النهائي، التخرج.",
    objectives: [
      "عرض الحقيبة النهائية (8 دقائق)",
      "بناء منظومة تقييم متكاملة بالمستويات الثلاثة",
      "استلام شهادة التخرج",
    ],
    templates: ["نموذج تقييم الحقيبة النهائية", "قالب منظومة التقييم"],
    tools: ["Google Forms - تقييم اللجنة"],
    references: ["نموذج كيركباتريك للتقييم - 4 مستويات"],
  },
];

// ====== مصادر نقاط الجلسة ======
export const SESSION_XP_SOURCES = [
  { key: "attendance", label: "الحضور والالتزام بالوقت", max: 20, note: "10 للحضور و10 للوقت" },
  { key: "sessionTask", label: "مهمة الجلسة (تحدي القاعة)", max: 30, note: "تُقيَّم بقائمة معايير" },
  { key: "projectOutput", label: "مخرج المشروع", max: 50, note: "مقبول 25، جيد 40، ممتاز 50" },
  { key: "homework", label: "التكليف المنزلي", max: 30, note: "كامل في الموعد، نصفه إن تأخر" },
  { key: "journal", label: "دفتر المدرب", max: 10, note: "تأمل من 3 أسطر" },
  { key: "shadowFeedback", label: "التغذية الراجعة للمدرب الظل", max: 10, note: "بنموذج SBI" },
];

export const SESSION_MAX_XP = 150;
export const TOTAL_SESSIONS_XP = 2100;
export const TOTAL_GATE_XP = 800;
export const TOTAL_SIDE_XP = 400;
export const TOTAL_MAX_XP = 3300;

// ====== الرتب ======
export interface Rank {
  id: number;
  name: string;
  minXP: number;
  reward: string;
  icon: string;
}

export const RANKS: Rank[] = [
  { id: 1, name: "متسلق جديد", minXP: 0, reward: "بطاقة المتسلق الأولى", icon: "🧗" },
  { id: 2, name: "مستكشف", minXP: 300, reward: "فتح مكتبة القوالب الأساسية", icon: "🔭" },
  { id: 3, name: "صانع", minXP: 750, reward: "اختيار موعد المختبر مرة واحدة", icon: "🔨" },
  { id: 4, name: "مصمم", minXP: 1300, reward: "فتح قوالب التصميم المتقدمة", icon: "📐" },
  { id: 5, name: "مدرب واعد", minXP: 1900, reward: "دعوة لمراجعة حقيبة زميل بصفة محكّم", icon: "🌟" },
  { id: 6, name: "مدرب محترف", minXP: 2600, reward: "جلسة توجيه فردية مجانية", icon: "🎓" },
  { id: 7, name: "مدرب أسطورة", minXP: 3100, reward: "لقب الشرف ومكان في قاعة المشاهير", icon: "🏆" },
];

// ====== الشارات ======
export interface BadgeDef {
  code: string;
  name: string;
  description: string;
  type: "progress" | "skill" | "behavior" | "secret";
  icon: string;
  points: number;
  campId?: number;
}

export const BADGES: BadgeDef[] = [
  { code: "camp_1", name: "شارة القاعدة", description: "اجتياز بوابة معسكر القاعدة", type: "progress", icon: "🥾", points: 20, campId: 1 },
  { code: "camp_2", name: "شارة الانطلاق", description: "اجتياز بوابة معسكر الانطلاق", type: "progress", icon: "🧭", points: 20, campId: 2 },
  { code: "camp_3", name: "شارة الأدوات", description: "اجتياز بوابة معسكر الأدوات", type: "progress", icon: "🛠️", points: 20, campId: 3 },
  { code: "camp_4", name: "شارة المصنع", description: "اجتياز بوابة معسكر المصنع", type: "progress", icon: "🏭", points: 20, campId: 4 },
  { code: "camp_5", name: "شارة الرقمي", description: "اجتياز بوابة معسكر العالم الرقمي", type: "progress", icon: "🌐", points: 20, campId: 5 },
  { code: "camp_6", name: "شارة القمة", description: "اجتياز بوابة القمة والتخرج", type: "progress", icon: "🏔️", points: 20, campId: 6 },
  { code: "skill_opener", name: "شارة الافتتاح", description: "أعلى تقييم من الأقران في افتتاحية الجلسة 3 أو تقييم ممتاز", type: "skill", icon: "🎬", points: 30 },
  { code: "skill_goals", name: "شارة الأهداف", description: "5 أهداف تجتاز قائمة المعايير من أول محاولة (الجلسة 5)", type: "skill", icon: "🎯", points: 30 },
  { code: "skill_strategist", name: "شارة الاستراتيجي", description: "مصفوفة أساليب مكتملة ومبررة (الجلسة 6)", type: "skill", icon: "♟️", points: 30 },
  { code: "skill_communicator", name: "شارة المتواصل", description: "تغذية راجعة SBI ممتازة بتقييم المراقب (الجلسة 7)", type: "skill", icon: "💬", points: 30 },
  { code: "skill_content_maker", name: "شارة صانع المحتوى", description: "مسودة حقيبة مكتملة قبل الموعد (الجلسة 8)", type: "skill", icon: "📚", points: 30 },
  { code: "skill_serious_player", name: "شارة اللاعب الجاد", description: "نشاط صممه المتدرب اختاره الزملاء لتجربة المجموعة (الجلسة 9)", type: "skill", icon: "🎲", points: 30 },
  { code: "skill_digital", name: "شارة الرقمي", description: "اجتياز بوابة المعسكر الخامس من أول محاولة", type: "skill", icon: "⚡", points: 30 },
  { code: "skill_evaluator", name: "شارة المقيّم", description: "منظومة تقييم متكاملة بالمستويات الثلاثة (الجلسة 14)", type: "skill", icon: "📊", points: 30 },
  { code: "skill_executor", name: "شارة التنفيذ", description: "تنفيذ الحقيبة مع مجموعة حقيقية وتقرير الأثر خلال 30 يومًا", type: "skill", icon: "🚀", points: 50 },
  { code: "behavior_regular", name: "المواظب", description: "حضور كامل لخمس جلسات متتالية", type: "behavior", icon: "📅", points: 25 },
  { code: "behavior_little_teacher", name: "المعلم الصغير", description: "أعلى عدد من التغذيات الراجعة المفيدة لزملائه", type: "behavior", icon: "🧑‍🏫", points: 25 },
  { code: "behavior_team_maker", name: "صانع الفريق", description: "مساعدة ثلاثة زملاء مختلفين في مهام جانبية", type: "behavior", icon: "🤝", points: 25 },
  { code: "behavior_reflective", name: "المتأمل", description: "دفتر المدرب مكتمل في 14 جلسة", type: "behavior", icon: "📓", points: 25 },
  { code: "behavior_ideaman", name: "صاحب الفكرة", description: "فكرة نشاط تبنّاها المدرب وطبّقها على الدفعة كلها", type: "behavior", icon: "💡", points: 25 },
  { code: "secret_early_bird", name: "الطائر المبكر", description: "أول من يسلّم في الدفعة", type: "secret", icon: "🐦", points: 30 },
  { code: "secret_riser", name: "المتعثر الذي نهض", description: "اجتاز بوابته بعد التعزيز وبأعلى تحسن", type: "secret", icon: "🌅", points: 30 },
  { code: "secret_creative", name: "المبدع", description: "فكرة خارج المتوقع في حقيبته", type: "secret", icon: "🎨", points: 30 },
  { code: "secret_bold", name: "الجريء", description: "تطوّع لأول عرض في الدفعة", type: "secret", icon: "🔥", points: 30 },
];

// ====== الفرق ======
export interface TeamDef {
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const TEAMS: TeamDef[] = [
  { name: "النسور", icon: "🦅", color: "amber", description: "يرتفعون فوق القمم ببصيرة حادة" },
  { name: "الصقور", icon: "🦉", color: "rose", description: "سرعة وحضور في كل معسكر" },
  { name: "المنارة", icon: "🏮", color: "cyan", description: "يهتدي بهم المتأخرون في الطريق" },
  { name: "الشعلة", icon: "🔥", color: "orange", description: "طاقة لا تنطفئ حتى القمة" },
];

// ====== المهام الجانبية ======
export interface SideTaskDef {
  code: string;
  name: string;
  description: string;
  points: number;
}

export const SIDE_TASKS: SideTaskDef[] = [
  { code: "real_example", name: "مثال حقيقي", description: "أحضر مثالًا حقيقيًا من عملك يخدم موضوع الجلسة", points: 10 },
  { code: "shared_resource", name: "شارك مصدرًا", description: "شارك مصدرًا مفيدًا مع الدفعة وقيّمه", points: 10 },
  { code: "help_peer", name: "ساعد زميلًا", description: "ساعد زميلًا في مشكلة تقنية أو تصميمية", points: 15 },
  { code: "test_activity", name: "جرّب نشاطك", description: "جرّب نشاطًا من حقيبتك على شخص حقيقي وأرسل ملاحظاته", points: 20 },
  { code: "weekly_challenge", name: "تحدّي الأسبوع", description: "حلّ تحدي الأسبوع الذي يعلنه المدرب", points: 25 },
];

// ====== متجر العملات ======
export interface ShopItemDef {
  code: string;
  name: string;
  description: string;
  price: number;
  icon: string;
}

export const SHOP_ITEMS: ShopItemDef[] = [
  { code: "schedule_lab", name: "اختيار موعد المختبر", description: "اختيار موعد عرض مختبر الخمس دقائق", price: 20, icon: "⏰" },
  { code: "choose_partner", name: "اختيار شريك", description: "اختيار شريك لمهمة فريق", price: 25, icon: "👥" },
  { code: "extra_joker", name: "جوكر تمديد إضافي", description: "تمديد إضافي 24 ساعة لمهمة", price: 30, icon: "🃏" },
  { code: "templates_pack", name: "حزمة قوالب حصرية", description: "حزمة قوالب تصميم حصرية", price: 40, icon: "📦" },
  { code: "consultation", name: "جلسة استشارة فردية", description: "15 دقيقة استشارة فردية مع المدرب", price: 60, icon: "🎙️" },
];

// ====== بطاقات المفاجآت ======
export interface SurpriseCardDef {
  code: string;
  name: string;
  description: string;
  type: "points" | "template" | "title" | "joker" | "coin";
  value: number;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export const SURPRISE_CARDS: SurpriseCardDef[] = [
  // شائعة
  { code: "card_points_25", name: "مكافأة نقاط", description: "+25 نقطة خبرة فورية", type: "points", value: 25, icon: "✨", rarity: "common" },
  { code: "card_coins_5", name: "عملات إضافية", description: "+5 عملات خبرة", type: "coin", value: 5, icon: "🪙", rarity: "common" },
  { code: "card_template", name: "قالب حصري", description: "قالب تصميم حصري لم تتوفر بعد", type: "template", value: 1, icon: "📐", rarity: "common" },
  // نادرة
  { code: "card_points_50", name: "مكافأة كبيرة", description: "+50 نقطة خبرة", type: "points", value: 50, icon: "💫", rarity: "rare" },
  { code: "card_joker", name: "جوكر إضافي", description: "جوكر إضافي للاستخدام في مهمة", type: "joker", value: 1, icon: "🃏", rarity: "rare" },
  { code: "card_title_visionary", name: "لقب صاحب الرؤية", description: "لقب مؤقت: صاحب الرؤية", type: "title", value: 1, icon: "👑", rarity: "rare" },
  // ملحمية
  { code: "card_points_100", name: "كنز النقاط", description: "+100 نقطة خبرة", type: "points", value: 100, icon: "🌟", rarity: "epic" },
  { code: "card_coins_30", name: "كنز العملات", description: "+30 عملة خبرة", type: "coin", value: 30, icon: "💎", rarity: "epic" },
  // أسطورية
  { code: "card_legendary_pack", name: "الحزمة الأسطورية", description: "حزمة قوالب + 100 نقطة + جوكر", type: "points", value: 100, icon: "🏆", rarity: "legendary" },
];

// ====== أنواع الشهادات ======
export interface CertificateTier {
  name: string;
  minXP: number;
  color: string;
  icon: string;
}

export const CERTIFICATE_TIERS: CertificateTier[] = [
  { name: "برونزية", minXP: 0, color: "amber", icon: "🥉" },
  { name: "فضية", minXP: 1900, color: "slate", icon: "🥈" },
  { name: "ذهبية", minXP: 2600, color: "yellow", icon: "🥇" },
  { name: "ماسية", minXP: 3100, color: "cyan", icon: "💎" },
];

// ====== أدوات التحفيز ======
export const MOTIVATION_TOOLS = [
  { code: "coins", name: "عملات الخبرة", description: "تُمنح عملة لكل 10 نقاط، وتُصرف من المتجر", icon: "🪙" },
  { code: "streak", name: "سلسلة الالتزام", description: "كل جلسة متتالية بدون غياب أو تأخير تضيف 5 نقاط", icon: "⚡" },
  { code: "joker", name: "الجوكر (طوق نجاة)", description: "لكل متدرب جوكران: تمديد، استشارة، إعادة محاولة (لا يُستخدم في البوابات)", icon: "🃏" },
  { code: "surprise", name: "صندوق المفاجآت", description: "بطاقة عشوائية بعد كل بوابة: نقاط، قالب حصري، أو لقب مؤقت", icon: "🎁" },
  { code: "exclusive", name: "محتوى حصري", description: "قوالب ومراجع وأمثلة حقائب تُفتح عند اجتياز كل بوابة", icon: "🔓" },
  { code: "hero_return", name: "عودة البطل", description: "من تغيب ينجز مهمة تعويضية خلال 5 أيام ويحصل على 80% من نقاطها", icon: "🦸" },
  { code: "trainer_week", name: "مدرب الأسبوع", description: "يُختار أسبوعيًا بتصويت الزملاء، ويحصل على 30 نقطة", icon: "👑" },
  { code: "celebration", name: "لحظات الاحتفال", description: "عند اجتياز كل بوابة: تصفيق، صورة جماعية، وتحديث خريطة الجبل", icon: "🎉" },
  { code: "messages", name: "رسائل التشجيع", description: "رسالة قصيرة محددة لكل متدرب عند كل إنجاز أو تعثر", icon: "💌" },
  { code: "climber_card", name: "بطاقة المتسلق", description: "ملف شخصي: رتبة، شارات، فريق، مخرجات، قوة المهارة", icon: "📇" },
];

// ====== أنواع الإشعارات ======
export const NOTIFICATION_TEMPLATES = {
  gate_passed: {
    title: "اجتياز البوابة",
    template: (name: string, camp: string, rank: string, output: string) =>
      `أحسنت يا ${name}! عبرت ${camp} وأصبحت ${rank}. حقيبتك أصبحت أقوى بإضافة ${output}.`,
  },
  stumble: {
    title: "تعثّر في البوابة",
    template: (name: string) =>
      `لا بأس يا ${name}، البوابات صُممت لتُتقن لا لتُسقط. هذه ملاحظتان محددتان، ونجلس 20 دقيقة قبل المحاولة التالية.`,
  },
  excellence: {
    title: "تميّز",
    template: (name: string, task: string, badge: string) =>
      `مخرجك في ${task} كان من أقوى ما رأيناه في الدفعة، وأهديك ${badge}.`,
  },
  absence: {
    title: "غياب",
    template: (name: string) =>
      `افتقدناك في الجلسة، وهذه مهمة التعويض (5 أيام) لتعود إلى سلسلتك وتحتفظ بـ 80% من النقاط.`,
  },
  rank_up: {
    title: "ترقية الرتبة",
    template: (name: string, rank: string, reward: string) =>
      `تهانينا يا ${name}! وصلت إلى رتبة "${rank}". مكافأتك: ${reward}.`,
  },
  badge_earned: {
    title: "شارة جديدة",
    template: (name: string, badge: string) =>
      `أحسنت يا ${name}! حصلت على ${badge}. استمر!`,
  },
  surprise_card: {
    title: "صندوق المفاجآت",
    template: (name: string, card: string, desc: string) =>
      `🎁 يا ${name}! فتحت صندوق المفاجآت بعد البوابة وحصلت على: ${card} — ${desc}`,
  },
};

// ====== أنواع مراجعات الأقران ======
export const PEER_REVIEW_TYPES = [
  { code: "sbi", name: "تغذية راجعة SBI", description: "الموقف - السلوك - الأثر", icon: "💬" },
  { code: "bag_draft", name: "مراجعة مسودة الحقيبة", description: "تقييم مسودة الحقيبة قبل بوابة المصنع", icon: "📚" },
  { code: "activity", name: "تقييم نشاط", description: "تقييم نشاط صممه الزميل", icon: "🎯" },
  { code: "opener", name: "تقييم افتتاحية", description: "تقييم افتتاحية الزميل (الجلسة 3)", icon: "🎬" },
];

// ====== أنواع التصويت ======
export const VOTE_CATEGORIES = [
  { code: "trainer_week", name: "مدرب الأسبوع", description: "اختر زميلك الأكثر إلهامًا هذا الأسبوع", icon: "👑", points: 30 },
  { code: "best_activity", name: "أفضل نشاط", description: "أفضل نشاط صمّمه متدرب", icon: "🎲", points: 20 },
  { code: "best_opener", name: "أفضل افتتاحية", description: "أفضل افتتاحية من الزملاء", icon: "🎬", points: 20 },
];

// ====== مساعدات ======
export function getRank(xp: number): Rank {
  let result = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXP) result = r;
  }
  return result;
}

export function getNextRank(xp: number): Rank | null {
  for (const r of RANKS) {
    if (xp < r.minXP) return r;
  }
  return null;
}

export function getCertificateTier(xp: number): CertificateTier {
  let result = CERTIFICATE_TIERS[0];
  for (const t of CERTIFICATE_TIERS) {
    if (xp >= t.minXP) result = t;
  }
  return result;
}

export function campBySession(sessionId: number): Camp | undefined {
  return CAMPS.find((c) => c.sessions.includes(sessionId));
}

export function getCamp(campId: number): Camp | undefined {
  return CAMPS.find((c) => c.id === campId);
}

export function getRandomSurpriseCard(): SurpriseCardDef {
  // 60% common, 25% rare, 12% epic, 3% legendary
  const roll = Math.random();
  let rarity: SurpriseCardDef["rarity"];
  if (roll < 0.6) rarity = "common";
  else if (roll < 0.85) rarity = "rare";
  else if (roll < 0.97) rarity = "epic";
  else rarity = "legendary";
  const pool = SURPRISE_CARDS.filter((c) => c.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)] || SURPRISE_CARDS[0];
}
