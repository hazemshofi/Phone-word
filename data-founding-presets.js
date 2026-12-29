/* =========================================================
   بيانات التأسيس الأولي للشركة (Batch 3 Roadmap)
   ========================================================= */
(function (PW) {
  'use strict';

  var LOGOS = [
    {
      id: 'chip',
      label: 'شريحة',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>'
    },
    {
      id: 'bolt',
      label: 'طاقة',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
    },
    {
      id: 'orbit',
      label: 'مدار',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-35 12 12)"/></svg>'
    },
    {
      id: 'lens',
      label: 'عدسة',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="14.5" cy="9.5" r="1"/></svg>'
    },
    {
      id: 'prism',
      label: 'موشور',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 19 2 19"/><line x1="12" y1="2" x2="12" y2="19"/></svg>'
    },
    {
      id: 'shield',
      label: 'درع',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5.2-3.4 9.6-8 11-4.6-1.4-8-5.8-8-11V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>'
    }
  ];

  var COLORS = [
    { id: 'sky', hex: '#38bdf8', label: 'أزرق سماوي' },
    { id: 'emerald', hex: '#34d399', label: 'أخضر زمردي' },
    { id: 'indigo', hex: '#818cf8', label: 'نيلي تقني' },
    { id: 'amber', hex: '#fbbf24', label: 'ذهبي' },
    { id: 'rose', hex: '#fb7185', label: 'قرمزي' },
    { id: 'orange', hex: '#fb923c', label: 'برتقالي' }
  ];

  var ORIGINS = [
    {
      id: 'garage',
      name: 'كراج ناشئ (متوازن)',
      cash: 250000,
      weeklyOverhead: 2800,
      brandTrust: 22,
      desc: 'البداية الكلاسيكية؛ سيولة معقولة ومصاريف أسبوعية خفيفة.'
    },
    {
      id: 'funded',
      name: 'تمويل مستثمرين (سهل)',
      cash: 600000,
      weeklyOverhead: 6200,
      brandTrust: 32,
      desc: 'رأس مال قوي وتوقعات سوق أعلى مع مصاريف تشغيلية أكبر.'
    },
    {
      id: 'hardcore',
      name: 'تحدي الصفر (صعب)',
      cash: 120000,
      weeklyOverhead: 1800,
      brandTrust: 12,
      desc: 'ميزانية ضيقة جداً؛ كل دولار في التصميم والعتاد سيصنع الفارق.'
    }
  ];

  var SPECIALTIES = [
    { id: 'design', name: 'الابتكار التصميمي', bonus: 'راحة يد أعلى ومظهر جذاب مبكراً' },
    { id: 'hardware', name: 'هندسة العتاد والتبريد', bonus: 'كفاءة حرارية أفضل في النماذج الأولية' },
    { id: 'software', name: 'خفة النظام والصوت', bonus: 'أخطاء برمجية أقل عند الإطلاق' }
  ];

  var ROADMAP_SUMMARY = [
    { batch: 'الدفعة 1', title: 'التأسيس، المحرك الزمني، ونظام الحفظ القابل للترقية', status: 'done' },
    { batch: 'الدفعة 2', title: 'استوديو التصميم الصناعي V1 (الأبعاد، الخامات، SVG حي)', status: 'done' },
    { batch: 'الدفعة 3', title: 'مهندس العتاد: المعالجات، الشاشات، الكاميرات، التبريد، والحجم الداخلي X-Ray', status: 'active' },
    { batch: 'الدفعة 4', title: 'مختبر الاختبارات الفيزيائية الشاملة (ضغط 45 دقيقة + انحناء + مختبر تصوير)', status: 'next' },
    { batch: 'الدفعة 5', title: 'إطلاق أول هاتف، المبيعات الأسبوعية، والمراجعات الذكية', status: 'planned' }
  ];

  PW.Presets = {
    LOGOS: LOGOS,
    COLORS: COLORS,
    ORIGINS: ORIGINS,
    SPECIALTIES: SPECIALTIES,
    ROADMAP_SUMMARY: ROADMAP_SUMMARY,
    getLogoSvg: function (id) {
      for (var i = 0; i < LOGOS.length; i++) {
        if (LOGOS[i].id === id) return LOGOS[i].svg;
      }
      return LOGOS[0].svg;
    },
    getOrigin: function (id) {
      for (var i = 0; i < ORIGINS.length; i++) {
        if (ORIGINS[i].id === id) return ORIGINS[i];
      }
      return ORIGINS[0];
    }
  };
})(window.PW = window.PW || {});
