/* =========================================================
   كتالوج مختبر البحث والتطوير R&D وشجرة التقنيات وبراءات الاختراع (Batch 12A)
   4 فروع هندسية × 3 مستويات = 12 تقنية فيزيائية حقيقية
   ========================================================= */
(function (PW) {
  'use strict';

  var BUDGET_TIERS = [
    {
      id: 'minimal',
      name: 'تمويل بحثي أساسي',
      weeklyCost: 0,
      weeklyRp: 4,
      speedMult: 1.0,
      desc: 'أبحاث هادئة ضمن الميزانية الحالية دون تكلفة أسبوعية إضافية (+4 RP/أسبوع).'
    },
    {
      id: 'standard',
      name: 'مختبر أبحاث قياسي',
      weeklyCost: 3500,
      weeklyRp: 12,
      speedMult: 1.0,
      desc: 'توازن ممتاز يولّد +12 نقطة بحث أسبوعياً لتسريع فتح التقنيات.'
    },
    {
      id: 'aggressive',
      name: 'فريق تطوير متقدم',
      weeklyCost: 9000,
      weeklyRp: 24,
      speedMult: 1.25,
      desc: 'يولّد +24 نقطة بحث أسبوعياً ويقلّص مدة إنجاز الأبحاث بنسبة 20%.'
    },
    {
      id: 'moonshot',
      name: 'مركز ابتكار عالمي (Moonshot)',
      weeklyCost: 22000,
      weeklyRp: 46,
      speedMult: 1.5,
      desc: 'أسرع وتيرة بحثية (+46 RP/أسبوع) وتقليص زمن المشاريع البحثية بمقدار الثلث!'
    }
  ];

  var BRANCHES = [
    { id: 'energy', name: 'الطاقة والبطاريات', color: '#34d399' },
    { id: 'thermals', name: 'التبريد والمواد', color: '#fb923c' },
    { id: 'optics_ai', name: 'البصريات والذكاء', color: '#818cf8' },
    { id: 'manufacturing', name: 'التصنيع والتقليص', color: '#38bdf8' }
  ];

  var TECHNOLOGIES = [
    /* ---------- 1. فرع الطاقة والبطاريات ---------- */
    {
      id: 'rd_battery_pack',
      branch: 'energy',
      tier: 1,
      name: 'رصّ الخلايا المكدسة (Stacked Cells)',
      rpCost: 35,
      cashCost: 18000,
      weeks: 5,
      requires: [],
      patent: { title: 'براءة تكديس خلايا الطاقة', weeklyRoyalty: 900, valuation: 32000 },
      effects: { batteryDensityMult: 1.06 },
      effectLabel: '+6% كثافة بطارية فعلية داخل نفس الحجم + براءة ($900/أ)',
      desc: 'إعادة ترتيب صفائح الأنود والكاثود لحشر سعة أكبر داخل نفس الغرفة المغلقة.'
    },
    {
      id: 'rd_gan_charging',
      branch: 'energy',
      tier: 2,
      name: 'رقاقة إدارة شحن GaN ذكية',
      rpCost: 60,
      cashCost: 32000,
      weeks: 7,
      requires: ['rd_battery_pack'],
      patent: { title: 'براءة متحكم الشحن الحراري GaN', weeklyRoyalty: 1300, valuation: 48000 },
      effects: { chargeSpeedMult: 0.86, chargeHeatDelta: -2.5 },
      effectLabel: '-14% زمن الشحن الكامل وتبريد الشحن -2.5°C + براءة ($1,300/أ)',
      desc: 'رقاقة تحكم عالية الكفاءة تقلّص الفاقد الحراري وتسرّع الشحن دون إجهاد الخلية.'
    },
    {
      id: 'rd_solid_state_hybrid',
      branch: 'energy',
      tier: 3,
      name: 'بطارية الحالة شبه الصلبة (Semi-Solid)',
      rpCost: 120,
      cashCost: 78000,
      weeks: 10,
      requires: ['rd_gan_charging'],
      patent: { title: 'براءة إلكتروليت الحالة شبه الصلبة', weeklyRoyalty: 2600, valuation: 110000 },
      effects: { batteryDensityMult: 1.12, sotBonusMult: 1.08 },
      effectLabel: '+12% كثافة بطارية إضافية و+8% ساعات شاشة + براءة كبرى ($2,600/أ)',
      desc: 'اختراق ثوري يتيح بطاريات عملاقة في هياكل فائقة النحافة ويدرّ إتاوات ضخمة.'
    },

    /* ---------- 2. فرع التبريد والمواد ---------- */
    {
      id: 'rd_graphene_matrix',
      branch: 'thermals',
      tier: 1,
      name: 'مصفوفة جرافين ثلاثية الأبعاد',
      rpCost: 35,
      cashCost: 16000,
      weeks: 5,
      requires: [],
      patent: null,
      effects: { extraDissW: 1.4, thermalScoreBonus: 5 },
      effectLabel: '+1.4W تشتيت حراري إضافي لكل الهواتف (+5 توصيل حراري)',
      desc: 'طبقات جرافين متقاطعة تنقل الحرارة من المعالج نحو كامل الإطار بسرعة عالية.'
    },
    {
      id: 'rd_aerospace_alloy',
      branch: 'thermals',
      tier: 2,
      name: 'سبائك ربط هيكلية خفيفة (Aero-Bond)',
      rpCost: 65,
      cashCost: 36000,
      weeks: 7,
      requires: ['rd_graphene_matrix'],
      patent: { title: 'براءة لحام السبائك الفضائية للهياكل', weeklyRoyalty: 1400, valuation: 54000 },
      effects: { rigidityBonus: 10, weightDeltaG: -8 },
      effectLabel: '+10 صلابة ضد الانحناء وتخفيض الوزن -8 غرام + براءة ($1,400/أ)',
      desc: 'تقنية ربط داخلي تمنع الانكسار (BendGate) وتخفّف وزن الهاتف في اليد.'
    },
    {
      id: 'rd_cryo_vapor',
      branch: 'thermals',
      tier: 3,
      name: 'حلقة تبريد بخاري متناهية الصغر (Micro-Cryo)',
      rpCost: 115,
      cashCost: 72000,
      weeks: 10,
      requires: ['rd_aerospace_alloy'],
      patent: { title: 'براءة التبريد الدقيق ثنائي الطور', weeklyRoyalty: 2400, valuation: 98000 },
      effects: { extraDissW: 2.6, skinTempDelta: -2.4 },
      effectLabel: '+2.6W تشتيت حراري إضافي وتبريد الظهر -2.4°C + براءة كبرى ($2,400/أ)',
      desc: 'يقضي على الاختناق الحراري حتى في أشرس معالجات الألعاب الرائدة.'
    },

    /* ---------- 3. فرع البصريات والذكاء الاصطناعي ---------- */
    {
      id: 'rd_nano_coating',
      branch: 'optics_ai',
      tier: 1,
      name: 'طلاء عدسات نانو مضاد للتوهج (Nano-AR)',
      rpCost: 40,
      cashCost: 20000,
      weeks: 5,
      requires: [],
      patent: { title: 'براءة طلاء العدسات النانوي المدمج', weeklyRoyalty: 950, valuation: 36000 },
      effects: { cameraBonus: 6, nightBonus: 5, bumpReductionMm: 0.5 },
      effectLabel: '+6 تصوير و+5 ليلي وتقليص بروز الكاميرا -0.5 مم + براءة ($950/أ)',
      desc: 'يرفع نقاء الضوء الداخل للحساس ويسمح بضغط طول العدسة لتخفيف البروز.'
    },
    {
      id: 'rd_ai_scheduler',
      branch: 'optics_ai',
      tier: 2,
      name: 'جدولة نواة بالذكاء الاصطناعي (Neural OS)',
      rpCost: 65,
      cashCost: 34000,
      weeks: 7,
      requires: ['rd_nano_coating'],
      patent: null,
      effects: { uxBonus: 6, bugRiskMult: 0.80, sotBonusMult: 1.05 },
      effectLabel: '+6 سلاسة نظام، -20% أخطاء برمجية، و+5% عمر بطارية',
      desc: 'يدير أنوية المعالج والذاكرة بذكاء لمنع التقطيع وتقليص استنزاف الخلفية.'
    },
    {
      id: 'rd_computational_isp',
      branch: 'optics_ai',
      tier: 3,
      name: 'مسرّع صور عصبي خاص (Custom NPU)',
      rpCost: 130,
      cashCost: 85000,
      weeks: 11,
      requires: ['rd_ai_scheduler'],
      patent: { title: 'براءة معالجة الصور العصبية الفورية', weeklyRoyalty: 2900, valuation: 125000 },
      effects: { cameraBonus: 8, nightBonus: 10, perfBonus: 5 },
      effectLabel: '+8 تصوير، +10 ليلي، +5 أداء خام + براءة كبرى ($2,900/أ)',
      desc: 'شريحة مساعدة مملوكة لشركتك تُحدث قفزة في التصوير الليلي والأداء وتدرّ إتاوات عالية.'
    },

    /* ---------- 4. فرع التصنيع والتقليص ---------- */
    {
      id: 'rd_pcb_stacking',
      branch: 'manufacturing',
      tier: 1,
      name: 'لوحة أم مكدسة مزدوجة الطبقات (Dual-PCB)',
      rpCost: 40,
      cashCost: 22000,
      weeks: 6,
      requires: [],
      patent: { title: 'براءة هندسة اللوحة المزدوجة المدمجة', weeklyRoyalty: 1100, valuation: 40000 },
      effects: { boardVolDelta: -2.2 },
      effectLabel: 'تحرير 2.2 سم³ داخل الغرفة المغلقة مجاناً + براءة ($1,100/أ)',
      desc: 'يقلّص حجم اللوحة الأم من 8.4 إلى 6.2 سم³ لتمنحك حرية أكبر للبطارية والتبريد!'
    },
    {
      id: 'rd_acoustic_metamaterial',
      branch: 'manufacturing',
      tier: 2,
      name: 'مواد رنين صوتي فائقة (Metamaterial Audio)',
      rpCost: 60,
      cashCost: 30000,
      weeks: 6,
      requires: ['rd_pcb_stacking'],
      patent: null,
      effects: { audioBonus: 8, bassBonus: 8, audioVolDelta: -0.4 },
      effectLabel: '+8 جودة صوت وعمق Bass وتوفير 0.4 سم³ من مساحة السماعة',
      desc: 'بطانة صوتية متقدمة تحاكي حجرة رنين أكبر بمساحة فعلية أصغر.'
    },
    {
      id: 'rd_automated_factory',
      branch: 'manufacturing',
      tier: 3,
      name: 'خطوط تجميع آلية فائقة الدقة (Auto-Line)',
      rpCost: 115,
      cashCost: 80000,
      weeks: 9,
      requires: ['rd_acoustic_metamaterial'],
      patent: { title: 'براءة التجميع الروبوتي عالي العائد', weeklyRoyalty: 2200, valuation: 95000 },
      effects: { bomDiscountMult: 0.93 },
      effectLabel: 'تخفيض تكلفة التصنيع BOM بنسبة -7% لكل الهواتف + براءة ($2,200/أ)',
      desc: 'تقلّص نسبة الهدر المصنعي وتخفض تكلفة كل هاتف تنتجه شركتك بشكل دائم!'
    }
  ];

  function getBudgetTier(id) {
    for (var i = 0; i < BUDGET_TIERS.length; i++) if (BUDGET_TIERS[i].id === id) return BUDGET_TIERS[i];
    return BUDGET_TIERS[0];
  }

  function getTech(id) {
    for (var i = 0; i < TECHNOLOGIES.length; i++) if (TECHNOLOGIES[i].id === id) return TECHNOLOGIES[i];
    return null;
  }

  function getBranch(id) {
    for (var i = 0; i < BRANCHES.length; i++) if (BRANCHES[i].id === id) return BRANCHES[i];
    return BRANCHES[0];
  }

  PW.RDData = {
    BUDGET_TIERS: BUDGET_TIERS,
    BRANCHES: BRANCHES,
    TECHNOLOGIES: TECHNOLOGIES,
    getBudgetTier: getBudgetTier,
    getTech: getTech,
    getBranch: getBranch
  };
})(window.PW = window.PW || {});
