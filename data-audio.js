/* =========================================================
   كتالوج هندسة الصوتيات ومحركات الاهتزاز الخطية (Batch 7A)
   المورّد الرئيسي: أكوستيكا لابز (Acoustica Labs) + المكونات القياسية
   ========================================================= */
(function (PW) {
  'use strict';

  var SPEAKER_SETUPS = [
    {
      id: 'mono_basic',
      name: 'سماعة أحادية سفلية (Mono)',
      supplier: 'قياسي',
      driverQuality: 42,
      symmetryFactor: 0.72,
      maxDb: 78,
      baseVolCm3: 0.85,
      weightG: 3,
      cost: 2,
      isStereo: false,
      desc: 'رخيصة وصغيرة الحجم، لكنها تفقد التوزيع المكاني للألعاب وتغضب شريحة الفخامة.'
    },
    {
      id: 'stereo_hybrid',
      name: 'ستيريو هجين (سفلية + سماعة مكالمات)',
      supplier: 'قياسي',
      driverQuality: 68,
      symmetryFactor: 0.88,
      maxDb: 84,
      baseVolCm3: 1.45,
      weightG: 5,
      cost: 6,
      isStereo: true,
      desc: 'توازن ممتاز للتكلفة والمساحة؛ الصوت جيد لكنه غير متماثل تماماً بين اليمين واليسار.'
    },
    {
      id: 'stereo_sym',
      name: 'ستيريو متماثل مزدوج (Acoustica Dual)',
      supplier: 'أكوستيكا (Acoustica Labs)',
      driverQuality: 88,
      symmetryFactor: 1.00,
      maxDb: 89,
      baseVolCm3: 2.35,
      weightG: 8,
      cost: 15,
      isStereo: true,
      desc: 'سماعتان متطابقتان بتوازن سينمائي نقي؛ يتطلب حيزاً إضافياً قرب الحافة العلوية.'
    },
    {
      id: 'quad_cinema',
      name: 'نظام رباعي الأبعاد للألعاب (Acoustica Quad)',
      supplier: 'أكوستيكا (Acoustica Labs)',
      driverQuality: 98,
      symmetryFactor: 1.06,
      maxDb: 93,
      baseVolCm3: 3.55,
      weightG: 12,
      cost: 26,
      isStereo: true,
      desc: 'قمة الصوت المحيطي والجهير العميق، لكنه يقتطع مساحة ملموسة من البطارية!'
    }
  ];

  // حجرة الرنين الصوتي (Acoustic Resonance Chamber — تؤثر لوغاريتمياً على عمق الـ Bass!)
  var CHAMBER_SIZES = [
    {
      id: 'chamber_micro',
      name: 'حجرة مصغّرة (0.5 سم³)',
      volumeCm3: 0.5,
      cost: 0,
      desc: 'توفّر المساحة القصوى للبطارية، لكن الصوت يبدو حاداً وضعيف الـ Bass.'
    },
    {
      id: 'chamber_std',
      name: 'حجرة قياسية متوازنة (1.1 سم³)',
      volumeCm3: 1.1,
      cost: 2,
      desc: 'عمق صوتي متوازن يناسب معظم الهواتف المتوسطة واليومية.'
    },
    {
      id: 'chamber_deep',
      name: 'حجرة رنين عميقة (2.0 سم³)',
      volumeCm3: 2.0,
      cost: 5,
      desc: 'تمنح جهيراً (Bass) دافئاً وواضحاً يحبه عشاق الوسائط والألعاب.'
    },
    {
      id: 'chamber_sub',
      name: 'صندوق رنين فائق (3.1 سم³ — Sub-Box)',
      volumeCm3: 3.1,
      cost: 9,
      desc: 'أعمق Bass ممكن داخل هاتف ذكي، لكنه يأكل حيزاً حقيقياً من الغرفة المغلقة!'
    }
  ];

  var MIC_ARRAYS = [
    {
      id: 'mic_basic',
      name: 'ميكروفونان قياسيان',
      micScore: 48,
      windCancel: false,
      volumeCm3: 0.25,
      cost: 2,
      desc: 'كافٍ للمكالمات اليومية فقط؛ يعاني في التصوير الخارجي وسط الضجيج.'
    },
    {
      id: 'mic_enc',
      name: 'مصفوفة ثلاثية مع عزل ضوضاء ENC',
      micScore: 76,
      windCancel: true,
      volumeCm3: 0.45,
      cost: 7,
      desc: 'التقاط صوت نقي للفيديو والمكالمات مع تقليل ضجيج الرياح.'
    },
    {
      id: 'mic_studio',
      name: '4 ميكروفونات استوديو (Acoustica Spatial)',
      micScore: 96,
      windCancel: true,
      volumeCm3: 0.70,
      cost: 16,
      desc: 'جودة تسجيل احترافية لصنّاع المحتوى مع زوم صوتي ذكي وعزل فائق!'
    }
  ];

  var HAPTIC_MOTORS = [
    {
      id: 'erm_rotor',
      name: 'محرك دائري اقتصادي (ERM Rotor)',
      hapticsScore: 34,
      responseMs: 38,
      volumeCm3: 0.55,
      weightG: 3,
      cost: 2,
      isCheapBuzzer: true,
      desc: 'صغير ورخيص جداً، لكنه يصدر طنيناً رخيصاً يكرهه مستخدمو الفئة الرائدة.'
    },
    {
      id: 'z_linear',
      name: 'محرك خطي متوسط (Z-Axis Linear)',
      hapticsScore: 66,
      responseMs: 16,
      volumeCm3: 0.90,
      weightG: 4,
      cost: 6,
      isCheapBuzzer: false,
      desc: 'استجابة واضحة ومريحة للكتابة والإشعارات بمساحة معقولة.'
    },
    {
      id: 'x_linear_pro',
      name: 'محرك خطي عريض (X-Axis Wideband)',
      hapticsScore: 90,
      responseMs: 7,
      volumeCm3: 1.45,
      weightG: 6,
      cost: 13,
      isCheapBuzzer: false,
      desc: 'إحساس لمسي دقيق وفوري يشبه النقر الميكانيكي الحقيقي.'
    },
    {
      id: 'dual_x_acoustica',
      name: 'محركان خطيان متزامنان (Acoustica Dual-X)',
      hapticsScore: 100,
      responseMs: 4,
      volumeCm3: 2.25,
      weightG: 9,
      cost: 22,
      isCheapBuzzer: false,
      desc: 'اهتزاز مجسّم لليمين واليسار في الألعاب وتجربة لمسية مذهلة، يأخذ حيزاً ملموساً.'
    }
  ];

  var TUNING_SEALS = [
    {
      id: 'tune_none',
      name: 'ضبط مصنعي قياسي',
      tuningFactor: 0.92,
      cost: 0,
      prestigeBonus: 0,
      desc: 'بدون تكلفة إضافية؛ يعتمد على قدرات السماعة والحجرة فقط.'
    },
    {
      id: 'tune_inhouse',
      name: 'ضبط هندسي داخلي (EQ Pro)',
      tuningFactor: 1.03,
      cost: 4,
      prestigeBonus: 3,
      desc: 'معايرة متوازنة للترددات تمنع التشويش عند رفع الصوت.'
    },
    {
      id: 'tune_acoustica',
      name: 'ختم اعتماد Acoustica Labs الرسمي',
      tuningFactor: 1.14,
      cost: 12,
      prestigeBonus: 8,
      desc: 'أعلى نقاء صوتي مع شعار اعتماد يرفع جاذبية الهاتف للوسائط والفخامة.'
    }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  PW.AudioParts = {
    SPEAKER_SETUPS: SPEAKER_SETUPS,
    CHAMBER_SIZES: CHAMBER_SIZES,
    MIC_ARRAYS: MIC_ARRAYS,
    HAPTIC_MOTORS: HAPTIC_MOTORS,
    TUNING_SEALS: TUNING_SEALS,
    HEADPHONE_JACK: { volumeCm3: 1.15, weightG: 3, cost: 3, ip68ExtraCost: 5 },
    getSpeaker: function (id) { return findById(SPEAKER_SETUPS, id); },
    getChamber: function (id) { return findById(CHAMBER_SIZES, id); },
    getMic: function (id) { return findById(MIC_ARRAYS, id); },
    getHaptic: function (id) { return findById(HAPTIC_MOTORS, id); },
    getTuning: function (id) { return findById(TUNING_SEALS, id); }
  };
})(window.PW = window.PW || {});
