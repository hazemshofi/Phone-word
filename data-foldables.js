/* =========================================================
   كتالوج الهواتف القابلة للطي (Fold & Flip — Batch 16A)
   أنماط الهيكل، هندسة المفصلة، زجاج UTG المرن، وشاشات الغلاف الخارجية
   ========================================================= */
(function (PW) {
  'use strict';

  var FORM_FACTORS = [
    {
      id: 'slab',
      name: 'هاتف تقليدي (Slab)',
      shortName: 'تقليدي',
      isFoldable: false,
      extraCost: 0,
      extraWeightG: 0,
      usableVolMult: 1.00,
      flexDisplayPowerMult: 1.00,
      prestigeBonus: 0,
      minThicknessMm: 5.8,
      defaultThicknessMm: 8.2,
      desc: 'الهيكل الكلاسيكي الصلب؛ أعلى كفاءة في استغلال المساحة الداخلية ومقاومة الماء IP68.'
    },
    {
      id: 'flip',
      name: 'قابل للطي صدفي (Clamshell Flip)',
      shortName: 'صدفي Flip',
      isFoldable: true,
      extraCost: 58,
      extraWeightG: 14,
      usableVolMult: 0.86,
      flexDisplayPowerMult: 1.08,
      prestigeBonus: 11,
      minThicknessMm: 8.6,
      defaultThicknessMm: 9.8,
      desc: 'ينطوي طولياً لنصف حجمه داخل الجيب! جاذبية فاخرة وشاشة غلاف خارجية لكنه يقيّد المساحة الداخلية.'
    },
    {
      id: 'fold',
      name: 'قابل للطي كتابي (Book Fold)',
      shortName: 'كتابي Fold',
      isFoldable: true,
      extraCost: 118,
      extraWeightG: 34,
      usableVolMult: 1.14,
      flexDisplayPowerMult: 1.32,
      prestigeBonus: 16,
      minThicknessMm: 8.8,
      defaultThicknessMm: 10.4,
      desc: 'يُفتح أفقياً ليتحول إلى جهاز لوحي مصغّر (~7.8 بوصة)! مثالي للفخامة والأعمال والألعاب مع تكلفة ووزن أعلى.'
    }
  ];

  var HINGE_TYPES = [
    {
      id: 'hinge_gear',
      name: 'مفصلة تروس قياسية (Standard Gear)',
      cost: 18,
      volumeCm3: 3.1,
      weightG: 18,
      foldCyclesK: 150,
      creaseBase: 48,
      gapMm: 1.4,
      rigidityMod: -10,
      allowsIP54: false,
      desc: 'رخيصة لكنها تترك فجوة مرئية عند الطي وتُظهر تجعّداً واضحاً بمنتصف الشاشة (150 ألف طية).'
    },
    {
      id: 'hinge_waterdrop',
      name: 'مفصلة قطرة الماء (Zero-Gap Waterdrop)',
      cost: 42,
      volumeCm3: 4.0,
      weightG: 23,
      foldCyclesK: 320,
      creaseBase: 76,
      gapMm: 0.0,
      rigidityMod: -2,
      allowsIP54: true,
      desc: 'إغلاق محكم بلا فجوة مع تقليل التجعد بشكل كبير وصمود حتى 320 ألف طية.'
    },
    {
      id: 'hinge_titanium_flex',
      name: 'مفصلة تيتانيوم فائقة (Armor Flex Ti)',
      cost: 74,
      volumeCm3: 3.4,
      weightG: 19,
      foldCyclesK: 520,
      creaseBase: 92,
      gapMm: 0.0,
      rigidityMod: 7,
      allowsIP54: true,
      desc: 'تحفة هندسية نحيفة ومغلقة ضد الغبار؛ تجعد شبه غير مرئي ومتانة خارقة (520 ألف طية)!'
    }
  ];

  var UTG_LAYERS = [
    {
      id: 'utg_polymer',
      name: 'طبقة بوليمر مرن (CPI Film)',
      cost: 10,
      creaseBonus: -8,
      durabilityBonus: -12,
      prestigeBonus: -4,
      desc: 'مرنة ورخيصة لكنها قابلة للخدش السريع وتبرز خط الطي تحت الضوء.'
    },
    {
      id: 'utg_std',
      name: 'زجاج مرن فائق النحافة (UTG Gen 2)',
      cost: 26,
      creaseBonus: 6,
      durabilityBonus: 6,
      prestigeBonus: 4,
      desc: 'ملمس زجاجي ناعم ومقاومة جيدة للطي المتكرر بتكلفة متوازنة.'
    },
    {
      id: 'utg_armor',
      name: 'زجاج UTG مقوّى مضاد للتجعد (Armor UTG)',
      cost: 48,
      creaseBonus: 16,
      durabilityBonus: 16,
      prestigeBonus: 10,
      desc: 'أعلى مقاومة للخدش والطي مع إخفاء شبه تام للتجعد في الشاشة الداخلية.'
    }
  ];

  var COVER_DISPLAYS = [
    {
      id: 'cover_mini',
      name: 'شاشة غلاف مصغّرة (إشعارات 60Hz)',
      cost: 14,
      volumeCm3: 0.6,
      weightG: 6,
      powerW: 0.16,
      usabilityBonus: 0,
      prestigeBonus: 0,
      desc: 'تكفي للإشعارات والساعة والسيلفي السريع بأقل تكلفة واستهلاك طاقة.'
    },
    {
      id: 'cover_full',
      name: 'شاشة غلاف كاملة OLED 120Hz',
      cost: 38,
      volumeCm3: 1.2,
      weightG: 12,
      powerW: 0.34,
      usabilityBonus: 10,
      prestigeBonus: 6,
      desc: 'استخدام كامل للتطبيقات دون فتح الهاتف بسلاسة 120Hz ممتازة.'
    },
    {
      id: 'cover_ltpo',
      name: 'شاشة غلاف LTPO فائقة السطوع',
      cost: 64,
      volumeCm3: 1.1,
      weightG: 11,
      powerW: 0.26,
      usabilityBonus: 16,
      prestigeBonus: 12,
      desc: 'تجربة شاشة خارجية رائدة بدون أي تنازل مع توفير ذكي للطاقة (LTPO).'
    }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  PW.FoldablesData = {
    FORM_FACTORS: FORM_FACTORS,
    HINGE_TYPES: HINGE_TYPES,
    UTG_LAYERS: UTG_LAYERS,
    COVER_DISPLAYS: COVER_DISPLAYS,
    getFormFactor: function (id) { return findById(FORM_FACTORS, id); },
    getHinge: function (id) { return findById(HINGE_TYPES, id); },
    getUtg: function (id) { return findById(UTG_LAYERS, id); },
    getCoverDisplay: function (id) { return findById(COVER_DISPLAYS, id); }
  };
})(window.PW = window.PW || {});
