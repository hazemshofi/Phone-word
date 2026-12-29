/* =========================================================
   واجهة مهندس العتاد وميزانية الحجم الداخلي (Batch 3)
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

  function renderVolumeBar(metrics) {
    var box = document.getElementById('hw-volume-box');
    if (!box) return;

    box.classList.toggle('overflow', metrics.isOvercrowded);

    var totalCap = Math.max(10, metrics.usableVolCm3);
    var denom = Math.max(totalCap, metrics.usedVolCm3);
    var b = metrics.volBreakdown;

    function pct(v) { return ((v / denom) * 100).toFixed(1) + '%'; }

    var overSeg = '';
    if (metrics.isOvercrowded) {
      var excess = metrics.usedVolCm3 - totalCap;
      overSeg = '<div class="vol-seg over" style="width:' + pct(excess) + '"></div>';
    }

    box.innerHTML = '' +
      '<div class="vol-head">' +
        '<span>ميزانية الحجم الداخلي ' + (metrics.isOvercrowded ? '(ازدحام!)' : '(متاح)') + '</span>' +
        '<span class="vol-nums" style="color:' + (metrics.isOvercrowded ? 'var(--danger)' : 'var(--accent)') + '">' +
          metrics.usedVolCm3 + ' / ' + metrics.usableVolCm3 + ' cm³ (' + metrics.volumeFillPct + '%)' +
        '</span>' +
      '</div>' +
      '<div class="vol-stacked-track">' +
        '<div class="vol-seg board" style="width:' + pct(b.board) + '"></div>' +
        '<div class="vol-seg soc" style="width:' + pct(b.soc) + '"></div>' +
        '<div class="vol-seg cam" style="width:' + pct(b.cam) + '"></div>' +
        '<div class="vol-seg cool" style="width:' + pct(b.cool) + '"></div>' +
        '<div class="vol-seg bat" style="width:' + pct(Math.max(0, b.bat - (metrics.isOvercrowded ? (metrics.usedVolCm3 - totalCap) : 0))) + '"></div>' +
        '<div class="vol-seg extra" style="width:' + pct(b.extra) + '"></div>' +
        overSeg +
      '</div>' +
      '<div class="vol-legend">' +
        '<span class="vol-dot"><i style="background:#64748b"></i>لوحة ' + b.board + '</span>' +
        '<span class="vol-dot"><i style="background:#818cf8"></i>معالج ' + b.soc + '</span>' +
        '<span class="vol-dot"><i style="background:#f472b6"></i>كاميرا ' + b.cam + '</span>' +
        '<span class="vol-dot"><i style="background:#38bdf8"></i>تبريد ' + b.cool + '</span>' +
        '<span class="vol-dot"><i style="background:#34d399"></i>بطارية ' + b.bat + '</span>' +
        (b.extra > 0 ? '<span class="vol-dot"><i style="background:#fbbf24"></i>إضافات ' + b.extra + '</span>' : '') +
      '</div>';
  }

  function renderHardware() {
    var project = PW.DesignStudio.getActiveProject();
    if (!project) return;

    var hw = project.hardware || PW.State.createDefaultHardware();
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var subTab = PW.State.getRuntime().hardwareSubTab || 'compute';

    renderVolumeBar(metrics);

    // تحديث شريط التكلفة الإجمالية BOM
    document.getElementById('hw-bom-summary').innerHTML =
      '<span>تكلفة القطع (BOM): هيكل $' + metrics.chassisCost + ' + عتاد $' + metrics.hardwareCost + '</span>' +
      '<span class="bom-total-val">$' + metrics.totalBomCost + ' / جهاز</span>';

    // تبويبات مهندس العتاد
    var tabs = document.querySelectorAll('[data-hw-tab]');
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].classList.toggle('active', tabs[t].getAttribute('data-hw-tab') === subTab);
    }

    document.getElementById('hw-pane-compute').classList.toggle('hidden', subTab !== 'compute');
    document.getElementById('hw-pane-display-cam').classList.toggle('hidden', subTab !== 'display_cam');
    document.getElementById('hw-pane-power-cool').classList.toggle('hidden', subTab !== 'power_cool');

    // 1. المعالجات
    var socHtml = '';
    var socs = PW.Components.SOCS;
    for (var i = 0; i < socs.length; i++) {
      var s = socs[i];
      socHtml += '<button type="button" class="hw-card' + (hw.socId === s.id ? ' selected' : '') + '" data-action="hw-set" data-field="socId" data-value="' + s.id + '">' +
        '<div class="hw-card-top"><div><div class="hw-name">' + esc(s.name) + '</div><div class="hw-supplier">' + esc(s.supplier) + ' • ' + esc(s.tier) + '</div></div><span class="badge badge-success">$' + s.cost + '</span></div>' +
        '<div class="hw-specs-row">' +
          '<span class="hw-chip">' + s.nodeNm + 'nm</span>' +
          '<span class="hw-chip">أداء ' + s.perfScore + '</span>' +
          '<span class="hw-chip">ISP ' + s.ispScore + '</span>' +
          '<span class="hw-chip">' + s.peakPowerW + 'W</span>' +
          '<span class="hw-chip">' + s.volumeCm3 + ' cm³</span>' +
        '</div>' +
        '<div class="hw-desc">' + esc(s.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-soc-grid').innerHTML = socHtml;

    // 2. الذاكرة والتخزين
    var memHtml = '';
    var mems = PW.Components.MEMORY_OPTIONS;
    for (var m = 0; m < mems.length; m++) {
      var mem = mems[m];
      memHtml += '<button type="button" class="part-btn' + (hw.memoryId === mem.id ? ' selected' : '') + '" data-action="hw-set" data-field="memoryId" data-value="' + mem.id + '">' +
        '<div class="part-title">' + esc(mem.name) + ' <span class="badge badge-info">$' + mem.cost + '</span></div>' +
        '<div class="part-meta">حجم ' + mem.volumeCm3 + ' cm³ • تأثير الأداء ' + (mem.perfBonus >= 0 ? '+' : '') + mem.perfBonus + '</div>' +
      '</button>';
    }
    document.getElementById('hw-mem-grid').innerHTML = memHtml;

    // 3. الشاشات
    var dispHtml = '';
    var disps = PW.Components.DISPLAYS;
    for (var d = 0; d < disps.length; d++) {
      var dp = disps[d];
      dispHtml += '<button type="button" class="hw-card' + (hw.displayId === dp.id ? ' selected' : '') + '" data-action="hw-set" data-field="displayId" data-value="' + dp.id + '">' +
        '<div class="hw-card-top"><div><div class="hw-name">' + esc(dp.name) + '</div><div class="hw-supplier">' + esc(dp.supplier) + '</div></div><span class="badge badge-success">$' + dp.cost + '</span></div>' +
        '<div class="hw-specs-row">' +
          '<span class="hw-chip">سمك ' + dp.thicknessMm + 'mm</span>' +
          '<span class="hw-chip">جودة ' + dp.qualityScore + '</span>' +
          '<span class="hw-chip">' + dp.avgPowerW + 'W</span>' +
        '</div>' +
        '<div class="hw-desc">' + esc(dp.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-display-grid').innerHTML = dispHtml;

    // 4. الكاميرا الرئيسية
    var camHtml = '';
    var cams = PW.Components.MAIN_CAMERAS;
    for (var c = 0; c < cams.length; c++) {
      var cm = cams[c];
      camHtml += '<button type="button" class="hw-card' + (hw.mainCamId === cm.id ? ' selected' : '') + '" data-action="hw-set" data-field="mainCamId" data-value="' + cm.id + '">' +
        '<div class="hw-card-top"><div><div class="hw-name">' + esc(cm.name) + '</div><div class="hw-supplier">' + esc(cm.supplier) + (cm.hasOis ? ' • OIS' : ' • بدون OIS') + '</div></div><span class="badge badge-success">$' + cm.cost + '</span></div>' +
        '<div class="hw-specs-row">' +
          '<span class="hw-chip">ضوء ' + cm.lightScore + '</span>' +
          '<span class="hw-chip">عمق ' + cm.depthMm + 'mm</span>' +
          '<span class="hw-chip">' + cm.volumeCm3 + ' cm³</span>' +
        '</div>' +
        '<div class="hw-desc">' + esc(cm.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-maincam-grid').innerHTML = camHtml;

    // 5. العدسات المساعدة
    var secHtml = '';
    var secs = PW.Components.SECONDARY_CAMERAS;
    for (var sc = 0; sc < secs.length; sc++) {
      var sCam = secs[sc];
      secHtml += '<button type="button" class="part-btn' + (hw.secCamId === sCam.id ? ' selected' : '') + '" data-action="hw-set" data-field="secCamId" data-value="' + sCam.id + '">' +
        '<div class="part-title">' + esc(sCam.name) + ' <span class="badge badge-info">$' + sCam.cost + '</span></div>' +
        '<div class="part-meta">حجم ' + sCam.volumeCm3 + ' cm³ • ' + esc(sCam.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-seccam-grid').innerHTML = secHtml;

    // 6. أنظمة التبريد
    var coolHtml = '';
    var cools = PW.Components.COOLING_SYSTEMS;
    for (var cl = 0; cl < cools.length; cl++) {
      var co = cools[cl];
      coolHtml += '<button type="button" class="hw-card' + (hw.coolingId === co.id ? ' selected' : '') + '" data-action="hw-set" data-field="coolingId" data-value="' + co.id + '">' +
        '<div class="hw-card-top"><div><div class="hw-name">' + esc(co.name) + '</div><div class="hw-supplier">' + esc(co.supplier) + '</div></div><span class="badge badge-success">$' + co.cost + '</span></div>' +
        '<div class="hw-specs-row">' +
          '<span class="hw-chip">تشتيت +' + co.dissW + 'W</span>' +
          '<span class="hw-chip">' + co.volumeCm3 + ' cm³</span>' +
          '<span class="hw-chip">' + co.weightG + 'g</span>' +
        '</div>' +
        '<div class="hw-desc">' + esc(co.desc) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-cooling-grid').innerHTML = coolHtml;

    // 7. كيمياء البطارية + المنزلق
    var chemHtml = '';
    var chems = PW.Components.BATTERY_CHEMISTRIES;
    for (var bc = 0; bc < chems.length; bc++) {
      var ch = chems[bc];
      chemHtml += '<button type="button" class="part-btn' + (hw.batteryChemId === ch.id ? ' selected' : '') + '" data-action="hw-set" data-field="batteryChemId" data-value="' + ch.id + '">' +
        '<div class="part-title">' + esc(ch.name) + '</div>' +
        '<div class="part-meta">' + ch.densityMahPerCm3 + ' mAh/cm³ • $' + ch.costPer1000Mah + '/1000mAh</div>' +
      '</button>';
    }
    document.getElementById('hw-batchem-grid').innerHTML = chemHtml;

    var batSlider = document.getElementById('range-battery-mah');
    batSlider.value = hw.batteryMah || 5000;
    document.getElementById('val-battery-mah').textContent = (hw.batteryMah || 5000) + ' mAh';
    document.getElementById('hw-max-fit-hint').textContent = 'أقصى سعة تسع حالياً في الهيكل: ' + metrics.maxFitBatteryMah + ' mAh';

    // 8. سرعة الشحن السلكي
    var chgHtml = '';
    var chgs = PW.Components.CHARGING_TIERS;
    for (var cg = 0; cg < chgs.length; cg++) {
      var chg = chgs[cg];
      chgHtml += '<button type="button" class="part-btn' + (hw.chargingId === chg.id ? ' selected' : '') + '" data-action="hw-set" data-field="chargingId" data-value="' + chg.id + '">' +
        '<div class="part-title">' + esc(chg.name) + ' <span class="badge badge-info">$' + chg.cost + '</span></div>' +
        '<div class="part-meta">' + (chg.dualCell ? 'خليتان (+' + Math.round((chg.volumeFactor - 1) * 100) + '% حجم)' : 'خلية واحدة (موفر للمساحة)') + '</div>' +
      '</button>';
    }
    document.getElementById('hw-charging-grid').innerHTML = chgHtml;

    // 9. الشحن اللاسلكي ومقاومة الماء
    var wlHtml = '';
    var wls = PW.Components.WIRELESS_TIERS;
    for (var w = 0; w < wls.length; w++) {
      var wl = wls[w];
      var blockedW = (!metrics.wirelessSupported && wl.watts > 0);
      wlHtml += '<button type="button" class="part-btn' + (hw.wirelessId === wl.id ? ' selected' : '') + (blockedW ? ' blocked' : '') + '" data-action="hw-set" data-field="wirelessId" data-value="' + wl.id + '">' +
        '<div class="part-title">' + esc(wl.name) + ' <span class="badge badge-info">$' + wl.cost + '</span></div>' +
        '<div class="part-meta">' + (blockedW ? 'غير متوافق مع الظهر المعدني!' : ('حجم ' + wl.volumeCm3 + ' cm³')) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-wireless-grid').innerHTML = wlHtml;

    var curCool = PW.Components.getCooling(hw.coolingId);
    var ipHtml = '';
    var ips = PW.Components.IP_RATINGS;
    for (var ip = 0; ip < ips.length; ip++) {
      var ipObj = ips[ip];
      var blockedIp = (curCool.blocksIp68 && ipObj.id === 'ip68');
      ipHtml += '<button type="button" class="part-btn' + (hw.ipRatingId === ipObj.id ? ' selected' : '') + (blockedIp ? ' blocked' : '') + '" data-action="hw-set" data-field="ipRatingId" data-value="' + ipObj.id + '">' +
        '<div class="part-title">' + esc(ipObj.name) + ' <span class="badge badge-info">$' + ipObj.cost + '</span></div>' +
        '<div class="part-meta">' + (blockedIp ? 'يتعارض مع المروحة النشطة!' : ('حجم ' + ipObj.volumeCm3 + ' cm³')) + '</div>' +
      '</button>';
    }
    document.getElementById('hw-ip-grid').innerHTML = ipHtml;
  }

  PW.UIHardware = {
    renderHardware: renderHardware,
    renderVolumeOnly: function () {
      var prj = PW.DesignStudio.getActiveProject();
      if (!prj) return;
      var metrics = PW.DesignStudio.getLiveMetrics(prj);
      renderVolumeBar(metrics);
      document.getElementById('hw-bom-summary').innerHTML =
        '<span>تكلفة القطع (BOM): هيكل $' + metrics.chassisCost + ' + عتاد $' + metrics.hardwareCost + '</span>' +
        '<span class="bom-total-val">$' + metrics.totalBomCost + ' / جهاز</span>';
      document.getElementById('hw-max-fit-hint').textContent = 'أقصى سعة تسع حالياً في الهيكل: ' + metrics.maxFitBatteryMah + ' mAh';
    }
  };
})(window.PW = window.PW || {});
