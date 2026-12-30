/* =========================================================
   واجهة تقسيم العمل والفرق ومجلس الإدارة (Staff & Boardroom UI — Batch 19B-1)
   ========================================================= */
(function (PW) {
  'use strict';

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtMoney(n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '-' : '') + '$' + Math.abs(v).toLocaleString('en-US');
  }

  /* ---------------------------------------------------------
     بطاقة الفريق المختصرة في نظرة عامة (Dashboard Overview)
     --------------------------------------------------------- */
  function buildDashboardStaffMiniCardHTML() {
    if (!PW.Staff || !PW.StaffData) return '';
    var st = PW.State.getState();
    var mods = PW.Staff.getStaffModifiers(st);
    var activeProjects = (st.projects && st.projects.activeProjects) || [];
    var salaryTxt = mods.weeklySalaries > 0 ? ('رواتب: -' + fmtMoney(mods.weeklySalaries) + '/أ') : 'إدارة يدوية ($0 رواتب)';

    var boardBtn = activeProjects.length > 0
      ? '<button type="button" class="btn btn-secondary btn-sm" data-action="open-boardroom-modal" data-id="' + activeProjects[0].id + '">🏛️ اجتماع مجلس</button>'
      : '';

    return '<div class="staff-mini-card">' +
      '<div style="min-width:200px;flex:1;">' +
        '<div style="font-weight:800;font-size:0.94rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">👥 تقسيم العمل والقيادة <span class="badge ' + (mods.hiredCount > 0 ? 'badge-success' : 'badge-info') + '">' + mods.hiredCount + ' / 4 مدراء AI</span></div>' +
        '<div class="stat-hint">' + esc(salaryTxt) + (mods.salesBonusPct > 0 ? (' • مبيعات CFO +' + mods.salesBonusPct + '%') : '') + ' • وزّع الأدوار واعقد اجتماعات مجلس الإدارة!</div>' +
      '</div>' +
      '<div class="btn-row">' +
        boardBtn +
        '<button type="button" class="btn btn-primary btn-sm" data-action="go-staff">إدارة الفرق</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------------------------------------------------------
     تبويب تقسيم العمل والفرق الكامل داخل المقر
     --------------------------------------------------------- */
  function buildStaffHTML() {
    if (!PW.Staff || !PW.StaffData) {
      return '<div class="card"><div class="stat-hint">محرك تقسيم العمل والفرق غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var mods = PW.Staff.getStaffModifiers(st);
    var roles = PW.StaffData.ROLES;
    var aiTiers = PW.StaffData.AI_TIERS;
    var projects = (st.projects && st.projects.activeProjects) || [];

    // 1. مؤشرات القيادة والرواتب العليا
    var bomSavePct = Math.round((1 - mods.bomDiscountMult) * 1000) / 10;
    var launchDiscPct = Math.round((1 - mods.launchCostDiscountMult) * 100);
    var html = '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">مدراء الأقسام (AI)</span><span class="stat-value" style="color:var(--accent);">' + mods.hiredCount + ' / 4</span><span class="stat-hint">أقسام قيادية نشطة</span></div>' +
      '<div class="stat-box"><span class="stat-label">رواتب الفرق</span><span class="stat-value ltr" style="color:' + (mods.weeklySalaries > 0 ? 'var(--warning)' : 'var(--success)') + ';">-' + fmtMoney(mods.weeklySalaries) + '</span><span class="stat-hint">التزام أسبوعي</span></div>' +
      '<div class="stat-box"><span class="stat-label">تعزيز مبيعات CFO</span><span class="stat-value ltr" style="color:var(--success);">+' + mods.salesBonusPct + '%</span><span class="stat-hint">خصم مؤتمرات -' + launchDiscPct + '%</span></div>' +
      '<div class="stat-box"><span class="stat-label">كفاءة الهندسة</span><span class="stat-value ltr" style="color:var(--info);">-' + bomSavePct + '% BOM</span><span class="stat-hint">تبريد +' + mods.extraDissW + 'W • UX +' + mods.uxBonus + '</span></div>' +
    '</div>';

    // 2. قاعة اجتماعات مجلس الإدارة السريعة (Boardroom Launcher)
    var brRows = '';
    if (!projects.length) {
      brRows = '<div class="stat-hint">لا يوجد مشروع قيد الهندسة حالياً. افتح مشروعاً جديداً ثم اعقد جلسة مجلس الإدارة لمراجعته والتصويت عليه!</div>';
    } else {
      for (var p = 0; p < projects.length; p++) {
        var prj = projects[p];
        var lastRep = prj.boardroom && prj.boardroom.lastReport;
        var statusBdg = lastRep
          ? (lastRep.approved
              ? '<span class="badge badge-success">معتمد إدارياً (' + lastRep.consensusScore + '% • +' + lastRep.boardroomHypeBonus + '% حماس)</span>'
              : (lastRep.rejectCount > 0
                  ? '<span class="badge badge-danger">اعتراضات (' + lastRep.rejectCount + ' رفض)</span>'
                  : '<span class="badge badge-warning">تحفظات (' + lastRep.consensusScore + '%)</span>'))
          : '<span class="badge badge-info">لم يُناقَش بالمجلس بعد</span>';

        brRows += '<div class="boardroom-project-row">' +
          '<div style="min-width:180px;">' +
            '<div style="font-weight:800;font-size:0.92rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' + esc(prj.name) + ' ' + statusBdg + '</div>' +
            '<div class="stat-hint">' + (lastRep ? esc(lastRep.verdictText) : 'اضغط لعقد جلسة تصويت الأقسام الـ 4 وكشف أي تضارب هندسي أو مالي.') + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-boardroom-modal" data-id="' + prj.id + '">🏛️ عقد جلسة المجلس</button>' +
        '</div>';
      }
    }

    html += '<div class="card">' +
      '<div class="card-header"><div><h2 class="card-title">🏛️ قاعة اجتماعات مجلس الإدارة (Boardroom)</h2><p class="card-subtitle">الأقسام الـ 4 تصوّت على مشروعك وترصد التضاربات بين النحافة والتبريد والميزانية — الإجماع يمنحك حماس إطلاق إضافي!</p></div></div>' +
      '<div class="boardroom-launcher-list">' + brRows + '</div>' +
    '</div>';

    // 3. بطاقات الأدوار الأربعة (تعيين AI / إدارة يدوية / إسناد لشريك)
    var cardsHtml = '<div class="staff-roles-grid">';
    for (var i = 0; i < roles.length; i++) {
      var role = roles[i];
      var rs = PW.Staff.getRoleState(st, role.id);
      var isAi = rs.controller === 'ai' && rs.aiLevel > 0;
      var isAlly = rs.controller === 'ally' && Boolean(rs.assigneeName);
      var roomDef = PW.OfficeData ? PW.OfficeData.getRoomDef(role.roomId) : null;
      var roomUnlocked = PW.Office ? PW.Office.isRoomUnlocked(st, role.roomId) : true;
      var roomLv = PW.Office ? PW.Office.getRoomLevel(st, role.roomId) : 1;

      var ctrlBadge = isAi
        ? '<span class="badge badge-success">مدير AI • Lv ' + rs.aiLevel + '</span>'
        : (isAlly ? '<span class="badge badge-accent">شريك: ' + esc(rs.assigneeName) + '</span>' : '<span class="badge badge-info">بإدارتك ($0)</span>');

      var leaderLine = isAi
        ? ('القائد الحالي: <strong>' + esc(rs.assigneeName) + '</strong> (' + esc(PW.StaffData.getAiTier(rs.aiLevel).rankName) + ' • راتب -' + fmtMoney(PW.StaffData.getAiTier(rs.aiLevel).weeklySalary) + '/أ)')
        : (isAlly
            ? ('القائد الحالي: الشريك <strong>' + esc(rs.assigneeName) + '</strong> (تقسيم عمل بدون راتب)')
            : 'أنت تدير هذا القسم بنفسك حالياً (بدون راتب أسبوعي).');

      var roomStatusHtml = roomUnlocked
        ? '<span class="badge badge-info">' + (roomDef ? esc(roomDef.name) : 'الغرفة') + ' • Lv ' + roomLv + '</span>'
        : '<button type="button" class="btn btn-secondary btn-sm" data-action="go-office">🔒 افتح ' + esc(roomDef ? roomDef.name : 'غرفة القسم') + ' أولاً</button>';

      // أزرار المستويات الـ 4 لمدير الذكاء الاصطناعي
      var tiersHtml = '<div class="staff-tier-grid">';
      for (var t = 0; t < aiTiers.length; t++) {
        var tr = aiTiers[t];
        var isCurrent = isAi && rs.aiLevel === tr.level;
        var isPassed = isAi && rs.aiLevel > tr.level;
        var chk = PW.Staff.canHireOrUpgradeRole(st, role.id, tr.level);
        var btnCls = 'staff-tier-btn' + (isCurrent ? ' current-tier' : (isPassed ? ' passed-tier' : ''));
        var statusTxt = isCurrent ? 'حالي ✓' : (isPassed ? 'متجاوز' : fmtMoney(tr.hireCost));
        var subTxt = isCurrent
          ? ('راتب -' + fmtMoney(tr.weeklySalary) + '/أ')
          : (chk.ok ? ('راتب -' + fmtMoney(tr.weeklySalary) + '/أ • جاهز') : chk.reason);

        tiersHtml += '<button type="button" class="' + btnCls + '" data-action="staff-hire-ai" data-role="' + role.id + '" data-level="' + tr.level + '"' + (chk.ok ? '' : ' disabled') + '>' +
          '<div class="staff-tier-title"><span>Lv ' + tr.level + ' • ' + esc(tr.rankName.split('(')[0].trim()) + '</span><span style="direction:ltr;color:' + (isCurrent ? 'var(--success)' : 'var(--accent)') + ';">' + esc(statusTxt) + '</span></div>' +
          '<div class="staff-tier-meta">' + esc(subTxt) + '</div>' +
        '</button>';
      }
      tiersHtml += '</div>';

      // شريط التحويل للإدارة اليدوية أو تسمية شريك (توزيع عمل تعاوني)
      var manualRow = '<div class="staff-ally-row">' +
        '<input type="text" id="input-ally-' + role.id + '" class="input-field" maxlength="22" placeholder="اسم شريك لتوزيع العمل (اختياري)..." value="' + esc(isAlly ? rs.assigneeName : '') + '">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="staff-set-ally" data-role="' + role.id + '">إسناد لشريك</button>' +
        (isAi || isAlly ? '<button type="button" class="btn btn-danger btn-sm" data-action="staff-set-player" data-role="' + role.id + '">إرجاع لإدارتي ($0)</button>' : '') +
      '</div>';

      cardsHtml += '<div class="staff-role-card' + (isAi ? ' has-ai' : '') + '" style="border-right-color:' + role.color + ';">' +
        '<div class="staff-role-head">' +
          '<div>' +
            '<div style="font-weight:900;font-size:0.96rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' + role.icon + ' ' + esc(role.title) + ' ' + ctrlBadge + '</div>' +
            '<div class="stat-hint" style="margin-top:2px;">' + leaderLine + '</div>' +
          '</div>' +
          roomStatusHtml +
        '</div>' +
        '<div class="stat-hint">' + esc(role.specialtyDesc) + '</div>' +
        '<div class="eco-synergy-strip">' + esc(role.levelSummary(isAi ? rs.aiLevel : 0)) + '</div>' +
        tiersHtml +
        manualRow +
      '</div>';
    }
    cardsHtml += '</div>';
    html += cardsHtml;

    // 4. ملخص مكافآت الفريق القيادي الحالية
    var bugCutPct = Math.round((1 - mods.bugRiskMult) * 100);
    var overCutPct = Math.round((1 - mods.overheadDiscountMult) * 100);
    html += '<div class="card">' +
      '<div class="card-header"><div><h2 class="card-title">ملخص مكافآت فريق القيادة الحالي</h2><p class="card-subtitle">تتجمع مكافآت المدراء فوق مكافآت غرف العمل وأبحاث R&amp;D تلقائياً</p></div></div>' +
      '<div class="office-bonuses-grid">' +
        '<div class="compact-pill"><span class="compact-pill-label">جاذبية / راحة يد</span><span class="compact-pill-val good">+' + mods.designAppealBonus + ' / +' + mods.ergoBonus + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">تبريد / صلابة</span><span class="compact-pill-val good">+' + mods.extraDissW + 'W / +' + mods.rigidityBonus + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">خصم تصنيع BOM</span><span class="compact-pill-val good">-' + bomSavePct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">سلاسة / صوت / ليلي</span><span class="compact-pill-val good">+' + mods.uxBonus + ' / +' + mods.audioBonus + ' / +' + mods.cameraNightBonus + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">تقليص الأعطال</span><span class="compact-pill-val good">-' + bugCutPct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">دفعة مبيعات CFO</span><span class="compact-pill-val good">+' + mods.salesBonusPct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">خصم مؤتمرات / تشغيل</span><span class="compact-pill-val good">-' + launchDiscPct + '% / -' + overCutPct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">إجمالي الرواتب</span><span class="compact-pill-val ' + (mods.weeklySalaries > 0 ? 'warn' : '') + '">-' + fmtMoney(mods.weeklySalaries) + '/أ</span></div>' +
      '</div>' +
    '</div>';

    return html;
  }

  /* ---------------------------------------------------------
     نافذة اجتماع مجلس الإدارة التفاعلية (Boardroom Modal)
     --------------------------------------------------------- */
  function openBoardroomModal(projectId) {
    var st = PW.State.getState();
    var projects = (st.projects && st.projects.activeProjects) || [];
    if (!projects.length) {
      PW.UI.showToast('أنشئ مشروع هاتف أولاً لعقد اجتماع مجلس الإدارة لمراجعته!', 'warning');
      return;
    }
    var targetId = projectId || st.projects.selectedProjectId || projects[0].id;
    var prj = PW.State.findProject(targetId) || projects[0];
    PW.State.getRuntime().boardroomProjectId = prj.id;

    // انعقاد فوري للتصويت الحي
    PW.State.dispatch('PROJECT_BOARDROOM_MEETING', { projectId: prj.id });
    renderBoardroomModalBody();
    PW.UI.openModal('modal-boardroom');
  }

  function renderBoardroomModalBody() {
    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var projects = (st.projects && st.projects.activeProjects) || [];
    var prj = PW.State.findProject(rt.boardroomProjectId) || projects[0];
    var titleEl = document.getElementById('boardroom-modal-title');
    var bodyEl = document.getElementById('boardroom-modal-body');
    if (!prj || !bodyEl) return;

    rt.boardroomProjectId = prj.id;
    if (titleEl) titleEl.textContent = '🏛️ اجتماع مجلس الإدارة — «' + prj.name + '»';

    var report = (prj.boardroom && prj.boardroom.lastReport) || PW.Staff.evaluateBoardroomMeeting(st, prj, '');
    if (!report) return;

    var html = '';

    // مبدّل المشاريع إذا كان لديك أكثر من مشروع نشط
    if (projects.length > 1) {
      html += '<div class="compare-picker-row">';
      for (var p = 0; p < projects.length; p++) {
        html += '<button type="button" class="compare-pick-btn' + (projects[p].id === prj.id ? ' active' : '') + '" data-action="boardroom-pick-project" data-id="' + projects[p].id + '">' + esc(projects[p].name) + '</button>';
      }
      html += '</div>';
    }

    // بطاقة الإجماع والنتيجة
    var heroCls = 'boardroom-hero' + (report.approved ? ' approved' : (report.rejectCount > 0 ? ' rejected' : ''));
    html += '<div class="' + heroCls + '">' +
      '<div class="slider-top" style="flex-wrap:wrap;gap:6px;">' +
        '<strong style="font-size:0.95rem;">نسبة إجماع المجلس: ' + report.consensusScore + '%</strong>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          '<span class="badge badge-success">موافق ' + report.approveCount + '</span>' +
          (report.cautionCount > 0 ? '<span class="badge badge-warning">تحفظ ' + report.cautionCount + '</span>' : '') +
          (report.rejectCount > 0 ? '<span class="badge badge-danger">رفض ' + report.rejectCount + '</span>' : '') +
          (report.boardroomHypeBonus > 0 ? '<span class="badge badge-accent">حماس +' + report.boardroomHypeBonus + '%</span>' : '') +
        '</div>' +
      '</div>' +
      '<div style="font-size:0.82rem;font-weight:700;">' + esc(report.verdictText) + '</div>' +
      '<div class="btn-row" style="margin-top:2px;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="boardroom-run" data-id="' + prj.id + '">إعادة التصويت الآن</button>' +
      '</div>' +
    '</div>';

    // التضاربات الحية بين الأقسام
    if (report.conflicts && report.conflicts.length) {
      html += '<div style="display:flex;flex-direction:column;gap:6px;">';
      for (var c = 0; c < report.conflicts.length; c++) {
        var cf = report.conflicts[c];
        html += '<div class="boardroom-conflict-card">' +
          '<strong style="color:var(--danger);">⚡ ' + esc(cf.title) + '</strong>' +
          '<span>' + esc(cf.text) + '</span>' +
        '</div>';
      }
      html += '</div>';
    }

    // أصوات الأقسام الأربعة + زر التحسين التلقائي لكل قسم
    html += '<div class="boardroom-votes-grid">';
    var votes = report.votes || [];
    for (var v = 0; v < votes.length; v++) {
      var vt = votes[v];
      var vCls = vt.vote === 'approve' ? 'vote-approve' : (vt.vote === 'caution' ? 'vote-caution' : 'vote-reject');
      var vBadge = vt.vote === 'approve'
        ? '<span class="badge badge-success">موافق ✓</span>'
        : (vt.vote === 'caution' ? '<span class="badge badge-warning">تحفظ ⚠️</span>' : '<span class="badge badge-danger">رفض ⛔</span>');
      var aiTag = vt.aiLevel > 0 ? (' <span class="badge badge-info">AI Lv' + vt.aiLevel + '</span>') : '';

      var optBtn = vt.vote !== 'approve'
        ? '<button type="button" class="btn btn-primary btn-sm" data-action="boardroom-auto-optimize" data-project-id="' + prj.id + '" data-role="' + vt.roleId + '">✨ تحسين تلقائي لقسم ' + esc(vt.roleTitle) + '</button>'
        : '<button type="button" class="btn btn-secondary btn-sm" data-action="boardroom-auto-optimize" data-project-id="' + prj.id + '" data-role="' + vt.roleId + '">ضبط إضافي مقترح</button>';

      html += '<div class="boardroom-vote-card ' + vCls + '">' +
        '<div class="slider-top"><strong>' + vt.icon + ' ' + esc(vt.roleTitle) + '</strong>' + vBadge + '</div>' +
        '<div class="stat-hint">' + esc(vt.speaker) + aiTag + '</div>' +
        '<div style="font-size:0.8rem;line-height:1.45;">«' + esc(vt.comment) + '»</div>' +
        optBtn +
      '</div>';
    }
    html += '</div>';

    bodyEl.innerHTML = html;
  }

  PW.UIStaff = {
    buildDashboardStaffMiniCardHTML: buildDashboardStaffMiniCardHTML,
    buildStaffHTML: buildStaffHTML,
    openBoardroomModal: openBoardroomModal,
    renderBoardroomModalBody: renderBoardroomModalBody
  };
})(window.PW = window.PW || {});
