/* =========================================================
   كتالوج أجزاء وخامات استوديو التصميم الصناعي (Batch 2)
   معاملات فيزيائية حقيقية: الكثافة، الصلابة، التوصيل الحراري، والتكلفة
   ========================================================= */
(function (PW) {
  'use strict';

  var EDGE_PROFILES = [
    {
      id: 'flat',
      name: 'حواف مسطحة',
      kShape: 0.94,
      ergoBonus: -3,
      cornerRadius: 20,
      desc: 'أكبر حجم داخلي للبطارية والتبريد (+6% مساحة).'
    },
    {
      id: 'micro_curve',
      name: 'انحناء طفيف 2.5D',
      kShape: 0.91,
      ergoBonus: 4,
      cornerRadius: 24,
      desc: 'توازن ممتاز بين المساحة الداخلية وراحة المسكة.'
    },
    {
      id: 'curved',
      name: 'انحناء كامل (شلال)',
      kShape: 0.87,
      ergoBonus: 9,
      cornerRadius: 28,
      desc: 'راحة يد ومظهر فاخر، لكنه يقلّص المساحة الداخلية.'
    }
  ];

  var FRAME_MATERIALS = [
    {
      id: 'plastic',
      name: 'بولي كربونات (بلاستيك)',
      density: 1.25,
      rigidity: 0.52,
      thermalK: 0.25,
      cost: 4,
      prestige: 35,
      wallMm: 1.7,
      desc: 'خفيف ورخيص جداً، لكن صلابته ضعيفة ويحبس الحرارة.'
    },
    {
      id: 'aluminum',
      name: 'ألمنيوم طيران',
      density: 2.70,
      rigidity: 0.92,
      thermalK: 1.00,
      cost: 16,
      prestige: 76,
      wallMm: 1.45,
      desc: 'أفضل تبديد حراري ومتانة ممتازة بوزن متوازن.'
    },
    {
      id: 'steel',
      name: 'فولاذ مقاوم للصدأ',
      density: 7.80,
      rigidity: 1.20,
      thermalK: 0.58,
      cost: 28,
      prestige: 88,
      wallMm: 1.35,
      desc: 'صلابة فائقة ومظهر لامع، لكنه ثقيل جداً في اليد.'
    },
    {
      id: 'titanium',
      name: 'تيتانيوم درجة 5',
      density: 4.43,
      rigidity: 1.28,
      thermalK: 0.52,
      cost: 46,
      prestige: 98,
      wallMm: 1.3,
      desc: 'أعلى صلابة وفخامة بوزن أخف من الفولاذ، بتكلفة مرتفعة.'
    }
  ];

  var BACK_MATERIALS = [
    {
      id: 'plastic',
      name: 'بلاستيك مطفي',
      density: 1.22,
      thicknessMm: 0.85,
      thermalK: 0.22,
      wirelessOk: true,
      cost: 3,
      prestige: 32,
      finish: 'matte',
      desc: 'اقتصادي وخفيف ويدعم الشحن اللاسلكي لكنه عازل للحرارة.'
    },
    {
      id: 'glass_matte',
      name: 'زجاج مطفي مقوى',
      density: 2.50,
      thicknessMm: 0.75,
      thermalK: 0.55,
      wirelessOk: true,
      cost: 12,
      prestige: 82,
      finish: 'matte',
      desc: 'فخامة عالية ولا يترك بصمات ويدعم الشحن اللاسلكي.'
    },
    {
      id: 'glass_gloss',
      name: 'زجاج لامع عاكس',
      density: 2.50,
      thicknessMm: 0.75,
      thermalK: 0.55,
      wirelessOk: true,
      cost: 10,
      prestige: 75,
      finish: 'gloss',
      desc: 'بريق جذاب وسعر متوسط، لكنه أثقل من البلاستيك.'
    },
    {
      id: 'aluminum_back',
      name: 'معدن ألمنيوم كامل',
      density: 2.70,
      thicknessMm: 0.70,
      thermalK: 1.00,
      wirelessOk: false,
      cost: 14,
      prestige: 72,
      finish: 'metal',
      desc: 'تشتيت حراري خارق للألعاب، لكنه يمنع الشحن اللاسلكي فيزيائياً!'
    },
    {
      id: 'vegan_leather',
      name: 'جلد نباتي فاخر',
      density: 1.35,
      thicknessMm: 0.95,
      thermalK: 0.30,
      wirelessOk: true,
      cost: 13,
      prestige: 85,
      finish: 'leather',
      desc: 'ملمس رائع وخفيف الوزن، لكنه أسمك قليلاً ويضعف التشتيت.'
    },
    {
      id: 'ceramic',
      name: 'سيراميك فاخر',
      density: 3.85,
      thicknessMm: 0.85,
      thermalK: 0.74,
      wirelessOk: true,
      cost: 30,
      prestige: 96,
      finish: 'gloss',
      desc: 'أعلى فخامة ومقاومة للخدش وتشتيت جيد، لكنه ثقيل ومكلف.'
    }
  ];

  var CAMERA_ISLANDS = [
    { id: 'vertical_pill', name: 'كبسولة عمودية', lenses: 2, volumeCm3: 2.4, cost: 3, desc: 'أنيقة وخفيفة الوزن.' },
    { id: 'vertical_triple', name: 'عمودي ثلاثي', lenses: 3, volumeCm3: 3.6, cost: 5, desc: 'توزيع متوازن لثلاث عدسات.' },
    { id: 'square_matrix', name: 'مربع مصفوفة', lenses: 3, volumeCm3: 4.4, cost: 7, desc: 'مظهر رائد ومساحة لعدسات أكبر.' },
    { id: 'center_circle', name: 'قرص دائري مركزي', lenses: 4, volumeCm3: 5.5, cost: 9, desc: 'هوية تصوير احترافية لكنه يثقل الأعلى.' },
    { id: 'visor_bar', name: 'شريط أفقي كامل', lenses: 3, volumeCm3: 4.2, cost: 8, desc: 'ثبات تام على الطاولة بلا اهتزاز!' },
    { id: 'floating_rings', name: 'عدسات عائمة بلا جزيرة', lenses: 3, volumeCm3: 3.2, cost: 6, desc: 'بساطة عصرية ووزن أقل.' }
  ];

  var FRONT_CUTOUTS = [
    { id: 'punch_center', name: 'ثقب مركزي أنيق', screenRatioBonus: 2.5, cost: 2 },
    { id: 'dynamic_pill', name: 'جزيرة تفاعلية', screenRatioBonus: 1.5, cost: 5 },
    { id: 'notch_classic', name: 'نوتش اقتصادي', screenRatioBonus: 0, cost: 0 }
  ];

  var BEZEL_PROFILES = [
    { id: 'standard', name: 'حواف قياسية (3.2 مم)', bezelMm: 3.2, cost: 0, prestige: 45 },
    { id: 'slim', name: 'حواف نحيفة (2.0 مم)', bezelMm: 2.0, cost: 8, prestige: 78 },
    { id: 'ultra_slim', name: 'فائقة النحافة (1.3 مم)', bezelMm: 1.3, cost: 19, prestige: 96 }
  ];

  var BACK_COLORS = [
    { id: 'obsidian', name: 'أسود أوبسيديان', hex: '#141821', hex2: '#232a38', frameDefault: '#334155' },
    { id: 'titanium_gray', name: 'رمادي تيتانيوم', hex: '#64748b', hex2: '#94a3b8', frameDefault: '#94a3b8' },
    { id: 'glacier_blue', name: 'أزرق جليدي', hex: '#1d4ed8', hex2: '#38bdf8', frameDefault: '#60a5fa' },
    { id: 'emerald_deep', name: 'أخضر زمردي', hex: '#065f46', hex2: '#10b981', frameDefault: '#34d399' },
    { id: 'pearl_white', name: 'أبيض لؤلؤي', hex: '#e2e8f0', hex2: '#f8fafc', frameDefault: '#cbd5e1' },
    { id: 'sunset_copper', name: 'نحاسي غروب', hex: '#9a3412', hex2: '#fb923c', frameDefault: '#f59e0b' },
    { id: 'royal_purple', name: 'بنفسجي ملكي', hex: '#4c1d95', hex2: '#a78bfa', frameDefault: '#818cf8' },
    { id: 'crimson_pro', name: 'قرمزي جريء', hex: '#881337', hex2: '#f43f5e', frameDefault: '#fb7185' },
    { id: 'sand_gold', name: 'ذهبي رملي', hex: '#a16207', hex2: '#fde047', frameDefault: '#eab308' },
    { id: 'cyber_teal', name: 'تيل سيبراني', hex: '#115e59', hex2: '#2dd4bf', frameDefault: '#14b8a6' }
  ];

  var FRAME_COLORS = [
    { id: 'graphite', hex: '#334155', name: 'جرافيت' },
    { id: 'silver', hex: '#cbd5e1', name: 'فضي' },
    { id: 'titanium', hex: '#94a3b8', name: 'تيتانيوم' },
    { id: 'gold', hex: '#eab308', name: 'ذهبي' },
    { id: 'midnight', hex: '#0f172a', name: 'أسود مطفي' }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  PW.DesignParts = {
    EDGE_PROFILES: EDGE_PROFILES,
    FRAME_MATERIALS: FRAME_MATERIALS,
    BACK_MATERIALS: BACK_MATERIALS,
    CAMERA_ISLANDS: CAMERA_ISLANDS,
    FRONT_CUTOUTS: FRONT_CUTOUTS,
    BEZEL_PROFILES: BEZEL_PROFILES,
    BACK_COLORS: BACK_COLORS,
    FRAME_COLORS: FRAME_COLORS,
    getEdge: function (id) { return findById(EDGE_PROFILES, id); },
    getFrameMat: function (id) { return findById(FRAME_MATERIALS, id); },
    getBackMat: function (id) { return findById(BACK_MATERIALS, id); },
    getCameraIsland: function (id) { return findById(CAMERA_ISLANDS, id); },
    getFrontCutout: function (id) { return findById(FRONT_CUTOUTS, id); },
    getBezel: function (id) { return findById(BEZEL_PROFILES, id); },
    getBackColor: function (id) { return findById(BACK_COLORS, id); },
    getFrameColor: function (id) { return findById(FRAME_COLORS, id); }
  };
})(window.PW = window.PW || {});
