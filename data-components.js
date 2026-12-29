/* =========================================================
   كتالوج القطع الداخلية وسلاسل التوريد (Batch 3B)
   المورّدون: كوالترون، ديمينسا، يونيكـور، لومينيكس، أورينت فيجن،
   كريستال لايت، سولاريس، سنسورا، فيجن برو، تيرما فلو، فولتيكس
   ========================================================= */
(function (PW) {
  'use strict';

  var SOCS = [
    {
      id: 'unicore_a55',
      name: 'UniCore A55',
      supplier: 'يونيكـور (UniCore)',
      tier: 'budget',
      nodeNm: 12,
      perfScore: 34,
      ispScore: 30,
      peakPowerW: 4.8,
      idlePowerW: 0.75,
      efficiency: 0.56,
      volumeCm3: 2.1,
      weightG: 5,
      cost: 16,
      desc: 'معالج اقتصادي رخيص متوفر بكثرة، لكنه بدقة 12nm واستهلاكه متوسط.'
    },
    {
      id: 'unicore_g40',
      name: 'UniCore G40 Turbo',
      supplier: 'يونيكـور (UniCore)',
      tier: 'budget',
      nodeNm: 6,
      perfScore: 48,
      ispScore: 42,
      peakPowerW: 5.5,
      idlePowerW: 0.65,
      efficiency: 0.66,
      volumeCm3: 2.2,
      weightG: 5,
      cost: 28,
      desc: 'قفزة مقبولة للفئة الاقتصادية بأداء يومي مستقر وتكلفة منخفضة.'
    },
    {
      id: 'dimensa_v7100',
      name: 'Dimensa Vector 7100',
      supplier: 'ديمينسا (Dimensa)',
      tier: 'mid',
      nodeNm: 4,
      perfScore: 66,
      ispScore: 58,
      peakPowerW: 6.4,
      idlePowerW: 0.52,
      efficiency: 0.80,
      volumeCm3: 2.4,
      weightG: 6,
      cost: 52,
      desc: 'كفاءة حرارية ممتازة وسعر منافس لهواتف الفئة المتوسطة.'
    },
    {
      id: 'qualtron_d7s',
      name: 'Qualtron Drakon 7s',
      supplier: 'كوالترون (Qualtron)',
      tier: 'mid_high',
      nodeNm: 4,
      perfScore: 76,
      ispScore: 76,
      peakPowerW: 7.2,
      idlePowerW: 0.50,
      efficiency: 0.82,
      volumeCm3: 2.5,
      weightG: 6,
      cost: 78,
      desc: 'معالج صور ISP متفوق ومودم مستقر جداً بسعر متوسط-عالي.'
    },
    {
      id: 'dimensa_v8300',
      name: 'Dimensa Vector 8300 Max',
      supplier: 'ديمينسا (Dimensa)',
      tier: 'upper_mid',
      nodeNm: 4,
      perfScore: 86,
      ispScore: 70,
      peakPowerW: 9.2,
      idlePowerW: 0.54,
      efficiency: 0.78,
      volumeCm3: 2.7,
      weightG: 7,
      cost: 88,
      desc: 'قاتل الفئة الرائدة للألعاب! قوة خام عالية بسعر أقل بـ 30% من كوالترون.'
    },
    {
      id: 'dimensa_v9200',
      name: 'Dimensa Vector 9200 Pro',
      supplier: 'ديمينسا (Dimensa)',
      tier: 'flagship',
      nodeNm: 3,
      perfScore: 95,
      ispScore: 82,
      peakPowerW: 10.8,
      idlePowerW: 0.46,
      efficiency: 0.87,
      volumeCm3: 2.9,
      weightG: 7,
      cost: 128,
      desc: 'معالج رائد بدقة 3nm ينافس القمة بأداء ألعاب شرس، يحتاج تبريداً محترماً.'
    },
    {
      id: 'qualtron_d8g1',
      name: 'Qualtron Drakon 8 Elite',
      supplier: 'كوالترون (Qualtron)',
      tier: 'flagship',
      nodeNm: 3,
      perfScore: 100,
      ispScore: 98,
      peakPowerW: 12.2,
      idlePowerW: 0.45,
      efficiency: 0.85,
      volumeCm3: 3.1,
      weightG: 8,
      cost: 175,
      desc: 'ملك الأداء ومعالجة الصور عالمياً، لكن حرارته القصوى تفضح أي تبريد ضعيف!'
    }
  ];

  var DISPLAYS = [
    {
      id: 'crystal_lcd_60',
      name: 'CrystalLite IPS 60Hz',
      supplier: 'كريستال لايت (CrystalLite)',
      type: 'LCD',
      refreshHz: 60,
      nits: 550,
      thicknessMm: 1.65,
      powerW: 1.45,
      displayScore: 42,
      weightG: 26,
      cost: 14,
      desc: 'رخيصة ومريحة للعين، لكنها أسمك بـ 0.5 مم من OLED وتقتطع من البطارية.'
    },
    {
      id: 'crystal_lcd_120',
      name: 'CrystalLite IPS 120Hz',
      supplier: 'كريستال لايت (CrystalLite)',
      type: 'LCD',
      refreshHz: 120,
      nits: 680,
      thicknessMm: 1.70,
      powerW: 1.72,
      displayScore: 58,
      weightG: 27,
      cost: 24,
      desc: 'تردد 120Hz اقتصادي، لكن استهلاك الطاقة والسماكة الداخلية مرتفعان.'
    },
    {
      id: 'orient_oled_90',
      name: 'OrientVision OLED 90Hz',
      supplier: 'أورينت فيجن (OrientVision)',
      type: 'OLED',
      refreshHz: 90,
      nits: 1100,
      thicknessMm: 1.15,
      powerW: 1.18,
      displayScore: 72,
      weightG: 19,
      cost: 38,
      desc: 'ألوان غنية وسماكة نحيفة تمنحك مساحة داخلية إضافية بسعر ممتاز.'
    },
    {
      id: 'orient_oled_120',
      name: 'OrientVision Flex OLED 120Hz',
      supplier: 'أورينت فيجن (OrientVision)',
      type: 'OLED',
      refreshHz: 120,
      nits: 1650,
      thicknessMm: 1.10,
      powerW: 1.32,
      displayScore: 84,
      weightG: 18,
      cost: 56,
      desc: 'القيمة الأفضل للفئة المتوسطة العليا والألعاب بسطوع عالٍ.'
    },
    {
      id: 'luminex_amoled_120',
      name: 'Luminex AMOLED 120Hz HDR',
      supplier: 'لومينيكس (Luminex)',
      type: 'OLED',
      refreshHz: 120,
      nits: 2200,
      thicknessMm: 1.02,
      powerW: 1.20,
      displayScore: 93,
      weightG: 17,
      cost: 84,
      desc: 'سطوع مبهر ودقة ألوان احترافية بسمك فائق النحافة.'
    },
    {
      id: 'luminex_ltpo_pro',
      name: 'Luminex LTPO 1-120Hz Ultra',
      supplier: 'لومينيكس (Luminex)',
      type: 'OLED',
      refreshHz: 120,
      nits: 2800,
      thicknessMm: 0.96,
      powerW: 0.98,
      displayScore: 100,
      weightG: 16,
      cost: 118,
      desc: 'أنحف شاشة وأقلها استهلاكاً للطاقة بفضل LTPO وتمنحك أكبر مساحة داخلية.'
    }
  ];

  var MAIN_CAMERAS = [
    {
      id: 'visionpro_50',
      name: 'VisionPro 50MP Basic (1/2.76")',
      supplier: 'فيجن برو (VisionPro)',
      mp: 50,
      sensorAreaMm2: 18.5,
      apertureF: 1.9,
      ois: false,
      optDepthMm: 6.2,
      volumeCm3: 1.2,
      weightG: 4,
      cost: 9,
      marketingTrap: false,
      desc: 'حساس اقتصادي صغير بلا تثبيت بصري؛ عمقه ضئيل فلا يسبب بروزاً.'
    },
    {
      id: 'sensora_108',
      name: 'Sensora 108MP Value (1/1.92")',
      supplier: 'سنسورا (Sensora)',
      mp: 108,
      sensorAreaMm2: 33.0,
      apertureF: 1.8,
      ois: false,
      optDepthMm: 7.4,
      volumeCm3: 1.8,
      weightG: 6,
      cost: 18,
      marketingTrap: true,
      desc: 'رقم 108MP جذاب تسويقياً لكن الحساس متوسط وبدون OIS في الليل.'
    },
    {
      id: 'solaris_mid50',
      name: 'Solaris Luna 50MP OIS (1/1.56")',
      supplier: 'سولاريس (Solaris)',
      mp: 50,
      sensorAreaMm2: 49.0,
      apertureF: 1.75,
      ois: true,
      optDepthMm: 8.3,
      volumeCm3: 2.3,
      weightG: 8,
      cost: 34,
      marketingTrap: false,
      desc: 'توازن رائع بين استقبال الضوء الحقيقي والتثبيت البصري وبروز معقول.'
    },
    {
      id: 'sensora_200',
      name: 'Sensora 200MP Ultra (1/1.4")',
      supplier: 'سنسورا (Sensora)',
      mp: 200,
      sensorAreaMm2: 61.0,
      apertureF: 1.7,
      ois: true,
      optDepthMm: 9.2,
      volumeCm3: 3.0,
      weightG: 10,
      cost: 48,
      marketingTrap: false,
      desc: 'تفاصيل هائلة وتقريب رقمي قوي مع OIS، يتطلب عمقاً متوسطاً.'
    },
    {
      id: 'solaris_pro50',
      name: 'Solaris Luna Pro (1/1.28")',
      supplier: 'سولاريس (Solaris)',
      mp: 50,
      sensorAreaMm2: 75.0,
      apertureF: 1.6,
      ois: true,
      optDepthMm: 10.1,
      volumeCm3: 3.6,
      weightG: 12,
      cost: 68,
      marketingTrap: false,
      desc: 'حساس رائد واسع الفتحة f/1.6 يتفوق بوضوح في التصوير الليلي.'
    },
    {
      id: 'solaris_1inch',
      name: 'Solaris Luna 1-Inch Cinema',
      supplier: 'سولاريس (Solaris)',
      mp: 50,
      sensorAreaMm2: 116.0,
      apertureF: 1.6,
      ois: true,
      optDepthMm: 11.4,
      volumeCm3: 4.8,
      weightG: 16,
      cost: 102,
      marketingTrap: false,
      desc: 'عملاق التصوير الليلي بحساس 1 بوصة! يفرض بروز كاميرا واضحاً إن كان الهاتف نحيفاً.'
    }
  ];

  var AUX_CAMERAS = [
    {
      id: 'aux_none',
      name: 'عدسة مساعدة بسيطة (ماكرو/عمق)',
      bonusScore: 2,
      volumeCm3: 0.7,
      weightG: 2,
      cost: 4,
      isPeriscope: false,
      desc: 'توفير مساحة وتكلفة للهواتف الاقتصادية.'
    },
    {
      id: 'aux_uw12',
      name: 'زاوية واسعة 12MP (Ultrawide)',
      bonusScore: 10,
      volumeCm3: 1.4,
      weightG: 4,
      cost: 14,
      isPeriscope: false,
      desc: 'خيار متوازن يغطي التصوير الواسع بمساحة داخلية خفيفة.'
    },
    {
      id: 'aux_uw_tele3x',
      name: 'زاوية واسعة + تيليفوتو 3x OIS',
      bonusScore: 18,
      volumeCm3: 2.6,
      weightG: 8,
      cost: 34,
      isPeriscope: false,
      desc: 'بورتريه احترافي وتقريب بصري نقي لثلاث عدسات متكاملة.'
    },
    {
      id: 'aux_periscope_5x',
      name: 'واسعة 50MP + بيريسكوب 5x بصري',
      bonusScore: 26,
      volumeCm3: 4.8,
      weightG: 13,
      cost: 62,
      isPeriscope: true,
      desc: 'زوم بصري عملاق بموشور أفقي؛ يلتهم مساحة أفقية كبيرة من البطارية!'
    }
  ];

  var COOLING_SYSTEMS = [
    {
      id: 'graphite_sheet',
      name: 'شريحة جرافيت قياسية',
      supplier: 'تيرما فلو (ThermaFlow)',
      dissipationW: 2.1,
      volumeCm3: 0.5,
      weightG: 3,
      cost: 3,
      blocksIP68: false,
      desc: 'لا تأخذ مساحة تقريباً، مناسبة للمعالجات الاقتصادية فقط.'
    },
    {
      id: 'copper_pipe',
      name: 'أنبوب تبريد نحاسي (Heatpipe)',
      supplier: 'تيرما فلو (ThermaFlow)',
      dissipationW: 3.8,
      volumeCm3: 1.6,
      weightG: 9,
      cost: 10,
      blocksIP68: false,
      desc: 'حل متوسط السعر يهدّئ معالجات الفئة المتوسطة.'
    },
    {
      id: 'vapor_std',
      name: 'غرفة تبريد بخاري (Vapor Chamber)',
      supplier: 'تيرما فلو (ThermaFlow)',
      dissipationW: 5.8,
      volumeCm3: 3.1,
      weightG: 15,
      cost: 22,
      blocksIP68: false,
      desc: 'تشتيت متوازن للمعالجات القوية مع استهلاك مساحة معقول.'
    },
    {
      id: 'vapor_xl',
      name: 'غرفة بخارية عملاقة XL (3D VC)',
      supplier: 'تيرما فلو (ThermaFlow)',
      dissipationW: 8.2,
      volumeCm3: 5.2,
      weightG: 24,
      cost: 38,
      blocksIP68: false,
      desc: 'تبريد استثنائي للمعالجات الرائدة، يأخذ حيزاً ووزناً ملحوظين.'
    },
    {
      id: 'active_fan',
      name: 'مروحة تبريد توربينية حقيقية',
      supplier: 'تيرما فلو (ThermaFlow)',
      dissipationW: 11.4,
      volumeCm3: 7.4,
      weightG: 29,
      cost: 54,
      blocksIP68: true,
      desc: 'تمنع الاختناق الحراري حتى تحت أقسى ضغط، لكنها تمنع معيار IP68!'
    }
  ];

  var BATTERY_CHEMS = [
    {
      id: 'lipo_std',
      name: 'ليثيوم-بوليمر قياسية (Li-Po)',
      supplier: 'قياسي',
      densityMahPerCm3: 195,
      weightPer1000MahG: 14.5,
      costPer1000Mah: 2.6,
      desc: 'كثافة طاقة تقليدية وسعر اقتصادي.'
    },
    {
      id: 'lipo_hd',
      name: 'ليثيوم عالية الكثافة (HD Li-Po)',
      supplier: 'فولتيكس (Voltex)',
      densityMahPerCm3: 215,
      weightPer1000MahG: 13.8,
      costPer1000Mah: 4.0,
      desc: 'تمنحك +10% سعة في نفس المساحة بسعر أعلى قليلاً.'
    },
    {
      id: 'sic_voltex',
      name: 'سيليكون-كربون (Voltex Si/C)',
      supplier: 'فولتيكس (Voltex)',
      densityMahPerCm3: 248,
      weightPer1000MahG: 12.9,
      costPer1000Mah: 6.4,
      desc: 'ثورة فولتيكس! تتيح حشر 6500–7000mAh داخل هاتف نحيف.'
    }
  ];

  var CHARGING_TIERS = [
    { id: 'chg_18', name: '18W قياسي', watts: 18, dualCell: false, extraVolCm3: 0.2, cost: 2, heatPenalty: 0 },
    { id: 'chg_33', name: '33W سريع', watts: 33, dualCell: false, extraVolCm3: 0.5, cost: 5, heatPenalty: 2 },
    { id: 'chg_67', name: '67W توربو', watts: 67, dualCell: false, extraVolCm3: 1.0, cost: 11, heatPenalty: 5 },
    { id: 'chg_100', name: '100W مزدوج الخلايا', watts: 100, dualCell: true, extraVolCm3: 2.2, cost: 19, heatPenalty: 9 },
    { id: 'chg_120', name: '120W فائق مزدوج', watts: 120, dualCell: true, extraVolCm3: 2.8, cost: 27, heatPenalty: 13 }
  ];

  var MEMORY_CONFIGS = [
    { id: 'ram6_128', name: '6GB RAM / 128GB', ramGb: 6, storageGb: 128, speedBonus: 0, volumeCm3: 0.9, cost: 16 },
    { id: 'ram8_256', name: '8GB RAM / 256GB UFS', ramGb: 8, storageGb: 256, speedBonus: 4, volumeCm3: 1.0, cost: 28 },
    { id: 'ram12_256', name: '12GB RAM / 256GB Fast', ramGb: 12, storageGb: 256, speedBonus: 7, volumeCm3: 1.1, cost: 42 },
    { id: 'ram16_512', name: '16GB RAM / 512GB Pro', ramGb: 16, storageGb: 512, speedBonus: 10, volumeCm3: 1.2, cost: 68 }
  ];

  var IP_RATINGS = [
    { id: 'ip_none', name: 'بدون مقاومة رسمية', score: 0, extraVolCm3: 0, cost: 0 },
    { id: 'ip54', name: 'IP54 (رذاذ وغبار)', score: 5, extraVolCm3: 0.3, cost: 4 },
    { id: 'ip68', name: 'IP68 (غمر كامل بالماء)', score: 14, extraVolCm3: 0.9, cost: 14 }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  PW.Components = {
    SOCS: SOCS,
    DISPLAYS: DISPLAYS,
    MAIN_CAMERAS: MAIN_CAMERAS,
    AUX_CAMERAS: AUX_CAMERAS,
    COOLING_SYSTEMS: COOLING_SYSTEMS,
    BATTERY_CHEMS: BATTERY_CHEMS,
    CHARGING_TIERS: CHARGING_TIERS,
    MEMORY_CONFIGS: MEMORY_CONFIGS,
    IP_RATINGS: IP_RATINGS,
    getSoC: function (id) { return findById(SOCS, id); },
    getDisplay: function (id) { return findById(DISPLAYS, id); },
    getMainCamera: function (id) { return findById(MAIN_CAMERAS, id); },
    getAuxCamera: function (id) { return findById(AUX_CAMERAS, id); },
    getCooling: function (id) { return findById(COOLING_SYSTEMS, id); },
    getBatteryChem: function (id) { return findById(BATTERY_CHEMS, id); },
    getCharging: function (id) { return findById(CHARGING_TIERS, id); },
    getMemory: function (id) { return findById(MEMORY_CONFIGS, id); },
    getIpRating: function (id) { return findById(IP_RATINGS, id); }
  };
})(window.PW = window.PW || {});
