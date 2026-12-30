/* =========================================================
   واجهة مصنع تصميم المعالج الخاص بشركتك (Custom SoC Studio — Batch 15B)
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

  function renderChipDieSVG(nodeNm, accentHex, labelShort) {
    var col = accentHex || '#fbbf24';
    var safeLbl = esc(String(labelShort || (nodeNm + 'nm')).slice(0, 10));
    return '<svg viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
        '<linearGradient id="socDieBg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#1e293b"/>' +
          '<stop offset="100%" stop-color="#0f172a"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<g stroke="' + col + '" stroke-width="2" stroke-linecap="round" opacity="0.72">' +
        '<line x1="22" y1="4" x2="22" y2="13"/><line x1="34" y1="4" x2="34" y2="13"/><line x1="44" y1="4" x2="44" y2="13"/><line x1="54" y1="4" x2="54" y2="13"/><line x1="66" y1="4" x2="66" y2="13"/>' +
        '<line x1="22" y1="75" x2="22" y2="84"/><line x1="34" y1="75" x2="34" y2="84"/><line x1="44" y1="75" x2="44" y2="84"/><line x1="54" y1="75" x2="54" y2="84"/><line x1="66" y1="75" x2="66" y2="84"/>' +
        '<line x1="4" y1="22" x2="13" y2="22"/><line x1="4" y1="34" x2="13" y2="34"/><line x1="4" y1="44" x2="13" y2="44"/><line x1="4" y1="54" x2="13" y2="54"/><line x1="4" y1="66" x2="13" y2="66"/>' +
        '<line x1="75" y1="22" x2="84" y2="22"/><line x1="75" y1="34" x2="84" y2="34"/><line x1="75" y1="44" x2="84" y2="44"/><line x1="75" y1="54" x2="84" y2="54"/><line x1="75" y1="66" x2="84" y2="66"/>' +
      '</g>' +
      '<rect x="13" y="13" width="62" height="62" rx="10" fill="url(#socDieBg)" stroke="' + col + '" stroke-width="2.2"/>' +
      '<rect x="21" y="21" width="46" height="46" rx="6" fill="rgba(251,191,36,0.08)" stroke="' + col + '" stroke-width="1" stroke-dasharray="3 2"/>' +
      '<text x="44" y="42" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="900" font-family="monospace">' + nodeNm + 'nm</text>' +
      '<text x="44" y="56" text-anchor="middle" fill="' + col + '" font-size="7.5" font-weight="700" font-family="monospace">' + safeLbl + '</text>' +
    '</svg>';
  }

  function buildLiveSummaryInnerHTML(ev, st) {
    var col = (st.company && st.company.accentColor) || '#fbbf24';
    var warnHtml = '';
    for (var w = 0; w < ev.warnings.length; w++) {
      warnHtml += '<div class="flag-alert ' + ev.warnings[w].level + '">' + esc(ev.warnings[w].text) + '</div>';
    }

    var perfCls = ev.perfScore >= 90 ? 'good' : (ev.perfScore >= 65 ? '' : 'warn');
    var pwrCls = ev.peakPowerW >= 11.5 ? 'bad' : (ev.peakPowerW >= 9.4 ? 'warn' : 'good');
    var effPct = Math.round(ev.efficiency * 100);

    return '<div class="soc-die-preview-wrap">' +
      '<div class="soc-die-svg-box">' + renderChipDieSVG(ev.nodeNm, col, 'SILICON') + '</div>' +
      '<div class="soc-live-kpis">' +
        '<div class="compact-pill"><span class="compact-pill-label">الأداء الخام</span><span class="compact-pill-val ' + perfCls + '">' + ev.perfScore + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">معالج الصور ISP</span><span class="compact-pill-val">' + ev.ispScore + '/100</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">الطاقة القصوى</span><span class="compact-pill-val ' + pwrCls + '">' + ev.peakPowerW + ' W</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">الكفاءة الحرارية</span><span class="compact-pill-val">' + effPct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">تكلفة الشريحة</span><span class="compact-pill-val good">$' + ev.cost + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">حماس وهيبـة</span><span class="compact-pill-val">+' + ev.hypeBonus + '%</span></div>' +
      '</div>' +
    '</div>' +
    '<div style="display:flex;flex-direction:column;gap:5px;margin-top:8px;">' + warnHtml + '</div>' +
    '<div class="soc-dev-cost-bar" style="margin-top:8px;">' +
      '<div class="launch-summary-row"><span>اسم الشريحة النهائي:</span><strong style="color:var(--warning);">' + esc(ev.name) + ' (' + ev.nodeNm + 'nm)</strong></div>' +
      '<div class="launch-summary-row"><span>تكلفة التطوير والتصنيع الأولي (Tape-out):</span><strong style="direction:ltr;">' + fmtMoney(ev.devCashCost) + ' • ' + ev.devRpCost + ' RP • ' + ev.devWeeks + ' أسابيع</strong></div>' +
      '<div class="launch-summary-row"><span>متطلب المسبك (ثقة الجمهور):</span><strong>' + ev.minTrust + '%+ (ثقتك الحالية ' + st.company.brandTrust + '%)</strong></div>' +
      '<div class="stat-hint">مزايا السيليكون الخاص تلقائياً لكل هاتف يستخدمه: +4% عمر بطارية، +3 سلاسة UX، +3 فخامة، وحصانة من تقلبات أسعار المورّدين!</div>' +
    '</div>';
  }

  function buildStartButtonHTML(st, draft) {
    var chk = PW.CustomSoC.canStartSoCProject(st, draft);
    return '<button type="button" class="btn ' + (chk.ok ? 'btn-primary' : 'btn-secondary') + ' btn-block" data-action="soc-start"' + (chk.ok ? '' : ' disabled') + '>' +
      esc(chk.ok ? ('بدء تصنيع المعالج الخاص (Tape-out: ' + fmtMoney(chk.evalData.devCashCost) + ' + ' + chk.evalData.devRpCost + ' RP)') : chk.reason) +
    '</button>';
  }

  function buildCustomSoCSectionHTML() {
    if (!PW.CustomSoCData || !PW.CustomSoC) {
      return '<div class="card"><div class="stat-hint">محرك المعالج الخاص غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var sc = PW.CustomSoC.ensureCustomSoCSlice(st);
    var rd = PW.RD ? PW.RD.ensureRdSlice(st) : { researchPoints: 0 };
    var draft = PW.CustomSoC.normalizeBlueprint(rt.socDraft);
    rt.socDraft = draft;

    var customSoCs = sc.customSoCs || [];
    var activeProj = sc.activeSoCProject;
    var maxSocs = PW.CustomSoCData.MAX_CUSTOM_SOCS;
    var ev = PW.CustomSoC.evaluateBlueprint(draft, st);

    // 1. مؤشرات قسم السيليكون
    var html = '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">معالجاتك الخاصة</span><span class="stat-value" style="color:var(--warning);">' + customSoCs.length + ' / ' + maxSocs + '</span><span class="stat-hint">جاهزة بتبويب العتاد</span></div>' +
      '<div class="stat-box"><span class="stat-label">نقاط البحث (RP)</span><span class="stat-value ltr" style="color:var(--accent);">' + Math.floor(rd.researchPoints || 0) + ' RP</span><span class="stat-hint">لتطوير الشرائح</span></div>' +
      '<div class="stat-box"><span class="stat-label">السيولة المتاحة</span><span class="stat-value ltr" style="color:var(--success);">' + fmtMoney(st.finance.cash) + '</span><span class="stat-hint">ثقة الجمهور ' + st.company.brandTrust + '%</span></div>' +
      '<div class="stat-box"><span class="stat-label">حالة المسبك</span><span class="stat-value">' + (activeProj ? (activeProj.remainingWeeks + ' أ') : 'متاح') + '</span><span class="stat-hint">' + (activeProj ? esc(activeProj.name) : 'جاهز لمشروع جديد') + '</span></div>' +
    '</div>';

    // 2. بطاقة مشروع Tape-out الجاري حالياً
    if (activeProj) {
      var doneW = Math.max(0, activeProj.totalWeeks - activeProj.remainingWeeks);
      var pct = Math.min(100, Math.max(6, Math.round((doneW / Math.max(1, activeProj.totalWeeks)) * 100)));
      var refCash = Math.round(activeProj.devCashCost * 0.5);
      var refRp = Math.round(activeProj.devRpCost * 0.5);

      html += '<div class="soc-active-card">' +
        '<div class="rd-active-head">' +
          '<div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
              '<span class="badge badge-warning">جارٍ التصنيع (Tape-out)</span>' +
              '<span class="badge badge-info">' + activeProj.nodeNm + 'nm • ' + esc(activeProj.foundryName) + '</span>' +
            '</div>' +
            '<div style="font-weight:900;font-size:1.02rem;margin-top:4px;">' + esc(activeProj.name) + '</div>' +
            '<div class="stat-hint">الأداء: ' + activeProj.perfScore + ' • ISP: ' + activeProj.ispScore + ' • الطاقة: ' + activeProj.peakPowerW + 'W • تكلفة الوحدة: $' + activeProj.cost + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-danger btn-sm" data-action="soc-cancel">إلغاء (استرداد ' + fmtMoney(refCash) + ' + ' + refRp + 'RP)</button>' +
        '</div>' +
        '<div class="slider-top"><span class="stat-hint">بدأ: ' + esc(activeProj.startedDateText) + '</span><strong style="color:var(--warning);font-size:0.84rem;">متبقي ' + activeProj.remainingWeeks + ' من ' + activeProj.totalWeeks + ' أسابيع (' + pct + '%)</strong></div>' +
        '<div class="progress-track" style="height:10px;"><div class="progress-fill warn" style="width:' + pct + '%;"></div></div>' +
      '</div>';
    }

    // 3. قائمة المعالجات الخاصة المكتملة
    if (customSoCs.length) {
      html += '<div class="card"><div class="card-header"><div><h2 class="card-title">معالجات شركتك الخاصة (' + customSoCs.length + ')</h2><p class="card-subtitle">تظهر تلقائياً في أعلى قائمة المعالجات داخل تبويب المشاريع ← العتاد</p></div><button type="button" class="btn btn-primary btn-sm" data-route="projects">استخدامها بالاستوديو</button></div><div class="soc-owned-grid">';
      for (var i = 0; i < customSoCs.length; i++) {
        var chip = customSoCs[i];
        html += '<div class="soc-owned-card">' +
          '<div style="display:flex;gap:10px;align-items:center;">' +
            '<div style="width:54px;height:54px;flex-shrink:0;">' + renderChipDieSVG(chip.nodeNm, st.company.accentColor, 'CUSTOM') + '</div>' +
            '<div style="min-width:0;flex:1;">' +
              '<div style="font-weight:900;font-size:0.95rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' + esc(chip.name) + ' <span class="badge badge-warning">★ خاص</span></div>' +
              '<div class="stat-hint">' + chip.nodeNm + 'nm • تكلفة الوحدة: <strong>$' + chip.cost + '</strong> • حماس +' + (chip.hypeBonus || 6) + '%</div>' +
            '</div>' +
          '</div>' +
          '<div class="rd-cost-row">' +
            '<div class="compact-pill"><span class="compact-pill-label">الأداء</span><span class="compact-pill-val good">' + chip.perfScore + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">ISP / كفاءة</span><span class="compact-pill-val">' + chip.ispScore + ' • ' + Math.round(chip.efficiency * 100) + '%</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">الحرارة</span><span class="compact-pill-val">' + chip.peakPowerW + 'W</span></div>' +
          '</div>' +
          '<div class="slider-top">' +
            '<span class="stat-hint">أُنتج: ' + esc(chip.completedDateText || '—') + '</span>' +
            '<button type="button" class="btn btn-danger btn-sm" data-action="soc-delete" data-id="' + chip.id + '">أرشفة</button>' +
          '</div>' +
        '</div>';
      }
      html += '</div></div>';
    }

    // 4. ورشة تصميم معالج خاص جديد (Interactive Blueprint Workbench)
    var fndHtml = '', fnds = PW.CustomSoCData.FOUNDRIES;
    for (var f = 0; f < fnds.length; f++) {
      var fn = fnds[f];
      var lockNote = st.company.brandTrust < fn.minTrust ? (' • 🔒 ثقة ' + fn.minTrust + '%+') : '';
      fndHtml += '<button type="button" class="part-btn' + (draft.foundryId === fn.id ? ' selected' : '') + '" data-action="soc-set-draft" data-field="foundryId" data-value="' + fn.id + '">' +
        '<div class="part-title">' + esc(fn.name) + ' <span class="badge badge-info">' + fn.nodeNm + 'nm</span></div>' +
        '<div class="part-meta">تطوير ' + fmtMoney(fn.devCashCost) + ' • ' + fn.devRpCost + ' RP • وحدة أساسية $' + fn.unitBaseCost + esc(lockNote) + '</div>' +
        '<div class="part-meta">' + esc(fn.desc) + '</div>' +
      '</button>';
    }

    var cpuHtml = '', cpus = PW.CustomSoCData.CPU_ARCHITECTURES;
    for (var c = 0; c < cpus.length; c++) {
      var cp = cpus[c];
      cpuHtml += '<button type="button" class="part-btn' + (draft.cpuId === cp.id ? ' selected' : '') + '" data-action="soc-set-draft" data-field="cpuId" data-value="' + cp.id + '">' +
        '<div class="part-title">' + esc(cp.name) + ' <span class="badge badge-info">+$' + cp.unitCost + '/وحدة</span></div>' +
        '<div class="part-meta">نقاط أداء ' + cp.perfPoints + ' • طاقة ' + cp.powerW + 'W • تطوير +' + fmtMoney(cp.devCash) + '</div>' +
        '<div class="part-meta">' + esc(cp.desc) + '</div>' +
      '</button>';
    }

    var gpuHtml = '', gpus = PW.CustomSoCData.GPU_TIERS;
    for (var g = 0; g < gpus.length; g++) {
      var gp = gpus[g];
      gpuHtml += '<button type="button" class="part-btn' + (draft.gpuId === gp.id ? ' selected' : '') + '" data-action="soc-set-draft" data-field="gpuId" data-value="' + gp.id + '">' +
        '<div class="part-title">' + esc(gp.name) + ' <span class="badge badge-info">+$' + gp.unitCost + '/وحدة</span></div>' +
        '<div class="part-meta">+' + gp.perfBonus + ' أداء • +' + gp.powerW + 'W • تطوير +' + fmtMoney(gp.devCash) + '</div>' +
        '<div class="part-meta">' + esc(gp.desc) + '</div>' +
      '</button>';
    }

    var ispHtml = '', isps = PW.CustomSoCData.ISP_MODULES;
    for (var sp = 0; sp < isps.length; sp++) {
      var ip = isps[sp];
      ispHtml += '<button type="button" class="part-btn' + (draft.ispId === ip.id ? ' selected' : '') + '" data-action="soc-set-draft" data-field="ispId" data-value="' + ip.id + '">' +
        '<div class="part-title">' + esc(ip.name) + ' <span class="badge badge-info">+$' + ip.unitCost + '/وحدة</span></div>' +
        '<div class="part-meta">ISP ' + ip.ispScore + '/100 • تطوير +' + fmtMoney(ip.devCash) + '</div>' +
        '<div class="part-meta">' + esc(ip.desc) + '</div>' +
      '</button>';
    }

    var tnHtml = '', tunes = PW.CustomSoCData.TUNING_PROFILES;
    for (var tn = 0; tn < tunes.length; tn++) {
      var tu = tunes[tn];
      tnHtml += '<button type="button" class="part-btn' + (draft.tuningId === tu.id ? ' selected' : '') + '" data-action="soc-set-draft" data-field="tuningId" data-value="' + tu.id + '">' +
        '<div class="part-title">' + esc(tu.name) + '</div>' +
        '<div class="part-meta">' + esc(tu.desc) + '</div>' +
      '</button>';
    }

    html += '<div class="card">' +
      '<div class="card-header"><div><h2 class="card-title">ورشة تصميم المعالج الخاص (Custom SoC Studio)</h2><p class="card-subtitle">صمّم شريحتك المستقلة لتحطيم أسعار كوالترون وكسب حصانة التوريد وتكامل البطارية والنظام!</p></div></div>' +

      '<div id="soc-live-preview-box">' + buildLiveSummaryInnerHTML(ev, st) + '</div>' +

      '<div class="form-group" style="margin-top:12px;">' +
        '<label class="form-label" for="input-soc-name">اسم المعالج الجديد (اختياري)</label>' +
        '<input type="text" id="input-soc-name" class="input-field" maxlength="26" placeholder="' + esc(ev.name) + '" value="' + esc(draft.name) + '">' +
      '</div>' +

      '<div class="form-group"><span class="form-label">1. المسبك ودقة التصنيع (Lithography Node)</span><div class="choice-grid-2">' + fndHtml + '</div></div>' +
      '<div class="form-group"><span class="form-label">2. معمارية أنوية المعالج (CPU Architecture)</span><div class="choice-grid-2">' + cpuHtml + '</div></div>' +
      '<div class="form-group"><span class="form-label">3. معالج الرسوميات (GPU Engine)</span><div class="choice-grid-2">' + gpuHtml + '</div></div>' +
      '<div class="form-group"><span class="form-label">4. معالج الصور والذكاء (ISP &amp; NPU)</span><div class="choice-grid-2 cols-3">' + ispHtml + '</div></div>' +
      '<div class="form-group"><span class="form-label">5. ضبط الترددات والحرارة (Clock Tuning)</span><div class="choice-grid-2 cols-3">' + tnHtml + '</div></div>' +

      '<div id="btn-soc-start-wrap" style="margin-top:6px;">' + buildStartButtonHTML(st, draft) + '</div>' +
    '</div>';

    return html;
  }

  /* تحديث المعاينة والزر فقط أثناء الكتابة في حقل الاسم دون كسر التركيز (Focus) */
  function renderLiveSummaryOnly() {
    var box = document.getElementById('soc-live-preview-box');
    var btnWrap = document.getElementById('btn-soc-start-wrap');
    if (!box || !PW.CustomSoC) return;
    var st = PW.State.getState();
    var draft = PW.CustomSoC.normalizeBlueprint(PW.State.getRuntime().socDraft);
    var ev = PW.CustomSoC.evaluateBlueprint(draft, st);
    box.innerHTML = buildLiveSummaryInnerHTML(ev, st);
    if (btnWrap) btnWrap.innerHTML = buildStartButtonHTML(st, draft);
  }

  PW.UICustomSoC = {
    buildCustomSoCSectionHTML: buildCustomSoCSectionHTML,
    renderLiveSummaryOnly: renderLiveSummaryOnly
  };
})(window.PW = window.PW || {});
