/* =========================================================
   كتالوج هندسة النظام والسوفتوير والتحديثات الهوائية (Batch 6A)
   منفصل عن المحرك لسهولة التوسعة
   ========================================================= */
(function (PW) {
  'use strict';

  var OS_PROFILES = [
    {
      id: 'stock_clean',
      name: 'واجهة خام نظيفة (Pure OS)',
      ramFootprintGb: 2.2,
      batteryFactor: 1.12,
      thermalFactor: 0.94,
      fluidityScore: 92,
      featureScore: 68,
      baseBugRisk: 10,
      devCostPerUnit: 4,
      adSubsidyPerUnit: 0,
      desc: 'خفيفة جداً على الرام والبطارية والحرارة، محبوبة لدى التقنيين لكنها قليلة الميزات الإضافية.'
    },
    {
      id: 'balanced_ui',
      name: 'واجهة متوازنة حديثة (Nova UI)',
      ramFootprintGb: 3.1,
      batteryFactor: 1.04,
      thermalFactor: 0.99,
      fluidityScore: 85,
      featureScore: 84,
      baseBugRisk: 16,
      devCostPerUnit: 9,
      adSubsidyPerUnit: 0,
      desc: 'توازن ممتاز بين سلاسة الحركة والميزات الذكية واستقرار الاستهلاك.'
    },
    {
      id: 'gaming_os',
      name: 'نظام ألعاب وتوربو (HyperPlay OS)',
      ramFootprintGb: 3.4,
      batteryFactor: 0.97,
      thermalFactor: 1.03,
      fluidityScore: 90,
      featureScore: 82,
      baseBugRisk: 19,
      devCostPerUnit: 12,
      adSubsidyPerUnit: 0,
      perfBonus: 5,
      desc: 'يرفع ثبات الإطارات والأداء الخام (+5)، لكنه يستهلك طاقة وحرارة أعلى قليلاً.'
    },
    {
      id: 'luxury_suite',
      name: 'منظومة فاخرة متكاملة (Aura Pro OS)',
      ramFootprintGb: 4.2,
      batteryFactor: 1.06,
      thermalFactor: 0.97,
      fluidityScore: 94,
      featureScore: 98,
      baseBugRisk: 22,
      devCostPerUnit: 22,
      adSubsidyPerUnit: 0,
      desc: 'أعلى فخامة وتكامل ذكاء اصطناعي؛ تحتاج 8GB رام فأكثر ومستوى QA عالياً لتتألق.'
    },
    {
      id: 'ad_heavy_ui',
      name: 'واجهة اقتصادية مدعومة بإعلانات',
      ramFootprintGb: 4.0,
      batteryFactor: 0.90,
      thermalFactor: 1.08,
      fluidityScore: 58,
      featureScore: 62,
      baseBugRisk: 26,
      devCostPerUnit: 0,
      adSubsidyPerUnit: 12,
      desc: 'تخفض تكلفة التصنيع بـ $12 للوحدة عبر الإعلانات المدمجة، لكنها تثقل النظام وتغضب المراجعين!'
    }
  ];

  var CAMERA_ALGOS = [
    {
      id: 'cam_basic',
      name: 'معالجة صور قياسية',
      photoBonus: 0,
      nightBonus: 0,
      devCostPerUnit: 0,
      bugRiskAdd: 0,
      desc: 'تعتمد على العتاد الخام فقط دون تحسينات برمجية إضافية.'
    },
    {
      id: 'cam_hdr',
      name: 'محرك HDR ذكي وتصحيح ألوان',
      photoBonus: 7,
      nightBonus: 6,
      devCostPerUnit: 5,
      bugRiskAdd: 3,
      desc: 'تحسين ملحوظ للصور النهارية وتوازن الإضاءة بتكلفة معقولة.'
    },
    {
      id: 'cam_night_ai',
      name: 'محرك التصوير الليلي المتقدم (Multi-Frame)',
      photoBonus: 13,
      nightBonus: 16,
      devCostPerUnit: 13,
      bugRiskAdd: 6,
      desc: 'ينقذ الحساسات المتوسطة ليلاً ويقلّص الضوضاء بوضوح.'
    },
    {
      id: 'cam_cinema_pro',
      name: 'خوارزميات سينمائية Neural RAW',
      photoBonus: 19,
      nightBonus: 23,
      devCostPerUnit: 24,
      bugRiskAdd: 9,
      desc: 'ذروة التصوير الحاسوبي؛ قد تمنح هاتفك وسم SOFTWARE_RESCUE في المراجعات!'
    }
  ];

  var QA_LEVELS = [
    {
      id: 'qa_rush',
      name: 'إطلاق متسرع (اختبار سريع)',
      bugMultiplier: 1.45,
      costPerUnit: 0,
      desc: 'بلا تكلفة إضافية، لكن احتمالية ظهور أخطاء برمجية قاتلة عند الإطلاق مرتفعة جداً!'
    },
    {
      id: 'qa_std',
      name: 'اختبار جودة قياسي (Beta QA)',
      bugMultiplier: 0.72,
      costPerUnit: 5,
      desc: 'يكشف معظم المشاكل الحرجة قبل الشحن بسعر متوازن.'
    },
    {
      id: 'qa_deep',
      name: 'تدقيق شامل (Zero-Bug Lab)',
      bugMultiplier: 0.30,
      costPerUnit: 14,
      desc: 'أعلى استقرار يومي وخلوّ شبه تام من الأخطاء، محبوب في فئة الفخامة والأعمال.'
    }
  ];

  var UPDATE_POLICIES = [
    {
      id: 'upd_1y',
      name: 'سنة واحدة فقط',
      years: 1,
      trustBonus: -4,
      luxuryBonus: -14,
      costPerUnit: 0,
      desc: 'مقبولة للفئة الاقتصادية الرخيصة، لكنها تضر سمعة الهواتف الغالية.'
    },
    {
      id: 'upd_3y',
      name: '3 سنوات تحديثات رئيسية',
      years: 3,
      trustBonus: 2,
      luxuryBonus: 4,
      costPerUnit: 4,
      desc: 'المعيار الجيد للفئة المتوسطة والمتوسطة العليا.'
    },
    {
      id: 'upd_5y',
      name: '5 سنوات دعم وأمان',
      years: 5,
      trustBonus: 6,
      luxuryBonus: 12,
      costPerUnit: 10,
      desc: 'تمنح ثقة قوية للمشترين وترفع جاذبية الهاتف لفئة الأعمال.'
    },
    {
      id: 'upd_7y',
      name: '7 سنوات دعم رائد (Long-Term)',
      years: 7,
      trustBonus: 10,
      luxuryBonus: 18,
      costPerUnit: 18,
      desc: 'التزام استثنائي ينافس أورورا وكوزموس ويطيل عمر مبيعات الهاتف.'
    }
  ];

  var OTA_PATCHES = [
    {
      id: 'ota_bugfix',
      name: 'تحديث إصلاح الأخطاء والاستقرار (Hotfix)',
      cost: 8000,
      bugReduction: 18,
      batteryBoost: 0.02,
      thermalBoost: 0,
      cameraBoost: 0,
      reviewBoostBase: 0.7,
      trustBoost: 2,
      desc: 'يعالج الأعطال والتقطيع فوراً ويُصدر تحديثاً إيجابياً للمراجعات وينقذ المبيعات!'
    },
    {
      id: 'ota_thermal_bat',
      name: 'تحديث تحسين الطاقة والحرارة (Power Tune)',
      cost: 14000,
      bugReduction: 6,
      batteryBoost: 0.08,
      thermalBoost: 6,
      cameraBoost: 0,
      reviewBoostBase: 0.55,
      trustBoost: 2,
      desc: 'يُحسّن جدولة المعالج لتخفيف الاختناق الحراري وزيادة ساعات البطارية.'
    },
    {
      id: 'ota_camera_ai',
      name: 'تحديث خوارزميات الكاميرا الليلية (Camera OTA)',
      cost: 16000,
      bugReduction: 4,
      batteryBoost: 0,
      thermalBoost: 0,
      cameraBoost: 9,
      reviewBoostBase: 0.6,
      trustBoost: 2,
      desc: 'يرفع جودة التصوير الليلي والألوان بعد البيع وينعش شريحة محبي التصوير.'
    },
    {
      id: 'ota_major_os',
      name: 'ترقية إصدار نظام رئيسي (Major OS Upgrade)',
      cost: 28000,
      bugReduction: 10,
      batteryBoost: 0.05,
      thermalBoost: 4,
      cameraBoost: 5,
      reviewBoostBase: 0.9,
      trustBoost: 4,
      desc: 'يُعيد إحياء الطلب على الهاتف في السوق ويمنح دفعة قوية لثقة العلامة التجارية!'
    }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  PW.Software = {
    OS_PROFILES: OS_PROFILES,
    CAMERA_ALGOS: CAMERA_ALGOS,
    QA_LEVELS: QA_LEVELS,
    UPDATE_POLICIES: UPDATE_POLICIES,
    OTA_PATCHES: OTA_PATCHES,
    getOsProfile: function (id) { return findById(OS_PROFILES, id); },
    getCameraAlgo: function (id) { return findById(CAMERA_ALGOS, id); },
    getQaLevel: function (id) { return findById(QA_LEVELS, id); },
    getUpdatePolicy: function (id) { return findById(UPDATE_POLICIES, id); },
    getOtaPatch: function (id) { return findById(OTA_PATCHES, id); }
  };
})(window.PW = window.PW || {});
