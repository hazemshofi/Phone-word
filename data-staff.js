/* =========================================================
   كتالوج تقسيم العمل والأدوار الـ 4 ومجلس الإدارة (Batch 19A)
   المصمم الصناعي، مهندس العتاد، مهندس السوفتوير والصوت، والمدير المالي CFO
   ========================================================= */
(function (PW) {
  'use strict';

  var ROLES = [
    {
      id: 'designer',
      title: 'مدير التصميم الصناعي',
      shortTitle: 'التصميم',
      icon: '🎨',
      roomId: 'design_corner',
      color: '#a78bfa',
      defaultAiNames: ['ليلى منصور', 'طارق شاهين', 'سارة الحسن', 'إلياس كرم'],
      specialtyDesc: 'يرفع الجاذبية البصرية، راحة اليد، وإخفاء تجعد الشاشات القابلة للطي، ويدقّق النحافة والوزن بالمجلس.',
      levelSummary: function (lv) {
        if (lv <= 0) return 'إدارة يدوية من قبلك (بدون راتب أسبوعي).';
        return 'جاذبية +' + (lv * 2.5).toFixed(1) + ' • راحة يد +' + (lv * 2) + ' • إخفاء تجعد +' + (lv * 3);
      }
    },
    {
      id: 'hardware',
      title: 'كبير مهندسي العتاد والفيزياء',
      shortTitle: 'العتاد',
      icon: '🔬',
      roomId: 'hardware_lab',
      color: '#fb923c',
      defaultAiNames: ['م. كريم عواد', 'م. رامي سليم', 'م. نادر فهد', 'د. زياد البكري'],
      specialtyDesc: 'يعزّز التبريد وصلابة الهيكل، يخفض تكلفة التصنيع BOM، ويراقب الغرفة المغلقة والاختناق الحراري.',
      levelSummary: function (lv) {
        if (lv <= 0) return 'إدارة يدوية من قبلك (بدون راتب أسبوعي).';
        return 'تشتيت +' + (lv * 0.45).toFixed(2) + 'W • صلابة +' + (lv * 2.5).toFixed(1) + ' • خصم BOM -' + (lv * 1.5).toFixed(1) + '%';
      }
    },
    {
      id: 'software',
      title: 'مدير السوفتوير والصوتيات',
      shortTitle: 'السوفتوير',
      icon: '💻',
      roomId: 'software_audio_room',
      color: '#34d399',
      defaultAiNames: ['م. دانا خوري', 'م. سامي مراد', 'م. نور الدين', 'د. عمر العلي'],
      specialtyDesc: 'يرفع سلاسة UX وجودة الصوتيات والتصوير الليلي ويقلّص نسبة الأعطال البرمجية قبل الإطلاق.',
      levelSummary: function (lv) {
        if (lv <= 0) return 'إدارة يدوية من قبلك (بدون راتب أسبوعي).';
        return 'سلاسة +' + (lv * 2.5).toFixed(1) + ' • صوت +' + (lv * 2) + ' • ليلي +' + (lv * 2) + ' • أعطال -' + (lv * 8) + '%';
      }
    },
    {
      id: 'finance',
      title: 'المدير المالي والتجاري (CFO)',
      shortTitle: 'المالية',
      icon: '📊',
      roomId: 'finance_boardroom',
      color: '#fbbf24',
      defaultAiNames: ['أ. هاني رشيد', 'أ. ريم الخطيب', 'أ. مروان زين', 'أ. فريد نصار'],
      specialtyDesc: 'يرفع مبيعات الهواتف بتحسين التسعير والتوزيع، ويخفض تكاليف المؤتمرات والمصاريف التشغيلية.',
      levelSummary: function (lv) {
        if (lv <= 0) return 'إدارة يدوية من قبلك (بدون راتب أسبوعي).';
        return 'تعزيز مبيعات +' + (lv * 2.5).toFixed(1) + '% • خصم مؤتمرات -' + (lv * 6) + '% • وفر تشغيل -' + (lv * 3) + '%';
      }
    }
  ];

  // مستويات مدراء الذكاء الاصطناعي الأربعة (Lv 1..4)
  var AI_TIERS = [
    {
      level: 1,
      rankName: 'قائد فريق ناشئ (Junior)',
      hireCost: 14000,
      weeklySalary: 1100,
      minRoomLevel: 1,
      minOfficeTier: 1,
      desc: 'مساعد ذكي يقدّم توصيات مجلس الإدارة ومكافآت أساسية براتب خفيف.'
    },
    {
      level: 2,
      rankName: 'مدير قسم محترف (Senior)',
      hireCost: 38000,
      weeklySalary: 2400,
      minRoomLevel: 2,
      minOfficeTier: 1,
      desc: 'خبرة قوية ترفع جودة القسم بوضوح وتفتح التحسين التلقائي للمشاريع.'
    },
    {
      level: 3,
      rankName: 'مدير تنفيذي عالمي (Director)',
      hireCost: 92000,
      weeklySalary: 4600,
      minRoomLevel: 3,
      minOfficeTier: 2,
      desc: 'عقلية صناعية رفيعة تصنع فارقاً ضخماً في المراجعات وهوامش الربح.'
    },
    {
      level: 4,
      rankName: 'أسطورة القطاع (Chief Legend)',
      hireCost: 210000,
      weeklySalary: 8200,
      minRoomLevel: 4,
      minOfficeTier: 3,
      desc: 'أعلى كفاءة ممكنة عالمياً؛ تمنحك تفوقاً استثنائياً وحلولاً هندسية ومالية فورية!'
    }
  ];

  function getRole(id) {
    for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return ROLES[i];
    return null;
  }

  function getAiTier(level) {
    for (var i = 0; i < AI_TIERS.length; i++) if (AI_TIERS[i].level === level) return AI_TIERS[i];
    return null;
  }

  PW.StaffData = {
    ROLES: ROLES,
    AI_TIERS: AI_TIERS,
    getRole: getRole,
    getAiTier: getAiTier
  };
})(window.PW = window.PW || {});
