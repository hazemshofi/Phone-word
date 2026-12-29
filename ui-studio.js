/* =========================================================
   واجهة استوديو التصميم والعتاد والمختبر (Batch 4)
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

  function scoreClass(val) {
    if (val >= 75) return 'good';
    if (val >= 52) return 'warn';
    return 'bad';
  }

  function spaceClass(pct) {
    if (pct > 100) return 'bad';
    if (pct >= 90) return 'warn';
    return 'good';
  }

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
        : (p.stage === 'design_ready'
            ? '<span class="badge badge-warning">جاهز للمختبر</span>'
            : '<span class="badge badge-accent">قيد الهندسة</span>');
      var spBadgeCls = m.isOvercrowded ? 'badge-danger' : 'badge-info';

      html += '<div class="project-card" style="' + (isSel ? 'border-color:var(--accent);background:var(--accent-soft);' : '') + '">' +
        '<div class="project-mini-info">' +
          '<div style="font-weight:800;font-size:0.95rem;">' + esc(p.name) + ' ' + stageBadge + '</div>' +
          '<div class="project-tags">' +
            '<span class="badge ' + spBadgeCls + '">امتلاء ' + m.spaceUsagePct + '%</span>' +
            '<span class="badge badge-info">' + m.estTotalWeightG + ' غرام</span>' +
            '<span class="badge badge-success">BOM $' + m.totalBomCost + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="btn-row">' +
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
    if (stageCard) {
      stageCard.classList.toggle('is-compact', !expanded);
    }
    if (toggleBtn) {
      toggleBtn.textContent = expanded ? 'تصغير ⤡' : 'تكبير ⤢';
    }
  }

  function renderStudioPreviewAndPhysics(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var rt = PW.State.getRuntime();
    var angle = rt.studioAngle || 'back';

    applyStageCompactState();

    var angleBtns = document.querySelectorAll('.angle-btn');
    for (var i = 0; i < angleBtns.length; i++) {
      angleBtns[i].classList.toggle('active', angleBtns[i].getAttribute('data-angle') === angle);
    }

    document.getElementById('studio-svg-stage').innerHTML = PW.PhonePreview.renderSVG(project, metrics, angle, rt.labVisualEffect);
    document.getElementById('studio-dim-caption').textContent =
      project.design.lengthMm.toFixed(1) + ' × ' + project.design.widthMm.toFixed(1) + ' × ' + project.design.thicknessMm.toFixed(1) + ' mm';

    var firstFlag = metrics.flags[0] || { level: 'good', text: 'توازن هندسي ممتاز' };
    var compactHtml = '' +
      '<div class="compact-mini-grid">' +
        '<div class="compact-pill">' +
          '<span class="compact-pill-label">امتلاء الداخل</span>' +
          '<span class="compact-pill-val ' + spaceClass(metrics.spaceUsagePct) + '">' + metrics.spaceUsagePct + '% (' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + ')</span>' +
        '</div>' +
        '<div class="compact-pill">' +
          '<span class="compact-pill-label">التكلفة • الوزن</span>' +
          '<span class="compact-pill-val">$' + metrics.totalBomCost + ' • ' + metrics.estTotalWeightG + 'g</span>' +
        '</div>' +
        '<div class="compact-pill">' +
          '<span class="compact-pill-label">ثبات الحرارة</span>' +
          '<span class="compact-pill-val ' + scoreClass(metrics.stabilityPct) + '">' + metrics.stabilityPct + '% (' + metrics.socPeakTempC + '°C)</span>' +
        '</div>' +
        '<div class="compact-pill">' +
          '<span class="compact-pill-label">البطارية • المتانة</span>' +
          '<span class="compact-pill-val ' + scoreClass(Math.min(metrics.enduranceScore, metrics.rigidityScore)) + '">' + metrics.sotDailyHours + 'h • ' + metrics.rigidityScore + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="compact-flag-line ' + firstFlag.level + '" title="' + esc(firstFlag.text) + '">' + esc(firstFlag.text) + '</div>';

    document.getElementById('studio-compact-metrics').innerHTML = compactHtml;

    var physHtml = '' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>امتلاء الغرفة المغلقة</span><span>' + metrics.spaceUsagePct + '%</span></div>' +
        '<div class="phys-val">' + metrics.usedVolCm3 + ' / ' + metrics.usableVolCm3 + ' cm³</div>' +
        '<div class="progress-track"><div class="progress-fill ' + spaceClass(metrics.spaceUsagePct) + '" style="width:' + Math.min(100, metrics.spaceUsagePct) + '%"></div></div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>التكلفة الكلية (BOM)</span><span>الوزن الفعلي</span></div>' +
        '<div class="phys-val">$' + metrics.totalBomCost + ' • ' + metrics.estTotalWeightG + ' g</div>' +
        '<div class="stat-hint">هيكل $' + metrics.chassisCost + ' + عتاد $' + metrics.hardwareCost + '</div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>الأداء والثبات الحراري</span><span>' + metrics.stabilityPct + '%</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.stabilityPct) + '" style="width:' + metrics.stabilityPct + '%"></div></div>' +
        '<div class="stat-hint">أداء ' + metrics.sustainedPerfScore + ' • شريحة ' + metrics.socPeakTempC + '°C • ظهر ' + metrics.skinTempC + '°C</div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>البطارية والشحن</span><span>' + metrics.sotDailyHours + ' س</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.enduranceScore) + '" style="width:' + metrics.enduranceScore + '%"></div></div>' +
        '<div class="stat-hint">' + metrics.batteryMah + 'mAh • شحن ' + metrics.chargeFullMinutes + ' د • لعب ' + metrics.sotGamingHours + ' س</div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>التصوير والبصريات</span><span>' + metrics.cameraScore + '/100</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(metrics.cameraScore) + '" style="width:' + metrics.cameraScore + '%"></div></div>' +
        '<div class="stat-hint">بروز الكاميرا +' + metrics.bumpMm + ' مم • الشاشة ' + metrics.displayScore + '/100</div>' +
      '</div>' +
      '<div class="phys-tile">' +
        '<div class="phys-head"><span>المتانة والراحة</span><span>' + metrics.rigidityScore + ' / ' + metrics.ergonomicsScore + '</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + scoreClass(Math.min(metrics.rigidityScore, metrics.ergonomicsScore)) + '" style="width:' + Math.min(metrics.rigidityScore, metrics.ergonomicsScore) + '%"></div></div>' +
        '<div class="stat-hint">جاذبية التصميم ' + metrics.designAppeal + '/100 • شاشة ' + metrics.screenInches + '"</div>' +
      '</div>';

    document.getElementById('studio-physics-grid').innerHTML = physHtml;

    var flagsHtml = '';
    for (var f = 0; f < metrics.flags.length; f++) {
      var fl = metrics.flags[f];
      flagsHtml += '<div class="flag-alert ' + fl.level + '">' + esc(fl.text) + '</div>';
    }
    document.getElementById('studio-physics-flags').innerHTML = flagsHtml;
  }

  function renderHardwareVolumeBar(project) {
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var meterEl = document.getElementById('hw-volume-meter');
    if (!meterEl) return;

    var vb = metrics.volumeBreakdown;
    var pct = metrics.spaceUsagePct;
    var cls = spaceClass(pct);
    var freeLabel = metrics.freeVolCm3 >= 0
      ? ('متبقي ' + metrics.freeVolCm3.toFixed(1) + ' cm³')
      : ('فائض زائد +' + Math.abs(metrics.freeVolCm3).toFixed(1) + ' cm³!');
    var badgeCls = pct > 100 ? 'badge-danger' : (pct >= 90 ? 'badge-warning' : 'badge-success');

    meterEl.innerHTML = '' +
      '<div class="slider-top" style="margin-bottom:6px;">' +
        '<span class="slider-label">عداد الغرفة المغلقة (الحجم الداخلي)</span>' +
        '<span class="badge ' + badgeCls + '" style="direction:ltr;">' + pct + '% • ' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + ' cm³</span>' +
      '</div>' +
      '<div class="progress-track" style="height:10px;margin-bottom:8px;">' +
        '<div class="progress-fill ' + cls + '" style="width:' + Math.min(100, pct) + '%"></div>' +
      '</div>' +
      '<div class="project-tags" style="margin-bottom:8px;">' +
        '<span class="badge badge-info">بطارية ' + vb.battery + ' سم³</span>' +
        '<span class="badge badge-info">تبريد ' + vb.cooling + ' سم³</span>' +
        '<span class="badge badge-info">كاميرات ' + vb.cameras + ' سم³</span>' +
        '<span class="badge badge-info">معالج ورام ' + vb.socMem + ' سم³</span>' +
        '<span class="badge badge-info">لوحة وأخرى ' + (vb.board + vb.other).toFixed(1) + ' سم³</span>' +
      '</div>' +
      '<div class="slider-top">' +
        '<span class="stat-hint">' + esc(freeLabel) + ' • أقصى بطارية تتسع الآن: ~' + metrics.maxBatteryEstMah + ' mAh</span>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="hw-fit-battery">ضبط تلقائي للبطارية</button>' +
      '</div>';

    var batValEl = document.getElementById('val-battery-mah');
    var batRange = document.getElementById('range-battery');
    if (batValEl) batValEl.textContent = hw.batteryMah + ' mAh';
    if (batRange && document.activeElement !== batRange) batRange.value = hw.batteryMah;
  }

  function renderHardwareControls(project) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var metrics = PW.DesignStudio.getLiveMetrics(project);

    renderHardwareVolumeBar(project);

    var socHtml = '';
    var socs = PW.Components.SOCS;
    for (var s = 0; s < socs.length; s++) {
      var sc = socs[s];
      socHtml += '<button type="button" class="part-btn' + (hw.socId === sc.id ? ' selected' : '') + '" data-action="hw-set" data-field="socId" data-value="' + sc.id + '">' +
        '<div class="part-title">' + esc(sc.name) + ' <span class="badge badge-success">$' + sc.cost + '</span></div>' +
        '<div class="part-meta">' + esc(sc.supplier) + ' • ' + sc.nodeNm + 'nm • أداء ' + sc.perfScore + ' • حرارة ' + sc.peakPowerW + 'W</div>' +
        '<div class="part-meta">' + esc(sc.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('hw-soc-grid').innerHTML = socHtml;

    var dispHtml = '';
    var disps = PW.Components.DISPLAYS;
    for (var dp = 0; dp < disps.length; dp++) {
      var di = disps[dp];
      dispHtml += '<button type="button" class="part-btn' + (hw.displayId === di.id ? ' selected' : '') + '" data-action="hw-set" data-field="displayId" data-value="' + di.id + '">' +
        '<div class="part-title">' + esc(di.name) + ' <span class="badge badge-success">$' + di.cost + '</span></div>' +
        '<div class="part-meta">' + di.type + ' • ' + di.refreshHz + 'Hz • ' + di.nits + ' شمعة • سمك ' + di.thicknessMm + ' مم</div>' +
        '<div class="part-meta">' + esc(di.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('hw-display-grid').innerHTML = dispHtml;

    var camHtml = '';
    var cams = PW.Components.MAIN_CAMERAS;
    for (var mc = 0; mc < cams.length; mc++) {
      var cam = cams[mc];
      camHtml += '<button type="button" class="part-btn' + (hw.mainCamId === cam.id ? ' selected' : '') + '" data-action="hw-set" data-field="mainCamId" data-value="' + cam.id + '">' +
        '<div class="part-title">' + esc(cam.name) + ' <span class="badge badge-success">$' + cam.cost + '</span></div>' +
        '<div class="part-meta">f/' + cam.apertureF + ' • ' + (cam.ois ? 'OIS مثبّت' : 'بدون OIS') + ' • عمق ' + cam.optDepthMm + ' مم • ' + cam.volumeCm3 + ' سم³</div>' +
        '<div class="part-meta">' + esc(cam.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('hw-maincam-grid').innerHTML = camHtml;

    var auxHtml = '';
    var auxs = PW.Components.AUX_CAMERAS;
    for (var ac = 0; ac < auxs.length; ac++) {
      var ax = auxs[ac];
      auxHtml += '<button type="button" class="part-btn' + (hw.auxCamId === ax.id ? ' selected' : '') + '" data-action="hw-set" data-field="auxCamId" data-value="' + ax.id + '">' +
        '<div class="part-title">' + esc(ax.name) + ' <span class="badge badge-info">$' + ax.cost + '</span></div>' +
        '<div class="part-meta">مساحة ' + ax.volumeCm3 + ' سم³ • +' + ax.bonusScore + ' نقاط تصوير</div>' +
        '<div class="part-meta">' + esc(ax.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('hw-auxcam-grid').innerHTML = auxHtml;

    var coolHtml = '';
    var cools = PW.Components.COOLING_SYSTEMS;
    for (var cl = 0; cl < cools.length; cl++) {
      var co = cools[cl];
      coolHtml += '<button type="button" class="part-btn' + (hw.coolingId === co.id ? ' selected' : '') + '" data-action="hw-set" data-field="coolingId" data-value="' + co.id + '">' +
        '<div class="part-title">' + esc(co.name) + ' <span class="badge badge-success">$' + co.cost + '</span></div>' +
        '<div class="part-meta">تشتيت ' + co.dissipationW + 'W • مساحة ' + co.volumeCm3 + ' سم³ • وزن ' + co.weightG + 'g</div>' +
        '<div class="part-meta">' + esc(co.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('hw-cooling-grid').innerHTML = coolHtml;

    var chemHtml = '';
    var chems = PW.Components.BATTERY_CHEMS;
    for (var bc = 0; bc < chems.length; bc++) {
      var ch = chems[bc];
      chemHtml += '<button type="button" class="part-btn' + (hw.batteryChemId === ch.id ? ' selected' : '') + '" data-action="hw-set" data-field="batteryChemId" data-value="' + ch.id + '">' +
        '<div class="part-title">' + esc(ch.name) + '</div>' +
        '<div class="part-meta">كثافة ' + ch.densityMahPerCm3 + ' mAh/cm³ • $' + ch.costPer1000Mah + '/1000mAh</div>' +
        '<div class="part-meta">' + esc(ch.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('hw-batchem-grid').innerHTML = chemHtml;

    var chgHtml = '';
    var chgs = PW.Components.CHARGING_TIERS;
    for (var cg = 0; cg < chgs.length; cg++) {
      var ct = chgs[cg];
      chgHtml += '<button type="button" class="part-btn' + (hw.chargingId === ct.id ? ' selected' : '') + '" data-action="hw-set" data-field="chargingId" data-value="' + ct.id + '">' +
        '<div class="part-title">' + esc(ct.name) + ' <span class="badge badge-info">$' + ct.cost + '</span></div>' +
        '<div class="part-meta">' + (ct.dualCell ? 'مزدوج الخلايا (+' + ct.extraVolCm3 + ' سم³)' : 'خلية مفردة (+' + ct.extraVolCm3 + ' سم³)') + '</div>' +
        '</button>';
    }
    document.getElementById('hw-charging-grid').innerHTML = chgHtml;

    var memHtml = '';
    var mems = PW.Components.MEMORY_CONFIGS;
    for (var mm = 0; mm < mems.length; mm++) {
      var mi = mems[mm];
      memHtml += '<button type="button" class="part-btn' + (hw.memoryId === mi.id ? ' selected' : '') + '" data-action="hw-set" data-field="memoryId" data-value="' + mi.id + '">' +
        '<div class="part-title">' + esc(mi.name) + ' <span class="badge badge-info">$' + mi.cost + '</span></div>' +
        '<div class="part-meta">+' + mi.speedBonus + ' سرعة نظام</div>' +
        '</button>';
    }
    document.getElementById('hw-memory-grid').innerHTML = memHtml;

    var ipHtml = '';
    var ips = PW.Components.IP_RATINGS;
    for (var ip = 0; ip < ips.length; ip++) {
      var it = ips[ip];
      ipHtml += '<button type="button" class="part-btn' + (hw.ipRatingId === it.id ? ' selected' : '') + '" data-action="hw-set" data-field="ipRatingId" data-value="' + it.id + '">' +
        '<div class="part-title">' + esc(it.name) + '</div>' +
        '<div class="part-meta">+$' + it.cost + ' • +' + it.extraVolCm3 + ' سم³</div>' +
        '</button>';
    }
    document.getElementById('hw-ip-grid').innerHTML = ipHtml;

    var wlBtn = document.getElementById('btn-toggle-wireless');
    var wlNote = document.getElementById('hw-wireless-note');
    if (wlBtn) {
      wlBtn.textContent = hw.wirelessCharging ? 'مفعّل (+$9 • يأخذ 0.45 مم سمك)' : 'غير مفعّل (اضغط للتفعيل)';
      wlBtn.className = 'btn btn-sm ' + (hw.wirelessCharging ? (metrics.wirelessSupported ? 'btn-primary' : 'btn-danger') : 'btn-secondary');
    }
    if (wlNote) {
      wlNote.textContent = metrics.wirelessSupported
        ? 'خامة الظهر الحالية تدعم الشحن اللاسلكي، لكنه يقتطع 0.45 مم من سمك البطارية.'
        : 'تنبيه فيزيائي: الظهر المعدني يمنع الشحن اللاسلكي! غيّر خامة الظهر أولاً.';
    }
  }

  function renderStudioControls(project) {
    var d = project.design;
    var subTab = PW.State.getRuntime().studioSubTab || 'dims';

    var tabBtns = document.querySelectorAll('.studio-tab-btn');
    for (var t = 0; t < tabBtns.length; t++) {
      tabBtns[t].classList.toggle('active', tabBtns[t].getAttribute('data-studio-tab') === subTab);
    }

    document.getElementById('studio-pane-dims').classList.toggle('hidden', subTab !== 'dims');
    document.getElementById('studio-pane-materials').classList.toggle('hidden', subTab !== 'materials');
    document.getElementById('studio-pane-style').classList.toggle('hidden', subTab !== 'style');
    document.getElementById('studio-pane-hardware').classList.toggle('hidden', subTab !== 'hardware');
    document.getElementById('studio-pane-lab').classList.toggle('hidden', subTab !== 'lab');

    var nameInp = document.getElementById('input-project-name');
    if (document.activeElement !== nameInp) {
      nameInp.value = project.name;
    }

    document.getElementById('range-length').value = d.lengthMm;
    document.getElementById('val-length').textContent = d.lengthMm.toFixed(1) + ' mm';

    document.getElementById('range-width').value = d.widthMm;
    document.getElementById('val-width').textContent = d.widthMm.toFixed(1) + ' mm';

    document.getElementById('range-thickness').value = d.thicknessMm;
    document.getElementById('val-thickness').textContent = d.thicknessMm.toFixed(1) + ' mm';

    var edgeHtml = '';
    var edges = PW.DesignParts.EDGE_PROFILES;
    for (var e = 0; e < edges.length; e++) {
      var eg = edges[e];
      edgeHtml += '<button type="button" class="part-btn' + (d.edgeProfile === eg.id ? ' selected' : '') + '" data-action="design-set" data-field="edgeProfile" data-value="' + eg.id + '">' +
        '<div class="part-title">' + esc(eg.name) + '</div>' +
        '<div class="part-meta">' + esc(eg.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-edge-grid').innerHTML = edgeHtml;

    var frameHtml = '';
    var frames = PW.DesignParts.FRAME_MATERIALS;
    for (var fm = 0; fm < frames.length; fm++) {
      var fItem = frames[fm];
      frameHtml += '<button type="button" class="part-btn' + (d.frameMaterial === fItem.id ? ' selected' : '') + '" data-action="design-set" data-field="frameMaterial" data-value="' + fItem.id + '">' +
        '<div class="part-title">' + esc(fItem.name) + ' <span class="badge badge-info">$' + fItem.cost + '</span></div>' +
        '<div class="part-meta">' + esc(fItem.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-frame-grid').innerHTML = frameHtml;

    var backHtml = '';
    var backs = PW.DesignParts.BACK_MATERIALS;
    for (var bm = 0; bm < backs.length; bm++) {
      var bItem = backs[bm];
      backHtml += '<button type="button" class="part-btn' + (d.backMaterial === bItem.id ? ' selected' : '') + '" data-action="design-set" data-field="backMaterial" data-value="' + bItem.id + '">' +
        '<div class="part-title">' + esc(bItem.name) + ' <span class="badge badge-info">$' + bItem.cost + '</span></div>' +
        '<div class="part-meta">' + esc(bItem.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-back-grid').innerHTML = backHtml;

    var camHtml = '';
    var cams = PW.DesignParts.CAMERA_ISLANDS;
    for (var ci = 0; ci < cams.length; ci++) {
      var cItem = cams[ci];
      camHtml += '<button type="button" class="part-btn' + (d.cameraIsland === cItem.id ? ' selected' : '') + '" data-action="design-set" data-field="cameraIsland" data-value="' + cItem.id + '">' +
        '<div class="part-title">' + esc(cItem.name) + '</div>' +
        '<div class="part-meta">' + esc(cItem.desc) + '</div>' +
        '</button>';
    }
    document.getElementById('studio-camera-grid').innerHTML = camHtml;

    var cutHtml = '';
    var cuts = PW.DesignParts.FRONT_CUTOUTS;
    for (var fc = 0; fc < cuts.length; fc++) {
      var cutItem = cuts[fc];
      cutHtml += '<button type="button" class="part-btn' + (d.frontCutout === cutItem.id ? ' selected' : '') + '" data-action="design-set" data-field="frontCutout" data-value="' + cutItem.id + '">' +
        '<div class="part-title">' + esc(cutItem.name) + '</div>' +
        '<div class="part-meta">تكلفة إضافية: $' + cutItem.cost + '</div>' +
        '</button>';
    }
    document.getElementById('studio-cutout-grid').innerHTML = cutHtml;

    var bezHtml = '';
    var bezs = PW.DesignParts.BEZEL_PROFILES;
    for (var bp = 0; bp < bezs.length; bp++) {
      var bzp = bezs[bp];
      bezHtml += '<button type="button" class="part-btn' + (d.bezelProfile === bzp.id ? ' selected' : '') + '" data-action="design-set" data-field="bezelProfile" data-value="' + bzp.id + '">' +
        '<div class="part-title">' + esc(bzp.name) + '</div>' +
        '<div class="part-meta">+$' + bzp.cost + ' • فخامة ' + bzp.prestige + '</div>' +
        '</button>';
    }
    document.getElementById('studio-bezel-grid').innerHTML = bezHtml;

    var colHtml = '';
    var cols = PW.DesignParts.BACK_COLORS;
    for (var bc = 0; bc < cols.length; bc++) {
      var cObj = cols[bc];
      colHtml += '<button type="button" class="swatch-btn' + (d.backColorId === cObj.id ? ' selected' : '') + '" data-action="design-set" data-field="backColorId" data-value="' + cObj.id + '" title="' + esc(cObj.name) + '" style="background:linear-gradient(135deg,' + cObj.hex + ',' + cObj.hex2 + ')"></button>';
    }
    document.getElementById('studio-back-colors').innerHTML = colHtml;

    var fColHtml = '';
    var fCols = PW.DesignParts.FRAME_COLORS;
    for (var fci = 0; fci < fCols.length; fci++) {
      var fcObj = fCols[fci];
      fColHtml += '<button type="button" class="swatch-btn' + (d.frameColorId === fcObj.id ? ' selected' : '') + '" data-action="design-set" data-field="frameColorId" data-value="' + fcObj.id + '" title="' + esc(fcObj.name) + '" style="background:' + fcObj.hex + '"></button>';
    }
    document.getElementById('studio-frame-colors').innerHTML = fColHtml;

    renderHardwareControls(project);
    if (PW.UILab) {
      PW.UILab.renderLab(project);
    }
  }

  function renderStudio() {
    renderProjectList();
    var project = PW.DesignStudio.getActiveProject();
    var workspace = document.getElementById('studio-workspace');
    var emptyBox = document.getElementById('studio-empty-box');

    if (!project) {
      workspace.classList.add('hidden');
      emptyBox.classList.remove('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    workspace.classList.remove('hidden');
    renderStudioPreviewAndPhysics(project);
    renderStudioControls(project);
  }

  PW.UIStudio = {
    renderStudio: renderStudio,
    applyStageCompactState: applyStageCompactState,
    renderLiveOnly: function () {
      var project = PW.DesignStudio.getActiveProject();
      if (project) {
        renderStudioPreviewAndPhysics(project);
        renderHardwareVolumeBar(project);
        renderProjectList();
        if (PW.UILab && PW.State.getRuntime().studioSubTab === 'lab') {
          PW.UILab.renderLab(project);
        }
      }
    }
  };
})(window.PW = window.PW || {});
