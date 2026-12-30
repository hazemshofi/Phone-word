/* =========================================================
   كتالوج المواسم السنوية، الترندات، الأحداث العالمية، وجوائز العام (Batch 14A)
   ========================================================= */
(function (PW) {
  'use strict';

  var SEASONS = {
    1: {
      quarter: 1,
      id: 'q1_expo',
      name: 'موسم المعارض العالمية (Q1)',
      shortName: 'موسم المعارض',
      globalMult: 1.00,
      segMults: { budget: 0.96, gamers: 1.08, photographers: 1.06, luxury: 1.04, mainstream: 0.98 },
      desc: 'المشترون يترقبون إطلاقات المعارض الكبرى والتقنيات الجديدة في الألعاب والتصوير.'
    },
    2: {
      quarter: 2,
      id: 'q2_spring',
      name: 'موسم الربيع والتحديث (Q2)',
      shortName: 'موسم الربيع',
      globalMult: 1.04,
      segMults: { budget: 1.08, gamers: 1.00, photographers: 1.02, luxury: 0.98, mainstream: 1.08 },
      desc: 'فترة نشاط ممتازة لهواتف الفئة الاقتصادية والمتوسطة والاستخدام اليومي.'
    },
    3: {
      quarter: 3,
      id: 'q3_school',
      name: 'موسم العودة للجامعات (Q3)',
      shortName: 'موسم الجامعات',
      globalMult: 1.12,
      segMults: { budget: 1.18, gamers: 1.12, photographers: 1.00, luxury: 0.96, mainstream: 1.14 },
      desc: 'طفرة طلب قوية من الطلاب على الهواتف الاقتصادية وهواتف الألعاب والبطاريات القوية.'
    },
    4: {
      quarter: 4,
      id: 'q4_holidays',
      name: 'موسم الأعياد والهدايا العالمي (Q4)',
      shortName: 'موسم الأعياد',
      globalMult: 1.28,
      segMults: { budget: 1.10, gamers: 1.18, photographers: 1.22, luxury: 1.28, mainstream: 1.16 },
      desc: 'ذروة المبيعات السنوية! انفجار في الطلب على الفئة الرائدة والفخامة والتصوير.'
    }
  };

  var MARKET_TRENDS = [
    {
      id: 'trend_gaming_boom',
      name: 'موجة الألعاب الثقيلة والـ 120Hz',
      icon: '🎮',
      focusSegment: 'gamers',
      segMults: { budget: 0.98, gamers: 1.28, photographers: 0.96, luxury: 1.00, mainstream: 1.02 },
      tagBonuses: { ICE_COOL: 1.12, HEADPHONE_JACK_HERO: 1.06, THROTTLE_OVEN: 0.85 },
      desc: 'إقبال عالمي متصاعد على هواتف الألعاب الثابتة حرارياً ذات التبريد الفائق.'
    },
    {
      id: 'trend_night_photo',
      name: 'هوس التصوير الليلي والسينمائي',
      icon: '📸',
      focusSegment: 'photographers',
      segMults: { budget: 0.96, gamers: 0.98, photographers: 1.28, luxury: 1.10, mainstream: 1.02 },
      tagBonuses: { NIGHT_KING: 1.12, SOFTWARE_RESCUE: 1.08, STUDIO_MICS: 1.06, MP_TRAP: 0.86 },
      desc: 'الجمهور يقارن الصور الليلية والفيديو قبل الشراء؛ الحساسات الكبيرة والـ OIS تكتسح السوق.'
    },
    {
      id: 'trend_battery_hunt',
      name: 'سباق البطاريات العملاقة (Si/C)',
      icon: '🔋',
      focusSegment: 'budget',
      segMults: { budget: 1.18, gamers: 1.12, photographers: 1.00, luxury: 0.96, mainstream: 1.16 },
      tagBonuses: { SLIM_BATTERY_MAGIC: 1.14, BATTERY_DRAIN: 0.80 },
      desc: 'المستخدمون يبحثون عن هواتف تصمد ليومين؛ بطاريات السيليكون-كربون تحقق مبيعات قياسية.'
    },
    {
      id: 'trend_slim_luxury',
      name: 'عودة الأناقة والهواتف النحيفة الفاخرة',
      icon: '✨',
      focusSegment: 'luxury',
      segMults: { budget: 0.94, gamers: 0.96, photographers: 1.06, luxury: 1.26, mainstream: 1.06 },
      tagBonuses: { FEATHER_COMFORT: 1.12, TACTILE_BLISS: 1.08, HEAVY_BRICK: 0.86, BLOATWARE_DRAG: 0.84 },
      desc: 'الموضة تتجه للخامات الفاخرة والوزن الخفيف وسلاسة النظام الفائقة.'
    },
    {
      id: 'trend_value_squeeze',
      name: 'موجة تضخم وبحث عن القيمة',
      icon: '💰',
      focusSegment: 'budget',
      segMults: { budget: 1.26, gamers: 1.02, photographers: 0.92, luxury: 0.84, mainstream: 1.10 },
      tagBonuses: { ZERO_WOBBLE: 1.04 },
      desc: 'حساسية عالية للأسعار في السوق؛ الهواتف المتوازنة والهجومية السعر تنتزع الحصة السوقية.'
    },
    {
      id: 'trend_creator_audio',
      name: 'طفرة صنّاع المحتوى والصوت السينمائي',
      icon: '🎬',
      focusSegment: 'photographers',
      segMults: { budget: 1.00, gamers: 1.08, photographers: 1.20, luxury: 1.08, mainstream: 1.08 },
      tagBonuses: { CINEMA_SOUND: 1.12, STUDIO_MICS: 1.12, TINNY_AUDIO: 0.84 },
      desc: 'ارتفاع الطلب على الهواتف ذات السماعات المحيطية وميكروفونات الاستوديو.'
    }
  ];

  var GLOBAL_EVENTS = [
    {
      id: 'evt_hit_mobile_game',
      title: 'إطلاق لعبة عالمية ثقيلة تلهب سوق الهواتف!',
      severity: 'positive',
      weeks: 6,
      globalMult: 1.06,
      segMults: { gamers: 1.32, mainstream: 1.05 },
      desc: 'اللاعبون يتسابقون لترقية هواتفهم بحثاً عن أعلى ثبات حراري وبطارية قوية (+32% لطلب الألعاب).'
    },
    {
      id: 'evt_black_friday',
      title: 'مهرجان التخفيضات والتسوق العالمي!',
      severity: 'positive',
      weeks: 4,
      globalMult: 1.24,
      segMults: { budget: 1.15, luxury: 1.15, mainstream: 1.12 },
      desc: 'انفجار مؤقت في الطلب العالمي (+24%) لمدة 4 أسابيع — تأكد من توفر مخزونك!'
    },
    {
      id: 'evt_viral_night_challenge',
      title: 'تحدي تصوير ليلي يجتاح منصات التواصل!',
      severity: 'positive',
      weeks: 5,
      globalMult: 1.04,
      segMults: { photographers: 1.30, luxury: 1.08 },
      desc: 'المشترون يركزون بشدة على أداء الكاميرا الليلية (+30% لطلب شريحة التصوير).'
    },
    {
      id: 'evt_eco_longevity',
      title: 'موجة وعي بيئي وطلب على التحديثات الطويلة',
      severity: 'info',
      weeks: 6,
      globalMult: 1.02,
      segMults: { luxury: 1.14, mainstream: 1.16 },
      requiresUpdateYears: 5,
      updateYearsBonus: 1.14,
      desc: 'الهواتف ذات سياسة التحديثات (5–7 سنوات) تحصد دفعة إضافية +14% في المبيعات.'
    },
    {
      id: 'evt_economic_dip',
      title: 'تباطؤ اقتصادي عالمي مؤقت',
      severity: 'warning',
      weeks: 6,
      globalMult: 0.90,
      segMults: { budget: 1.22, luxury: 0.78, photographers: 0.90 },
      desc: 'ينكمش الإنفاق على الهواتف الباهظة (-22%) بينما ينتعش الطلب على الفئة الاقتصادية (+22%).'
    },
    {
      id: 'evt_tech_hype_wave',
      title: 'طفرة إعلامية للهواتف الذكية والذكاء الاصطناعي',
      severity: 'positive',
      weeks: 5,
      globalMult: 1.15,
      segMults: { luxury: 1.14, gamers: 1.10, photographers: 1.12 },
      desc: 'تغطية إعلامية واسعة ترفع الطلب العالمي عبر جميع الشرائح المتقدمة (+15%).'
    }
  ];

  // 6 فئات جوائز في حفل جوائز «عالم الهواتف» السنوي (نهاية كل سنة)
  var AWARD_CATEGORIES = [
    {
      id: 'award_goty',
      title: 'هاتف العام الذهبي (Phone of the Year)',
      icon: '🏆',
      cashPrize: 45000,
      trustBonus: 6,
      salesBoostMult: 1.22,
      desc: 'أعلى جائزة عالمية تُمنح لأكثر هاتف متكامل ومحبوب خلال العام.'
    },
    {
      id: 'award_gaming',
      title: 'أفضل هاتف للألعاب والأداء',
      icon: '🎮',
      cashPrize: 25000,
      trustBonus: 4,
      salesBoostMult: 1.14,
      desc: 'يُمنح لأقوى ثبات حراري وأداء مستمر تحت الضغط.'
    },
    {
      id: 'award_camera',
      title: 'أفضل هاتف للتصوير والوسائط',
      icon: '📸',
      cashPrize: 25000,
      trustBonus: 4,
      salesBoostMult: 1.14,
      desc: 'يُمنح لأفضل بصريات ليلية وتصوير وميكروفونات استوديو.'
    },
    {
      id: 'award_value',
      title: 'ملك القيمة مقابل السعر (تحت $450)',
      icon: '💎',
      cashPrize: 20000,
      trustBonus: 4,
      salesBoostMult: 1.16,
      desc: 'يُمنح لأفضل صفقة في السوق من حيث الأداء والجودة مقابل السعر.'
    },
    {
      id: 'award_battery',
      title: 'بطل البطارية والصمود',
      icon: '🔋',
      cashPrize: 18000,
      trustBonus: 3,
      salesBoostMult: 1.12,
      desc: 'يُمنح لأطول عمر شاشة يومي وتقنية بطارية متفوقة.'
    },
    {
      id: 'award_design',
      title: 'جائزة أجمل تصميم صناعي ومتانة',
      icon: '✨',
      cashPrize: 20000,
      trustBonus: 4,
      salesBoostMult: 1.12,
      desc: 'يُمنح لأرقى تصميم وصلابة هيكلية وتجربة لمسية.'
    }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  PW.TrendsAwardsData = {
    SEASONS: SEASONS,
    MARKET_TRENDS: MARKET_TRENDS,
    GLOBAL_EVENTS: GLOBAL_EVENTS,
    AWARD_CATEGORIES: AWARD_CATEGORIES,
    getSeason: function (q) { return SEASONS[q] || SEASONS[1]; },
    getTrend: function (id) { return findById(MARKET_TRENDS, id); },
    getGlobalEvent: function (id) { return findById(GLOBAL_EVENTS, id); },
    getAwardCategory: function (id) { return findById(AWARD_CATEGORIES, id); }
  };
})(window.PW = window.PW || {});
