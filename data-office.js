/* =========================================================
   كتالوج توسعة المقر وغرف العمل والمحطات الهندسية (Batch 18A)
   4 مستويات للمقر + 6 غرف عمل قابلة للفتح والترقية حتى المستوى 5
   ========================================================= */
(function (PW) {
  'use strict';

  var OFFICE_TIERS = [
    {
      tier: 1,
      mapId: 'garage_v1',
      name: 'كراج البدايات الناشئ',
      shortName: 'كراج ناشئ',
      upgradeCost: 0,
      minTrust: 0,
      minReleasedPhones: 0,
      weeklyOverhead: 2800,
      maxConcurrentProjects: 3,
      maxStationLevel: 2,
      maxRooms: 3,
      valuation: 35000,
      trustBonusOnUpgrade: 0,
      hypeBonus: 0,
      desc: 'مساحة متواضعة تتسع لـ 3 غرف عمل و3 مشاريع متزامنة؛ مثالية لبداية منخفضة المصاريف.'
    },
    {
      tier: 2,
      mapId: 'regional_v2',
      name: 'مقر الأعمال التقني الإقليمي',
      shortName: 'مقر إقليمي',
      upgradeCost: 115000,
      minTrust: 28,
      minReleasedPhones: 1,
      weeklyOverhead: 5400,
      maxConcurrentProjects: 4,
      maxStationLevel: 3,
      maxRooms: 5,
      valuation: 165000,
      trustBonusOnUpgrade: 4,
      hypeBonus: 3,
      desc: 'طابق هندسي واسع يفتح حتى 5 غرف عمل، 4 مشاريع متزامنة، ومحطات حتى المستوى 3.'
    },
    {
      tier: 3,
      mapId: 'campus_v3',
      name: 'مجمع الابتكار الهندسي (Tech Campus)',
      shortName: 'مجمع الابتكار',
      upgradeCost: 340000,
      minTrust: 52,
      minReleasedPhones: 3,
      weeklyOverhead: 9800,
      maxConcurrentProjects: 5,
      maxStationLevel: 4,
      maxRooms: 6,
      valuation: 490000,
      trustBonusOnUpgrade: 6,
      hypeBonus: 6,
      desc: 'حرم تقني متكامل يفتح الغرف الست كاملة (بما فيها قاعة مجلس الإدارة) ومحطات حتى المستوى 4.'
    },
    {
      tier: 4,
      mapId: 'tower_v4',
      name: 'برج المقر العالمي الأيقوني (Global HQ Tower)',
      shortName: 'البرج العالمي',
      upgradeCost: 820000,
      minTrust: 74,
      minReleasedPhones: 5,
      weeklyOverhead: 16500,
      maxConcurrentProjects: 6,
      maxStationLevel: 5,
      maxRooms: 6,
      valuation: 1250000,
      trustBonusOnUpgrade: 10,
      hypeBonus: 10,
      desc: 'ناطحة سحاب أيقونية تمنحك أقصى مستوى للغرف (المستوى 5)، 6 مشاريع متزامنة، وهيبة عالمية!'
    }
  ];

  // 6 غرف عمل أساسية (متوافقة مع مفاتيح office.unlockedRooms وoffice.stationLevels ومع الدفعة 19)
  var WORKROOMS = [
    {
      id: 'main_desk',
      stationKey: 'management',
      name: 'مكتب القيادة والإدارة',
      icon: '🏛️',
      roleSlot: 'ceo',
      minOfficeTier: 1,
      defaultUnlocked: true,
      unlockCost: 0,
      baseUpgradeCost: 22000,
      upgradeGrowth: 1.85,
      weeklyUpkeepPerLv: 350,
      roomValueBase: 18000,
      color: '#38bdf8',
      effectSummary: 'يرفع حماس الإطلاق وثقة الجمهور ويدعم إدارة عدة مشاريع متزامنة.',
      levelDesc: function (lv) { return 'حماس إطلاق +' + (lv * 2) + '% • كفاءة تشغيلية +' + (lv * 3) + '%'; }
    },
    {
      id: 'design_corner',
      stationKey: 'design',
      name: 'استوديو التصميم الصناعي',
      icon: '🎨',
      roleSlot: 'designer',
      minOfficeTier: 1,
      defaultUnlocked: true,
      unlockCost: 0,
      baseUpgradeCost: 24000,
      upgradeGrowth: 1.82,
      weeklyUpkeepPerLv: 420,
      roomValueBase: 22000,
      color: '#a78bfa',
      effectSummary: 'يرفع جاذبية التصميم، راحة اليد، وإخفاء تجعد الشاشات القابلة للطي.',
      levelDesc: function (lv) { return 'جاذبية +' + (lv * 2) + ' • راحة يد +' + (lv * 1.5).toFixed(1) + ' • إخفاء تجعد +' + (lv * 2); }
    },
    {
      id: 'hardware_lab',
      stationKey: 'hardware',
      name: 'مختبر العتاد والتبريد والفيزياء',
      icon: '🔬',
      roleSlot: 'hardware',
      minOfficeTier: 1,
      defaultUnlocked: false,
      unlockCost: 28000,
      baseUpgradeCost: 30000,
      upgradeGrowth: 1.85,
      weeklyUpkeepPerLv: 550,
      roomValueBase: 32000,
      color: '#fb923c',
      effectSummary: 'يعزّز التشتيت الحراري وصلابة الهيكل ويخفض تكلفة التصنيع BOM لكل هاتف.',
      levelDesc: function (lv) { return 'تبريد +' + (lv * 0.35).toFixed(2) + 'W • صلابة +' + (lv * 2) + ' • خصم BOM -' + (lv * 1.5).toFixed(1) + '%'; }
    },
    {
      id: 'software_audio_room',
      stationKey: 'software',
      name: 'غرفة السوفتوير والصوتيات (OS & Lab)',
      icon: '💻',
      roleSlot: 'software',
      minOfficeTier: 2,
      defaultUnlocked: false,
      unlockCost: 42000,
      baseUpgradeCost: 32000,
      upgradeGrowth: 1.85,
      weeklyUpkeepPerLv: 580,
      roomValueBase: 38000,
      color: '#34d399',
      effectSummary: 'ترفع سلاسة النظام وجودة الصوتيات وتقلّص نسبة الأعطال البرمجية قبل الإطلاق.',
      levelDesc: function (lv) { return 'سلاسة UX +' + (lv * 2) + ' • صوت +' + (lv * 2) + ' • تقليص أعطال -' + (lv * 7) + '%'; }
    },
    {
      id: 'rd_server_room',
      stationKey: 'rd',
      name: 'غرفة السيرفرات والأبحاث (R&D Core)',
      icon: '🖥️',
      roleSlot: 'rd',
      minOfficeTier: 2,
      defaultUnlocked: false,
      unlockCost: 65000,
      baseUpgradeCost: 44000,
      upgradeGrowth: 1.90,
      weeklyUpkeepPerLv: 750,
      roomValueBase: 56000,
      color: '#818cf8',
      effectSummary: 'تولّد نقاط بحث RP أسبوعية إضافية باستمرار وتدعم تطوير التقنيات والسيليكون الخاص.',
      levelDesc: function (lv) { return '+' + (lv * 2) + ' RP أسبوعياً تلقائياً • خصم مصاريف أبحاث -' + (lv * 3) + '%'; }
    },
    {
      id: 'finance_boardroom',
      stationKey: 'finance',
      name: 'قاعة المالية ومجلس الإدارة',
      icon: '📊',
      roleSlot: 'finance',
      minOfficeTier: 3,
      defaultUnlocked: false,
      unlockCost: 85000,
      baseUpgradeCost: 48000,
      upgradeGrowth: 1.90,
      weeklyUpkeepPerLv: 680,
      roomValueBase: 72000,
      color: '#fbbf24',
      effectSummary: 'تخفض تكاليف المستودعات وفوائد البنوك وتجهّز شركتك لمجلس الإدارة وتقسيم العمل (الدفعة 19)!',
      levelDesc: function (lv) { return 'خصم مستودع -' + (lv * 8) + '% • خصم فائدة قروض -' + (lv * 0.6).toFixed(1) + '%'; }
    }
  ];

  function getTierDef(tierNum) {
    for (var i = 0; i < OFFICE_TIERS.length; i++) if (OFFICE_TIERS[i].tier === tierNum) return OFFICE_TIERS[i];
    return OFFICE_TIERS[0];
  }

  function getRoomDef(roomId) {
    for (var i = 0; i < WORKROOMS.length; i++) if (WORKROOMS[i].id === roomId) return WORKROOMS[i];
    return null;
  }

  function getStationUpgradeCost(roomDef, currentLevel) {
    if (!roomDef) return 0;
    var lv = Math.max(1, Number(currentLevel) || 1);
    return Math.round((roomDef.baseUpgradeCost * Math.pow(roomDef.upgradeGrowth, lv - 1)) / 500) * 500;
  }

  PW.OfficeData = {
    OFFICE_TIERS: OFFICE_TIERS,
    WORKROOMS: WORKROOMS,
    getTierDef: getTierDef,
    getRoomDef: getRoomDef,
    getStationUpgradeCost: getStationUpgradeCost
  };
})(window.PW = window.PW || {});
