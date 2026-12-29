/* =========================================================
   كتالوج القطع الداخلية والمورّدين (Batch 3)
   كل قطعة تستهلك حجماً حقيقياً (cm³) ووزناً (g) وطاقة (W) وتكلفة ($)
   ========================================================= */
(function (PW) {
  'use strict';

  var SOCS = [
    {
      id: 'unicore_t620',
      name: 'UniCore T620',
      supplier: 'يونيكـور',
      tier: 'اقتصادي',
      nodeNm: 12,
      nodeEff: 0.14,
      perfScore: 34,
      ispScore: 30,
      peakPowerW: 4.8,
      avgPowerW: 1.45,
      volumeCm3: 2.2,
      weightG: 5,
      cost: 18,
      desc: 'رخيص جداً للفئة الاقتصادية، لكن دقة 12nm تستهلك طاقة أكبر.'
    },
    {
      id: 'unicore_t820',
      name: 'UniCore T820 5G',
      supplier: 'يونيكـور',
      tier: 'اقتصادي+',
      nodeNm: 6,
      nodeEff: 0.28,
      perfScore: 52,
      ispScore: 46,
      peakPowerW: 5.9,
      avgPowerW: 1.25,
      volumeCm3: 2.5,
      weightG: 6,
      cost: 34,
      desc: 'أداء يومي مستقر بدقة 6nm وسعر مناسب للهواتف تحت 200$.'
    },
    {
      id: 'dimensa_v7200',
      name: 'Vector 7200',
      supplier: 'ديمينسا',
      tier: 'متوسط',
      nodeNm: 4,
      nodeEff: 0.42,
      perfScore: 68,
      ispScore: 62,
      peakPowerW: 6.8,
      avgPowerW: 1.12,
      volumeCm3: 2.8,
      weightG: 6,
      cost: 56,
      desc: 'توازن ممتاز وكفاءة حرارية عالية في الفئة المتوسطة.'
    },
    {
      id: 'dimensa_v8300',
      name: 'Vector 8300 Ultra',
      supplier: 'ديمينسا',
      tier: 'قاتل الفئة المتوسطة',
      nodeNm: 4,
      nodeEff: 0.44,
      perfScore: 84,
      ispScore: 72,
      peakPowerW: 9.2,
      avgPowerW: 1.32,
      volumeCm3: 3.1,
      weightG: 7,
      cost: 82,
      desc: 'أداء ألعاب خارق بسعر منافس جداً؛ يحتاج تبريداً جيداً.'
    },
    {
      id: 'qualtron_d7g3',
      name: 'Drakon 7+ Gen 3',
      supplier: 'كوالترون',
      tier: 'متوسط عليا',
      nodeNm: 4,
      nodeEff: 0.48,
      perfScore: 81,
      ispScore: 84,
      peakPowerW: 8.1,
      avgPowerW: 1.15,
      volumeCm3: 3.0,
      weightG: 7,
      cost: 96,
      desc: 'معالج صور ISP متفوق واستقرار رائع مع مودم قوي.'
    },
    {
      id: 'dimensa_v9400',
      name: 'Vector 9400 Max',
      supplier: 'ديمينسا',
      tier: 'رائد',
      nodeNm: 3,
      nodeEff: 0.56,
      perfScore: 95,
      ispScore: 86,
      peakPowerW: 11.4,
      avgPowerW: 1.30,
      volumeCm3: 3.5,
      weightG: 8,
      cost: 138,
      desc: 'وحش أنوية كبيرة بدقة 3nm؛ أرخص من كوالترون الرائد لكنه ساخن تحت الضغط.'
    },
    {
      id: 'qualtron_d8e',
      name: 'Drakon 8 Elite',
      supplier: 'كوالترون',
      tier: 'قمة الرائد',
      nodeNm: 3,
      nodeEff: 0.58,
      perfScore: 100,
      ispScore: 98,
      peakPowerW: 12.2,
      avgPowerW: 1.28,
      volumeCm3: 3.6,
      weightG: 8,
      cost: 178,
      desc: 'أقوى معالج ومُعالج صور في السوق؛ يتطلب غرفة تبريد بخاري لمنع الاختناق.'
    }
  ];

  var MEMORY_OPTIONS = [
    { id: '4_64_emmc', name: '4GB / 64GB (eMMC)', perfBonus: -6, powerW: 0.18, volumeCm3: 0.8, weightG: 2, cost: 11 },
    { id: '6_128_ufs2', name: '6GB / 128GB (UFS 2.2)', perfBonus: 0, powerW: 0.22, volumeCm3: 1.0, weightG: 2, cost: 19 },
    { id: '8_256_ufs3', name: '8GB / 256GB (UFS 3.1)', perfBonus: 5, powerW: 0.26, volumeCm3: 1.2, weightG: 3, cost: 32 },
    { id: '12_256_ufs4', name: '12GB / 256GB (UFS 4.0)', perfBonus: 9, powerW: 0.28, volumeCm3: 1.4, weightG: 3, cost: 48 },
    { id: '16_512_ufs4', name: '16GB / 512GB (UFS 4.0)', perfBonus: 12, powerW: 0.34, volumeCm3: 1.6, weightG: 4, cost: 74 },
    { id: '24_1tb_ufs4', name: '24GB / 1TB (LPDDR5T)', perfBonus: 15, powerW: 0.42, volumeCm3: 1.9, weightG: 5, cost: 118 }
  ];

  var DISPLAYS = [
    {
      id: 'crystal_lcd_90',
      name: 'IPS LCD 90Hz (HD+)',
      supplier: 'كريستال لايت',
      type: 'LCD',
      refreshHz: 90,
      thicknessMm: 1.72,
      avgPowerW: 1.45,
      qualityScore: 46,
      weightG: 34,
      cost: 17,
      desc: 'رخيصة لكنها أسمك بـ 0.6 مم من OLED وتسرق مساحة داخلية من البطارية!'
    },
    {
      id: 'crystal_lcd_120',
      name: 'IPS LCD 120Hz (FHD+)',
      supplier: 'كريستال لايت',
      type: 'LCD',
      refreshHz: 120,
      thicknessMm: 1.70,
      avgPowerW: 1.62,
      qualityScore: 60,
      weightG: 35,
      cost: 27,
      desc: 'تردد سلس ومريحة للعين، لكنها سميكة وتستهلك بطارية أعلى.'
    },
    {
      id: 'orient_oled_120',
      name: 'Flexible OLED 120Hz',
      supplier: 'أورينت فيجن',
      type: 'OLED',
      refreshHz: 120,
      thicknessMm: 1.15,
      avgPowerW: 1.18,
      qualityScore: 78,
      weightG: 26,
      cost: 44,
      desc: 'نحيفة وتوفر حجماً داخلياً ممتازاً بألوان غنية وسعر متوازن.'
    },
    {
      id: 'orient_oled_144',
      name: 'Gaming OLED 144Hz',
      supplier: 'أورينت فيجن',
      type: 'OLED',
      refreshHz: 144,
      thicknessMm: 1.18,
      avgPowerW: 1.38,
      qualityScore: 84,
      weightG: 27,
      cost: 58,
      desc: 'مثالية للألعاب باستجابة لمس فائقة وتردد 144Hz.'
    },
    {
      id: 'luminex_ltpo_120',
      name: 'LTPO AMOLED 120Hz Pro',
      supplier: 'لومينيكس',
      type: 'LTPO',
      refreshHz: 120,
      thicknessMm: 1.05,
      avgPowerW: 0.94,
      qualityScore: 94,
      weightG: 24,
      cost: 86,
      desc: 'فائقة النحافة (1.05 مم) وموفرة جداً للطاقة بسطوع رائد تحت الشمس.'
    },
    {
      id: 'luminex_tandem_2k',
      name: 'Tandem LTPO 2K Ultra',
      supplier: 'لومينيكس',
      type: 'LTPO',
      refreshHz: 120,
      thicknessMm: 1.02,
      avgPowerW: 1.04,
      qualityScore: 100,
      weightG: 25,
      cost: 122,
      desc: 'قمة الشاشات العالمية؛ أنحف لوحة وأعلى دقة ألوان وسطوع 3000 شمعة.'
    }
  ];

  var MAIN_CAMERAS = [
    {
      id: 'vision_48_eco',
      name: 'VisionPro 48MP (1/2.5")',
      supplier: 'فيجن برو',
      mp: 48,
      hasOis: false,
      lightScore: 42,
      depthMm: 6.4,
      volumeCm3: 1.4,
      weightG: 4,
      cost: 9,
      desc: 'حساس صغير بلا بروز؛ يكفي للفئة الاقتصادية فقط.'
    },
    {
      id: 'sensora_108_std',
      name: 'Sensora 108MP (1/1.67")',
      supplier: 'سنسورا',
      mp: 108,
      hasOis: false,
      lightScore: 58,
      depthMm: 7.6,
      volumeCm3: 2.3,
      weightG: 6,
      cost: 19,
      desc: 'رقم تسويقي جذّاب للجمهور العادي، لكنه يفتقد التثبيت البصري OIS.'
    },
    {
      id: 'sensora_200_ois',
      name: 'Sensora 200MP OIS (1/1.4")',
      supplier: 'سنسورا',
      mp: 200,
      hasOis: true,
      lightScore: 76,
      depthMm: 8.9,
      volumeCm3: 3.4,
      weightG: 9,
      cost: 38,
      desc: 'تفاصيل هائلة وتقريب رقمي ممتاز مع تثبيت بصري، وبروز متوسط.'
    },
    {
      id: 'solaris_luna_50',
      name: 'Luna 50MP OIS (1/1.3")',
      supplier: 'سولاريس أوبتكس',
      mp: 50,
      hasOis: true,
      lightScore: 90,
      depthMm: 9.4,
      volumeCm3: 3.8,
      weightG: 10,
      cost: 54,
      desc: 'استقبال ضوء ليلي استثنائي وألوان طبيعية؛ يفضّله المراجعون التقنيون.'
    },
    {
      id: 'solaris_luna_1inch',
      name: 'Luna 50MP 1-Inch Ultra',
      supplier: 'سولاريس أوبتكس',
      mp: 50,
      hasOis: true,
      lightScore: 100,
      depthMm: 10.9,
      volumeCm3: 5.4,
      weightG: 15,
      cost: 88,
      desc: 'ملك التصوير الاحترافي! لكنه عميق جداً ويفرض بروز كاميرا كبيراً في الهواتف النحيفة.'
    }
  ];

  var SECONDARY_CAMERAS = [
    {
      id: 'sec_basic',
      name: 'عدسة مساعدة 2MP (اقتصادية)',
      versatilityBonus: 0,
      depthMm: 5.5,
      volumeCm3: 0.5,
      weightG: 2,
      cost: 3,
      desc: 'لا تأخذ مساحة، لكنها لا تعجب محبي التصوير.'
    },
    {
      id: 'sec_uw12',
      name: 'زاوية واسعة 12MP',
      versatilityBonus: 8,
      depthMm: 6.4,
      volumeCm3: 1.4,
      weightG: 4,
      cost: 12,
      desc: 'تغطية ممتازة للمشاهد الواسعة بحجم داخلي معقول.'
    },
    {
      id: 'sec_uw_tele3x',
      name: 'واسعة 50MP + تقريب بصري 3x',
      versatilityBonus: 16,
      depthMm: 8.2,
      volumeCm3: 2.9,
      weightG: 8,
      cost: 31,
      desc: 'تشكيلة رائدة للبورتريه والتصوير اليومي المتكامل.'
    },
    {
      id: 'sec_periscope_5x',
      name: 'واسعة 50MP + بيريسكوب 5x OIS',
      versatilityBonus: 24,
      depthMm: 9.2,
      volumeCm3: 5.2,
      weightG: 14,
      cost: 58,
      desc: 'تقريب بصري خارق بموشور أفقي؛ يلتهم 5.2 سم³ من مساحة البطارية!'
    }
  ];

  var COOLING_SYSTEMS = [
    {
      id: 'graphite_sheet',
      name: 'شريحة جرافيت قياسية',
      supplier: 'تيرمـا فلو',
      dissW: 1.6,
      volumeCm3: 0.4,
      weightG: 3,
      cost: 3,
      blocksIp68: false,
      desc: 'لا تأخذ مساحة تقريباً، مناسبة فقط للمعالجات الاقتصادية والمتوسطة الخفيفة.'
    },
    {
      id: 'copper_pipe',
      name: 'أنبوب حراري نحاسي',
      supplier: 'تيرمـا فلو',
      dissW: 3.1,
      volumeCm3: 1.8,
      weightG: 8,
      cost: 9,
      blocksIp68: false,
      desc: 'خيار متوازن يهدّئ معالجات الفئة المتوسطة العليا.'
    },
    {
      id: 'vc_medium',
      name: 'غرفة تبريد بخاري VC (3500mm²)',
      supplier: 'تيرمـا فلو',
      dissW: 4.9,
      volumeCm3: 3.4,
      weightG: 13,
      cost: 19,
      blocksIp68: false,
      desc: 'توزيع حراري ممتاز للمعالجات الرائدة مقابل مساحة متوسطة.'
    },
    {
      id: 'vc_ultra_xl',
      name: 'غرفة بخاري عملاقة XL (6200mm²)',
      supplier: 'تيرمـا فلو',
      dissW: 6.7,
      volumeCm3: 5.6,
      weightG: 21,
      cost: 34,
      blocksIp68: false,
      desc: 'تروّض Drakon 8 Elite وVector 9400 بثبات عالٍ، لكنها تقتطع من البطارية.'
    },
    {
      id: 'active_fan',
      name: 'مروحة تبريد نشطة + VC',
      supplier: 'تيرمـا فلو',
      dissW: 9.2,
      volumeCm3: 8.2,
      weightG: 28,
      cost: 48,
      blocksIp68: true,
      desc: 'استقرار حراري 100% للألعاب الشاقة! لكنها ضخمة وتمنع مقاومة الماء IP68.'
    }
  ];

  var BATTERY_CHEMISTRIES = [
    {
      id: 'lipo_std',
      name: 'ليثيوم-بوليمر قياسية',
      supplier: 'توريد عام',
      densityMahPerCm3: 195,
      weightPer1000MahG: 14.5,
      costPer1000Mah: 2.8,
      desc: 'الأرخص والأكثر انتشاراً؛ كثافة طاقة عادية.'
    },
    {
      id: 'lipo_hd',
      name: 'ليثيوم عالية الكثافة HD',
      supplier: 'فولتيكس',
      densityMahPerCm3: 215,
      weightPer1000MahG: 13.8,
      costPer1000Mah: 4.2,
      desc: 'تمنحك +10% سعة إضافية داخل نفس الحجم.'
    },
    {
      id: 'si_carbon',
      name: 'سيليكون-كربون (Si/C)',
      supplier: 'فولتيكس',
      densityMahPerCm3: 248,
      weightPer1000MahG: 12.9,
      costPer1000Mah: 6.8,
      desc: 'سحر الهندسة الحديثة! تتيح 6500mAh+ داخل هاتف نحيف بتكلفة أعلى.'
    }
  ];

  var CHARGING_TIERS = [
    { id: '18w', name: '18W قياسي', watts: 18, dualCell: false, volumeFactor: 1.0, cost: 2, score: 35 },
    { id: '33w', name: '33W سريع', watts: 33, dualCell: false, volumeFactor: 1.0, cost: 5, score: 58 },
    { id: '67w', name: '67W توربو (خليتان)', watts: 67, dualCell: true, volumeFactor: 1.06, cost: 11, score: 78 },
    { id: '100w', name: '100W فائق (خليتان)', watts: 100, dualCell: true, volumeFactor: 1.09, cost: 18, score: 92 },
    { id: '150w', name: '150W خارق (خليتان)', watts: 150, dualCell: true, volumeFactor: 1.13, cost: 28, score: 100 }
  ];

  var WIRELESS_TIERS = [
    { id: 'none', name: 'بدون شحن لاسلكي', watts: 0, volumeCm3: 0, weightG: 0, cost: 0 },
    { id: '15w', name: 'لاسلكي 15W Qi', watts: 15, volumeCm3: 1.9, weightG: 6, cost: 8 },
    { id: '50w', name: 'لاسلكي سريع 50W', watts: 50, volumeCm3: 2.9, weightG: 10, cost: 17 }
  ];

  var IP_RATINGS = [
    { id: 'none', name: 'بدون شهادة مقاومة', volumeCm3: 0, cost: 0, score: 0 },
    { id: 'ip54', name: 'IP54 (رذاذ وغبار)', volumeCm3: 0.3, cost: 4, score: 45 },
    { id: 'ip68', name: 'IP68 (غمر كامل بالماء)', volumeCm3: 0.9, cost: 13, score: 100 }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  PW.Components = {
    SOCS: SOCS,
    MEMORY_OPTIONS: MEMORY_OPTIONS,
    DISPLAYS: DISPLAYS,
    MAIN_CAMERAS: MAIN_CAMERAS,
    SECONDARY_CAMERAS: SECONDARY_CAMERAS,
    COOLING_SYSTEMS: COOLING_SYSTEMS,
    BATTERY_CHEMISTRIES: BATTERY_CHEMISTRIES,
    CHARGING_TIERS: CHARGING_TIERS,
    WIRELESS_TIERS: WIRELESS_TIERS,
    IP_RATINGS: IP_RATINGS,
    getSoC: function (id) { return findById(SOCS, id); },
    getMemory: function (id) { return findById(MEMORY_OPTIONS, id); },
    getDisplay: function (id) { return findById(DISPLAYS, id); },
    getMainCam: function (id) { return findById(MAIN_CAMERAS, id); },
    getSecCam: function (id) { return findById(SECONDARY_CAMERAS, id); },
    getCooling: function (id) { return findById(COOLING_SYSTEMS, id); },
    getBatteryChem: function (id) { return findById(BATTERY_CHEMISTRIES, id); },
    getCharging: function (id) { return findById(CHARGING_TIERS, id); },
    getWireless: function (id) { return findById(WIRELESS_TIERS, id); },
    getIpRating: function (id) { return findById(IP_RATINGS, id); }
  };
})(window.PW = window.PW || {});
