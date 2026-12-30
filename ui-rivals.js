/* =========================================================
   واجهة الشركات الـ 8 المنافسة والحصة السوقية والمقارنة المباشرة (Batch 13B)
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

  function scoreTone(score10) {
    if (score10 >= 7.8) return 'good';
    if (score10 >= 5.8) return 'warn';
    return 'bad';
  }

  function renderRivalPhoneSVG(ph) {
    if (!PW.PhonePreview || !ph || !ph.design) return '';
    var bumpEst = 1.4;
    if (ph.metricsSummary && ph.metricsSummary.thicknessMm < 8.4) bumpEst = 2.4;
    var metricsStub = {
      bumpMm: bumpEst,
      screenInches: (ph.metricsSummary && ph.metricsSummary.screenInches) || 6.5,
      screenRatio: 90.2,
      hasAcousticaSeal: Boolean(ph.audio && ph.audio.tuningId === 'tune_acoustica')
    };
    return PW.PhonePreview.renderSVG({ design: ph.design, hardware: ph.hardware, audio: ph.audio }, metricsStub, 'back', null);
  }

  function buildRivalsHTML() {
    if (!PW.Rivals || !PW.RivalsData) {
      return '<div class="card"><div class="stat-hint">محرك الشركات المنافسة غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var segFilter = rt.rivalFilter || 'all';

    var board = PW.Rivals.getMarketShareLeaderboard(st);
    var allRivalPhones = PW.Rivals.getAllActiveRivalPhones(st);

    // تحديد ترتيب وحصة اللاعب والشركة المتصدرة
    var playerRow = null;
    var playerRank = 1;
    var leaderRow = board[0] || null;
    for (var i = 0; i < board.length; i++) {
      if (board[i].isPlayer) {
        playerRow = board[i];
        playerRank = i + 1;
        break;
      }
    }

    var playerShareTxt = (playerRow ? playerRow.marketSharePct : 0) + '%';
    var topScorePhone = allRivalPhones[0] || null;

    // 1. مؤشرات المنافسة العليا
    var html = '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">ترتيبك العالمي</span><span class="stat-value">#' + playerRank + ' / ' + board.length + '</span><span class="stat-hint">بين 9 شركات بالسوق</span></div>' +
      '<div class="stat-box"><span class="stat-label">حصتك السوقية</span><span class="stat-value ltr" style="color:var(--accent);">' + playerShareTxt + '</span><span class="stat-hint">' + (playerRow ? playerRow.lastWeekUnits.toLocaleString('en-US') : 0) + ' جهاز / أسبوع</span></div>' +
      '<div class="stat-box"><span class="stat-label">المتصدر الحالي</span><span class="stat-value">' + (leaderRow ? esc(leaderRow.name) : '—') + '</span><span class="stat-hint">' + (leaderRow ? (leaderRow.marketSharePct + '% من السوق') : '') + '</span></div>' +
      '<div class="stat-box"><span class="stat-label">هواتف المنافسين</span><span class="stat-value">' + allRivalPhones.length + '</span><span class="stat-hint">' + (topScorePhone ? ('الأعلى: ' + esc(topScorePhone.avgReviewScore) + '/10') : 'نشطة الآن') + '</span></div>' +
    '</div>';

    // 2. شريط توزيع الحصص السوقية وجدول الترتيب
    var stripHtml = '<div class="rivals-share-strip">';
    var boardHtml = '';
    for (var b = 0; b < board.length; b++) {
      var row = board[b];
      var rank = b + 1;
      var wPct = Math.max(0, Number(row.marketSharePct) || 0);
      var segColor = row.accentColor || '#38bdf8';
      if (wPct > 0) {
        stripHtml += '<div class="rivals-share-seg" style="width:' + wPct + '%;background:' + segColor + ';" title="' + esc(row.name) + ' (' + wPct + '%)"></div>';
      }

      var logoSvg = PW.Presets ? PW.Presets.getLogoSvg(row.logoId) : '';
      var topPhLine = row.topPhone
        ? (esc(row.topPhone.name) + ' • $' + row.topPhone.price + ' • ' + row.topPhone.score + '/10')
        : 'لا يوجد هاتف نشط حالياً';

      var rowCls = 'rival-rank-row' + (row.isPlayer ? ' is-player' : '') + (rank === 1 ? ' rank-1' : '');
      boardHtml += '<div class="' + rowCls + '">' +
        '<div class="rival-rank-top">' +
          '<div class="rival-rank-brand">' +
            '<div class="rival-rank-num">' + rank + '</div>' +
            '<div class="rival-logo-dot" style="color:' + segColor + ';border-color:' + segColor + '66;">' + logoSvg + '</div>' +
            '<div style="min-width:0;">' +
              '<div style="font-weight:800;font-size:0.93rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                esc(row.name) +
                (row.isPlayer ? ' <span class="badge badge-accent">شركتك</span>' : '') +
              '</div>' +
              '<div class="stat-hint">' + esc(row.focusLabel) + ' • ' + esc(topPhLine) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="rival-share-meta">' +
            '<span class="badge badge-info">ثقة ' + row.brandTrust + '%</span>' +
            '<span class="rival-share-pct">' + wPct.toFixed(1) + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="progress-track" style="height:6px;"><div class="progress-fill" style="width:' + Math.min(100, Math.max(2, wPct * 2.5)) + '%;background:' + segColor + ';"></div></div>' +
        '<div class="rival-mini-kpis">' +
          '<div class="compact-pill"><span class="compact-pill-label">مبيعات الأسبوع</span><span class="compact-pill-val">' + (row.lastWeekUnits || 0).toLocaleString('en-US') + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">إجمالي المباع</span><span class="compact-pill-val">' + (row.totalSold || 0).toLocaleString('en-US') + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">إيرادات</span><span class="compact-pill-val">' + fmtMoney(row.totalRevenue || 0) + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">متوسط التقييم</span><span class="compact-pill-val">' + (row.avgScore > 0 ? (row.avgScore + '/10') : '—') + '</span></div>' +
        '</div>' +
      '</div>';
    }
    stripHtml += '</div>';

    html += '<div class="card">' +
      '<div class="card-header"><div><h2 class="card-title">ترتيب الحصة السوقية العالمية (9 شركات)</h2><p class="card-subtitle">تعمل جميع الشركات المنافسة بنفس محرك الفيزياء والمختبر والمراجعات</p></div></div>' +
      stripHtml +
      '<div class="rivals-board-list">' + boardHtml + '</div>' +
    '</div>';

    // 3. شريط تصفية هواتف المنافسين حسب الشريحة المستهدفة
    var segFilters = [
      { id: 'all', label: 'الكل (' + allRivalPhones.length + ')' },
      { id: 'budget', label: 'اقتصادي وقيمة' },
      { id: 'gamers', label: 'ألعاب' },
      { id: 'photographers', label: 'تصوير' },
      { id: 'luxury', label: 'فخامة' },
      { id: 'mainstream', label: 'استخدام يومي' }
    ];
    var fHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">كتالوج هواتف المنافسين النشطة الآن</h2><p class="card-subtitle">قارن أي هاتف منافس بهاتفك وجهاً لوجه لمعرفة نقاط التفوق والسعر المناسب</p></div></div><div class="sup-filter-row">';
    for (var f = 0; f < segFilters.length; f++) {
      fHtml += '<button type="button" class="sup-filter-btn' + (segFilter === segFilters[f].id ? ' active' : '') + '" data-rival-filter="' + segFilters[f].id + '">' + esc(segFilters[f].label) + '</button>';
    }
    fHtml += '</div></div>';
    html += fHtml;

    // 4. شبكة بطاقات هواتف المنافسين
    var phonesHtml = '<div class="rival-phones-grid">';
    var shownCount = 0;
    for (var k = 0; k < allRivalPhones.length; k++) {
      var ph = allRivalPhones[k];
      if (segFilter !== 'all' && ph.topSegmentId !== segFilter) continue;
      shownCount += 1;
      var ms = ph.metricsSummary || {};
      var tagsHtml = '';
      var tags = ph.tags || [];
      var tLim = Math.min(tags.length, 3);
      for (var t = 0; t < tLim; t++) {
        tagsHtml += '<span class="badge ' + (tags[t].type === 'positive' ? 'badge-success' : 'badge-warning') + '">' + esc(tags[t].code) + '</span>';
      }

      phonesHtml += '<div class="rival-phone-card">' +
        '<div class="rival-phone-top">' +
          '<div style="display:flex;gap:10px;align-items:center;min-width:0;">' +
            '<div class="market-phone-thumb">' + renderRivalPhoneSVG(ph) + '</div>' +
            '<div style="min-width:0;">' +
              '<div style="font-weight:800;font-size:0.95rem;">' + esc(ph.name) + '</div>' +
              '<div class="stat-hint">' + esc(ph.rivalName) + ' • أسبوع ' + ph.weeksOnSale + '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
                '<span class="badge badge-success" style="direction:ltr;">$' + ph.price + '</span>' +
                '<span class="badge badge-info">' + esc(PW.Market.getSegmentName(ph.topSegmentId)) + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="review-score-pill ' + scoreTone(ph.avgReviewScore) + '"><span>' + ph.avgReviewScore + '</span><small>/ 10</small></div>' +
        '</div>' +

        '<div class="rival-specs-grid">' +
          '<div class="compact-pill"><span class="compact-pill-label">المعالج</span><span class="compact-pill-val" style="font-size:0.69rem;white-space:normal;">' + esc(ms.socName || '—') + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">البطارية</span><span class="compact-pill-val">' + (ms.batteryMah || '—') + ' mAh</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">الشاشة اليومية</span><span class="compact-pill-val">' + (ms.sotDailyHours || '—') + ' س</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">الثبات • كاميرا</span><span class="compact-pill-val">' + (ms.stabilityPct || 0) + '% • ' + (ms.cameraScore || 0) + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">السلاسة • صوت</span><span class="compact-pill-val">' + (ms.uxScore || 0) + ' • ' + (ms.audioScore || 0) + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">مبيع الأسبوع</span><span class="compact-pill-val">' + (ph.lastWeekSold || 0).toLocaleString('en-US') + '</span></div>' +
        '</div>' +

        (tagsHtml ? '<div class="project-tags">' + tagsHtml + '</div>' : '') +

        '<button type="button" class="btn btn-primary btn-sm" data-action="open-rival-compare" data-id="' + ph.id + '">مقارنة وجهاً لوجه مع هاتفك</button>' +
      '</div>';
    }
    if (shownCount === 0) {
      phonesHtml += '<div class="card"><div class="stat-hint">لا يوجد هاتف منافس حالياً في هذه الشريحة.</div></div>';
    }
    phonesHtml += '</div>';

    return html + phonesHtml;
  }

  /* ---------------------------------------------------------
     جمع هواتف ومشاريع اللاعب المتاحة للمقارنة
     --------------------------------------------------------- */
  function getPlayerComparableOptions(st) {
    var options = [];
    var released = (st.catalog && st.catalog.releasedPhones) || [];
    for (var i = 0; i < released.length; i++) {
      var r = released[i];
      var rm = (r.launchSnapshot && r.launchSnapshot.metrics) || {};
      var rhw = (r.launchSnapshot && r.launchSnapshot.hardware) || {};
      options.push({
        key: 'rel:' + r.id,
        label: r.name + (r.status === 'on_sale' ? ' (بالسوق)' : ' (متوقف)'),
        name: r.name,
        price: r.currentPrice,
        avgReviewScore: r.avgReviewScore,
        svg: PW.PhonePreview ? PW.PhonePreview.renderSVG({ design: r.launchSnapshot.design, hardware: r.launchSnapshot.hardware, audio: r.launchSnapshot.audio }, rm, 'back', null) : '',
        specs: {
          socName: PW.Components.getSoC(rhw.socId).name,
          batteryMah: rm.batteryMah || rhw.batteryMah || 5000,
          sotDailyHours: rm.sotDailyHours || 0,
          stabilityPct: rm.stabilityPct || 0,
          cameraScore: rm.cameraScore || 0,
          uxScore: rm.uxScore || 0,
          audioScore: rm.audioScore || 0,
          rigidityScore: rm.rigidityScore || 0,
          weightG: rm.estTotalWeightG || 0,
          thicknessMm: (r.launchSnapshot.design && r.launchSnapshot.design.thicknessMm) || 0
        }
      });
    }

    var projects = (st.projects && st.projects.activeProjects) || [];
    for (var j = 0; j < projects.length; j++) {
      var p = projects[j];
      var pm = PW.Physics.evaluateFullPhone(p, st.company.specialtyId, st.clock.eraLevel);
      var recPrice = PW.Market.getRecommendedPrice(pm.totalBomCost, pm).balanced;
      options.push({
        key: 'prj:' + p.id,
        label: p.name + ' (مشروع قيد الهندسة)',
        name: p.name,
        price: recPrice,
        avgReviewScore: p.labReport ? Number((p.labReport.overallScore / 10).toFixed(1)) : Number(((pm.sustainedPerfScore + pm.cameraScore + pm.enduranceScore + pm.uxScore) / 40).toFixed(1)),
        svg: PW.PhonePreview ? PW.PhonePreview.renderSVG(p, pm, 'back', null) : '',
        specs: {
          socName: PW.Components.getSoC(PW.Physics.normalizeHardware(p.hardware).socId).name,
          batteryMah: pm.batteryMah,
          sotDailyHours: pm.sotDailyHours,
          stabilityPct: pm.stabilityPct,
          cameraScore: pm.cameraScore,
          uxScore: pm.uxScore,
          audioScore: pm.audioScore,
          rigidityScore: pm.rigidityScore,
          weightG: pm.estTotalWeightG,
          thicknessMm: p.design.thicknessMm
        }
      });
    }
    return options;
  }

  function findRivalPhoneById(st, rivalPhoneId) {
    if (!PW.Rivals) return null;
    var all = PW.Rivals.getAllActiveRivalPhones(st);
    for (var i = 0; i < all.length; i++) if (all[i].id === rivalPhoneId) return all[i];
    return all[0] || null;
  }

  function openCompareModal(rivalPhoneId) {
    var rt = PW.State.getRuntime();
    rt.rivalInspectId = rivalPhoneId;
    var opts = getPlayerComparableOptions(PW.State.getState());
    if (!rt.comparePlayerKey && opts.length > 0) rt.comparePlayerKey = opts[0].key;
    renderCompareModalBody();
    PW.UI.openModal('modal-rival-compare');
  }

  function renderCompareModalBody() {
    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var rPh = findRivalPhoneById(st, rt.rivalInspectId);
    if (!rPh) return;

    var opts = getPlayerComparableOptions(st);
    var chosen = null;
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].key === rt.comparePlayerKey) { chosen = opts[i]; break; }
    }
    if (!chosen && opts.length > 0) {
      chosen = opts[0];
      rt.comparePlayerKey = chosen.key;
    }

    document.getElementById('compare-modal-title').textContent = 'مقارنة مع «' + rPh.name + '» (' + rPh.rivalName + ')';

    var bodyHtml = '';
    if (!chosen) {
      bodyHtml = '<div class="flag-alert warn">ليس لديك هاتف مُطلق أو مشروع حالي بعد. إليك مواصفات ومراجعات «' + esc(rPh.name) + '»:</div>';
      var rMs = rPh.metricsSummary || {};
      bodyHtml += '<div class="compare-table" style="margin-top:8px;">' +
        '<div class="compare-row"><span class="compare-val">—</span><span class="compare-label">السعر</span><span class="compare-val">$' + rPh.price + '</span></div>' +
        '<div class="compare-row"><span class="compare-val">—</span><span class="compare-label">التقييم</span><span class="compare-val">' + rPh.avgReviewScore + '/10</span></div>' +
        '<div class="compare-row"><span class="compare-val">—</span><span class="compare-label">المعالج</span><span class="compare-val" style="font-size:0.7rem;">' + esc(rMs.socName || '—') + '</span></div>' +
        '<div class="compare-row"><span class="compare-val">—</span><span class="compare-label">البطارية</span><span class="compare-val">' + (rMs.batteryMah || '—') + ' mAh</span></div>' +
        '<div class="compare-row"><span class="compare-val">—</span><span class="compare-label">الثبات • كاميرا</span><span class="compare-val">' + (rMs.stabilityPct || 0) + '% • ' + (rMs.cameraScore || 0) + '</span></div>' +
      '</div>';
    } else {
      // شريط اختيار هاتف اللاعب للمقارنة
      if (opts.length > 1) {
        bodyHtml += '<div class="stat-hint" style="margin-bottom:4px;">اختر هاتفك أو مشروعك للمقارنة:</div><div class="compare-picker-row">';
        for (var o = 0; o < opts.length; o++) {
          bodyHtml += '<button type="button" class="compare-pick-btn' + (opts[o].key === chosen.key ? ' active' : '') + '" data-action="compare-pick-player" data-key="' + esc(opts[o].key) + '">' + esc(opts[o].label) + '</button>';
        }
        bodyHtml += '</div>';
      }

      bodyHtml += '<div class="compare-header-grid">' +
        '<div class="compare-head-box player-side">' +
          chosen.svg +
          '<strong style="font-size:0.86rem;">' + esc(chosen.name) + '</strong>' +
          '<span class="badge badge-accent">هاتفك • $' + chosen.price + '</span>' +
        '</div>' +
        '<div class="compare-head-box">' +
          renderRivalPhoneSVG(rPh) +
          '<strong style="font-size:0.86rem;">' + esc(rPh.name) + '</strong>' +
          '<span class="badge badge-info">' + esc(rPh.rivalName) + ' • $' + rPh.price + '</span>' +
        '</div>' +
      '</div>';

      var pWins = 0, rWins = 0;
      function cmpRow(label, pNum, rNum, pTxt, rTxt, lowerBetter) {
        var pCls = '', rCls = '';
        if (typeof pNum === 'number' && typeof rNum === 'number' && pNum !== rNum) {
          var playerWon = lowerBetter ? (pNum < rNum) : (pNum > rNum);
          if (playerWon) { pCls = ' win'; rCls = ' lose'; pWins += 1; }
          else { pCls = ' lose'; rCls = ' win'; rWins += 1; }
        }
        return '<div class="compare-row">' +
          '<span class="compare-val' + pCls + '">' + esc(pTxt) + '</span>' +
          '<span class="compare-label">' + esc(label) + '</span>' +
          '<span class="compare-val' + rCls + '">' + esc(rTxt) + '</span>' +
        '</div>';
      }

      var ps = chosen.specs;
      var rs = rPh.metricsSummary || {};
      bodyHtml += '<div class="compare-table">' +
        cmpRow('السعر (الأرخص أفضل)', chosen.price, rPh.price, '$' + chosen.price, '$' + rPh.price, true) +
        cmpRow('تقييم المراجعات', chosen.avgReviewScore, rPh.avgReviewScore, chosen.avgReviewScore + '/10', rPh.avgReviewScore + '/10', false) +
        '<div class="compare-row"><span class="compare-val" style="font-size:0.68rem;">' + esc(ps.socName) + '</span><span class="compare-label">المعالج</span><span class="compare-val" style="font-size:0.68rem;">' + esc(rs.socName || '—') + '</span></div>' +
        cmpRow('البطارية', ps.batteryMah, rs.batteryMah || 0, ps.batteryMah + 'mAh', (rs.batteryMah || 0) + 'mAh', false) +
        cmpRow('ساعات الشاشة اليومية', ps.sotDailyHours, rs.sotDailyHours || 0, ps.sotDailyHours + 'h', (rs.sotDailyHours || 0) + 'h', false) +
        cmpRow('الثبات الحراري', ps.stabilityPct, rs.stabilityPct || 0, ps.stabilityPct + '%', (rs.stabilityPct || 0) + '%', false) +
        cmpRow('جودة التصوير', ps.cameraScore, rs.cameraScore || 0, ps.cameraScore + '/100', (rs.cameraScore || 0) + '/100', false) +
        cmpRow('سلاسة النظام UX', ps.uxScore, rs.uxScore || 0, ps.uxScore + '/100', (rs.uxScore || 0) + '/100', false) +
        cmpRow('جودة الصوت', ps.audioScore, rs.audioScore || 0, ps.audioScore + '/100', (rs.audioScore || 0) + '/100', false) +
        cmpRow('الصلابة ضد الانحناء', ps.rigidityScore, rs.rigidityScore || 0, ps.rigidityScore + '/100', (rs.rigidityScore || 0) + '/100', false) +
        cmpRow('الوزن (الأخف أفضل)', ps.weightG, rs.weightG || 0, ps.weightG + 'g', (rs.weightG || 0) + 'g', true) +
        cmpRow('السمك (الأنحف أفضل)', ps.thicknessMm, rs.thicknessMm || 0, Number(ps.thicknessMm).toFixed(1) + 'mm', Number(rs.thicknessMm || 0).toFixed(1) + 'mm', true) +
      '</div>';

      var verdictTxt = pWins > rWins
        ? ('🏆 يتفوّق هاتفك «' + chosen.name + '» بنتيجة ' + pWins + ' مقابل ' + rWins + ' أمام «' + rPh.name + '»!')
        : (rWins > pWins
            ? ('⚠️ يتفوّق المنافس «' + rPh.name + '» بنتيجة ' + rWins + ' مقابل ' + pWins + ' — طوّر التبريد أو السعر أو R&D!')
            : ('⚖️ تعادل متوازن جداً (' + pWins + ' – ' + rWins + ')! السعر والتسويق سيحسمان المعركة.'));

      bodyHtml += '<div class="compare-verdict-box">' + esc(verdictTxt) + '</div>';
    }

    // مراجعات المنافس الأربعة للاطلاع
    if (Array.isArray(rPh.reviews) && rPh.reviews.length) {
      bodyHtml += '<div style="margin-top:8px;"><div class="stat-hint" style="margin-bottom:6px;">آراء القنوات التقنية في هاتف «' + esc(rPh.name) + '»:</div><div style="display:flex;flex-direction:column;gap:6px;">';
      for (var rv = 0; rv < rPh.reviews.length; rv++) {
        var item = rPh.reviews[rv];
        bodyHtml += '<div class="review-card"><div class="review-card-head"><strong>' + esc(item.channel) + '</strong><span class="badge ' + (item.score >= 7.8 ? 'badge-success' : (item.score >= 5.8 ? 'badge-warning' : 'badge-danger')) + '">' + item.score + '/10</span></div><div class="review-quote">«' + esc(item.text) + '»</div></div>';
      }
      bodyHtml += '</div></div>';
    }

    document.getElementById('compare-modal-body').innerHTML = bodyHtml;
  }

  PW.UIRivals = {
    buildRivalsHTML: buildRivalsHTML,
    openCompareModal: openCompareModal,
    renderCompareModalBody: renderCompareModalBody
  };
})(window.PW = window.PW || {});
