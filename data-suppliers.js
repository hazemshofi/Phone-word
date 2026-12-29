/* =========================================================
   كتالوج المورّدين وسلاسل التوريد والعقود (Batch 11A)
   12 مورّداً عالمياً (معالجات، شاشات، كاميرات، بطاريات، تبريد، صوتيات)
   ========================================================= */
(function (PW) {
  'use strict';

  var SUPPLIERS = [
    // 1. المعالجات
    {
      id: 'qualtron',
      name: 'كوالترون (Qualtron)',
      category: 'soc',
      categoryLabel: 'معالجات رائدة',
      origin: 'أمريكا الشمالية',
      reliability: 94,
      baseRep: 32,
      volatility: 0.14,
      desc: 'ملك المعالجات الرائدة ومعالجة الصور (ISP)؛ شروط صارمة لكن عقوده توفّر ثروة في الهواتف العليا.'
    },
    {
      id: 'dimensa',
      name: 'ديمينسا (Dimensa)',
      category: 'soc',
      categoryLabel: 'معالجات أداء وقيمة',
      origin: 'شرق آسيا',
      reliability: 88,
      baseRep: 42,
      volatility: 0.11,
      desc: 'شريك مرن لهواتف الألعاب والفئة المتوسطة العليا بأسعار تنافسية.'
    },
    {
      id: 'unicore',
      name: 'يونيكـور (UniCore)',
      category: 'soc',
      categoryLabel: 'معالجات اقتصادية',
      origin: 'آسيا',
      reliability: 96,
      baseRep: 50,
      volatility: 0.06,
      desc: 'توفر دائم واستقرار سعري ممتاز للشرائح الاقتصادية.'
    },
    // 2. الشاشات
    {
      id: 'luminex',
      name: 'لومينيكس (Luminex Display)',
      category: 'display',
      categoryLabel: 'شاشات LTPO & AMOLED',
      origin: 'كوريا',
      reliability: 92,
      baseRep: 34,
      volatility: 0.15,
      desc: 'رائد أنحف وأسطع شاشات LTPO؛ يتأثر سريعاً بزحمة الطلب العالمي.'
    },
    {
      id: 'orientvision',
      name: 'أورينت فيجن (OrientVision)',
      category: 'display',
      categoryLabel: 'شاشات OLED مرنة',
      origin: 'شرق آسيا',
      reliability: 89,
      baseRep: 44,
      volatility: 0.10,
      desc: 'العملاق الصاعد لشاشات OLED بأسعار جذابة وخصومات كميات ممتازة.'
    },
    {
      id: 'crystallite',
      name: 'كريستال لايت (CrystalLite)',
      category: 'display',
      categoryLabel: 'شاشات IPS LCD',
      origin: 'آسيا',
      reliability: 95,
      baseRep: 52,
      volatility: 0.05,
      desc: 'مصدر مستقر ورخيص جداً لشاشات LCD 60Hz و120Hz.'
    },
    // 3. الكاميرات
    {
      id: 'solaris',
      name: 'سولاريس أوبتكس (Solaris Optics)',
      category: 'camera',
      categoryLabel: 'حساسات تصوير احترافية',
      origin: 'اليابان',
      reliability: 91,
      baseRep: 35,
      volatility: 0.13,
      desc: 'المعيار الذهبي لحساسات 1 بوصة والتصوير الليلي؛ العقود الحصرية معه ترفع هيبة هاتفك.'
    },
    {
      id: 'sensora',
      name: 'سنسورا (Sensora Tech)',
      category: 'camera',
      categoryLabel: 'حساسات 108MP / 200MP',
      origin: 'كوريا',
      reliability: 90,
      baseRep: 42,
      volatility: 0.09,
      desc: 'رائد الحساسات عالية الميجابكسل بتكلفة متوازنة.'
    },
    {
      id: 'visionpro',
      name: 'فيجن برو (VisionPro Labs)',
      category: 'camera',
      categoryLabel: 'حساسات اقتصادية',
      origin: 'آسيا',
      reliability: 96,
      baseRep: 50,
      volatility: 0.05,
      desc: 'مورّد اقتصادي سريع التوريد للحساسات الأساسية.'
    },
    // 4. البطاريات والتبريد والصوتيات
    {
      id: 'voltex',
      name: 'فولتيكس (Voltex Energy)',
      category: 'battery',
      categoryLabel: 'بطاريات سيليكون-كربون',
      origin: 'شرق آسيا',
      reliability: 87,
      baseRep: 38,
      volatility: 0.16,
      desc: 'مبتكر بطاريات Si/C عالية الكثافة؛ حجز عقود معه يحميك من تقلبات أسعار الليثيوم.'
    },
    {
      id: 'thermaflow',
      name: 'تيرما فلو (ThermaFlow)',
      category: 'cooling',
      categoryLabel: 'غرف التبريد والمراوح',
      origin: 'تايوان',
      reliability: 93,
      baseRep: 44,
      volatility: 0.09,
      desc: 'متخصص في غرف Vapor Chamber والمراوح التوربينية لأجهزة الألعاب.'
    },
    {
      id: 'acoustica',
      name: 'أكوستيكا لابز (Acoustica Labs)',
      category: 'audio',
      categoryLabel: 'صوتيات واهتزاز خطي',
      origin: 'أوروبا',
      reliability: 94,
      baseRep: 40,
      volatility: 0.08,
      desc: 'صاحب ختم الصوت الشهير والسماعات المتماثلة ومحركات الاهتزاز Dual-X.'
    }
  ];

  // 3 مستويات للعقود مع أي مورّد
  var CONTRACT_TYPES = [
    {
      id: 'volume_tier1',
      name: 'عقد توريد كميات (خصم 10%)',
      discountPct: 10,
      weeks: 24,
      signingFee: 14000,
      minRep: 35,
      repGain: 6,
      priceLock: false,
      exclusiveHypeBonus: 0,
      desc: 'يخفض سعر جميع قطع هذا المورّد بنسبة 10% لمدة 24 أسبوعاً.'
    },
    {
      id: 'volume_tier2',
      name: 'شراكة استراتيجية (خصم 18% + تثبيت سعر)',
      discountPct: 18,
      weeks: 36,
      signingFee: 36000,
      minRep: 60,
      repGain: 10,
      priceLock: true,
      exclusiveHypeBonus: 4,
      desc: 'خصم قوي 18% مع تجميد السعر ضد ارتفاعات السوق العالمية لمدة 36 أسبوعاً!'
    },
    {
      id: 'exclusive_deal',
      name: 'عقد حصري مبكر (خصم 15% + زخم سوقي)',
      discountPct: 15,
      weeks: 24,
      signingFee: 58000,
      minRep: 75,
      repGain: 14,
      priceLock: true,
      exclusiveHypeBonus: 12,
      desc: 'أولوية قصوى على خط الإنتاج وتثبيت السعر + دفعة حماس وسمعة +12 عند إطلاق هواتفك بهذه القطع!'
    }
  ];

  // خريطة ربط القطع الداخلية بمعرّفات المورّدين (تعمل بسلاسة دون كسر ملفات البيانات السابقة)
  var COMPONENT_SUPPLIER_MAP = {
    // SoCs
    unicore_a55: 'unicore',
    unicore_g40: 'unicore',
    dimensa_v7100: 'dimensa',
    dimensa_v8300: 'dimensa',
    dimensa_v9200: 'dimensa',
    qualtron_d7s: 'qualtron',
    qualtron_d8g1: 'qualtron',
    // Displays
    crystal_lcd_60: 'crystallite',
    crystal_lcd_120: 'crystallite',
    orient_oled_90: 'orientvision',
    orient_oled_120: 'orientvision',
    luminex_amoled_120: 'luminex',
    luminex_ltpo_pro: 'luminex',
    // Cameras
    visionpro_50: 'visionpro',
    sensora_108: 'sensora',
    sensora_200: 'sensora',
    solaris_mid50: 'solaris',
    solaris_pro50: 'solaris',
    solaris_1inch: 'solaris',
    // Cooling
    graphite_sheet: 'thermaflow',
    copper_pipe: 'thermaflow',
    vapor_std: 'thermaflow',
    vapor_xl: 'thermaflow',
    active_fan: 'thermaflow',
    // Battery Chem
    lipo_hd: 'voltex',
    sic_voltex: 'voltex',
    // Audio & Haptics
    stereo_sym: 'acoustica',
    quad_cinema: 'acoustica',
    mic_studio: 'acoustica',
    dual_x_acoustica: 'acoustica',
    tune_acoustica: 'acoustica'
  };

  var MEETING_COST = 6500;
  var MEETING_REP_GAIN = 10;
  var MEETING_COOLDOWN_WEEKS = 8;

  function findSupplier(id) {
    for (var i = 0; i < SUPPLIERS.length; i++) if (SUPPLIERS[i].id === id) return SUPPLIERS[i];
    return null;
  }

  function findContractType(id) {
    for (var i = 0; i < CONTRACT_TYPES.length; i++) if (CONTRACT_TYPES[i].id === id) return CONTRACT_TYPES[i];
    return CONTRACT_TYPES[0];
  }

  PW.SuppliersData = {
    SUPPLIERS: SUPPLIERS,
    CONTRACT_TYPES: CONTRACT_TYPES,
    COMPONENT_SUPPLIER_MAP: COMPONENT_SUPPLIER_MAP,
    MEETING_COST: MEETING_COST,
    MEETING_REP_GAIN: MEETING_REP_GAIN,
    MEETING_COOLDOWN_WEEKS: MEETING_COOLDOWN_WEEKS,
    getSupplier: findSupplier,
    getContractType: findContractType,
    getSupplierIdForPart: function (partId) {
      return COMPONENT_SUPPLIER_MAP[partId] || null;
    }
  };
})(window.PW = window.PW || {});
