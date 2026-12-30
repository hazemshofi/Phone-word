/* =========================================================
   كتالوج النظام البيئي والملحقات الذكية (Ecosystem — Batch 17A)
   4 فئات × 3 مستويات = 12 منتجاً ترفع ولاء العملاء وتدرّ دخلاً أسبوعياً مستمراً
   ========================================================= */
(function (PW) {
  'use strict';

  var CATEGORIES = [
    { id: 'earbuds', name: 'سماعات لاسلكية', icon: '🎧', desc: 'تتصل فورياً بهواتفك وتضاعف جاذبية النظام الصوتي.' },
    { id: 'watch', name: 'ساعات ذكية', icon: '⌚', desc: 'تتبّع صحي وإشعارات؛ أقوى أداة لربط المستخدمين بعلامتك.' },
    { id: 'charger', name: 'شواحن وملحقات طاقة', icon: '⚡', desc: 'شواحن GaN ومغناطيسية عالية الهامش وسريعة الانتشار.' },
    { id: 'tablet', name: 'أجهزة لوحية (Tablets)', icon: '📱', desc: 'تزامن مستندات وتطبيقات مع هواتفك لرفع قيمة العلامة والفخامة.' }
  ];

  var PRODUCTS = [
    /* ---------- 1. السماعات اللاسلكية ---------- */
    {
      id: 'eco_buds_lite',
      category: 'earbuds',
      tier: 1,
      name: 'Buds Lite اللاسلكية',
      devCash: 16000,
      devRp: 12,
      devWeeks: 3,
      minTrust: 15,
      retailPrice: 39,
      unitCost: 14,
      attachRate: 0.24,
      loyaltyPoints: 10,
      phoneHaloPct: 2.5,
      valuation: 26000,
      trustOnLaunch: 1,
      desc: 'سماعة اقتصادية خفيفة ببطارية 28 ساعة؛ ممتازة لبناء أول حلقة في نظامك البيئي.'
    },
    {
      id: 'eco_buds_anc',
      category: 'earbuds',
      tier: 2,
      name: 'Buds Pro ANC',
      devCash: 42000,
      devRp: 28,
      devWeeks: 5,
      minTrust: 32,
      retailPrice: 119,
      unitCost: 38,
      attachRate: 0.20,
      loyaltyPoints: 18,
      phoneHaloPct: 4.5,
      valuation: 62000,
      trustOnLaunch: 2,
      desc: 'عزل ضوضاء نشط ذكي وتبديل فوري بين أجهزة شركتك بربحية عالية.'
    },
    {
      id: 'eco_buds_studio',
      category: 'earbuds',
      tier: 3,
      name: 'Buds Studio Hi-Res',
      devCash: 92000,
      devRp: 55,
      devWeeks: 7,
      minTrust: 55,
      retailPrice: 229,
      unitCost: 68,
      attachRate: 0.16,
      loyaltyPoints: 26,
      phoneHaloPct: 6.5,
      valuation: 128000,
      trustOnLaunch: 3,
      desc: 'صوت مكاني بدون فقدان (Lossless)؛ تعزّز فخامة العلامة وتجذب شريحة الصوتيات.'
    },

    /* ---------- 2. الساعات الذكية ---------- */
    {
      id: 'eco_watch_band',
      category: 'watch',
      tier: 1,
      name: 'FitBand الذكي',
      devCash: 20000,
      devRp: 15,
      devWeeks: 4,
      minTrust: 18,
      retailPrice: 49,
      unitCost: 17,
      attachRate: 0.20,
      loyaltyPoints: 12,
      phoneHaloPct: 3.0,
      valuation: 30000,
      trustOnLaunch: 1,
      desc: 'سوار لياقة بشاشة AMOLED وبطارية أسبوعين؛ مدخل سريع لعالم الأجهزة القابلة للارتداء.'
    },
    {
      id: 'eco_watch_active',
      category: 'watch',
      tier: 2,
      name: 'SmartWatch Series S',
      devCash: 56000,
      devRp: 36,
      devWeeks: 6,
      minTrust: 38,
      retailPrice: 199,
      unitCost: 66,
      attachRate: 0.17,
      loyaltyPoints: 22,
      phoneHaloPct: 5.5,
      valuation: 85000,
      trustOnLaunch: 2,
      desc: 'ساعة ذكية متكاملة بمكالمات وGPS ومستشعرات قلب دقيقة؛ ترفع ولاء المستخدمين بشدة.'
    },
    {
      id: 'eco_watch_ultra',
      category: 'watch',
      tier: 3,
      name: 'Watch Ultra Titanium',
      devCash: 125000,
      devRp: 72,
      devWeeks: 8,
      minTrust: 60,
      retailPrice: 449,
      unitCost: 142,
      attachRate: 0.13,
      loyaltyPoints: 30,
      phoneHaloPct: 7.5,
      valuation: 180000,
      trustOnLaunch: 4,
      desc: 'هيكل تيتانيوم وزجاج ياقوتي؛ أيقونة فخامة تدرّ أرباحاً ضخمة وتُقيّد المستخدم بمنظومتك!'
    },

    /* ---------- 3. الشواحن وملحقات الطاقة ---------- */
    {
      id: 'eco_chg_gan67',
      category: 'charger',
      tier: 1,
      name: 'شاحن GaN 67W مدمج',
      devCash: 12000,
      devRp: 10,
      devWeeks: 3,
      minTrust: 10,
      retailPrice: 35,
      unitCost: 11,
      attachRate: 0.30,
      loyaltyPoints: 8,
      phoneHaloPct: 1.8,
      valuation: 20000,
      trustOnLaunch: 1,
      desc: 'رخيص التطوير وسريع المبيع؛ نسبة عالية من مشتري هواتفك يشترونه مباشرة.'
    },
    {
      id: 'eco_chg_magdock',
      category: 'charger',
      tier: 2,
      name: 'قاعدة شحن مغناطيسية 3-في-1',
      devCash: 34000,
      devRp: 24,
      devWeeks: 4,
      minTrust: 28,
      retailPrice: 89,
      unitCost: 27,
      attachRate: 0.22,
      loyaltyPoints: 14,
      phoneHaloPct: 3.2,
      valuation: 52000,
      trustOnLaunch: 2,
      desc: 'تشحن الهاتف والساعة والسماعة معاً بأناقة مكتبية وهامش ربح ممتاز.'
    },
    {
      id: 'eco_chg_station140',
      category: 'charger',
      tier: 3,
      name: 'محطة طاقة GaN 140W + بنك 20K',
      devCash: 68000,
      devRp: 42,
      devWeeks: 6,
      minTrust: 45,
      retailPrice: 149,
      unitCost: 48,
      attachRate: 0.18,
      loyaltyPoints: 18,
      phoneHaloPct: 4.0,
      valuation: 92000,
      trustOnLaunch: 2,
      desc: 'منظومة شحن احترافية تستفيد بقوة من بحث رقاقة GaN في مختبر R&D.'
    },

    /* ---------- 4. الأجهزة اللوحية (Tablets) ---------- */
    {
      id: 'eco_tab_air',
      category: 'tablet',
      tier: 1,
      name: 'Tab Air 11"',
      devCash: 55000,
      devRp: 35,
      devWeeks: 6,
      minTrust: 30,
      retailPrice: 299,
      unitCost: 138,
      attachRate: 0.12,
      loyaltyPoints: 16,
      phoneHaloPct: 4.0,
      valuation: 78000,
      trustOnLaunch: 2,
      desc: 'جهاز لوحي خفيف للطلاب والترفيه يتشارك الملفات والمكالمات مع هواتفك.'
    },
    {
      id: 'eco_tab_pro',
      category: 'tablet',
      tier: 2,
      name: 'Tab Pro OLED 12.6"',
      devCash: 110000,
      devRp: 65,
      devWeeks: 8,
      minTrust: 50,
      retailPrice: 599,
      unitCost: 265,
      attachRate: 0.10,
      loyaltyPoints: 24,
      phoneHaloPct: 6.0,
      valuation: 155000,
      trustOnLaunch: 3,
      desc: 'شاشة OLED 120Hz وقلم رقمي؛ يجذب المحترفين ويرفع تقييم شركتك بقفزة كبيرة.'
    },
    {
      id: 'eco_tab_ultra',
      category: 'tablet',
      tier: 3,
      name: 'Tab Studio Ultra 14"',
      devCash: 195000,
      devRp: 105,
      devWeeks: 10,
      minTrust: 68,
      retailPrice: 949,
      unitCost: 395,
      attachRate: 0.08,
      loyaltyPoints: 30,
      phoneHaloPct: 8.0,
      valuation: 265000,
      trustOnLaunch: 4,
      desc: 'محطة عمل لوحية عملاقة بتكامل كامل مع هواتفك ومعالجاتك الخاصة!'
    }
  ];

  function getCategory(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return CATEGORIES[0];
  }

  function getProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  PW.EcosystemData = {
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    WALLED_GARDEN_HALO_BONUS_PCT: 5.0,
    WALLED_GARDEN_ATTACH_MULT: 1.18,
    getCategory: getCategory,
    getProduct: getProduct
  };
})(window.PW = window.PW || {});
