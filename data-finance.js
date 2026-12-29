/* =========================================================
   كتالوج النظام المالي والقروض البنكية (Batch 8A)
   ========================================================= */
(function (PW) {
  'use strict';

  var LOAN_OFFERS = [
    {
      id: 'loan_emergency',
      name: 'خط ائتمان طوارئ (سريع)',
      bank: 'بنك السويداء التجاري',
      principal: 45000,
      baseInterestPct: 14,
      weeks: 16,
      minCreditScore: 35,
      desc: 'سيولة عاجلة لإنقاذ خط الإنتاج أو إرسال تحديث OTA، بفائدة مرتفعة نسبياً.'
    },
    {
      id: 'loan_startup',
      name: 'قرض تمويل دفعة إنتاج',
      bank: 'مصرف التقنية الوطني',
      principal: 120000,
      baseInterestPct: 10,
      weeks: 24,
      minCreditScore: 55,
      desc: 'مثالي لتمويل أول دفعة تصنيع كبيرة وحملة تسويقية دون استنزاف الكاش.'
    },
    {
      id: 'loan_growth',
      name: 'قرض توسعة المصانع (نمو)',
      bank: 'مصرف المشرق الاستثماري',
      principal: 300000,
      baseInterestPct: 8.5,
      weeks: 36,
      minCreditScore: 70,
      desc: 'رأس مال قوي لإطلاق هاتف رائد أو تطوير عدة طرازات بالتوازي.'
    },
    {
      id: 'loan_mega',
      name: 'تمويل استراتيجي عملاق',
      bank: 'تحالف البنوك الدولية',
      principal: 750000,
      baseInterestPct: 7.0,
      weeks: 48,
      minCreditScore: 84,
      desc: 'أقل فائدة في السوق للشركات ذات التصنيف الائتماني الممتاز فقط.'
    }
  ];

  var CREDIT_TIERS = [
    { min: 85, label: 'ممتاز (AAA)', rateMod: -1.5, badge: 'badge-success' },
    { min: 70, label: 'جيد جداً (A)', rateMod: 0, badge: 'badge-accent' },
    { min: 55, label: 'متوسط (BBB)', rateMod: 2.0, badge: 'badge-warning' },
    { min: 0,  label: 'مخاطرة (C)', rateMod: 5.0, badge: 'badge-danger' }
  ];

  // تكلفة تخزين كل وحدة غير مباعة في المستودع أسبوعياً (بالدولار)
  var WAREHOUSE_COST_PER_UNIT_WEEK = 0.65;

  // نسبة استرداد التصفية الجملية للمخزون الراكد (من تكلفة الـ BOM)
  var CLEARANCE_RECOVERY_RATIO = 0.72;

  function getLoanOffer(id) {
    for (var i = 0; i < LOAN_OFFERS.length; i++) {
      if (LOAN_OFFERS[i].id === id) return LOAN_OFFERS[i];
    }
    return LOAN_OFFERS[0];
  }

  function getCreditTier(score) {
    var s = Number(score) || 0;
    for (var i = 0; i < CREDIT_TIERS.length; i++) {
      if (s >= CREDIT_TIERS[i].min) return CREDIT_TIERS[i];
    }
    return CREDIT_TIERS[CREDIT_TIERS.length - 1];
  }

  PW.FinanceData = {
    LOAN_OFFERS: LOAN_OFFERS,
    CREDIT_TIERS: CREDIT_TIERS,
    WAREHOUSE_COST_PER_UNIT_WEEK: WAREHOUSE_COST_PER_UNIT_WEEK,
    CLEARANCE_RECOVERY_RATIO: CLEARANCE_RECOVERY_RATIO,
    getLoanOffer: getLoanOffer,
    getCreditTier: getCreditTier
  };
})(window.PW = window.PW || {});
