/* =========================================================
   كتالوج توسعة استوديو التصميم الصناعي V2 (Batch 9A)
   نقوش الظهر، أنماط التدرجات الثنائية، وتأثيرات الإضاءة (SVG Patterns)
   ========================================================= */
(function (PW) {
  'use strict';

  var BACK_PATTERNS = [
    {
      id: 'none',
      name: 'سادة نقي',
      cost: 0,
      prestigeBonus: 0,
      desc: 'مظهر نظيف وبسيط يعتمد على لون وخامة الظهر فقط.'
    },
    {
      id: 'carbon_weave',
      name: 'نسيج كربون (Carbon Weave)',
      cost: 5,
      prestigeBonus: 4,
      desc: 'مربعات متقاطعة مستوحاة من السيارات الرياضية.'
    },
    {
      id: 'diagonal_waves',
      name: 'أمواج مائلة (Waves)',
      cost: 4,
      prestigeBonus: 3,
      desc: 'خطوط انسيابية تمنح حركة بصرية عصرية.'
    },
    {
      id: 'micro_dots',
      name: 'نقاط دقيقة (Matrix Dots)',
      cost: 3,
      prestigeBonus: 2,
      desc: 'مصفوفة نقاط هندسية تخفي بصمات الأصابع.'
    },
    {
      id: 'geometric_grid',
      name: 'شبكة هندسية (Blueprint)',
      cost: 4,
      prestigeBonus: 3,
      desc: 'تقسيمات تقنية دقيقة تبرز الطابع الهندسي.'
    },
    {
      id: 'aurora_split',
      name: 'انقسام مزدوج (Dual-Tone)',
      cost: 6,
      prestigeBonus: 6,
      desc: 'تقسيم لوني جريء يجمع بين لونين في نفس الظهر.'
    }
  ];

  var GRADIENT_STYLES = [
    { id: 'diag', name: 'قطري كلاسيكي', x1: '0', y1: '0', x2: '1', y2: '1' },
    { id: 'horiz', name: 'أفقي ناعم', x1: '0', y1: '0.5', x2: '1', y2: '0.5' },
    { id: 'vert', name: 'رأسي متدرج', x1: '0.5', y1: '0', x2: '0.5', y2: '1' },
    { id: 'radial_glow', name: 'توهج مركزي', type: 'radial' }
  ];

  var SECONDARY_COLORS = [
    { id: 'match', name: 'مطابق للأساسي', hex: null },
    { id: 'cyan_glow', name: 'سماوي متوهج', hex: '#38bdf8' },
    { id: 'violet_glow', name: 'بنفسجي نيون', hex: '#a78bfa' },
    { id: 'emerald_glow', name: 'زمردي مشرق', hex: '#34d399' },
    { id: 'amber_glow', name: 'ذهبي دافئ', hex: '#fbbf24' },
    { id: 'rose_glow', name: 'قرمزي حيوي', hex: '#fb7185' },
    { id: 'slate_dark', name: 'فحمي عميق', hex: '#0f172a' },
    { id: 'silver_mist', name: 'فضي ضبابي', hex: '#cbd5e1' }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  PW.DesignV2 = {
    BACK_PATTERNS: BACK_PATTERNS,
    GRADIENT_STYLES: GRADIENT_STYLES,
    SECONDARY_COLORS: SECONDARY_COLORS,
    getPattern: function (id) { return findById(BACK_PATTERNS, id); },
    getGradientStyle: function (id) { return findById(GRADIENT_STYLES, id); },
    getSecondaryColor: function (id) { return findById(SECONDARY_COLORS, id); }
  };
})(window.PW = window.PW || {});
