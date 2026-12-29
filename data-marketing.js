/* =========================================================
   كتالوج التسويق والمؤتمرات والتسريبات وإدارة الأزمات (Batch 10A)
   ========================================================= */
(function (PW) {
  'use strict';

  var LEAK_STRATEGIES = [
    {
      id: 'leak_none',
      name: 'سرية تامة (بدون تسريبات)',
      cost: 0,
      hypeAdd: 0,
      trustDelta: 1,
      expectationPenalty: 0,
      desc: 'مفاجأة يوم الإطلاق؛ لا تكلفة إضافية ولا مخاطرة برفع سقف التوقعات.'
    },
    {
      id: 'leak_renders',
      name: 'تسريب تصاميم SVG مسيطر عليه',
      cost: 5000,
      hypeAdd: 14,
      trustDelta: 0,
      expectationPenalty: 0,
      desc: 'ينشر صور ظهر الهاتف على المنصات التقنية لبناء فضول مبكر.'
    },
    {
      id: 'leak_specs',
      name: 'تسريب ورقة المواصفات للصحافة',
      cost: 11000,
      hypeAdd: 24,
      trustDelta: 0,
      expectationPenalty: 0.25,
      desc: 'زخم قوي قبل الإطلاق، لكنه يرفع توقعات المراجعين (يحرجك لو كان الهاتف ضعيفاً).'
    },
    {
      id: 'leak_prototype',
      name: 'تسريب فيروسي لنموذج أولي حي',
      cost: 22000,
      hypeAdd: 36,
      trustDelta: -1,
      expectationPenalty: 0.40,
      desc: 'ضجة هائلة تجتاح السوشيال ميديا! مكسب ضخم للهواتف الممتازة ومخاطرة للضعيفة.'
    }
  ];

  var KEYNOTE_EVENTS = [
    {
      id: 'keynote_press',
      name: 'بيان صحفي صامت',
      cost: 0,
      hypeAdd: 14,
      trustDelta: 0,
      desc: 'إطلاق اقتصادي عبر الموقع الرسمي بدون تكلفة مؤتمر.'
    },
    {
      id: 'keynote_stream',
      name: 'بث إطلاق سينمائي مسجّل',
      cost: 18000,
      hypeAdd: 32,
      trustDelta: 1,
      desc: 'عرض احترافي على يوتيوب يبرز الفيزياء والتصميم بتكلفة متوسطة.'
    },
    {
      id: 'keynote_hall',
      name: 'مؤتمر صحفي بحضور المراجعين',
      cost: 52000,
      hypeAdd: 54,
      trustDelta: 3,
      desc: 'تجربة حية للصحافة والمؤثرين ترفع هيبة العلامة والطلب المسبق بقوة.'
    },
    {
      id: 'keynote_arena',
      name: 'مؤتمر عالمي ضخم (Mega Keynote)',
      cost: 120000,
      hypeAdd: 78,
      trustDelta: 6,
      desc: 'أضخم تغطية إعلامية ممكنة تضع شركتك في صدارة الأخبار العالمية!'
    }
  ];

  var REVIEWER_SEEDING = [
    {
      id: 'seed_none',
      name: 'بدون نسخ مسبقة للمراجعين',
      cost: 0,
      hypeAdd: 0,
      trustDelta: -1,
      reviewModGood: 0,
      reviewModBad: 0,
      desc: 'يشتري المراجعون الهاتف بعد الطرح؛ يوفر المال لكنه يقلل ثقة الشفافية.'
    },
    {
      id: 'seed_embargo',
      name: 'نسخ منتقاة بحظر نشر منظم',
      cost: 7000,
      hypeAdd: 10,
      trustDelta: 1,
      reviewModGood: 0.2,
      reviewModBad: 0.15,
      desc: 'تُنشر المراجعات بالتزامن مع الإطلاق بأسلوب منظم ومأمون.'
    },
    {
      id: 'seed_open',
      name: 'إرسال مبكر وشفاف لكل القنوات',
      cost: 14000,
      hypeAdd: 18,
      trustDelta: 3,
      reviewModGood: 0.45,
      reviewModBad: -0.35,
      desc: 'ثقة عالية! يكافئك بـ +0.45 تقييم لو كان هاتفك ممتازاً، ويفضحه مبكراً لو به عيوب.'
    }
  ];

  var TARGET_SEGMENTS = [
    { id: 'all', name: 'توزيع عام على السوق', cost: 0, boostPct: 0, desc: 'بدون استهداف خاص لشريحة واحدة.' },
    { id: 'gamers', name: 'إعلانات عشاق الألعاب والبطولات', cost: 12000, boostPct: 24, desc: 'ترفع جاذبية الهاتف لدى شريحة الألعاب بنسبة +24%.' },
    { id: 'photographers', name: 'حملة المصورين وصنّاع المحتوى', cost: 14000, boostPct: 24, desc: 'تبرز قدرات الكاميرا والميكروفونات لصنّاع الفيديو (+24%).' },
    { id: 'budget', name: 'إعلانات الانتشار والقيمة الاقتصادية', cost: 9000, boostPct: 20, desc: 'تضاعف الوصول للفئة الاقتصادية والباحثين عن القيمة (+20%).' },
    { id: 'luxury', name: 'حملة الفخامة ورجال الأعمال', cost: 20000, boostPct: 26, desc: 'إعلانات راقية ترفع هيبة الهاتف في الفئة العليا (+26%).' },
    { id: 'mainstream', name: 'حملة الاستخدام اليومي المتوازن', cost: 10000, boostPct: 22, desc: 'تستهدف جمهور الاستخدام اليومي العام (+22%).' }
  ];

  // حملات تنشيط إعلانية بعد الإطلاق (لمدة 6 أسابيع)
  var POST_LAUNCH_ADS = [
    { id: 'ad_gamers', segmentId: 'gamers', name: 'بطولة ألعاب ورعاية ستريمرز (6 أسابيع)', cost: 16000, hypeAdd: 18, boostPct: 24, weeks: 6 },
    { id: 'ad_photo', segmentId: 'photographers', name: 'تحدي التصوير الليلي للمصورين (6 أسابيع)', cost: 18000, hypeAdd: 18, boostPct: 24, weeks: 6 },
    { id: 'ad_budget', segmentId: 'budget', name: 'عروض المتاجر والانتشار الشعبي (6 أسابيع)', cost: 12000, hypeAdd: 15, boostPct: 20, weeks: 6 },
    { id: 'ad_luxury', segmentId: 'luxury', name: 'إعلانات المطارات والمؤتمرات (6 أسابيع)', cost: 24000, hypeAdd: 20, boostPct: 26, weeks: 6 }
  ];

  // كتالوج الأزمات الإعلامية والهندسية
  var CRISIS_TEMPLATES = {
    overheat_scandal: {
      code: 'overheat_scandal',
      title: 'أزمة السخونة والاختناق الحراري!',
      triggerTag: 'THROTTLE_OVEN',
      severity: 'high',
      salesMultiplierWhileActive: 0.42,
      summary: 'انتشرت مقاطع غاضبة لمستخدمين يشتكون من سخونة الهاتف وهبوط الإطارات بشكل حاد أثناء اللعب.',
      choices: [
        {
          id: 'recall_cooler',
          label: 'توزيع مبردات مجانية + تحديث حراري فوري',
          costFixed: 26000,
          costPerSold: 4,
          trustDelta: 5,
          reviewDelta: 0.5,
          removesTag: 'THROTTLE_OVEN',
          outcome: 'أشادت الصحافة بسرعة استجابتك وشجاعتك، فارتفعت ثقة الجمهور وتحسّنت المراجعات!'
        },
        {
          id: 'apology_throttle',
          label: 'اعتذار رسمي + تحديث خفض التردد',
          costFixed: 8000,
          costPerSold: 0,
          trustDelta: -2,
          reviewDelta: 0.1,
          removesTag: null,
          outcome: 'هدأت العاصفة الإعلامية جزئياً مقابل تراجع طفيف في الثقة.'
        },
        {
          id: 'deny_issue',
          label: 'تجاهل الشكاوى وإنكار المشكلة',
          costFixed: 0,
          costPerSold: 0,
          trustDelta: -12,
          reviewDelta: -0.9,
          removesTag: null,
          outcome: 'اشتعل الغضب على مواقع التواصل وهبطت سمعة الشركة وتقييم الهاتف بشدة!'
        }
      ]
    },
    bend_scandal: {
      code: 'bend_scandal',
      title: 'فضيحة انكسار الهاتف (BendGate)!',
      triggerTag: 'BEND_SNAP',
      severity: 'critical',
      salesMultiplierWhileActive: 0.35,
      summary: 'حقق فيديو انكسار هيكل الهاتف ملايين المشاهدات، وتراجعت الطلبات بشدة بسبب مخاوف المتانة.',
      choices: [
        {
          id: 'reinforce_replace',
          label: 'استبدال مجاني وتقوية خط الإنتاج الحالي',
          costFixed: 34000,
          costPerSold: 6,
          trustDelta: 6,
          reviewDelta: 0.6,
          removesTag: 'BEND_SNAP',
          outcome: 'خطوة جريئة مكلفة، لكنها أنقذت سمعة العلامة وحوّلت الفضيحة إلى قصة التزام بالجودة.'
        },
        {
          id: 'free_case',
          label: 'إرفاق غطاء حماية مقوّى واعتذار رسمي',
          costFixed: 11000,
          costPerSold: 2,
          trustDelta: -3,
          reviewDelta: 0.0,
          removesTag: null,
          outcome: 'سخر بعض المراجعين من الحل، لكنه أوقف الانهيار السريع للمبيعات.'
        },
        {
          id: 'blame_users',
          label: 'لوم المستخدمين وإنكار ضعف الإطار',
          costFixed: 0,
          costPerSold: 0,
          trustDelta: -15,
          reviewDelta: -1.1,
          removesTag: null,
          outcome: 'رد كارثي! أصبحت شركتك مادة للسخرية وهوت ثقة الجمهور بشكل حاد.'
        }
      ]
    },
    bug_uprising: {
      code: 'bug_uprising',
      title: 'عاصفة شكاوى من الأعطال وإعادة التشغيل!',
      triggerTag: 'BUGGY_LAUNCH',
      severity: 'high',
      salesMultiplierWhileActive: 0.48,
      summary: 'امتلأت المنتديات بشكاوى تجمد النظام وإغلاق التطبيقات المفاجئ بسبب التسرع في اختبار QA.',
      choices: [
        {
          id: 'emergency_qa_team',
          label: 'فريق طوارئ برمجي + تعويض هدية رقمية',
          costFixed: 18000,
          costPerSold: 1,
          trustDelta: 4,
          reviewDelta: 0.7,
          removesTag: 'BUGGY_LAUNCH',
          outcome: 'أُصلحت الأعطال خلال 48 ساعة وأثنى المراجعون على جدية فريق السوفتوير!'
        },
        {
          id: 'promise_patch',
          label: 'بيان اعتذار ووعد بتحديث لاحق',
          costFixed: 4000,
          costPerSold: 0,
          trustDelta: -3,
          reviewDelta: 0.1,
          removesTag: null,
          outcome: 'هدأ التوتر مؤقتاً لكن الجمهور ينتظر منك إرسال تحديث OTA فعلي.'
        },
        {
          id: 'ignore_bugs',
          label: 'تجاهل التذاكر والتعتيم على المشكلة',
          costFixed: 0,
          costPerSold: 0,
          trustDelta: -11,
          reviewDelta: -0.8,
          removesTag: null,
          outcome: 'تدهورت ثقة المشترين وهبطت المبيعات مع تحذيرات المراجعين بعدم الشراء.'
        }
      ]
    },
    battery_batch_recall: {
      code: 'battery_batch_recall',
      title: 'تحذير سلامة: انتفاخ دفعة بطاريات!',
      triggerTag: null,
      severity: 'critical',
      salesMultiplierWhileActive: 0.30,
      summary: 'كشفت تقارير صيانة عن عيب مصنعي في دفعة خلايا بطاريات شحن سريع؛ التأخر في القرار خطير جداً.',
      choices: [
        {
          id: 'full_recall',
          label: 'استدعاء فوري واستبدال الدفعة بالكامل',
          costFixed: 30000,
          costPerSold: 5,
          trustDelta: 7,
          reviewDelta: 0.3,
          removesTag: null,
          outcome: 'قرار مسؤول حفظ سلامة العملاء ورفع ثقة الجمهور بشركتك رغم التكلفة العالية.'
        },
        {
          id: 'limit_charge_ota',
          label: 'تحديث عاجل يحدّ سرعة الشحن لحماية البطارية',
          costFixed: 9000,
          costPerSold: 0,
          trustDelta: -4,
          reviewDelta: -0.3,
          removesTag: null,
          outcome: 'تجنبت الكارثة بتكلفة منخفضة، لكن اللاعبين انزعجوا من إبطاء الشحن.'
        },
        {
          id: 'hide_defect',
          label: 'التكتم على الخلل ومواصلة البيع',
          costFixed: 0,
          costPerSold: 0,
          trustDelta: -18,
          reviewDelta: -1.4,
          removesTag: null,
          outcome: 'تسرّبت التقارير الداخلية للصحافة! ضربة قاسية جداً لسمعة شركتك ومبيعاتها.'
        }
      ]
    },
    ad_backlash: {
      code: 'ad_backlash',
      title: 'حملة مقاطعة ضد إعلانات النظام المزعجة!',
      triggerTag: 'BLOATWARE_DRAG',
      severity: 'medium',
      salesMultiplierWhileActive: 0.58,
      summary: 'تصدّر وسم ينتقد كثرة الإعلانات المدمجة داخل واجهة هاتفك وتباطؤ الاستخدام اليومي.',
      choices: [
        {
          id: 'disable_ads_patch',
          label: 'إضافة زر إيقاف الإعلانات فوراً بتحديث',
          costFixed: 12000,
          costPerSold: 2,
          trustDelta: 5,
          reviewDelta: 0.5,
          removesTag: 'BLOATWARE_DRAG',
          outcome: 'رحّب المستخدمون بالخطوة وعادت المبيعات والتقييمات للصعود!'
        },
        {
          id: 'reduce_ads',
          label: 'تخفيف الإعلانات مع بيان توضيحي',
          costFixed: 3000,
          costPerSold: 0,
          trustDelta: -1,
          reviewDelta: 0.1,
          removesTag: null,
          outcome: 'تقبّل الجمهور التسوية جزئياً وعادت المبيعات لاستقرارها.'
        },
        {
          id: 'keep_ads',
          label: 'الإصرار على الإعلانات كما هي',
          costFixed: 0,
          costPerSold: 0,
          trustDelta: -8,
          reviewDelta: -0.6,
          removesTag: null,
          outcome: 'استمرت الانتقادات وهجر محبو الفخامة والاستخدام اليومي هاتفك.'
        }
      ]
    }
  };

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  PW.MarketingData = {
    LEAK_STRATEGIES: LEAK_STRATEGIES,
    KEYNOTE_EVENTS: KEYNOTE_EVENTS,
    REVIEWER_SEEDING: REVIEWER_SEEDING,
    TARGET_SEGMENTS: TARGET_SEGMENTS,
    POST_LAUNCH_ADS: POST_LAUNCH_ADS,
    CRISIS_TEMPLATES: CRISIS_TEMPLATES,
    getLeak: function (id) { return findById(LEAK_STRATEGIES, id); },
    getKeynote: function (id) { return findById(KEYNOTE_EVENTS, id); },
    getSeeding: function (id) { return findById(REVIEWER_SEEDING, id); },
    getTargetSegment: function (id) { return findById(TARGET_SEGMENTS, id); },
    getPostAd: function (id) { return findById(POST_LAUNCH_ADS, id); },
    getCrisisTemplate: function (code) { return CRISIS_TEMPLATES[code] || null; }
  };
})(window.PW = window.PW || {});
