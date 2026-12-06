import type { AdvisorChatResponse } from "@/types/api";

/**
 * Egyptian-Arabic advisor answers. Same cases as the English mock, written the way an
 * academic advisor in Zagazig would actually explain them to a student.
 */
export function buildArabicAdvisorResponse(question: string): AdvisorChatResponse {
  const normalized = question.toLowerCase();
  const timestamp = new Date().toISOString();

  if (
    normalized.includes("fail") &&
    (normalized.includes("cs 301") || normalized.includes("algorithm"))
  ) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "الرسوب في **CS 301 – الخوارزميات** أثره كبير، لأن المقرر بيتطرح **مرة واحدة في السنة (فصل الخريف بس)**، وكمان هو متطلب سابق مباشر لـ **CS 450 – مشروع التخرج** و**CS 412 – الأنظمة الموزعة**. وبما إنك في المستوى الرابع، الرسوب فيه هيمنعك تسجل الكابستون في الدورة الجاية، وممكن يأخر التخرج لحد فصلين دراسيين. أنصحك تحضر ساعات المكتب مع مساعد التدريس الأسبوع ده، وتتكلم مع مرشدك الأكاديمي قبل آخر ميعاد للانسحاب.",
      sources: [
        {
          document_title: "لائحة الساعات المعتمدة – كلية الحاسبات والمعلومات جامعة الزقازيق (PDF)",
          page_number: 14,
          section: "المادة 12 — المقررات السنوية والمتطلبات السابقة",
          excerpt:
            "المقررات الأساسية في المستوى الثالث المحددة كمقررات سنوية يجب اجتيازها قبل تسجيل ساعات مشروع التخرج.",
        },
        {
          document_title: "خطة الدراسة بقسم علوم الحاسب 2024–2028",
          page_number: 6,
          section: "مصفوفة المتطلبات السابقة",
          excerpt: "CS 301 (الخوارزميات) متطلب سابق لـ CS 450 (مشروع التخرج) وCS 412 (الأنظمة الموزعة).",
        },
      ],
      refused: false,
      impact_summary: {
        course_code: "CS 301",
        course_name: "الخوارزميات",
        is_once_a_year: true,
        blocked_courses: ["CS 450 – مشروع التخرج", "CS 412 – الأنظمة الموزعة", "CS 418 – تصميم المترجمات"],
        expected_graduation_delay: "لحد فصلين دراسيين (سنة دراسية كاملة)",
        suggested_next_term_plan: [
          "خلّي أولويتك تعدّي CS 301 الترم ده من خلال معامل مراجعة معتمدة من المرشد.",
          "خلّص المواد الاختيارية في المستوى الرابع اللي مش متوقفة على CS 301 (زي CS 422 الحوسبة السحابية) في الربيع.",
          "أكد موقفك الأكاديمي مع د. منى عبد الرحمن قبل الأسبوع العاشر.",
        ],
      },
      timestamp,
    };
  }

  if (
    (normalized.includes("register") || normalized.includes("next term")) &&
    (normalized.includes("algorithm") || normalized.includes("cs 301"))
  ) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "تقدر تسجل **CS 301 – الخوارزميات** في **فصل الخريف** بشرط إنك عدّيت **CS 204 – هياكل البيانات** و**MA 201 – رياضيات متقطعة** بدرجة D (1.0) على الأقل. وبما إن CS 301 **بيتطرح مرة واحدة في الخريف**، فمش موجود في الربيع، فخطّط تاخده في الخريف عشان مسار مشروع التخرج يفضل ماشي في موعده.",
      sources: [
        {
          document_title: "لائحة الساعات المعتمدة – كلية الحاسبات والمعلومات جامعة الزقازيق (PDF)",
          page_number: 14,
          section: "المادة 12 — المقررات السنوية والمتطلبات السابقة",
          excerpt:
            "CS 301 (الخوارزميات) يُطرح سنوياً في فصل الخريف، ويجب اجتياز CS 204 وMA 201 قبل التسجيل.",
        },
        {
          document_title: "خطة الدراسة بقسم علوم الحاسب 2024–2028",
          page_number: 6,
          section: "تسلسل تسجيل مقررات المستوى الثالث",
          excerpt: "متطلبات CS 301: CS 204 (هياكل البيانات) وMA 201 (رياضيات متقطعة).",
        },
      ],
      refused: false,
      impact_summary: null,
      timestamp,
    };
  }

  if (normalized.includes("gpa") || normalized.includes("2.0") || normalized.includes("probation")) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "أيوه تقدر تسجل والمعدل التراكمي أقل من **2.0**، بس تسجيلك بيبقى تحت **إنذار أكاديمي** والحد الأقصى للساعات **من 12 لـ 14 ساعة** في الفصل (بدل 18 ساعة). لازم تقابل مرشدك الأكاديمي عشان يعتمد الخطة المخففة، وخلّي أولويتك إعادة المواد الأساسية اللي رسبت فيها لحد ما معدلك يعدي 2.0 خلال فصلين دراسيين متتاليين.",
      sources: [
        {
          document_title: "لائحة الساعات المعتمدة – كلية الحاسبات والمعلومات جامعة الزقازيق (PDF)",
          page_number: 19,
          section: "المادة 17 — الإنذار الأكاديمي وحدود الساعات",
          excerpt:
            "الطلاب اللي معدلهم التراكمي أقل من 2.00 الحد الأقصى لساعاتهم من 12 لـ 14 ساعة، ويلزم اعتماد المرشد الأكاديمي.",
        },
      ],
      refused: false,
      impact_summary: null,
      timestamp,
    };
  }

  if (normalized.includes("prerequisite") || normalized.includes("ai") || normalized.includes("artificial")) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "عشان تسجل **CS 360 – مقدمة في الذكاء الاصطناعي**، لازم تكون عدّيت **CS 204 – هياكل البيانات** و**MA 201 – رياضيات متقطعة** بدرجة D (1.0) على الأقل. وكمان من الأفضل تاخد **ST 202 – الاحتمالات والإحصاء** قبلها أو معاها، لأن وحدات تعلم الآلة فيها بتعتمد عليها.",
      sources: [
        {
          document_title: "خطة الدراسة بقسم علوم الحاسب 2024–2028",
          page_number: 9,
          section: "متطلبات المستوى الثالث ومسار الذكاء الاصطناعي",
          excerpt: "CS 360 يتطلب إتمام CS 204 وMA 201 قبل التسجيل.",
        },
      ],
      refused: false,
      impact_summary: null,
      timestamp,
    };
  }

  return {
    id: `adv-msg-${Date.now()}`,
    answer:
      "مش هقدر أجاوب على السؤال ده بشكل موثوق، لأنه مش موجود في **لائحة الساعات المعتمدة** المعتمدة ولا في خطط الدراسة الرسمية المفهرسة في مسار. وعشان مانعطيكش معلومة غلط، الأفضل تحوّل السؤال ده لـ **شؤون الطلاب** أو لمرشدك الأكاديمي.",
    sources: [],
    refused: true,
    refusal_escalation:
      "روح لمكتب شؤون الطلاب بكلية الحاسبات والمعلومات (مبنى B – الدور الأرضي) أو احجز معاد مع مرشدك الأكاديمي عشان تاخد قرار رسمي مكتوب.",
    impact_summary: null,
    timestamp,
  };
}
