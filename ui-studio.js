/* =========================================================
   واجهة استوديو التصميم V2 والقابل للطي والعتاد والنظام ومجلس الإدارة (Batch 19B-2)
   ========================================================= */
(function (PW) {
  'use strict';

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function scoreClass(val) { return val >= 75 ? 'good' : (val >= 52 ? 'warn' : 'bad'); }
  function spaceClass(pct) { return pct > 100 ? 'bad' : (pct >= 90 ? 'warn' : 'good'); }
  function bugClass(pct) { return pct >= 28 ? 'bad' : (pct >= 15 ? 'warn' : 'good'); }

  function renderProjectList() {
    var st = PW.State.getState();
    var listEl = document.getElementById('studio-projects-list');
    var projects = st.projects.activeProjects;

    if (!projects.length) {
      listEl.innerHTML = '<div class="stat-hint">لا توجد مشاريع قيد التصميم بعد؛ أنشئ أول نموذج هاتف بالأسفل.</div>';
      return;
    }

    var selectedId = st.projects.selectedProjectId || projects[0].id;
    var html = '';
    for (var i = 0; i < projects.length; i++) {
      var p = projects[i];
      var m = PW.DesignStudio.getLiveMetrics(p);
      var isSel = p.id === selectedId;
      var stageBadge = p.stage === 'lab_certified'
        ? '<span class="badge badge-success">معتمد مخبرياً ✓ (' + (p.labReport ? p.labReport.overallScore : '') + ')</span>'
        : '<span class="badge badge-accent">قيد الهندسة</span>';
      var ffBadge = m.formFactor === 'fold'
        ? '<span class="badge badge-warning">كتابي Fold</span>'
        : (m.formFactor === 'flip' ? '<span class="badge badge-warning">صدفي Flip</span>' : '');
      var spBadgeCls = m.isOvercrowded ? 'badge-danger' : 'badge-info';
      var supDeltaTag = m.supplyCostDelta < 0
        ? '<span class="badge badge-success">وفر عقود -$' + Math.abs(m.supplyCostDelta) + '</span>'
        : (m.supplyCostDelta > 0 ? '<span class="badge badge-warning">توريد +$' + m.supplyCostDelta + '</span>' : '');
      var rdTag = m.rdUnlockedCount > 0
        ? '<span class="badge badge-accent">R&amp;D ×' + m.rdUnlockedCount + (m.rdCostSavings > 0 ? (' (-$' + m.rdCostSavings + ')') : '') + '</span>'
        : '';
      var customChipTag = m.isCustomSoC
        ? '<span class="badge badge-warning">★ ' + esc(m.customSoCName) + '</span>'
        : '';
      var brRep = p.boardroom && p.boardroom.lastReport;
      var brBadge = brRep
        ? (brRep.approved
            ? '<span class="badge badge-success">🏛️ مجلس ' + brRep.consensusScore + '%</span>'
            : (brRep.rejectCount > 0 ? '<span class="badge badge-danger">🏛️ رفض ×' + brRep.rejectCount + '</span>' : '<span class="badge badge-warning">🏛️ مجلس ' + brRep.consensusScore + '%</span>'))
        : '';

      html += '<div class="project-card" style="' + (isSel ? 'border-color:var(--accent);background:var(--accent-soft);' : '') + '">' +
        '<div class="project-mini-info">' +
          '<div style="font-weight:800;font-size:0.95rem;">' + esc(p.name) + ' ' + ffBadge + ' ' + stageBadge + '</div>' +
          '<div class="project-tags">' +
            '<span class="badge ' + spBadgeCls + '">امتلاء ' + m.spaceUsagePct + '%</span>' +
            '<span class="badge badge-success">BOM $' + m.totalBomCost + '</span>' +
            brBadge +
            customChipTag +
            supDeltaTag +
            rdTag +
          '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="open-boardroom-modal" data-id="' + p.id + '">🏛️ المجلس</button>' +
          (isSel ? '' : '<button type="button" class="btn btn-primary btn-sm" data-action="project-select" data-id="' + p.id + '">تحرير</button>') +
          '<button type="button" class="btn btn-danger btn-sm" data-action="project-delete" data-id="' + p.id + '">حذف</button>' +
        '</div>' +
      '</div>';
    }
    listEl.innerHTML = html;
  }

  function applyStageCompactState() {
    var runtime = PW.State.getRuntime();
    var expanded = Boolean(runtime.stageExpanded);
    var stageCard = document.getElementById('studio-stage-card');
    var toggleBtn = document.getElementById('btn-toggle-stage-size');
    if (stageCard) stageCard.classList.toggle('is-compact', !expanded);
    if (toggleBtn) toggleBtn.textContent = expanded ? 'تصغير ⤡' : 'تكبير ⤢';
  }

  function renderStudioPreviewAndPhysics(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var rt = PW.State.getRuntime();
    var angle = rt.studioAngle || 'back';

    applyStageCompactState();

    var angleBtns = document.querySelectorAll('.angle-btn');
    for (var i = 0; i < angleBtns.length; i++) angleBtns[i].classList.toggle('active', angleBtns[i].getAttribute('data-angle') === angle);

    document.getElementById('studio-svg-stage').innerHTML = PW.PhonePreview.renderSVG(project, metrics, angle, rt.labVisualEffect);
    document.getElementById('studio-dim-caption').textContent = metrics.isFoldable
      ? (project.design.lengthMm.toFixed(1) + ' × ' + project.design.widthMm.toFixed(1) + ' • مطوي ' + metrics.foldedThicknessMm + ' / مفتوح ' + metrics.unfoldedThicknessMm + ' mm')
      : (project.design.lengthMm.toFixed(1) + ' × ' + project.design.widthMm.toFixed(1) + ' × ' + project.design.thicknessMm.toFixed(1) + ' mm');

    var firstFlag = metrics.flags[0] || { level: 'good', text: 'توازن شامل ممتاز' };
    var bomDeltaLabel = metrics.supplyCostDelta < 0
      ? (' (-$' + Math.abs(metrics.supplyCostDelta) + ')')
      : (metrics.supplyCostDelta > 0 ? (' (+$' + metrics.supplyCostDelta + ')') : '');

    var pill4Label = metrics.isFoldable ? 'التجعد • الطي' : 'الجاذبية • السلاسة';
    var pill4Val = metrics.isFoldable
      ? (metrics.creaseScore + '/100 • ' + metrics.foldCyclesK + 'K')
      : (metrics.designAppeal + ' • UX ' + metrics.uxScore);
    var pill4Cls = metrics.isFoldable
      ? scoreClass(Math.min(metrics.creaseScore, metrics.hingeDurabilityScore))
      : scoreClass(Math.min(metrics.designAppeal, metrics.uxScore));

    var compactHtml = '' +
      '<div class="compact-mini-grid">' +
        '<div class="compact-pill"><span class="compact-pill-label">امتلاء الداخل</span><span class="compact-pill-val ' + spaceClass(metrics.spaceUsagePct) + '">' + metrics.spaceUsagePct + '% (' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + ')</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">التكلفة • الوزن</span><span class="compact-pill-val">$' + metrics.totalBomCost + bomDeltaLabel + ' • ' + metrics.estTotalWeightG + 'g</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">الحرارة • الصوت</span><span class="compact-pill-val ' + scoreClass(Math.min(metrics.stabilityPct, metrics.audioScore)) + '">' + metrics.stabilityPct + '% • ♪ ' + metrics.audioScore + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">' + pill4Label + '</span><span class="compact-pill-val ' + pill4Cls + '">' + pill4Val + '</span></div>' +
      '</div>' +
      '<div class="compact-flag-line ' + firstFlag.level + '" title="' + esc(firstFlag.text) + '">' + esc(firstFlag.text) + '</div>';

    document.getElementById('studio-compact-metrics').innerHTML = compactHtml;

    var supParts = [];
    if (metrics.isFoldable) supParts.push('طي +$' + metrics.foldableCost);
    if (metrics.isCustomSoC) supParts.push('★ سيليكون خاص');
    if (metrics.supplyCostDelta < 0) supParts.push('عقود -$' + Math.abs(metrics.supplyCostDelta));
    else if (metrics.supplyCostDelta > 0) supParts.push('توريد +$' + metrics.supplyCostDelta);
    if (metrics.rdCostSavings > 0) supParts.push('خصم -$' + metrics.rdCostSavings);
    if (!supParts.length) supParts.push('هيكل $' + metrics.chassisCost + ' • عتاد $' + metrics.hardwareCost);

    var sixthTile = metrics.isFoldable
      ? '<div class="phys-tile"><div class="phys-head"><span>المفصلة والتجعد والطي</span><span>' + metrics.creaseScore + '/100</span></div><div class="progress-track"><div class="progress-fill ' + scoreClass(Math.min(metrics.creaseScore, metrics.hingeDurabilityScore)) + '" style="width:' + metrics.creaseScore + '%"></div></div><div class="stat-hint">' + metrics.foldCyclesK + 'K طية • شاشة ' + metrics.screenInches + '" / غلاف ' + metrics.coverScreenInches + '"</div></div>'
      : '<div class="phys-tile"><div class="phys-head"><span>الجاذبية والنظام والمتانة</span><span>' + metrics.designAppeal + '/100</span></div><div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.designAppeal) + '" style="width:' + metrics.designAppeal + '%"></div></div><div class="stat-hint">UX ' + metrics.uxScore + ' • كاميرا ' + metrics.cameraScore + ' • صلابة ' + metrics.rigidityScore + '</div></div>';

    var physHtml = '' +
      '<div class="phys-tile"><div class="phys-head"><span>امتلاء الغرفة المغلقة</span><span>' + metrics.spaceUsagePct + '%</span></div><div class="phys-val">' + metrics.usedVolCm3 + ' / ' + metrics.usableVolCm3 + ' cm³</div><div class="progress-track"><div class="progress-fill ' + spaceClass(metrics.spaceUsagePct) + '" style="width:' + Math.min(100, metrics.spaceUsagePct) + '%"></div></div></div>' +
      '<div class="phys-tile"><div class="phys-head"><span>التكلفة الكلية (BOM)</span><span>الوزن</span></div><div class="phys-val">$' + metrics.totalBomCost + ' • ' + metrics.estTotalWeightG + ' g</div><div class="stat-hint">' + esc(supParts.join(' • ')) + '</div></div>' +
      '<div class="phys-tile"><div class="phys-head"><span>الأداء والثبات الحراري</span><span>' + metrics.stabilityPct + '%</span></div><div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.stabilityPct) + '" style="width:' + metrics.stabilityPct + '%"></div></div><div class="stat-hint">أداء ' + metrics.sustainedPerfScore + ' • شريحة ' + metrics.socPeakTempC + '°C • ظهر ' + metrics.skinTempC + '°C</div></div>' +
      '<div class="phys-tile"><div class="phys-head"><span>البطارية والشحن</span><span>' + metrics.sotDailyHours + ' س</span></div><div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.enduranceScore) + '" style="width:' + metrics.enduranceScore + '%"></div></div><div class="stat-hint">' + metrics.batteryMah + 'mAh • شحن ' + metrics.chargeFullMinutes + ' د • لعب ' + metrics.sotGamingHours + ' س</div></div>' +
      '<div class="phys-tile"><div class="phys-head"><span>الصوتيات والاهتزاز</span><span>' + metrics.audioScore + ' / ' + metrics.hapticsScore + '</span></div><div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.audioHapticsScore) + '" style="width:' + metrics.audioHapticsScore + '%"></div></div><div class="stat-hint">' + metrics.loudnessDb + 'dB • Bass ' + metrics.bassDepthScore + ' • استجابة ' + metrics.hapticResponseMs + 'ms</div></div>' +
      sixthTile;

    document.getElementById('studio-physics-grid').innerHTML = physHtml;

    var flagsHtml = '';
    for (var f = 0; f < metrics.flags.length; f++) flagsHtml += '<div class="flag-alert ' + metrics.flags[f].level + '">' + esc(metrics.flags[f].text) + '</div>';
    document.getElementById('studio-physics-flags').innerHTML = flagsHtml;
  }

  function renderFoldableSummaryBar(project) {
    var box = document.getElementById('fl-live-summary');
    if (!box || !PW.FoldablesData) return;
    var metrics = PW.DesignStudio.getLiveMetrics(project);

    if (!metrics.isFoldable) {
      box.innerHTML = '' +
        '<div style="font-weight:800;font-size:0.9rem;">هذا المشروع بهيكل تقليدي (Slab) حالياً</div>' +
        '<div class="stat-hint">حوّل نمط الهيكل من الأعلى (أو من الأزرار التالية) إلى <strong>صدفي Flip</strong> أو <strong>كتابي Fold</strong> لتفعيل هندسة المفصلة والزجاج المرن UTG وشاشة الغلاف الخارجية!</div>' +
        '<div class="btn-row" style="margin-top:4px;">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="project-set-form-factor" data-value="flip">تحويل إلى صدفي (Flip)</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="project-set-form-factor" data-value="fold">تحويل إلى كتابي (Fold)</button>' +
        '</div>';
      return;
    }

    var gapLabel = metrics.hingeGapMm > 0 ? ('فجوة ' + metrics.hingeGapMm + ' مم') : 'إغلاق Zero-Gap ✓';
    box.innerHTML = '' +
      '<div class="slider-top"><span class="slider-label">ملخص هندسة الطي (' + esc(metrics.formFactorName) + ')</span><span class="badge badge-warning" style="direction:ltr;">+$' + metrics.foldableCost + ' • ' + (metrics.volumeBreakdown.foldMechanism || 0) + ' cm³</span></div>' +
      '<div class="lab-mini-row">' +
        '<div class="compact-pill"><span class="compact-pill-label">إخفاء التجعد</span><span class="compact-pill-val ' + scoreClass(metrics.creaseScore) + '">' + metrics.creaseScore + '/100</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">عمر الطي</span><span class="compact-pill-val ' + scoreClass(metrics.hingeDurabilityScore) + '">' + metrics.foldCyclesK + 'K طية</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">داخلي / غلاف</span><span class="compact-pill-val">' + metrics.screenInches + '" / ' + metrics.coverScreenInches + '"</span></div>' +
      '</div>' +
      '<div class="stat-hint">السمك مطوي ' + metrics.foldedThicknessMm + ' مم • مفتوح ' + metrics.unfoldedThicknessMm + ' مم • ' + esc(gapLabel) + ' • شاهد المفصلة بزاوية الجانب والواجهة وأشعة X!</div>';
  }

  function renderFoldableControls(project) {
    if (!PW.FoldablesData) return;
    var ffId = project.formFactor || 'slab';
    var fl = PW.Physics.normalizeFoldable(project.foldable);

    var ffGrid = document.getElementById('studio-formfactor-grid');
    if (ffGrid) {
      var ffHtml = '', ffs = PW.FoldablesData.FORM_FACTORS;
      for (var i = 0; i < ffs.length; i++) {
        var f = ffs[i];
        var priceTag = f.extraCost > 0 ? ('+$' + f.extraCost) : 'قياسي';
        ffHtml += '<button type="button" class="ff-btn' + (ffId === f.id ? ' selected' : '') + '" data-action="project-set-form-factor" data-value="' + f.id + '">' +
          '<span class="ff-btn-title">' + esc(f.shortName) + '</span>' +
          '<span class="ff-btn-sub">' + esc(priceTag) + '</span>' +
        '</button>';
      }
      ffGrid.innerHTML = ffHtml;
    }

    var foldTabBtn = document.getElementById('studio-tab-foldable');
    if (foldTabBtn) {
      foldTabBtn.classList.toggle('fold-tab-highlight', ffId !== 'slab');
      foldTabBtn.textContent = ffId === 'fold' ? 'الطي (Fold)' : (ffId === 'flip' ? 'الطي (Flip)' : 'الطي');
    }

    renderFoldableSummaryBar(project);

    var controlsWrap = document.getElementById('fl-controls-wrap');
    if (controlsWrap) controlsWrap.classList.toggle('hidden', ffId === 'slab');
    if (ffId === 'slab') return;

    var hHtml = '', hinges = PW.FoldablesData.HINGE_TYPES;
    for (var h = 0; h < hinges.length; h++) {
      var hg = hinges[h];
      hHtml += '<button type="button" class="part-btn' + (fl.hingeId === hg.id ? ' selected' : '') + '" data-action="foldable-set" data-field="hingeId" data-value="' + hg.id + '">' +
        '<div class="part-title">' + esc(hg.name) + ' <span class="badge badge-info">+$' + hg.cost + '</span></div>' +
        '<div class="part-meta">' + hg.foldCyclesK + 'K طية • ' + (hg.gapMm > 0 ? ('فجوة ' + hg.gapMm + 'مم') : 'Zero-Gap') + ' • ' + hg.volumeCm3 + ' سم³ • ' + (hg.allowsIP54 ? 'يدعم IP54' : 'بلا IP54') + '</div>' +
        '<div class="part-meta">' + esc(hg.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('fl-hinge-grid').innerHTML = hHtml;

    var uHtml = '', utgs = PW.FoldablesData.UTG_LAYERS;
    for (var u = 0; u < utgs.length; u++) {
      var ug = utgs[u];
      uHtml += '<button type="button" class="part-btn' + (fl.utgId === ug.id ? ' selected' : '') + '" data-action="foldable-set" data-field="utgId" data-value="' + ug.id + '">' +
        '<div class="part-title">' + esc(ug.name) + ' <span class="badge badge-info">+$' + ug.cost + '</span></div>' +
        '<div class="part-meta">إخفاء تجعد ' + (ug.creaseBonus >= 0 ? '+' : '') + ug.creaseBonus + ' • متانة ' + (ug.durabilityBonus >= 0 ? '+' : '') + ug.durabilityBonus + '</div>' +
        '<div class="part-meta">' + esc(ug.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('fl-utg-grid').innerHTML = uHtml;

    var cHtml = '', covers = PW.FoldablesData.COVER_DISPLAYS;
    for (var c = 0; c < covers.length; c++) {
      var cv = covers[c];
      cHtml += '<button type="button" class="part-btn' + (fl.coverDisplayId === cv.id ? ' selected' : '') + '" data-action="foldable-set" data-field="coverDisplayId" data-value="' + cv.id + '">' +
        '<div class="part-title">' + esc(cv.name) + ' <span class="badge badge-info">+$' + cv.cost + '</span></div>' +
        '<div class="part-meta">طاقة +' + cv.powerW + 'W • مساحة ' + cv.volumeCm3 + ' سم³ • فخامة +' + cv.prestigeBonus + '</div>' +
        '<div class="part-meta">' + esc(cv.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('fl-cover-grid').innerHTML = cHtml;
  }

  function renderHardwareVolumeBar(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var meterEl = document.getElementById('hw-volume-meter');
    if (!meterEl) return;

    var vb = metrics.volumeBreakdown, pct = metrics.spaceUsagePct, cls = spaceClass(pct);
    var freeLabel = metrics.freeVolCm3 >= 0 ? ('متبقي ' + metrics.freeVolCm3.toFixed(1) + ' cm³') : ('فائض زائد +' + Math.abs(metrics.freeVolCm3).toFixed(1) + ' cm³!');
    var badgeCls = pct > 100 ? 'badge-danger' : (pct >= 90 ? 'badge-warning' : 'badge-success');
    var foldPill = metrics.isFoldable ? ('<span class="badge badge-warning">مفصلة وغلاف ' + (vb.foldMechanism || 0) + ' سم³</span>') : '';

    meterEl.innerHTML = '' +
      '<div class="slider-top" style="margin-bottom:6px;"><span class="slider-label">عداد الغرفة المغلقة (الحجم الداخلي)</span><span class="badge ' + badgeCls + '" style="direction:ltr;">' + pct + '% • ' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + ' cm³</span></div>' +
      '<div class="progress-track" style="height:10px;margin-bottom:8px;"><div class="progress-fill ' + cls + '" style="width:' + Math.min(100, pct) + '%"></div></div>' +
      '<div class="project-tags" style="margin-bottom:8px;">' +
        '<span class="badge badge-info">بطارية ' + vb.battery + ' سم³</span>' +
        '<span class="badge badge-info">تبريد ' + vb.cooling + ' سم³</span>' +
        '<span class="badge badge-accent">صوت واهتزاز ' + (vb.audioHaptics || 2.6) + ' سم³</span>' +
        foldPill +
        '<span class="badge badge-info">كاميرات ' + vb.cameras + ' سم³</span>' +
        '<span class="badge badge-info">معالج ولوحة ' + (vb.socMem + vb.board + Math.max(0, vb.other - (vb.foldMechanism || 0))).toFixed(1) + ' سم³</span>' +
      '</div>' +
      '<div class="slider-top" style="flex-wrap:wrap;gap:6px;"><span class="stat-hint">' + esc(freeLabel) + ' • أقصى بطارية: ~' + metrics.maxBatteryEstMah + ' mAh</span><div class="btn-row"><button type="button" class="btn btn-secondary btn-sm" data-action="hw-fit-battery">ضبط البطارية</button><button type="button" class="btn btn-secondary btn-sm" data-action="go-custom-soc">★ صمّم معالجك</button><button type="button" class="btn btn-secondary btn-sm" data-action="go-suppliers">المورّدون</button><button type="button" class="btn btn-secondary btn-sm" data-action="go-rd">R&amp;D (' + (metrics.rdUnlockedCount || 0) + ')</button></div></div>';

    var batValEl = document.getElementById('val-battery-mah');
    var batRange = document.getElementById('range-battery');
    if (batValEl) batValEl.textContent = hw.batteryMah + ' mAh';
    if (batRange && document.activeElement !== batRange) batRange.value = hw.batteryMah;
  }

  function effCostBadge(partId, baseCost) {
    if (!PW.SupplyChain || !PW.State) return '<span class="badge badge-success">$' + baseCost + '</span>';
    var eff = PW.SupplyChain.getPartEffectiveCost(PW.State.getState(), partId, baseCost);
    if (eff < baseCost) return '<span class="badge badge-success">$' + eff + ' <s style="opacity:0.6;">$' + baseCost + '</s></span>';
    if (eff > baseCost) return '<span class="badge badge-warning">$' + eff + '</span>';
    return '<span class="badge badge-success">$' + baseCost + '</span>';
  }

  function renderHardwareControls(project) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    renderHardwareVolumeBar(project);

    var socHtml = '';
    var socs = (typeof PW.Components.getAllSoCs === 'function') ? PW.Components.getAllSoCs() : PW.Components.SOCS;
    for (var s = 0; s < socs.length; s++) {
      var sc = socs[s];
      var isCust = Boolean(sc.isCustom);
      var custCls = isCust ? ' custom-soc-part' : '';
      var priceBadge = isCust
        ? '<span class="badge badge-warning">★ خاص $' + sc.cost + '</span>'
        : effCostBadge(sc.id, sc.cost);
      socHtml += '<button type="button" class="part-btn' + custCls + (hw.socId === sc.id ? ' selected' : '') + '" data-action="hw-set" data-field="socId" data-value="' + sc.id + '"><div class="part-title">' + esc(sc.name) + ' ' + priceBadge + '</div><div class="part-meta">' + esc(sc.supplier) + ' • ' + sc.nodeNm + 'nm • أداء ' + sc.perfScore + ' • حرارة ' + sc.peakPowerW + 'W</div><div class="part-meta">' + esc(sc.desc) + '</div></button>';
    }
    document.getElementById('hw-soc-grid').innerHTML = socHtml;

    var dispHtml = '', disps = PW.Components.DISPLAYS;
    for (var dp = 0; dp < disps.length; dp++) {
      var di = disps[dp];
      var lcdWarn = (metrics.isFoldable && di.type === 'LCD') ? ' <span class="badge badge-danger">غير مرن</span>' : '';
      dispHtml += '<button type="button" class="part-btn' + (hw.displayId === di.id ? ' selected' : '') + '" data-action="hw-set" data-field="displayId" data-value="' + di.id + '"><div class="part-title">' + esc(di.name) + ' ' + effCostBadge(di.id, di.cost) + lcdWarn + '</div><div class="part-meta">' + di.type + ' • ' + di.refreshHz + 'Hz • ' + di.nits + ' شمعة • سمك ' + di.thicknessMm + ' مم</div><div class="part-meta">' + esc(di.desc) + '</div></button>';
    }
    document.getElementById('hw-display-grid').innerHTML = dispHtml;

    var camHtml = '', cams = PW.Components.MAIN_CAMERAS;
    for (var mc = 0; mc < cams.length; mc++) {
      var cam = cams[mc];
      camHtml += '<button type="button" class="part-btn' + (hw.mainCamId === cam.id ? ' selected' : '') + '" data-action="hw-set" data-field="mainCamId" data-value="' + cam.id + '"><div class="part-title">' + esc(cam.name) + ' ' + effCostBadge(cam.id, cam.cost) + '</div><div class="part-meta">f/' + cam.apertureF + ' • ' + (cam.ois ? 'OIS مثبّت' : 'بدون OIS') + ' • عمق ' + cam.optDepthMm + ' مم • ' + cam.volumeCm3 + ' سم³</div><div class="part-meta">' + esc(cam.desc) + '</div></button>';
    }
    document.getElementById('hw-maincam-grid').innerHTML = camHtml;

    var auxHtml = '', auxs = PW.Components.AUX_CAMERAS;
    for (var ac = 0; ac < auxs.length; ac++) {
      var ax = auxs[ac];
      auxHtml += '<button type="button" class="part-btn' + (hw.auxCamId === ax.id ? ' selected' : '') + '" data-action="hw-set" data-field="auxCamId" data-value="' + ax.id + '"><div class="part-title">' + esc(ax.name) + ' <span class="badge badge-info">$' + ax.cost + '</span></div><div class="part-meta">مساحة ' + ax.volumeCm3 + ' سم³ • +' + ax.bonusScore + ' نقاط تصوير</div><div class="part-meta">' + esc(ax.desc) + '</div></button>';
    }
    document.getElementById('hw-auxcam-grid').innerHTML = auxHtml;

    var coolHtml = '', cools = PW.Components.COOLING_SYSTEMS;
    for (var cl = 0; cl < cools.length; cl++) {
      var co = cools[cl];
      coolHtml += '<button type="button" class="part-btn' + (hw.coolingId === co.id ? ' selected' : '') + '" data-action="hw-set" data-field="coolingId" data-value="' + co.id + '"><div class="part-title">' + esc(co.name) + ' ' + effCostBadge(co.id, co.cost) + '</div><div class="part-meta">تشتيت ' + co.dissipationW + 'W • مساحة ' + co.volumeCm3 + ' سم³ • وزن ' + co.weightG + 'g</div><div class="part-meta">' + esc(co.desc) + '</div></button>';
    }
    document.getElementById('hw-cooling-grid').innerHTML = coolHtml;

    var chemHtml = '', chems = PW.Components.BATTERY_CHEMS;
    for (var bc = 0; bc < chems.length; bc++) {
      var ch = chems[bc];
      chemHtml += '<button type="button" class="part-btn' + (hw.batteryChemId === ch.id ? ' selected' : '') + '" data-action="hw-set" data-field="batteryChemId" data-value="' + ch.id + '"><div class="part-title">' + esc(ch.name) + '</div><div class="part-meta">كثافة ' + ch.densityMahPerCm3 + ' mAh/cm³ • $' + ch.costPer1000Mah + '/1000mAh</div><div class="part-meta">' + esc(ch.desc) + '</div></button>';
    }
    document.getElementById('hw-batchem-grid').innerHTML = chemHtml;

    var chgHtml = '', chgs = PW.Components.CHARGING_TIERS;
    for (var cg = 0; cg < chgs.length; cg++) {
      var ct = chgs[cg];
      chgHtml += '<button type="button" class="part-btn' + (hw.chargingId === ct.id ? ' selected' : '') + '" data-action="hw-set" data-field="chargingId" data-value="' + ct.id + '"><div class="part-title">' + esc(ct.name) + ' <span class="badge badge-info">$' + ct.cost + '</span></div><div class="part-meta">' + (ct.dualCell ? 'مزدوج الخلايا (+' + ct.extraVolCm3 + ' سم³)' : 'خلية مفردة (+' + ct.extraVolCm3 + ' سم³)') + '</div></button>';
    }
    document.getElementById('hw-charging-grid').innerHTML = chgHtml;

    var memHtml = '', mems = PW.Components.MEMORY_CONFIGS;
    for (var mm = 0; mm < mems.length; mm++) {
      var mi = mems[mm];
      memHtml += '<button type="button" class="part-btn' + (hw.memoryId === mi.id ? ' selected' : '') + '" data-action="hw-set" data-field="memoryId" data-value="' + mi.id + '"><div class="part-title">' + esc(mi.name) + ' <span class="badge badge-info">$' + mi.cost + '</span></div><div class="part-meta">+' + mi.speedBonus + ' سرعة نظام</div></button>';
    }
    document.getElementById('hw-memory-grid').innerHTML = memHtml;

    var ipHtml = '', ips = PW.Components.IP_RATINGS;
    for (var ip = 0; ip < ips.length; ip++) {
      var it = ips[ip];
      ipHtml += '<button type="button" class="part-btn' + (hw.ipRatingId === it.id ? ' selected' : '') + '" data-action="hw-set" data-field="ipRatingId" data-value="' + it.id + '"><div class="part-title">' + esc(it.name) + '</div><div class="part-meta">+$' + it.cost + ' • +' + it.extraVolCm3 + ' سم³</div></button>';
    }
    document.getElementById('hw-ip-grid').innerHTML = ipHtml;

    var wlBtn = document.getElementById('btn-toggle-wireless');
    var wlNote = document.getElementById('hw-wireless-note');
    if (wlBtn) {
      wlBtn.textContent = hw.wirelessCharging ? 'مفعّل (+$9 • يأخذ 0.45 مم سمك)' : 'غير مفعّل (اضغط للتفعيل)';
      wlBtn.className = 'btn btn-sm ' + (hw.wirelessCharging ? (metrics.wirelessSupported ? 'btn-primary' : 'btn-danger') : 'btn-secondary');
    }
    if (wlNote) {
      wlNote.textContent = metrics.wirelessSupported ? 'خامة الظهر الحالية تدعم الشحن اللاسلكي، لكنه يقتطع 0.45 مم من سمك البطارية.' : 'تنبيه فيزيائي: الظهر المعدني يمنع الشحن اللاسلكي! غيّر خامة الظهر أولاً.';
    }
  }

  function renderSoftwareSummaryBar(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var meterEl = document.getElementById('sw-live-summary');
    if (!meterEl) return;
    var ramCls = metrics.freeRamGb < 2.2 ? 'bad' : (metrics.freeRamGb < 4.0 ? 'warn' : 'good');
    var swCostTxt = metrics.softwareCost >= 0 ? ('+$' + metrics.softwareCost) : ('-$' + Math.abs(metrics.softwareCost) + ' دعم إعلاني');
    meterEl.innerHTML = '' +
      '<div class="slider-top" style="margin-bottom:6px;"><span class="slider-label">ملخص أداء النظام («' + esc(metrics.osName) + '»)</span><span class="badge badge-info" style="direction:ltr;">' + esc(swCostTxt) + ' / وحدة</span></div>' +
      '<div class="lab-mini-row">' +
        '<div class="compact-pill"><span class="compact-pill-label">سلاسة UX</span><span class="compact-pill-val ' + scoreClass(metrics.uxScore) + '">' + metrics.uxScore + '/100</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">الرام الحرة</span><span class="compact-pill-val ' + ramCls + '">' + metrics.freeRamGb + ' GB</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">خطر الأعطال</span><span class="compact-pill-val ' + bugClass(metrics.bugRiskPct) + '">' + metrics.bugRiskPct + '%</span></div>' +
      '</div>' +
      '<div class="stat-hint" style="margin-top:6px;">معامل البطارية: ' + Math.round(metrics.batteryOsFactor * 100) + '% • تعزيز الكاميرا الليلية: +' + (metrics.camNightSoftwareBoost || 0) + ' • دعم ' + metrics.updateYears + ' سنوات</div>';
  }

  function renderSoftwareControls(project) {
    if (!PW.Software) return;
    var sw = PW.Physics.normalizeSoftware(project.software);
    renderSoftwareSummaryBar(project);
    var osNameInp = document.getElementById('input-os-name');
    if (osNameInp && document.activeElement !== osNameInp) osNameInp.value = sw.osCustomName || '';

    var osHtml = '', osList = PW.Software.OS_PROFILES;
    for (var i = 0; i < osList.length; i++) {
      var os = osList[i];
      var costTag = os.adSubsidyPerUnit > 0 ? '<span class="badge badge-warning">-$' + os.adSubsidyPerUnit + '</span>' : '<span class="badge badge-info">+$' + os.devCostPerUnit + '</span>';
      osHtml += '<button type="button" class="part-btn' + (sw.osProfileId === os.id ? ' selected' : '') + '" data-action="sw-set" data-field="osProfileId" data-value="' + os.id + '"><div class="part-title">' + esc(os.name) + ' ' + costTag + '</div><div class="part-meta">رام ' + os.ramFootprintGb + 'GB • بطارية ' + Math.round(os.batteryFactor * 100) + '% • سلاسة ' + os.fluidityScore + '</div><div class="part-meta">' + esc(os.desc) + '</div></button>';
    }
    document.getElementById('sw-os-grid').innerHTML = osHtml;

    var camHtml = '', algos = PW.Software.CAMERA_ALGOS;
    for (var c = 0; c < algos.length; c++) {
      var ca = algos[c];
      camHtml += '<button type="button" class="part-btn' + (sw.cameraAlgoId === ca.id ? ' selected' : '') + '" data-action="sw-set" data-field="cameraAlgoId" data-value="' + ca.id + '"><div class="part-title">' + esc(ca.name) + ' <span class="badge badge-info">+$' + ca.devCostPerUnit + '</span></div><div class="part-meta">+' + ca.photoBonus + ' تصوير • +' + ca.nightBonus + ' ليلي • +' + ca.bugRiskAdd + '% تعقيد</div><div class="part-meta">' + esc(ca.desc) + '</div></button>';
    }
    document.getElementById('sw-camalgo-grid').innerHTML = camHtml;

    var qaHtml = '', qas = PW.Software.QA_LEVELS;
    for (var q = 0; q < qas.length; q++) {
      var ql = qas[q];
      qaHtml += '<button type="button" class="part-btn' + (sw.qaLevelId === ql.id ? ' selected' : '') + '" data-action="sw-set" data-field="qaLevelId" data-value="' + ql.id + '"><div class="part-title">' + esc(ql.name) + ' <span class="badge badge-info">+$' + ql.costPerUnit + '</span></div><div class="part-meta">معامل الأعطال: ×' + ql.bugMultiplier + '</div><div class="part-meta">' + esc(ql.desc) + '</div></button>';
    }
    document.getElementById('sw-qa-grid').innerHTML = qaHtml;

    var updHtml = '', upds = PW.Software.UPDATE_POLICIES;
    for (var u = 0; u < upds.length; u++) {
      var up = upds[u];
      updHtml += '<button type="button" class="part-btn' + (sw.updatePolicyId === up.id ? ' selected' : '') + '" data-action="sw-set" data-field="updatePolicyId" data-value="' + up.id + '"><div class="part-title">' + esc(up.name) + ' <span class="badge badge-info">+$' + up.costPerUnit + '</span></div><div class="part-meta">' + esc(up.desc) + '</div></button>';
    }
    document.getElementById('sw-update-grid').innerHTML = updHtml;
  }

  function renderAudioSummaryBar(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var meterEl = document.getElementById('au-live-summary');
    if (!meterEl) return;
    meterEl.innerHTML = '' +
      '<div class="slider-top" style="margin-bottom:6px;"><span class="slider-label">ملخص الصوتيات والاهتزاز (Acoustica Lab)</span><span class="badge badge-accent" style="direction:ltr;">' + metrics.audioVolCm3 + ' cm³ • +$' + metrics.audioCost + '</span></div>' +
      '<div class="lab-mini-row">' +
        '<div class="compact-pill"><span class="compact-pill-label">جودة الصوت • العلو</span><span class="compact-pill-val ' + scoreClass(metrics.audioScore) + '">' + metrics.audioScore + ' • ' + metrics.loudnessDb + 'dB</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">عمق Bass • الميك</span><span class="compact-pill-val ' + scoreClass(metrics.bassDepthScore) + '">' + metrics.bassDepthScore + ' / ' + metrics.micScore + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">الاهتزاز الخطي</span><span class="compact-pill-val ' + scoreClass(metrics.hapticsScore) + '">' + metrics.hapticsScore + ' (' + metrics.hapticResponseMs + 'ms)</span></div>' +
      '</div>' +
      '<div class="stat-hint" style="margin-top:6px;">امتلاء الغرفة المغلقة الكلي: ' + metrics.spaceUsagePct + '% • شاهدها مباشرة في زاوية «أشعة X»!</div>';
  }

  function renderAudioControls(project) {
    if (!PW.AudioParts) return;
    var au = PW.Physics.normalizeAudio(project.audio);
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var thinForJack = metrics.isFoldable ? (metrics.unfoldedThicknessMm < 4.5) : (project.design.thicknessMm < 6.5);
    renderAudioSummaryBar(project);

    var spHtml = '', sps = PW.AudioParts.SPEAKER_SETUPS;
    for (var i = 0; i < sps.length; i++) {
      var sp = sps[i];
      spHtml += '<button type="button" class="part-btn' + (au.speakerId === sp.id ? ' selected' : '') + '" data-action="au-set" data-field="speakerId" data-value="' + sp.id + '"><div class="part-title">' + esc(sp.name) + ' ' + effCostBadge(sp.id, sp.cost) + '</div><div class="part-meta">' + esc(sp.supplier) + ' • ' + sp.maxDb + 'dB • مساحة ' + sp.baseVolCm3 + ' سم³</div><div class="part-meta">' + esc(sp.desc) + '</div></button>';
    }
    document.getElementById('au-speaker-grid').innerHTML = spHtml;

    var chHtml = '', chs = PW.AudioParts.CHAMBER_SIZES;
    for (var c = 0; c < chs.length; c++) {
      var ch = chs[c];
      chHtml += '<button type="button" class="part-btn' + (au.chamberId === ch.id ? ' selected' : '') + '" data-action="au-set" data-field="chamberId" data-value="' + ch.id + '"><div class="part-title">' + esc(ch.name) + ' <span class="badge badge-info">+$' + ch.cost + '</span></div><div class="part-meta">' + esc(ch.desc) + '</div></button>';
    }
    document.getElementById('au-chamber-grid').innerHTML = chHtml;

    var micHtml = '', mics = PW.AudioParts.MIC_ARRAYS;
    for (var m = 0; m < mics.length; m++) {
      var mc = mics[m];
      micHtml += '<button type="button" class="part-btn' + (au.micId === mc.id ? ' selected' : '') + '" data-action="au-set" data-field="micId" data-value="' + mc.id + '"><div class="part-title">' + esc(mc.name) + ' ' + effCostBadge(mc.id, mc.cost) + '</div><div class="part-meta">جودة ' + mc.micScore + '/100 • مساحة ' + mc.volumeCm3 + ' سم³</div><div class="part-meta">' + esc(mc.desc) + '</div></button>';
    }
    document.getElementById('au-mic-grid').innerHTML = micHtml;

    var hapHtml = '', haps = PW.AudioParts.HAPTIC_MOTORS;
    for (var h = 0; h < haps.length; h++) {
      var hp = haps[h];
      hapHtml += '<button type="button" class="part-btn' + (au.hapticId === hp.id ? ' selected' : '') + '" data-action="au-set" data-field="hapticId" data-value="' + hp.id + '"><div class="part-title">' + esc(hp.name) + ' ' + effCostBadge(hp.id, hp.cost) + '</div><div class="part-meta">استجابة ' + hp.responseMs + 'ms • مساحة ' + hp.volumeCm3 + ' سم³ • وزن ' + hp.weightG + 'g</div><div class="part-meta">' + esc(hp.desc) + '</div></button>';
    }
    document.getElementById('au-haptic-grid').innerHTML = hapHtml;

    var tnHtml = '', tns = PW.AudioParts.TUNING_SEALS;
    for (var t = 0; t < tns.length; t++) {
      var tn = tns[t];
      tnHtml += '<button type="button" class="part-btn' + (au.tuningId === tn.id ? ' selected' : '') + '" data-action="au-set" data-field="tuningId" data-value="' + tn.id + '"><div class="part-title">' + esc(tn.name) + ' ' + effCostBadge(tn.id, tn.cost) + '</div><div class="part-meta">معامل النقاء ×' + tn.tuningFactor + ' • فخامة +' + tn.prestigeBonus + '</div><div class="part-meta">' + esc(tn.desc) + '</div></button>';
    }
    document.getElementById('au-tuning-grid').innerHTML = tnHtml;

    var jackBtn = document.getElementById('btn-toggle-jack');
    var jackNote = document.getElementById('au-jack-note');
    if (jackBtn) {
      jackBtn.textContent = au.headphoneJack ? 'مفعّل (+1.15 سم³ • محبوب للاعبين)' : 'محذوف (اضغط لإضافته)';
      jackBtn.className = 'btn btn-sm ' + (au.headphoneJack ? (thinForJack ? 'btn-danger' : 'btn-primary') : 'btn-secondary');
    }
    if (jackNote) {
      jackNote.textContent = thinForJack
        ? (metrics.isFoldable ? 'تعارض فيزيائي: نصف الهيكل القابل للطي أنحف من منفذ 3.5mm (يتطلب سمك طي 9.0 مم+).' : 'تعارض فيزيائي: سمك الهاتف أقل من 6.5 مم؛ زد السمك أولاً لاستيعاب منفذ 3.5mm!')
        : 'يستهلك 1.15 سم³ ويمنحك وسم HEADPHONE_JACK_HERO لدى اللاعبين والفئة الاقتصادية.';
    }
  }

  function renderDesignV2Controls(project) {
    if (!PW.DesignV2) return;
    var d = project.design;
    var curPat = d.backPatternId || 'none', curGrad = d.gradientStyleId || 'diag', curSec = d.secondaryColorId || 'match';

    var patGrid = document.getElementById('studio-pattern-grid');
    if (patGrid) {
      var patHtml = '', pats = PW.DesignV2.BACK_PATTERNS;
      for (var p = 0; p < pats.length; p++) {
        var pt = pats[p];
        patHtml += '<button type="button" class="part-btn' + (curPat === pt.id ? ' selected' : '') + '" data-action="design-set" data-field="backPatternId" data-value="' + pt.id + '"><div class="part-title">' + esc(pt.name) + (pt.cost > 0 ? ' <span class="badge badge-info">+$' + pt.cost + '</span>' : '') + '</div><div class="part-meta">' + (pt.prestigeBonus > 0 ? 'فخامة +' + pt.prestigeBonus + ' • ' : '') + esc(pt.desc) + '</div></button>';
      }
      patGrid.innerHTML = patHtml;
    }

    var gradGrid = document.getElementById('studio-grad-grid');
    if (gradGrid) {
      var gHtml = '', grads = PW.DesignV2.GRADIENT_STYLES;
      for (var g = 0; g < grads.length; g++) {
        var gr = grads[g];
        gHtml += '<button type="button" class="part-btn' + (curGrad === gr.id ? ' selected' : '') + '" data-action="design-set" data-field="gradientStyleId" data-value="' + gr.id + '"><div class="part-title" style="text-align:center;">' + esc(gr.name) + '</div></button>';
      }
      gradGrid.innerHTML = gHtml;
    }

    var secGrid = document.getElementById('studio-secondary-colors');
    if (secGrid) {
      var sHtml = '', secs = PW.DesignV2.SECONDARY_COLORS;
      for (var s = 0; s < secs.length; s++) {
        var sc = secs[s], isSel = curSec === sc.id ? ' selected' : '';
        if (!sc.hex) sHtml += '<button type="button" class="swatch-btn match-swatch' + isSel + '" data-action="design-set" data-field="secondaryColorId" data-value="' + sc.id + '" title="' + esc(sc.name) + '">تلقائي</button>';
        else sHtml += '<button type="button" class="swatch-btn' + isSel + '" data-action="design-set" data-field="secondaryColorId" data-value="' + sc.id + '" title="' + esc(sc.name) + '" style="background:' + sc.hex + '"></button>';
      }
      secGrid.innerHTML = sHtml;
    }
    renderDesignLanguageList();
  }

  function renderDesignLanguageList() {
    var listEl = document.getElementById('studio-lang-list');
    if (!listEl) return;
    var langs = PW.State.getState().company.designLanguages || [];
    if (!langs.length) {
      listEl.innerHTML = '<div class="stat-hint">لم تحفظ أي لغة تصميم لشركتك بعد؛ سمِّ تصميمك الحالي واضغط «حفظ اللغة».</div>';
      return;
    }
    var html = '';
    for (var i = 0; i < langs.length; i++) {
      var lg = langs[i], c1 = PW.DesignParts.getBackColor(lg.backColorId);
      var secObj = PW.DesignV2 ? PW.DesignV2.getSecondaryColor(lg.secondaryColorId || 'match') : null;
      var c2Hex = (secObj && secObj.hex) ? secObj.hex : c1.hex2;
      var isl = PW.DesignParts.getCameraIsland(lg.cameraIsland);
      var pat = PW.DesignV2 ? PW.DesignV2.getPattern(lg.backPatternId || 'none') : { name: 'سادة' };
      html += '<div class="lang-card"><div style="display:flex;align-items:center;gap:8px;min-width:0;"><div class="lang-dot" style="background:linear-gradient(135deg,' + c1.hex + ',' + c2Hex + ');"></div><div style="min-width:0;"><div style="font-weight:700;font-size:0.86rem;">' + esc(lg.name) + '</div><div class="stat-hint">' + esc(isl.name) + ' • ' + esc(pat.name) + '</div></div></div><div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-action="design-lang-apply" data-id="' + lg.id + '">تطبيق</button><button type="button" class="btn btn-danger btn-sm" data-action="design-lang-delete" data-id="' + lg.id + '">حذف</button></div></div>';
    }
    listEl.innerHTML = html;
  }

  function renderStudioControls(project) {
    var d = project.design, subTab = PW.State.getRuntime().studioSubTab || 'dims';
    var isFoldable = project.formFactor === 'flip' || project.formFactor === 'fold';
    var tabBtns = document.querySelectorAll('.studio-tab-btn');
    for (var t = 0; t < tabBtns.length; t++) tabBtns[t].classList.toggle('active', tabBtns[t].getAttribute('data-studio-tab') === subTab);

    document.getElementById('studio-pane-dims').classList.toggle('hidden', subTab !== 'dims');
    document.getElementById('studio-pane-foldable').classList.toggle('hidden', subTab !== 'foldable');
    document.getElementById('studio-pane-materials').classList.toggle('hidden', subTab !== 'materials');
    document.getElementById('studio-pane-style').classList.toggle('hidden', subTab !== 'style');
    document.getElementById('studio-pane-hardware').classList.toggle('hidden', subTab !== 'hardware');
    document.getElementById('studio-pane-software').classList.toggle('hidden', subTab !== 'software');
    document.getElementById('studio-pane-audio').classList.toggle('hidden', subTab !== 'audio');
    document.getElementById('studio-pane-lab').classList.toggle('hidden', subTab !== 'lab');

    var nameInp = document.getElementById('input-project-name');
    if (document.activeElement !== nameInp) nameInp.value = project.name;

    var thickLbl = document.getElementById('label-thickness');
    if (thickLbl) thickLbl.textContent = isFoldable ? 'السمك (عند الطي)' : 'السمك';

    document.getElementById('range-length').value = d.lengthMm; document.getElementById('val-length').textContent = d.lengthMm.toFixed(1) + ' mm';
    document.getElementById('range-width').value = d.widthMm; document.getElementById('val-width').textContent = d.widthMm.toFixed(1) + ' mm';
    document.getElementById('range-thickness').value = d.thicknessMm; document.getElementById('val-thickness').textContent = d.thicknessMm.toFixed(1) + ' mm';

    var edgeHtml = '', edges = PW.DesignParts.EDGE_PROFILES;
    for (var e = 0; e < edges.length; e++) { var eg = edges[e]; edgeHtml += '<button type="button" class="part-btn' + (d.edgeProfile === eg.id ? ' selected' : '') + '" data-action="design-set" data-field="edgeProfile" data-value="' + eg.id + '"><div class="part-title">' + esc(eg.name) + '</div><div class="part-meta">' + esc(eg.desc) + '</div></button>'; }
    document.getElementById('studio-edge-grid').innerHTML = edgeHtml;

    var frameHtml = '', frames = PW.DesignParts.FRAME_MATERIALS;
    for (var fm = 0; fm < frames.length; fm++) { var fItem = frames[fm]; frameHtml += '<button type="button" class="part-btn' + (d.frameMaterial === fItem.id ? ' selected' : '') + '" data-action="design-set" data-field="frameMaterial" data-value="' + fItem.id + '"><div class="part-title">' + esc(fItem.name) + ' <span class="badge badge-info">$' + fItem.cost + '</span></div><div class="part-meta">' + esc(fItem.desc) + '</div></button>'; }
    document.getElementById('studio-frame-grid').innerHTML = frameHtml;

    var backHtml = '', backs = PW.DesignParts.BACK_MATERIALS;
    for (var bm = 0; bm < backs.length; bm++) { var bItem = backs[bm]; backHtml += '<button type="button" class="part-btn' + (d.backMaterial === bItem.id ? ' selected' : '') + '" data-action="design-set" data-field="backMaterial" data-value="' + bItem.id + '"><div class="part-title">' + esc(bItem.name) + ' <span class="badge badge-info">$' + bItem.cost + '</span></div><div class="part-meta">' + esc(bItem.desc) + '</div></button>'; }
    document.getElementById('studio-back-grid').innerHTML = backHtml;

    var camHtml = '', cams = PW.DesignParts.CAMERA_ISLANDS;
    for (var ci = 0; ci < cams.length; ci++) { var cItem = cams[ci]; camHtml += '<button type="button" class="part-btn' + (d.cameraIsland === cItem.id ? ' selected' : '') + '" data-action="design-set" data-field="cameraIsland" data-value="' + cItem.id + '"><div class="part-title">' + esc(cItem.name) + '</div><div class="part-meta">' + esc(cItem.desc) + '</div></button>'; }
    document.getElementById('studio-camera-grid').innerHTML = camHtml;

    var cutHtml = '', cuts = PW.DesignParts.FRONT_CUTOUTS;
    for (var fc = 0; fc < cuts.length; fc++) { var cutItem = cuts[fc]; cutHtml += '<button type="button" class="part-btn' + (d.frontCutout === cutItem.id ? ' selected' : '') + '" data-action="design-set" data-field="frontCutout" data-value="' + cutItem.id + '"><div class="part-title">' + esc(cutItem.name) + '</div><div class="part-meta">تكلفة إضافية: $' + cutItem.cost + '</div></button>'; }
    document.getElementById('studio-cutout-grid').innerHTML = cutHtml;

    var bezHtml = '', bezs = PW.DesignParts.BEZEL_PROFILES;
    for (var bp = 0; bp < bezs.length; bp++) { var bzp = bezs[bp]; bezHtml += '<button type="button" class="part-btn' + (d.bezelProfile === bzp.id ? ' selected' : '') + '" data-action="design-set" data-field="bezelProfile" data-value="' + bzp.id + '"><div class="part-title">' + esc(bzp.name) + '</div><div class="part-meta">+$' + bzp.cost + ' • فخامة ' + bzp.prestige + '</div></button>'; }
    document.getElementById('studio-bezel-grid').innerHTML = bezHtml;

    var colHtml = '', cols = PW.DesignParts.BACK_COLORS;
    for (var bc = 0; bc < cols.length; bc++) { var cObj = cols[bc]; colHtml += '<button type="button" class="swatch-btn' + (d.backColorId === cObj.id ? ' selected' : '') + '" data-action="design-set" data-field="backColorId" data-value="' + cObj.id + '" title="' + esc(cObj.name) + '" style="background:linear-gradient(135deg,' + cObj.hex + ',' + cObj.hex2 + ')"></button>'; }
    document.getElementById('studio-back-colors').innerHTML = colHtml;

    var fColHtml = '', fCols = PW.DesignParts.FRAME_COLORS;
    for (var fci = 0; fci < fCols.length; fci++) { var fcObj = fCols[fci]; fColHtml += '<button type="button" class="swatch-btn' + (d.frameColorId === fcObj.id ? ' selected' : '') + '" data-action="design-set" data-field="frameColorId" data-value="' + fcObj.id + '" title="' + esc(fcObj.name) + '" style="background:' + fcObj.hex + '"></button>'; }
    document.getElementById('studio-frame-colors').innerHTML = fColHtml;

    renderFoldableControls(project);
    renderDesignV2Controls(project);
    renderHardwareControls(project);
    renderSoftwareControls(project);
    renderAudioControls(project);
    if (PW.UILab) PW.UILab.renderLab(project);
  }

  function renderStudio() {
    renderProjectList();
    var project = PW.DesignStudio.getActiveProject();
    var workspace = document.getElementById('studio-workspace');
    var emptyBox = document.getElementById('studio-empty-box');
    if (!project) { workspace.classList.add('hidden'); emptyBox.classList.remove('hidden'); return; }
    emptyBox.classList.add('hidden'); workspace.classList.remove('hidden');
    renderStudioPreviewAndPhysics(project);
    renderStudioControls(project);
  }

  PW.UIStudio = {
    renderStudio: renderStudio,
    applyStageCompactState: applyStageCompactState,
    renderDesignLanguageList: renderDesignLanguageList,
    renderLiveOnly: function () {
      var project = PW.DesignStudio.getActiveProject();
      if (project) {
        renderStudioPreviewAndPhysics(project);
        renderFoldableSummaryBar(project);
        renderHardwareVolumeBar(project);
        renderSoftwareSummaryBar(project);
        renderAudioSummaryBar(project);
        renderDesignLanguageList();
        renderProjectList();
        if (PW.UILab && PW.State.getRuntime().studioSubTab === 'lab') PW.UILab.renderLab(project);
      }
    }
  };
})(window.PW = window.PW || {});
