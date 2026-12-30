/* =========================================================
   واجهة مختبر البحث والتطوير R&D وبوابة مصنع المعالج الخاص (Batch 15B)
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

  function buildRdHTML() {
    if (!PW.RDData || !PW.RD) {
      return '<div class="card"><div class="stat-hint">محرك البحث والتطوير R&D غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var rd = PW.RD.ensureRdSlice(st);
    var mode = rt.rdViewMode || 'tree'; // 'tree' | 'silicon'

    var totalTechs = PW.RDData.TECHNOLOGIES.length;
    var unlockedCount = rd.unlockedTechIds.length;
    var customSoCsCount = (st.supplyChain && Array.isArray(st.supplyChain.customSoCs)) ? st.supplyChain.customSoCs.length : 0;
    var socBusyMark = (st.supplyChain && st.supplyChain.activeSoCProject) ? ' ⏳' : '';
    var rdBusyMark = rd.activeResearch ? ' ⏳' : '';

    // مبدّل الوضع داخل تبويب R&D: شجرة التقنيات vs مصنع المعالج الخاص (Batch 15B)
    var modeHtml = '<div class="rd-mode-switcher">' +
      '<button type="button" class="rd-mode-btn' + (mode === 'tree' ? ' active' : '') + '" data-rd-view="tree"><span>شجرة التقنيات والبراءات' + rdBusyMark + '</span><span class="badge badge-info">' + unlockedCount + '/' + totalTechs + '</span></button>' +
      '<button type="button" class="rd-mode-btn' + (mode === 'silicon' ? ' active' : '') + '" data-rd-view="silicon"><span>مصنع المعالج الخاص' + socBusyMark + '</span><span class="badge badge-warning">★ ' + customSoCsCount + '</span></button>' +
    '</div>';

    if (mode === 'silicon' && PW.UICustomSoC) {
      return modeHtml + PW.UICustomSoC.buildCustomSoCSectionHTML();
    }

    var branchFilter = rt.rdBranchFilter || 'all';
    var weeklyRp = PW.RD.getWeeklyRpGain(st);
    var weeklyCost = PW.RD.getWeeklyRdBudgetCost(st);
    var weeklyRoyalties = PW.RD.getWeeklyPatentRoyalties(st);
    var patentsVal = PW.RD.getPatentsValuation(st);
    var rdMods = PW.RD.getTechModifiers(st);

    var html = modeHtml + '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">نقاط البحث (RP)</span><span class="stat-value ltr" style="color:var(--accent);">' + Math.floor(rd.researchPoints) + ' RP</span><span class="stat-hint">+' + weeklyRp + ' RP / أسبوع</span></div>' +
      '<div class="stat-box"><span class="stat-label">التقنيات المفتوحة</span><span class="stat-value">' + unlockedCount + ' / ' + totalTechs + '</span><span class="stat-hint">' + (rdMods.bomDiscountMult < 1 ? ('وفر BOM -' + Math.round((1 - rdMods.bomDiscountMult) * 100) + '%') : 'تُطبّق تلقائياً على هواتفك') + '</span></div>' +
      '<div class="stat-box"><span class="stat-label">إتاوات البراءات</span><span class="stat-value ltr" style="color:var(--success);">+' + fmtMoney(weeklyRoyalties) + '</span><span class="stat-hint">دخل أسبوعي سلبي (' + rd.patents.length + ' براءة)</span></div>' +
      '<div class="stat-box"><span class="stat-label">قيمة المحفظة</span><span class="stat-value ltr" style="color:var(--info);">' + fmtMoney(patentsVal) + '</span><span class="stat-hint">تُضاف لتقييم الشركة</span></div>' +
    '</div>';

    if (rd.activeResearch) {
      var act = rd.activeResearch;
      var techDef = PW.RDData.getTech(act.techId);
      var brDef = PW.RDData.getBranch(act.branch);
      var doneWeeks = Math.max(0, act.totalWeeks - act.remainingWeeks);
      var pct = Math.min(100, Math.max(6, Math.round((doneWeeks / Math.max(1, act.totalWeeks)) * 100)));
      var refundCash = Math.round(act.cashCost * 0.5);
      var refundRp = Math.round(act.rpCost * 0.5);

      html += '<div class="rd-active-card">' +
        '<div class="rd-active-head">' +
          '<div style="min-width:0;">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="badge badge-accent">بحث قيد التنفيذ</span>' +
              '<span class="badge badge-info" style="border-right:3px solid ' + brDef.color + ';">' + esc(brDef.name) + '</span>' +
            '</div>' +
            '<div style="font-weight:900;font-size:1rem;margin-top:4px;">' + esc(act.name) + '</div>' +
            '<div class="stat-hint">' + (techDef ? esc(techDef.effectLabel) : '') + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-danger btn-sm" data-action="rd-cancel-research">إلغاء (استرداد 50%: ' + fmtMoney(refundCash) + ' • ' + refundRp + 'RP)</button>' +
        '</div>' +
        '<div class="slider-top"><span class="stat-hint">بدأ: ' + esc(act.startedDateText) + '</span><strong style="font-size:0.84rem;color:var(--accent);">متبقي ' + act.remainingWeeks + ' من ' + act.totalWeeks + ' أسابيع (' + pct + '%)</strong></div>' +
        '<div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
      '</div>';
    }

    var tiers = PW.RDData.BUDGET_TIERS;
    var budHtml = '<div class="card">' +
      '<div class="card-header">' +
        '<div><h2 class="card-title">ميزانية مختبر البحث والتطوير (R&D)</h2><p class="card-subtitle">التكلفة الحالية: <strong style="direction:ltr;">' + (weeklyCost > 0 ? '-' + fmtMoney(weeklyCost) : '$0') + ' / أسبوع</strong> • يُضاف +1 RP عن كل هاتف نشط بالسوق (حتى +4)</p></div>' +
      '</div>' +
      '<div class="rd-budget-grid">';
    for (var b = 0; b < tiers.length; b++) {
      var tr = tiers[b];
      var isSel = rd.budgetTierId === tr.id;
      var spdNote = tr.speedMult > 1 ? (' • سرعة ×' + tr.speedMult) : '';
      budHtml += '<button type="button" class="rd-budget-card' + (isSel ? ' selected' : '') + '" data-action="rd-set-budget" data-id="' + tr.id + '">' +
        '<div class="slider-top"><strong style="font-size:0.86rem;">' + esc(tr.name) + '</strong><span class="badge ' + (tr.weeklyCost > 0 ? 'badge-warning' : 'badge-success') + '">' + (tr.weeklyCost > 0 ? ('-' + fmtMoney(tr.weeklyCost) + '/أ') : 'مجاني') + '</span></div>' +
        '<div style="font-size:0.77rem;font-weight:700;color:var(--accent);">+' + tr.weeklyRp + ' RP / أسبوع' + spdNote + '</div>' +
        '<div class="part-meta">' + esc(tr.desc) + '</div>' +
      '</button>';
    }
    budHtml += '</div></div>';
    html += budHtml;

    if (rd.patents.length) {
      var patHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">محفظة براءات الاختراع (' + rd.patents.length + ')</h2><p class="card-subtitle">عائد ترخيص أسبوعي تلقائي: <strong style="color:var(--success);direction:ltr;">+' + fmtMoney(weeklyRoyalties) + ' / أسبوع</strong></p></div></div><div class="rd-patents-grid">';
      for (var p = 0; p < rd.patents.length; p++) {
        var pt = rd.patents[p];
        patHtml += '<div class="rd-patent-card">' +
          '<div class="slider-top"><strong style="font-size:0.85rem;">📜 ' + esc(pt.title) + '</strong><span class="badge badge-success">+' + fmtMoney(pt.weeklyRoyalty) + '/أ</span></div>' +
          '<div class="stat-hint">' + esc(pt.techName) + ' • قيمة الأصل: ' + fmtMoney(pt.valuation) + ' • ' + esc(pt.acquiredDateText) + '</div>' +
        '</div>';
      }
      patHtml += '</div></div>';
      html += patHtml;
    }

    var branches = PW.RDData.BRANCHES;
    var fHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">شجرة التقنيات الفيزيائية (4 فروع × 3 مستويات)</h2><p class="card-subtitle">كل تقنية تفتحها تُحسّن هواتفك الجديدة وتخفض تكلفة ومدة تصنيع معالجك الخاص أيضاً!</p></div></div><div class="sup-filter-row">' +
      '<button type="button" class="sup-filter-btn' + (branchFilter === 'all' ? ' active' : '') + '" data-rd-branch="all">الكل (12)</button>';
    for (var bf = 0; bf < branches.length; bf++) {
      var brF = branches[bf];
      fHtml += '<button type="button" class="sup-filter-btn' + (branchFilter === brF.id ? ' active' : '') + '" data-rd-branch="' + brF.id + '">' + esc(brF.name) + '</button>';
    }
    fHtml += '</div></div>';
    html += fHtml;

    for (var bi = 0; bi < branches.length; bi++) {
      var br = branches[bi];
      if (branchFilter !== 'all' && branchFilter !== br.id) continue;

      var brTechs = [], brUnlocked = 0;
      for (var t = 0; t < PW.RDData.TECHNOLOGIES.length; t++) {
        var tk = PW.RDData.TECHNOLOGIES[t];
        if (tk.branch === br.id) {
          brTechs.push(tk);
          if (PW.RD.isTechUnlocked(st, tk.id)) brUnlocked += 1;
        }
      }

      html += '<div class="rd-branch-section">' +
        '<div class="rd-branch-header" style="border-right-color:' + br.color + ';">' +
          '<span>' + esc(br.name) + '</span>' +
          '<span class="badge badge-info">' + brUnlocked + ' / ' + brTechs.length + ' مفتوحة</span>' +
        '</div>' +
        '<div class="rd-tech-grid">';

      for (var j = 0; j < brTechs.length; j++) {
        var tech = brTechs[j];
        var unlocked = PW.RD.isTechUnlocked(st, tech.id);
        var isCurrent = rd.activeResearch && rd.activeResearch.techId === tech.id;
        var check = PW.RD.canStartResearch(st, tech.id);
        var effWeeks = PW.RD.getTechEffectiveWeeks(st, tech);

        var cardCls = 'rd-tech-card' + (unlocked ? ' unlocked' : (isCurrent ? ' researching' : (!check.ok ? ' locked' : '')));
        var statusBadge = unlocked
          ? '<span class="badge badge-success">مفتوحة ✓</span>'
          : (isCurrent
              ? '<span class="badge badge-accent">جارٍ البحث</span>'
              : (check.ok ? '<span class="badge badge-warning">جاهزة للبدء</span>' : '<span class="badge badge-info">مستوى ' + tech.tier + '</span>'));

        var reqLine = '';
        if (tech.requires && tech.requires.length) {
          var reqNames = [];
          for (var rq = 0; rq < tech.requires.length; rq++) {
            var rObj = PW.RDData.getTech(tech.requires[rq]);
            reqNames.push(rObj ? rObj.name : tech.requires[rq]);
          }
          reqLine = '<div class="stat-hint">يتطلب: ' + esc(reqNames.join('، ')) + '</div>';
        }

        var patentLine = tech.patent
          ? '<div class="stat-hint" style="color:var(--success);">📜 تمنح براءة: +' + fmtMoney(tech.patent.weeklyRoyalty) + '/أسبوع</div>'
          : '';

        var btnHtml = unlocked
          ? '<button type="button" class="btn btn-secondary btn-sm" disabled>مفعّلة في جميع هواتفك ✓</button>'
          : (isCurrent
              ? '<button type="button" class="btn btn-primary btn-sm" disabled>قيد التطوير (' + rd.activeResearch.remainingWeeks + ' أسبوع)</button>'
              : '<button type="button" class="btn ' + (check.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="rd-start-research" data-id="' + tech.id + '"' + (check.ok ? '' : ' disabled') + '>' + esc(check.ok ? 'بدء البحث الآن' : check.reason) + '</button>');

        html += '<div class="' + cardCls + '">' +
          '<div class="rd-tech-head"><div class="rd-tech-title">' + esc(tech.name) + '</div>' + statusBadge + '</div>' +
          '<div class="stat-hint">' + esc(tech.desc) + '</div>' +
          '<div class="rd-effect-box">' + esc(tech.effectLabel) + '</div>' +
          '<div class="rd-cost-row">' +
            '<div class="compact-pill"><span class="compact-pill-label">النقاط</span><span class="compact-pill-val">' + tech.rpCost + ' RP</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">التكلفة</span><span class="compact-pill-val">' + fmtMoney(tech.cashCost) + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">المدة</span><span class="compact-pill-val">' + effWeeks + ' أ</span></div>' +
          '</div>' +
          reqLine + patentLine + btnHtml +
        '</div>';
      }

      html += '</div></div>';
    }

    return html;
  }

  PW.UIRD = {
    buildRdHTML: buildRdHTML
  };
})(window.PW = window.PW || {});
