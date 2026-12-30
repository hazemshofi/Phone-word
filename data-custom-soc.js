/* =========================================================
   كتالوج تصميم وتصنيع المعالج الخاص بشركتك (Custom SoC — Batch 15A)
   المسابك (Foundries)، معمارية الأنوية، الرسوميات، ISP/NPU، والمودم
   ========================================================= */
(function (PW) {
  'use strict';

  var FOUNDRIES = [
    {
      id: 'node_6nm',
      name: 'مسبك نوفا — دقة 6nm (اقتصادي موثوق)',
      supplier: 'NovaFoundry',
      nodeNm: 6,
      perfMod: 0.78,
      powerMult: 1.08,
      efficiencyBase: 0.70,
      unitBaseCost: 22,
      devCashCost: 48000,
      devRpCost: 30,
      devWeeks: 6,
      minTrust: 20,
      desc: 'تكلفة تطوير منخفضة وعائد تصنيع ممتاز؛ مناسب لمعالجات الفئة الاقتصادية والمتوسطة.'
    },
    {
      id: 'node_4nm',
      name: 'مسبك كورفاب — دقة 4nm (متوازن احترافي)',
      supplier: 'KoreFab Semi',
      nodeNm: 4,
      perfMod: 0.92,
      powerMult: 0.96,
      efficiencyBase: 0.82,
      unitBaseCost: 44,
      devCashCost: 115000,
      devRpCost: 65,
      devWeeks: 9,
      minTrust: 30,
      desc: 'النقطة الذهبية بين الأداء العالي وكفاءة الحرارة وتكلفة الشريحة الواحدة.'
    },
    {
      id: 'node_3nm',
      name: 'مسبك سيليفاب — دقة 3nm (رائد عالمي)',
      supplier: 'SiliFab Asia',
      nodeNm: 3,
      perfMod: 1.04,
      powerMult: 0.86,
      efficiencyBase: 0.91,
      unitBaseCost: 72,
      devCashCost: 220000,
      devRpCost: 115,
      devWeeks: 12,
      minTrust: 45,
      desc: 'أحدث تقنية ليثوغرافيا عالمية؛ تتيح منافسة وتجاوز كوالترون بأداء وكفاءة استثنائية!'
    },
    {
      id: 'node_2nm',
      name: 'مسبك سيليفاب — دقة 2nm GAA (جيل قادم)',
      supplier: 'SiliFab Asia',
      nodeNm: 2,
      perfMod: 1.14,
      powerMult: 0.76,
      efficiencyBase: 0.96,
      unitBaseCost: 98,
      devCashCost: 360000,
      devRpCost: 175,
      devWeeks: 15,
      minTrust: 65,
      desc: 'ترانزستورات الجيل القادم! أداء خارق وحرارة منخفضة وتمنحك تفوقاً تاريخياً في السوق.'
    }
  ];

  var CPU_ARCHITECTURES = [
    {
      id: 'cpu_eco',
      name: 'معمارية كفاءة (1+2+5 أنوية)',
      perfPoints: 48,
      powerW: 4.8,
      idleW: 0.42,
      volumeCm3: 2.1,
      unitCost: 8,
      devCash: 12000,
      desc: 'استهلاك طاقة ضئيل جداً لعمر بطارية طويل وحرارة باردة دائماً.'
    },
    {
      id: 'cpu_balanced',
      name: 'معمارية متوازنة (1+3+4 أنوية)',
      perfPoints: 68,
      powerW: 6.8,
      idleW: 0.48,
      volumeCm3: 2.4,
      unitCost: 16,
      devCash: 26000,
      desc: 'التشكيلة الكلاسيكية للهواتف المتوسطة والرائدة بسلاسة يومية ممتازة.'
    },
    {
      id: 'cpu_performance',
      name: 'معمارية أداء شرس (2+4+2 أنوية)',
      perfPoints: 84,
      powerW: 8.9,
      idleW: 0.54,
      volumeCm3: 2.7,
      unitCost: 26,
      devCash: 48000,
      desc: 'قوة متعددة الأنوية للألعاب الثقيلة وتعدد المهام؛ تتطلب غرفة تبريد محترمة.'
    },
    {
      id: 'cpu_all_big',
      name: 'كلها أنوية عملاقة (All-Big 4+4)',
      perfPoints: 96,
      powerW: 11.4,
      idleW: 0.60,
      volumeCm3: 3.0,
      unitCost: 38,
      devCash: 78000,
      desc: 'أقصى أداء خام ممكن على الإطلاق! تحتاج دقة 3nm/2nm وتبريداً فائقاً لتفادي الاختناق.'
    }
  ];

  var GPU_TIERS = [
    {
      id: 'gpu_basic',
      name: 'معالج رسوميات أساسي (4 أنوية)',
      perfBonus: 4,
      powerW: 1.0,
      unitCost: 4,
      devCash: 8000,
      desc: 'كافٍ للتطبيقات اليومية والوسائط بأقل تكلفة وحرارة.'
    },
    {
      id: 'gpu_mid',
      name: 'معالج رسوميات متقدم (8 أنوية)',
      perfBonus: 12,
      powerW: 2.1,
      unitCost: 11,
      devCash: 20000,
      desc: 'يشغّل الألعاب الشائعة بسلاسة على 90Hz و120Hz.'
    },
    {
      id: 'gpu_raytrace',
      name: 'رسوميات تتبع أشعة (12 نواة RT)',
      perfBonus: 20,
      powerW: 3.4,
      unitCost: 20,
      devCash: 44000,
      desc: 'قوة ألعاب رائدة مع دعم تتبع الأشعة ومعدلات إطارات مرتفعة.'
    },
    {
      id: 'gpu_titan',
      name: 'محرك رسوميات أسطوري (16 نواة Extreme)',
      perfBonus: 27,
      powerW: 4.8,
      unitCost: 31,
      devCash: 74000,
      desc: 'وحش ألعاب حقيقي يهزم المعالجات التجارية لكنه يرفع استهلاك الطاقة بوضوح.'
    }
  ];

  var ISP_MODULES = [
    {
      id: 'isp_std',
      name: 'معالج صور قياسي (14-bit ISP)',
      ispScore: 54,
      powerW: 0.4,
      unitCost: 4,
      devCash: 8000,
      desc: 'معالجة صور موثوقة للفئة الاقتصادية والمتوسطة.'
    },
    {
      id: 'isp_night_ai',
      name: 'معالج صور ذكي + NPU ليلي',
      ispScore: 78,
      powerW: 0.8,
      unitCost: 12,
      devCash: 24000,
      desc: 'يعزّز التصوير الليلي وسرعة معالجة HDR وتقليل الضوضاء.'
    },
    {
      id: 'isp_cinema_pro',
      name: 'معالج سينمائي 18-bit + NPU فائق',
      ispScore: 98,
      powerW: 1.3,
      unitCost: 22,
      devCash: 52000,
      desc: 'قمة التصوير الحاسوبي؛ ينافس ويتفوّق على أقوى معالجات كوالترون!'
    }
  ];

  var TUNING_PROFILES = [
    {
      id: 'tune_cool',
      name: 'ضبط بارد وموفّر للطاقة (-12% حرارة)',
      perfMult: 0.94,
      powerMult: 0.85,
      efficiencyBonus: 0.05,
      desc: 'يضحي بـ 6% من الذروة مقابل ثبات حراري جليدي وعمر بطارية أطول.'
    },
    {
      id: 'tune_balanced',
      name: 'ضبط تردد متوازن (القياسي)',
      perfMult: 1.00,
      powerMult: 1.00,
      efficiencyBonus: 0.00,
      desc: 'توازن مثالي بين القوة الخام واستقرار الأداء تحت الضغط.'
    },
    {
      id: 'tune_turbo',
      name: 'كسر سرعة توربو (+8% أداء / +18% حرارة)',
      perfMult: 1.08,
      powerMult: 1.18,
      efficiencyBonus: -0.05,
      desc: 'يعصر آخر قطرة أداء لتحطيم الأرقام القياسية، لكنه يفضح أي تبريد ضعيف!'
    }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  PW.CustomSoCData = {
    FOUNDRIES: FOUNDRIES,
    CPU_ARCHITECTURES: CPU_ARCHITECTURES,
    GPU_TIERS: GPU_TIERS,
    ISP_MODULES: ISP_MODULES,
    TUNING_PROFILES: TUNING_PROFILES,
    MAX_CUSTOM_SOCS: 6,
    getFoundry: function (id) { return findById(FOUNDRIES, id); },
    getCpuArch: function (id) { return findById(CPU_ARCHITECTURES, id); },
    getGpuTier: function (id) { return findById(GPU_TIERS, id); },
    getIspModule: function (id) { return findById(ISP_MODULES, id); },
    getTuning: function (id) { return findById(TUNING_PROFILES, id); }
  };
})(window.PW = window.PW || {});
