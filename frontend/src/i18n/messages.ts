export type Locale = "en" | "ar";

export interface Messages {
  readonly nav: {
    readonly brandSub: string;
    readonly home: string;
    readonly risk: string;
    readonly interventions: string;
    readonly advisor: string;
    readonly admin: string;
    readonly attendance: string;
    readonly quizzes: string;
    readonly aiLab: string;
    readonly openPortal: string;
    readonly signOut: string;
    readonly switchRole: string;
    readonly langToggleLabel: string;
  };
  readonly footer: {
    readonly demoNotice: string;
    readonly assistiveNotice: string;
    readonly badge: string;
  };
  readonly roles: {
    readonly student: string;
    readonly advisor: string;
    readonly lecturer: string;
    readonly admin: string;
    readonly guardSignInTitle: string;
    readonly guardSignInBody: string;
    readonly guardSignInCta: string;
    readonly guardRestrictedTitle: string;
    readonly guardRestrictedBodyPrefix: string;
    readonly guardRestrictedBodySuffix: string;
    readonly guardRestrictedCta: string;
  };
  readonly faq: {
    readonly title: string;
  };
  readonly landing: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly exploreCta: string;
    readonly portalCta: string;
    readonly formulaBadge: string;
    readonly formulaTitle: string;
    readonly formulaLine: string;
    readonly formulaProof: string;
    readonly highPriority: string;
    readonly pillars: readonly { readonly value: string; readonly description: string }[];
    readonly modulesEyebrow: string;
    readonly modulesTitle: string;
    readonly modulesHighlight: string;
    readonly modulesSubtitle: string;
    readonly exploreModule: string;
    readonly coreModuleLabel: string;
    readonly modules: readonly {
      readonly id: string;
      readonly title: string;
      readonly tag: string;
      readonly description: string;
      readonly highlight: string;
    }[];
    readonly howEyebrow: string;
    readonly howTitle: string;
    readonly howHighlight: string;
    readonly howSubtitle: string;
    readonly steps: readonly {
      readonly number: string;
      readonly title: string;
      readonly description: string;
    }[];
  };
  readonly aiLab: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly note: string;
    readonly openCta: string;
    readonly loadingTitle: string;
    readonly loadingBody: string;
  };
  readonly attendance: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
  };
  readonly quizzes: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
  };
  readonly login: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly portalSignIn: string;
    readonly emailLabel: string;
    readonly passwordLabel: string;
    readonly signInCta: string;
    readonly signingIn: string;
    readonly quickSwitchTitle: string;
    readonly quickSwitchSubtitle: string;
    readonly activeBadge: string;
  };
  readonly risk: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly cta: string;
    readonly liveFormula: string;
    readonly failProbLabel: string;
    readonly impactLabel: string;
    readonly priorityLabel: string;
    readonly boardTitle: string;
    readonly boardSubtitle: string;
    readonly searchPlaceholder: string;
    readonly assistiveDisclaimer: string;
    readonly explainersEyebrow: string;
    readonly explainersTitle: string;
    readonly explainersHighlight: string;
    readonly explainersSubtitle: string;
    readonly explainers: readonly { readonly title: string; readonly description: string }[];
  };
  readonly interventions: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly cta: string;
    readonly howCaseMoves: string;
    readonly governanceTag: string;
    readonly lockBanner: string;
    readonly advisorEnabled: string;
    readonly readOnlyView: string;
    readonly approve: string;
    readonly reject: string;
    readonly checkFollowUp: string;
    readonly audit: string;
    readonly valueEyebrow: string;
    readonly valueTitle: string;
    readonly valueHighlight: string;
    readonly valueSubtitle: string;
  };
  readonly advisor: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly cta: string;
    readonly online: string;
    readonly reset: string;
    readonly tryAsking: string;
    readonly placeholder: string;
    readonly send: string;
    readonly capabilitiesEyebrow: string;
    readonly capabilitiesTitle: string;
    readonly zeroFabrication: string;
  };
  readonly admin: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly subtitle: string;
    readonly termLabel: string;
    readonly exportCsv: string;
    readonly printPdf: string;
    readonly kpiActive: string;
    readonly kpiHighRisk: string;
    readonly kpiDone: string;
    readonly kpiUnreviewed: string;
    readonly cohortQueueTitle: string;
    readonly cohortQueueSubtitle: string;
    readonly piiMasked: string;
    readonly illustrativeLabel: string;
    readonly reviewPlan: string;
    readonly hidePlan: string;
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    faq: { title: "Quick Answers" },
    nav: {
      brandSub: "Student Success AI",
      home: "Home",
      risk: "Risk",
      interventions: "Interventions",
      advisor: "Advisor",
      admin: "Admin",
      attendance: "Attendance",
      quizzes: "Quizzes",
      aiLab: "AI Lab",
      openPortal: "Open Portal",
      signOut: "Sign Out",
      switchRole: "Switch role",
      langToggleLabel: "عربي",
    },
    footer: {
      demoNotice: "Masar EDU · Demo mockup with synthetic data",
      assistiveNotice: "Risk scores are assistive indicators, not final academic decisions.",
      badge: "Illustrative / Synthetic Data",
    },
    roles: {
      student: "Student",
      advisor: "Advisor",
      lecturer: "Lecturer",
      admin: "Admin",
      guardSignInTitle: "Sign in to access this workspace",
      guardSignInBody:
        "Choose a demo role or sign in with your university account on the Portal Login page.",
      guardSignInCta: "Go to Portal Login",
      guardRestrictedTitle: "Role access restricted",
      guardRestrictedBodyPrefix: "You are currently signed in as",
      guardRestrictedBodySuffix: "This view requires one of the following roles:",
      guardRestrictedCta: "Switch Demo Role",
    },
    landing: {
      eyebrow: "MASAR EDU · AI FOR STUDENT SUCCESS",
      title: "Catch struggling students",
      highlight: "early",
      subtitle:
        "Combine failure risk, real academic impact, and advisor-approved interventions to protect graduation timelines before finals arrive.",
      exploreCta: "Explore Features",
      portalCta: "Open Portal",
      formulaBadge: "Formula Preview",
      formulaTitle: "Core Decision Engine",
      formulaLine: "Priority = Failure Probability × Academic Impact",
      formulaProof:
        "A final-year student with 30% risk in a once-a-year prerequisite ranks higher than a 60% risk course offered every term.",
      highPriority: "High Priority",
      pillars: [
        {
          value: "4 Core Modules",
          description: "Risk, Interventions, AI Advisor, and Admin Dashboard in one workflow.",
        },
        {
          value: "2 Signals: Risk × Impact",
          description: "Combines ML failure probability with prerequisite & graduation impact.",
        },
        {
          value: "100% Human-Approved Actions",
          description: "No student alert is ever sent without explicit advisor sign-off.",
        },
        {
          value: "Source-Grounded RAG",
          description: "Every bylaw answer includes document citations or safe escalation.",
        },
      ],
      modulesEyebrow: "Platform Modules",
      modulesTitle: "Four connected workspaces for",
      modulesHighlight: "proactive advising",
      modulesSubtitle:
        "Explore each module designed for students, academic advisors, lecturers, and faculty leadership.",
      exploreModule: "Explore",
      coreModuleLabel: "Core Frontend Module",
      modules: [
        {
          id: "risk",
          title: "Risk Prediction",
          tag: "Priority = Risk × Impact",
          description:
            "Rank students by real academic stakes—highlighting once-a-year prerequisites, final-year bottlenecks, and top-3 plain-language SHAP drivers.",
          highlight: "Transparent explainability with zero demographic bias features.",
        },
        {
          id: "interventions",
          title: "Smart Interventions",
          tag: "Human-in-the-Loop",
          description:
            "Turn high-priority risk alerts into advisor-approved action plans with mandatory rejection reasons, follow-up checks, and full audit trails.",
          highlight: "Track before-and-after priority deltas across every case.",
        },
        {
          id: "advisor",
          title: "AI Academic Advisor",
          tag: "Citation-Backed RAG",
          description:
            "Answer prerequisite, probation, and \"What if I fail course X?\" questions grounded strictly in verified university bylaws and study plans.",
          highlight: "Politely refuses unverified queries and directs to Student Affairs.",
        },
        {
          id: "admin",
          title: "Admin Decision Dashboard",
          tag: "Faculty Leadership",
          description:
            "Give Deans and Department Heads a single-screen view of cohort KPIs, weekly high-risk trends, department distribution, and struggling courses.",
          highlight: "Privacy-safe cohort tables with term filters and export support.",
        },
      ],
      howEyebrow: "How It Works",
      howTitle: "From data to",
      howHighlight: "decision",
      howSubtitle:
        "A transparent three-stage pipeline connecting academic signals to measurable student recovery.",
      steps: [
        {
          number: "01",
          title: "1. Collect",
          description:
            "Unify LMS engagement signals, lab & midterm performance, and curriculum prerequisite graphs while excluding sensitive demographic features.",
        },
        {
          number: "02",
          title: "2. Predict",
          description:
            "Compute Priority = Failure Probability × Academic Impact so a final-year once-a-year prerequisite surfaces before lower-impact cases.",
        },
        {
          number: "03",
          title: "3. Act",
          description:
            "Deliver recommended interventions for advisor approval, guide students with cited bylaw answers, and measure post-action risk drops.",
        },
      ],
    },
    aiLab: {
      eyebrow: "AI Models · Live Demo",
      title: "Masar",
      highlight: "AI Lab",
      subtitle:
        "Risk model (XGBoost + SHAP), smart interventions and the bylaw-grounded advisor, running as a live demo.",
      note: "The AI demo runs on a free host. If it was idle it may show a \"wake up\" button and take about a minute to start.",
      openCta: "Open in a new tab",
      loadingTitle: "Loading the AI workspace",
      loadingBody: "The first load can take up to a minute while the free host wakes the app.",
    },
    attendance: {
      eyebrow: "QR Attendance · Server-Side Geofence",
      title: "Verified lecture",
      highlight: "check-in",
      subtitle:
        "Dynamic rotating QR codes combined with server-side Haversine geofencing (50–80m) and provisional review linked directly to student risk scores.",
    },
    quizzes: {
      eyebrow: "MCQ Quiz · Analytics",
      title: "Timed course",
      highlight: "assessments",
      subtitle:
        "Server-graded multiple-choice quizzes with strict deadline enforcement, zero pre-submission answer exposure, and automated risk-score integration.",
    },
    login: {
      eyebrow: "Masar EDU · Role-Based Access Control",
      title: "Sign in to the",
      highlight: "Masar Portal",
      subtitle:
        "Authenticate with your university account or switch between Demo Mode roles to inspect Student, Advisor, Lecturer, and Admin permissions.",
      portalSignIn: "Portal Sign In",
      emailLabel: "University Email",
      passwordLabel: "Password",
      signInCta: "Sign In to Masar EDU",
      signingIn: "Signing in...",
      quickSwitchTitle: "Demo Mode Quick-Switch Roles",
      quickSwitchSubtitle:
        "Select any role to test RBAC permissions across Navbar, RoleGuard, and action controls immediately.",
      activeBadge: "Active",
    },
    risk: {
      eyebrow: "Risk Prediction + Impact Engine",
      title: "Risk that knows",
      highlight: "what failing costs",
      subtitle:
        "Prioritize students by combining ML failure probability with prerequisite bottlenecks, once-a-year offerings, and transparent SHAP explanations.",
      cta: "See Risk Board",
      liveFormula: "Live Formula Breakdown",
      failProbLabel: "Failure Probability",
      impactLabel: "Academic Impact",
      priorityLabel: "Priority Score",
      boardTitle: "Priority board · This week",
      boardSubtitle:
        "Click any student row to inspect Top 3 SHAP drivers and prerequisite impact details.",
      searchPlaceholder: "Search student or course...",
      assistiveDisclaimer: "Risk scores are assistive indicators, not final academic decisions.",
      explainersEyebrow: "Academic Impact Engine",
      explainersTitle: "Three factors that multiply",
      explainersHighlight: "what failing costs",
      explainersSubtitle:
        "Our prerequisite graph weighs every risk score against real university scheduling rules.",
      explainers: [
        {
          title: "Prerequisite chains",
          description:
            "Failing a gateway course like Algorithms or Databases blocks multiple senior courses and compresses future semesters.",
        },
        {
          title: "Once-a-year courses",
          description:
            "Courses offered only in Fall or Spring carry higher urgency because a single failure cannot be retaken next term.",
        },
        {
          title: "Final-year students",
          description:
            "Senior students near graduation have zero schedule buffer, so our impact engine applies a graduation-protection multiplier.",
        },
      ],
    },
    interventions: {
      eyebrow: "Smart Intervention Workflow",
      title: "Every alert leads to",
      highlight: "an action",
      subtitle:
        "Review high-priority risk cases, approve or reject recommended support plans with full audit logging, and measure before-and-after risk recovery.",
      cta: "Open Case Board",
      howCaseMoves: "How a case moves",
      governanceTag: "Human-in-the-Loop Governance",
      lockBanner:
        "No student message is sent prior to advisor approval. Every approval or rejection is logged with timestamp and actor identity.",
      advisorEnabled: "Advisor Controls Enabled",
      readOnlyView: "Read-Only View",
      approve: "Approve",
      reject: "Reject",
      checkFollowUp: "Check Follow-up",
      audit: "Audit",
      valueEyebrow: "Closed-Loop Support",
      valueTitle: "Built for accountable",
      valueHighlight: "student recovery",
      valueSubtitle:
        "Every step from alert to follow-up is transparent, advisor-controlled, and measurable.",
    },
    advisor: {
      eyebrow: "AI Academic Advisor · Grounded RAG",
      title: "Ask. Get a clear answer.",
      highlight: "Know your next step.",
      subtitle:
        "Get regulation-grounded answers backed by official bylaw citations, simulate course failure impact, and escalate safely to Student Affairs when needed.",
      cta: "Try the Advisor",
      online: "Online",
      reset: "Reset",
      tryAsking: "Try asking:",
      placeholder: "Ask about prerequisites, probation rules, or 'What if I fail CS 301?'...",
      send: "Send",
      capabilitiesEyebrow: "Capabilities",
      capabilitiesTitle: "What it can do",
      zeroFabrication:
        "Zero-Fabrication Guardrail: Every grounded answer cites an approved bylaw document and page number. Unverified questions trigger a safe refusal.",
    },
    admin: {
      eyebrow: "Admin Decision Dashboard",
      title: "See the whole faculty",
      highlight: "on one screen",
      subtitle:
        "Track cohort-wide risk trends, department bottlenecks, top struggling courses, and privacy-safe high-impact priorities for timely leadership action.",
      termLabel: "Academic Term",
      exportCsv: "Export CSV",
      printPdf: "Print PDF",
      kpiActive: "Active Students",
      kpiHighRisk: "High-Risk Cases",
      kpiDone: "Interventions Done",
      kpiUnreviewed: "Unreviewed Cases",
      cohortQueueTitle: "High-Impact Cohort Priority Queue",
      cohortQueueSubtitle:
        "Sorted by Academic Impact & Priority Score with masked cohort identifiers to protect student privacy.",
      piiMasked: "PII Masked · Aggregated Admin View",
      illustrativeLabel: "Estimated effect shown here is illustrative.",
      reviewPlan: "Review Plan",
      hidePlan: "Hide Plan",
    },
  },
  ar: {
    faq: { title: "إجابات سريعة" },
    nav: {
      brandSub: "الذكاء الاصطناعي لنجاح الطلاب",
      home: "الرئيسية",
      risk: "المخاطر",
      interventions: "التدخلات",
      advisor: "المرشد الذكي",
      admin: "الإدارة",
      attendance: "الحضور",
      quizzes: "الاختبارات",
      aiLab: "معمل الذكاء",
      openPortal: "فتح البوابة",
      signOut: "تسجيل الخروج",
      switchRole: "تبديل الدور",
      langToggleLabel: "EN",
    },
    footer: {
      demoNotice: "مسار للتعليم الذكي · نموذج تجريبي ببيانات اصطناعية",
      assistiveNotice: "درجات المخاطر مؤشرات مساعدة وليست قرارات أكاديمية نهائية.",
      badge: "بيانات تجريبية / توضيحية",
    },
    roles: {
      student: "طالب",
      advisor: "مرشد أكاديمي",
      lecturer: "محاضر",
      admin: "إدارة الكلية",
      guardSignInTitle: "سجّل الدخول للوصول إلى مساحة العمل",
      guardSignInBody:
        "اختر دوراً تجريبياً أو سجّل الدخول بحسابك الجامعي من صفحة بوابة الدخول.",
      guardSignInCta: "الانتقال إلى صفحة الدخول",
      guardRestrictedTitle: "الصلاحية مقيّدة حسب الدور",
      guardRestrictedBodyPrefix: "أنت مسجّل حالياً بدور",
      guardRestrictedBodySuffix: "تتطلب هذه الصفحة أحد الأدوار التالية:",
      guardRestrictedCta: "تبديل الدور التجريبي",
    },
    landing: {
      eyebrow: "مسار للتعليم الذكي · نجاح الطلاب",
      title: "اكتشف الطلاب المتعثرين",
      highlight: "مبكراً",
      subtitle:
        "اجمع بين احتمالية التعثر والأثر الأكاديمي الحقيقي والتدخلات المعتمدة من المرشدين لحماية مسار التخرج قبل الامتحانات.",
      exploreCta: "استكشف المميزات",
      portalCta: "فتح البوابة",
      formulaBadge: "معاينة المعادلة",
      formulaTitle: "محرك قرار الأولوية",
      formulaLine: "الأولوية = احتمالية الرسوب × الأثر الأكاديمي",
      formulaProof:
        "طالب سنة التخرج بنسبة خطر 30% في مقرر سنوي متطلب سابق يتقدم في الأولوية على مقرر بنسبة 60% يُطرح كل فصل.",
      highPriority: "أولوية قصوى",
      pillars: [
        {
          value: "4 وحدات أساسية",
          description: "المخاطر والتدخلات والمرشد الذكي ولوحة الإدارة في منظومة واحدة.",
        },
        {
          value: "إشارتان: الخطر × الأثر",
          description: "يدمج توقعات التعلم الآلي مع سلسلة المتطلبات وتأخير التخرج.",
        },
        {
          value: "100% بموافقة بشرية",
          description: "لا تُرسل أي رسالة للطالب دون اعتماد صريح من المرشد الأكاديمي.",
        },
        {
          value: "مرشد موثّق باللوائح",
          description: "كل إجابة مدعومة برقم الصفحة في اللائحة أو توجيه آمن لشؤون الطلاب.",
        },
      ],
      modulesEyebrow: "وحدات المنصة",
      modulesTitle: "أربع مساحات عمل متكاملة لـ",
      modulesHighlight: "الإرشاد الاستباقي",
      modulesSubtitle:
        "استكشف الوحدات المصممة للطلاب والمرشدين الأكاديميين والمحاضرين وإدارة الكلية.",
      exploreModule: "استكشاف",
      coreModuleLabel: "وحدة أساسية",
      modules: [
        {
          id: "risk",
          title: "التنبؤ بالمخاطر والأثر",
          tag: "الأولوية = الخطر × الأثر",
          description:
            "ترتيب الطلاب حسب الأثر الأكاديمي الحقيقي مع إبراز المقررات السنوية وسنوات التخرج وأهم 3 أسباب SHAP بلغة واضحة.",
          highlight: "شفافية كاملة دون أي سمات ديموغرافية متحيزة.",
        },
        {
          id: "interventions",
          title: "التدخلات الذكية",
          tag: "إشراف بشري إلزامي",
          description:
            "تحويل التنبيهات عالية الأولوية إلى خطط دعم يعتمدها المرشد مع أسباب رفض موثّقة ومتابعة الأثر وسجل تدقيق كامل.",
          highlight: "قياس تحسن درجة المخاطر قبل وبعد التدخل لكل حالة.",
        },
        {
          id: "advisor",
          title: "المرشد الأكاديمي الذكي",
          tag: "مستند للوائح مع المراجع",
          description:
            "إجابات موثقة حول المتطلبات السابقة والإنذار الأكاديمي ومحاكاة «ماذا لو رسبت في المقرر؟» وفق اللائحة الرسمية.",
          highlight: "يرفض التخمين ويوجه الطالب بأدب إلى شؤون الطلاب عند غياب النص.",
        },
        {
          id: "admin",
          title: "لوحة قرارات الإدارة",
          tag: "قيادة الكلية",
          description:
            "نظرة شاملة للعميد ورؤساء الأقسام حول مؤشرات الأداء واتجاهات المخاطر الأسبوعية وتوزيع الأقسام والمقررات المتعثرة.",
          highlight: "جداول تحفظ خصوصية الطلاب مع فلاتر الفصل وتصدير التقارير.",
        },
      ],
      howEyebrow: "كيف تعمل المنصة",
      howTitle: "من البيانات إلى",
      howHighlight: "القرار",
      howSubtitle: "مسار شفاف من ثلاث مراحل يربط المؤشرات الأكاديمية بتحسن فعلي للطلاب.",
      steps: [
        {
          number: "01",
          title: "1. الجمع",
          description:
            "توحيد مؤشرات التفاعل والأداء في المعامل والاختبارات مع خريطة المتطلبات السابقة دون استخدام سمات متحيزة.",
        },
        {
          number: "02",
          title: "2. التنبؤ",
          description:
            "حساب الأولوية = احتمالية الرسوب × الأثر الأكاديمي لتظهر حالات التخرج والمقررات السنوية في الصدارة.",
        },
        {
          number: "03",
          title: "3. التحرك",
          description:
            "عرض التدخلات المقترحة لاعتماد المرشد وإرشاد الطلاب بإجابات موثقة وقياس انخفاض المخاطر بعد المتابعة.",
        },
      ],
    },
    aiLab: {
      eyebrow: "نماذج الذكاء الاصطناعي · عرض حي",
      title: "معمل",
      highlight: "الذكاء الاصطناعي",
      subtitle:
        "نموذج المخاطر (XGBoost + SHAP)، والتدخلات الذكية، والمرشد المبني على اللائحة — كلها تعمل كعرض حي.",
      note: "العرض الحي يعمل على استضافة مجانية. لو كان متوقفاً قد يظهر زر تشغيل ويأخذ نحو دقيقة ليبدأ.",
      openCta: "افتح في تاب جديد",
      loadingTitle: "جارٍ تحميل مساحة الذكاء الاصطناعي",
      loadingBody: "أول تحميل قد يأخذ حتى دقيقة حتى تستيقظ الاستضافة المجانية.",
    },
    attendance: {
      eyebrow: "حضور بالـ QR · نطاق جغرافي من الخادم",
      title: "تسجيل حضور",
      highlight: "موثّق للمحاضرة",
      subtitle:
        "أكواد QR متغيّرة مع تحقّق جغرافي على الخادم (50–80 متر) ومراجعة مبدئية مرتبطة مباشرة بدرجات مخاطر الطالب.",
    },
    quizzes: {
      eyebrow: "اختبارات اختيار من متعدد · تحليلات",
      title: "تقييمات",
      highlight: "موقوتة للمقرر",
      subtitle:
        "اختبارات تُصحَّح على الخادم مع التزام صارم بالمواعيد، وعدم كشف الإجابات قبل التسليم، وربط تلقائي بدرجات المخاطر.",
    },
    login: {
      eyebrow: "مسار للتعليم الذكي · صلاحيات الأدوار",
      title: "سجّل الدخول إلى",
      highlight: "بوابة مسار",
      subtitle:
        "سجّل الدخول بحسابك الجامعي أو بدّل بين الأدوار التجريبية لاختبار صلاحيات الطالب والمرشد والمحاضر والإدارة.",
      portalSignIn: "تسجيل الدخول للبوابة",
      emailLabel: "البريد الجامعي",
      passwordLabel: "كلمة المرور",
      signInCta: "تسجيل الدخول إلى مسار",
      signingIn: "جارٍ تسجيل الدخول...",
      quickSwitchTitle: "التبديل السريع بين الأدوار التجريبية",
      quickSwitchSubtitle:
        "اختر أي دور لاختبار صلاحيات شريط التنقل وحماية الصفحات وأزرار الاعتماد فوراً.",
      activeBadge: "نشط",
    },
    risk: {
      eyebrow: "التنبؤ بالمخاطر ومحرك الأثر",
      title: "مؤشر خطر يدرك",
      highlight: "تكلفة التعثر الحقيقية",
      subtitle:
        "رتّب الطلاب بدمج احتمالية الرسوب مع سلسلة المتطلبات السابقة والمقررات السنوية وتفسيرات SHAP الشفافة.",
      cta: "عرض لوحة الأولويات",
      liveFormula: "تفصيل المعادلة المباشر",
      failProbLabel: "احتمالية الرسوب",
      impactLabel: "الأثر الأكاديمي",
      priorityLabel: "درجة الأولوية",
      boardTitle: "لوحة الأولويات · هذا الأسبوع",
      boardSubtitle:
        "انقر على أي صف لعرض أهم 3 أسباب SHAP وتفاصيل سلسلة المتطلبات السابقة.",
      searchPlaceholder: "ابحث باسم الطالب أو المقرر...",
      assistiveDisclaimer: "درجات المخاطر مؤشرات مساعدة وليست قرارات أكاديمية نهائية.",
      explainersEyebrow: "محرك الأثر الأكاديمي",
      explainersTitle: "ثلاثة عوامل تضاعف",
      explainersHighlight: "تكلفة الرسوب",
      explainersSubtitle:
        "يوازن محرك المتطلبات بين درجة الخطر وقواعد طرح المقررات الفعلية في الكلية.",
      explainers: [
        {
          title: "سلاسل المتطلبات السابقة",
          description:
            "الرسوب في مقرر محوري مثل الخوارزميات أو قواعد البيانات يغلق عدة مقررات متقدمة ويضغط الفصول التالية.",
        },
        {
          title: "المقررات السنوية",
          description:
            "المقررات التي تُطرح مرة واحدة سنوياً تحمل أولوية أعلى لأنه لا يمكن إعادتها في الفصل التالي مباشرة.",
        },
        {
          title: "طلاب سنة التخرج",
          description:
            "طلاب المستوى الرابع لديهم هامش زمني محدود، لذا يطبّق المحرك معامل حماية لموعد التخرج.",
        },
      ],
    },
    interventions: {
      eyebrow: "سير عمل التدخلات الذكية",
      title: "كل تنبيه يقود إلى",
      highlight: "إجراء موثّق",
      subtitle:
        "راجع الحالات عالية الأولوية واعتمد أو ارفض خطط الدعم مع سجل تدقيق كامل وقياس تحسن المخاطر قبل وبعد التدخل.",
      cta: "فتح لوحة الحالات",
      howCaseMoves: "كيف تتحرك الحالة",
      governanceTag: "حوكمة بالإشراف البشري",
      lockBanner:
        "لا تُرسل أي رسالة للطالب قبل اعتماد المرشد الأكاديمي. يتم تسجيل كل اعتماد أو رفض بالتاريخ وهوية المسؤول.",
      advisorEnabled: "صلاحيات المرشد مفعّلة",
      readOnlyView: "عرض للقراءة فقط",
      approve: "اعتماد",
      reject: "رفض",
      checkFollowUp: "فحص المتابعة",
      audit: "السجل",
      valueEyebrow: "دعم مغلق الحلقة",
      valueTitle: "مصمم لمتابعة",
      valueHighlight: "تعافي الطلاب بمسؤولية",
      valueSubtitle: "كل خطوة من التنبيه حتى المتابعة شفافة وبإشراف المرشد وقابلة للقياس.",
    },
    advisor: {
      eyebrow: "المرشد الأكاديمي الذكي · RAG موثّق",
      title: "اسأل. احصل على إجابة واضحة.",
      highlight: "اعرف خطوتك التالية.",
      subtitle:
        "احصل على إجابات مستندة للوائح الكلية مع رقم الصفحة، وحاكِ أثر الرسوب في المقررات مع تحويل آمن لشؤون الطلاب عند الحاجة.",
      cta: "جرّب المرشد الآن",
      online: "متصل",
      reset: "إعادة ضبط",
      tryAsking: "جرّب أن تسأل:",
      placeholder: "اسأل عن المتطلبات السابقة أو قواعد المعدل أو «ماذا لو رسبت في CS 301؟»...",
      send: "إرسال",
      capabilitiesEyebrow: "القدرات",
      capabilitiesTitle: "ماذا يمكنه أن يفعل",
      zeroFabrication:
        "ضمان عدم التلفيق: كل إجابة موثقة تذكر اسم اللائحة ورقم الصفحة، وأي سؤال خارج النصوص يُحال بأمان إلى شؤون الطلاب.",
    },
    admin: {
      eyebrow: "لوحة قرارات الإدارة",
      title: "شاهد الكلية بأكملها",
      highlight: "في شاشة واحدة",
      subtitle:
        "تابع اتجاهات المخاطر الأسبوعية واختناقات الأقسام وأكثر المقررات تعثراً مع أولويات تحفظ خصوصية الطلاب.",
      termLabel: "الفصل الدراسي",
      exportCsv: "تصدير CSV",
      printPdf: "طباعة PDF",
      kpiActive: "الطلاب النشطون",
      kpiHighRisk: "حالات الخطر المرتفع",
      kpiDone: "التدخلات المكتملة",
      kpiUnreviewed: "الحالات غير المراجعة",
      cohortQueueTitle: "قائمة أولويات الدفعات عالية الأثر",
      cohortQueueSubtitle:
        "مرتبة حسب الأثر الأكاديمي والأولوية مع إخفاء الهوية المباشرة لحماية خصوصية الطلاب.",
      piiMasked: "هوية مخفية · عرض إداري مجمّع",
      illustrativeLabel: "الأثر المتوقع المعروض هنا توضيحي فقط.",
      reviewPlan: "مراجعة الخطة",
      hidePlan: "إخفاء الخطة",
    },
  },
};
