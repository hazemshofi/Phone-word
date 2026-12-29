/* =========================================================
   واجهة مختبر الاختبارات الفيزيائية (Batch 4B)
   الضغط الحراري (رسم بياني SVG) + الانحناء + البطارية + التصوير + رادار الوسوم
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

  function verdictBadge(verdict, label) {
    var cls = verdict === 'pass' ? 'badge-success' : (verdict === 'warn' ? 'badge-warning' : 'badge-danger');
    return '<span class="badge ' + cls + '">' + esc(label) + '</span>';
  }

  function renderThermalChartSVG(thermal) {
    var W = 320;
    var H = 138;
    var padL = 28;
    var padR = 12;
    var padT = 14;
    var padB = 24;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var n = thermal.minutes.length;

    function ptX(idx) {
      return (padL + (idx / (n - 1)) * plotW).toFixed(1);
    }
    // مقياس موحد 0..100 (لأداء % ودرجة الحرارة °C)
    function ptY(val) {
      var clamped = Math.max(0, Math.min(100, val));
      return (padT + plotH - (clamped / 100) * plotH).toFixed(1);
    }

    var perfPts = [];
    var socPts = [];
    var skinPts = [];
    for (var i = 0; i < n; i++) {
      perfPts.push(ptX(i) + ',' + ptY(thermal.perfCurve[i]));
      socPts.push(ptX(i) + ',' + ptY(thermal.socTemps[i]));
      skinPts.push(ptX(i) + ',' + ptY(thermal.skinTemps[i]));
    }

    var gridLines = '';
    var marks = [25, 50, 75, 100];
    for (var m = 0; m < marks.length; m++) {
      var gy = ptY(marks[m]);
      gridLines += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="rgba(148,163,184,0.16)" stroke-width="1"/>' +
        '<text x="' + (padL - 4) + '" y="' + (Number(gy) + 3) + '" text-anchor="end" fill="#64748b" font-size="8" font-family="monospace">' + marks[m] + '</text>';
    }

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="lab-svg-chart" xmlns="http://www.w3.org/2000/svg">' +
      gridLines +
      '<polyline fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="' + perfPts.join(' ') + '"/>' +
      '<polyline fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="' + socPts.join(' ') + '"/>' +
      '<polyline fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 2" points="' + skinPts.join(' ') + '"/>' +
      '<text x="' + padL + '" y="' + (H - 6) + '" fill="#64748b" font-size="8" font-family="monospace">0m</text>' +
      '<text x="' + (padL + plotW * 0.5) + '" y="' + (H - 6) + '" text-anchor="middle" fill="#64748b" font-size="8" font-family="monospace">22m</text>' +
      '<text x="' + (W - padR) + '" y="' + (H - 6) + '" text-anchor="end" fill="#64748b" font-size="8" font-family="monospace">45m</text>' +
      '</svg>' +
      '<div class="lab-legend">' +
        '<span><i style="background:#38bdf8"></i>ثبات الأداء (' + thermal.finalStabilityPct + '%)</span>' +
        '<span><i style="background:#f87171"></i>حرارة الشريحة (' + thermal.peakSocC + '°C)</span>' +
        '<span><i style="background:#fbbf24"></i>حرارة الظهر باليد (' + thermal.peakSkinC + '°C)</span>' +
      '</div>';
  }

  function renderLab(project) {
    var container = document.getElementById('studio-pane-lab');
    if (!container || !project) return;

    var rt = PW.State.getRuntime();
    var report = project.labReport;

    // شريط البدء / إعادة الفحص
    var headerHtml = '<div class="lab-hero-box">' +
      '<div>' +
        '<div style="font-weight:800;font-size:0.96rem;">مختبر الاختبارات الفيزيائية (4 اختبارات + رادار الوسوم)</div>' +
        '<div class="stat-hint">اختبر هاتفك تحت ضغط 45 دقيقة لعب وانحناء وبطارية وتصوير ليلي قبل إطلاقه للمراجعين.</div>' +
      '</div>' +
      '<div class="btn-row">' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="lab-run-all"' + (rt.labRunning ? ' disabled' : '') + '>' +
          (rt.labRunning ? 'جارٍ الفحص المخبري...' : (report ? 'إعادة الفحص الشامل' : 'تشغيل الفحص الشامل الآن')) +
        '</button>' +
      '</div>' +
    '</div>';

    if (rt.labRunning) {
      container.innerHTML = headerHtml +
        '<div class="lab-card" style="text-align:center;padding:24px 14px;">' +
          '<div style="font-weight:800;margin-bottom:8px;">جارٍ تشغيل اختبارات الضغط الحراري والانحناء والبصريات...</div>' +
          '<div class="progress-track"><div class="progress-fill lab-anim-bar" style="width:88%;"></div></div>' +
          '<div class="stat-hint" style="margin-top:8px;">شاهد الهاتف المثبّت في الأعلى بزاوية الأشعة السينية (X-Ray)</div>' +
        '</div>';
      return;
    }

    if (!report) {
      container.innerHTML = headerHtml +
        '<div class="placeholder-box" style="padding:18px 10px;">' +
          '<div class="stat-hint" style="max-width:420px;">لم يُختبَر هذا التكوين بعد (أو تم تعديل التصميم/العتاد منذ آخر فحص). اضغط <strong>تشغيل الفحص الشامل الآن</strong> لإصدار التقرير الفيزيائي ووسوم المراجعين.</div>' +
        '</div>';
      return;
    }

    // ملخص الشهادة والنتيجة الكلية
    var scoreCls = report.overallScore >= 78 ? 'good' : (report.overallScore >= 58 ? 'warn' : 'bad');
    var certStatus = project.stage === 'lab_certified'
      ? '<span class="badge badge-success">شهادة المختبر معتمدة — جاهز للدفعة 5</span>'
      : (report.canCertify
          ? '<span class="badge badge-accent">قابل للاعتماد</span>'
          : '<span class="badge badge-danger">مرفوض — أصلح العوائق القاتلة أولاً</span>');

    var summaryHtml = '<div class="lab-verdict-banner">' +
      '<div class="lab-score-circle ' + scoreCls + '">' + report.overallScore + '</div>' +
      '<div style="flex:1;min-width:0;">' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<strong style="font-size:0.95rem;">الدرجة الهندسية الشاملة</strong>' + certStatus +
        '</div>' +
        '<div class="stat-hint">تكلفة BOM: $' + report.bomCost + ' • الوزن: ' + report.weightG + 'g • امتلاء الداخل: ' + report.spaceUsagePct + '%</div>' +
      '</div>' +
    '</div>';

    // 1. بطاقة الضغط الحراري
    var th = report.thermal;
    var thermalHtml = '<div class="lab-card">' +
      '<div class="lab-card-head">' +
        '<strong>1. اختبار الضغط الحراري (45 دقيقة)</strong>' +
        verdictBadge(th.verdict, th.verdictLabel) +
      '</div>' +
      '<div class="lab-chart-box">' + renderThermalChartSVG(th) + '</div>' +
      '<div class="lab-note">' + esc(th.diagnosis) + '</div>' +
      '<div class="stat-hint">' + esc(th.materialInsight) + '</div>' +
      '<div class="btn-row" style="margin-top:6px;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="lab-preview-effect" data-effect="thermal">عرض خريطة الحرارة على الهاتف</button>' +
      '</div>' +
    '</div>';

    // 2. بطاقة الانحناء والمتانة
    var bd = report.bend;
    var bendHtml = '<div class="lab-card">' +
      '<div class="lab-card-head">' +
        '<strong>2. اختبار الانحناء والمتانة الهيكلية</strong>' +
        verdictBadge(bd.verdict, bd.verdictLabel) +
      '</div>' +
      '<div class="lab-mini-row">' +
        '<div class="compact-pill"><span class="compact-pill-label">قوة التحمّل</span><span class="compact-pill-val">' + bd.maxForceN + ' N</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">مقدار الانثناء</span><span class="compact-pill-val">' + bd.flexMm + ' mm</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">درجة الصلابة</span><span class="compact-pill-val">' + bd.rigidityScore + '/100</span></div>' +
      '</div>' +
      '<div class="lab-note">' + esc(bd.advice) + '</div>' +
      '<div class="btn-row" style="margin-top:6px;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="lab-preview-effect" data-effect="bend">معاينة إجهاد الانحناء على الهاتف</button>' +
      '</div>' +
    '</div>';

    // 3. بطاقة البطارية والشحن
    var bt = report.battery;
    var batHtml = '<div class="lab-card">' +
      '<div class="lab-card-head">' +
        '<strong>3. مختبر البطارية والشحن</strong>' +
        verdictBadge(bt.verdict, bt.verdictLabel) +
      '</div>' +
      '<div class="lab-mini-row">' +
        '<div class="compact-pill"><span class="compact-pill-label">استخدام يومي</span><span class="compact-pill-val">' + bt.sotDaily + ' س</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">بث فيديو</span><span class="compact-pill-val">' + bt.sotVideo + ' س</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">ألعاب ثقيلة</span><span class="compact-pill-val">' + bt.sotGaming + ' س</span></div>' +
      '</div>' +
      '<div class="stat-hint" style="margin-top:4px;">الشحن (' + esc(bt.chargingName) + '): 0→50% خلال ' + bt.charge50Min + ' د • 0→100% خلال ' + bt.charge100Min + ' د • حرارة الشحن ' + bt.chargeTempC + '°C</div>' +
      '<div class="lab-note">' + esc(bt.note) + '</div>' +
    '</div>';

    // 4. بطاقة التصوير والبصريات
    var op = report.optics;
    var optHtml = '<div class="lab-card">' +
      '<div class="lab-card-head">' +
        '<strong>4. مختبر البصريات وتوازن الكاميرا</strong>' +
        verdictBadge(op.verdict, op.verdictLabel) +
      '</div>' +
      '<div class="lab-mini-row">' +
        '<div class="compact-pill"><span class="compact-pill-label">تصوير نهاري</span><span class="compact-pill-val">' + op.daylightScore + '/100</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">تصوير ليلي</span><span class="compact-pill-val">' + op.nightScore + '/100</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">التقريب Zoom</span><span class="compact-pill-val">' + op.zoomScore + '/100</span></div>' +
      '</div>' +
      '<div class="stat-hint" style="margin-top:4px;">اختبار الطاولة: ' + esc(op.wobbleText) + '</div>' +
      '<div class="lab-note">' + esc(op.note) + '</div>' +
    '</div>';

    // 5. رادار الوسوم الفيزيائية
    var tagsHtml = '';
    if (!report.tags.length) {
      tagsHtml = '<div class="stat-hint">هاتف متوازن بالكامل بدون ظواهر شاذة أو وسوم خاصة.</div>';
    } else {
      for (var t = 0; t < report.tags.length; t++) {
        var tg = report.tags[t];
        var tCls = tg.type === 'positive' ? 'pos' : (tg.type === 'blocker' ? 'blk' : 'neg');
        tagsHtml += '<div class="lab-tag-row ' + tCls + '">' +
          '<strong>' + esc(tg.label) + '</strong>' +
          '<span>' + esc(tg.detail) + '</span>' +
        '</div>';
      }
    }

    var radarHtml = '<div class="lab-card">' +
      '<div class="lab-card-head">' +
        '<strong>رادار الوسوم الفيزيائية (ما سيكتبه المراجعون)</strong>' +
        '<span class="badge badge-info">' + report.tags.length + ' وسوم</span>' +
      '</div>' +
      '<div class="lab-tags-list">' + tagsHtml + '</div>' +
    '</div>';

    var certifyBtnHtml = '<button type="button" class="btn btn-primary btn-block" data-action="lab-certify"' + (report.canCertify ? '' : ' disabled') + '>' +
      (project.stage === 'lab_certified'
        ? 'تم اعتماد شهادة المختبر بنجاح ✓ (جاهز للدفعة 5)'
        : (report.canCertify ? 'اعتماد شهادة المختبر وتجهيز الهاتف للإطلاق' : 'أصلح العوائق القاتلة أولاً للاعتماد')) +
    '</button>';

    container.innerHTML = headerHtml + summaryHtml + thermalHtml + bendHtml + batHtml + optHtml + radarHtml + certifyBtnHtml;
  }

  PW.UILab = {
    renderLab: renderLab
  };
})(window.PW = window.PW || {});
