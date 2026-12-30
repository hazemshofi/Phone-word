/* =========================================================
   واجهة السوق والمؤتمرات والأزمات والمورّدين وR&D والمنافسين والنظام البيئي (Batch 17B-2)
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

  function renderSparklineSVG(history) {
    if (!history || history.length < 2) {
      return '<div class="stat-hint" style="text-align:center;padding:10px 0;">شغّل الزمن من الأعلى (1x أو 4x) لبدء تدفق المبيعات الأسبوعية ورسم المنحنى.</div>';
    }
    var W = 300, H = 54, maxSold = 10;
    for (var i = 0; i < history.length; i++) if (history[i].sold > maxSold) maxSold = history[i].sold;
    var pts = [];
    for (var j = 0; j < history.length; j++) {
      var x = (8 + (j / (history.length - 1)) * (W - 16)).toFixed(1);
      var y = (H - 8 - (history[j].sold / maxSold) * (H - 16)).toFixed(1);
      pts.push(x + ',' + y);
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sparkline-svg" xmlns="http://www.w3.org/2000/svg">' +
      '<polyline fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(' ') + '"/>' +
      '</svg>';
  }

  function buildCrisisBannerHTML(crisis) {
    if (!crisis) return '';
    return '<div class="crisis-banner">' +
      '<div style="flex:1;min-width:200px;">' +
        '<div class="crisis-banner-title">⚠️ أزمة عاجلة: ' + esc(crisis.title) + '</div>' +
        '<div class="crisis-banner-sub">الهاتف المتأثر: <strong>' + esc(crisis.phoneName) + '</strong> • المبيعات متضررة بنسبة ' + Math.round((1 - (crisis.salesMultiplierWhileActive || 0.45)) * 100) + '% حتى تتخذ قراراً!</div>' +
      '</div>' +
      '<button type="button" class="btn btn-danger btn-sm" data-action="open-crisis-modal" data-id="' + crisis.id + '">إدارة الأزمة الآن</button>' +
    '</div>';
  }

  function renderMarket() {
    var root = document.getElementById('market-root');
    if (!root) return;

    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var subTab = rt.marketSubTab || 'catalog';
    var phones = st.catalog.releasedPhones || [];
    var activeCrises = (st.market && st.market.activeCrises) || [];
    var resolvedCrises = (st.market && st.market.resolvedCrises) || [];
    var activeContractsCount = (st.supplyChain && Array.isArray(st.supplyChain.activeContracts)) ? st.supplyChain.activeContracts.length : 0;
    var rdUnlocked = (st.rd && Array.isArray(st.rd.unlockedTechIds)) ? st.rd.unlockedTechIds.length : 0;
    var rdTotal = PW.RDData ? PW.RDData.TECHNOLOGIES.length : 12;
    var hasActiveRdOrSoc = Boolean((st.rd && st.rd.activeResearch) || (st.supplyChain && st.supplyChain.activeSoCProject));
    var rdActiveMark = hasActiveRdOrSoc ? ' ⏳' : '';
    var rivalsCount = (PW.RivalsData && PW.RivalsData.RIVALS) ? PW.RivalsData.RIVALS.length : 8;
    var seasonTag = 'Q' + ((st.clock && st.clock.quarter) || 1);
    var awardsCount = (st.market && Array.isArray(st.market.awards)) ? st.market.awards.length : 0;

    var ecoSummary = PW.Ecosystem ? PW.Ecosystem.getEcosystemSummary(st) : { activeCount: 0, phoneHaloPct: 0, coveredCategories: 0 };
    var ecoBusyMark = (st.company && st.company.activeEcoProject) ? ' ⏳' : '';

    var html = '';
    if (activeCrises.length > 0) {
      html += buildCrisisBannerHTML(activeCrises[0]);
    }

    // شريط الـ 6 تبويبات الفرعية داخل السوق (Batch 17B-2)
    html += '<div class="market-subtabs cols-6">' +
      '<button type="button" class="market-subtab-btn' + (subTab === 'catalog' ? ' active' : '') + '" data-market-tab="catalog"><span>السوق</span><span class="badge badge-info">' + phones.length + '</span></button>' +
      '<button type="button" class="market-subtab-btn' + (subTab === 'ecosystem' ? ' active' : '') + '" data-market-tab="ecosystem"><span>المنظومة' + ecoBusyMark + '</span><span class="badge badge-success">' + ecoSummary.coveredCategories + '/4</span></button>' +
      '<button type="button" class="market-subtab-btn' + (subTab === 'rivals' ? ' active' : '') + '" data-market-tab="rivals"><span>المنافسون</span><span class="badge badge-warning">' + rivalsCount + '</span></button>' +
      '<button type="button" class="market-subtab-btn' + (subTab === 'trends' ? ' active' : '') + '" data-market-tab="trends"><span>المواسم</span><span class="badge badge-accent">' + seasonTag + (awardsCount > 0 ? (' 🏆' + awardsCount) : '') + '</span></button>' +
      '<button type="button" class="market-subtab-btn' + (subTab === 'suppliers' ? ' active' : '') + '" data-market-tab="suppliers"><span>المورّدون</span><span class="badge badge-success">' + activeContractsCount + '</span></button>' +
      '<button type="button" class="market-subtab-btn' + (subTab === 'rd' ? ' active' : '') + '" data-market-tab="rd"><span>R&amp;D' + rdActiveMark + '</span><span class="badge badge-accent">' + rdUnlocked + '/' + rdTotal + '</span></button>' +
    '</div>';

    if (subTab === 'ecosystem' && PW.UIEcosystem) {
      root.innerHTML = html + PW.UIEcosystem.buildEcosystemHTML();
      return;
    }

    if (subTab === 'rivals' && PW.UIRivals) {
      root.innerHTML = html + PW.UIRivals.buildRivalsHTML();
      return;
    }

    if (subTab === 'trends' && PW.UITrendsAwards) {
      root.innerHTML = html + PW.UITrendsAwards.buildTrendsAwardsHTML();
      return;
    }

    if (subTab === 'suppliers' && PW.UISuppliers) {
      root.innerHTML = html + PW.UISuppliers.buildSuppliersHTML();
      return;
    }

    if (subTab === 'rd' && PW.UIRD) {
      root.innerHTML = html + PW.UIRD.buildRdHTML();
      return;
    }

    var activeCount = 0, totalUnits = 0, totalRev = 0, revSum = 0;
    for (var i = 0; i < phones.length; i++) {
      if (phones[i].status === 'on_sale') activeCount += 1;
      totalUnits += phones[i].totalSold || 0;
      totalRev += phones[i].totalRevenue || 0;
      revSum += phones[i].avgReviewScore || 0;
    }
    var avgRev = phones.length ? (revSum / phones.length).toFixed(1) + '/10' : '—';
    var myShare = (st.market && typeof st.market.playerMarketSharePct === 'number') ? st.market.playerMarketSharePct.toFixed(1) + '%' : '0%';
    var haloHint = ecoSummary.phoneHaloPct > 0 ? (' • هالة +' + ecoSummary.phoneHaloPct + '%') : '';

    var readyProjects = [];
    for (var p = 0; p < st.projects.activeProjects.length; p++) {
      var prj = st.projects.activeProjects[p];
      if (prj.stage === 'lab_certified' && prj.labReport && prj.labReport.canCertify) readyProjects.push(prj);
    }

    html += '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">هواتف بالأسواق</span><span class="stat-value">' + activeCount + ' / ' + phones.length + '</span><span class="stat-hint">الحصة: ' + myShare + haloHint + '</span></div>' +
      '<div class="stat-box"><span class="stat-label">إجمالي المبيعات</span><span class="stat-value ltr">' + totalUnits.toLocaleString('en-US') + '</span><span class="stat-hint">وحدة مباعة</span></div>' +
      '<div class="stat-box"><span class="stat-label">إيرادات الهواتف</span><span class="stat-value ltr" style="color:var(--success);">' + fmtMoney(totalRev) + '</span><span class="stat-hint">إجمالي الدخل</span></div>' +
      '<div class="stat-box"><span class="stat-label">متوسط المراجعات</span><span class="stat-value">' + avgRev + '</span><span class="stat-hint">ثقة الجمهور ' + st.company.brandTrust + '%</span></div>' +
    '</div>';

    if (readyProjects.length) {
      html += '<div class="card"><div class="card-header"><div><h2 class="card-title">هواتف جاهزة للتخطيط والمؤتمر الصحفي</h2><p class="card-subtitle">اجتازت مختبر الفيزياء — خطّط للتسريبات والمؤتمر والمراجعين قبل الإطلاق</p></div></div><div class="ready-launch-list">';
      for (var r = 0; r < readyProjects.length; r++) {
        var rp = readyProjects[r];
        var liveM = PW.Physics.evaluateFullPhone(rp, st.company.specialtyId, st.clock.eraLevel);
        var supTag = liveM.supplyCostDelta < 0 ? (' • وفر عقود -$' + Math.abs(liveM.supplyCostDelta)) : '';
        var rdTag = liveM.rdCostSavings > 0 ? (' • R&D -$' + liveM.rdCostSavings) : '';
        var customTag = liveM.isCustomSoC ? (' • ★ ' + liveM.customSoCName) : '';
        var ffTag = liveM.formFactor === 'fold' ? ' • Fold' : (liveM.formFactor === 'flip' ? ' • Flip' : '');
        html += '<div class="ready-launch-card">' +
          '<div>' +
            '<div style="font-weight:800;font-size:0.95rem;">' + esc(rp.name) + ' <span class="badge badge-success">المختبر ' + rp.labReport.overallScore + '/100</span></div>' +
            '<div class="stat-hint">تكلفة التصنيع (BOM): $' + liveM.totalBomCost + supTag + rdTag + esc(customTag) + ffTag + ' • الوزن: ' + liveM.estTotalWeightG + 'g</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-launch-modal" data-id="' + rp.id + '">تخطيط المؤتمر والإطلاق</button>' +
        '</div>';
      }
      html += '</div></div>';
    }

    if (!phones.length) {
      html += '<div class="card placeholder-box">' +
        '<div class="placeholder-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg></div>' +
        '<h2 class="card-title">لم تُطلق أي هاتف في السوق بعد</h2>' +
        '<p class="card-subtitle" style="max-width:440px;">استكشف <strong>النظام البيئي</strong> (ساعات وسماعات وشواحن)، صمّم <strong>معالجك الخاص</strong>، ونافس الشركات الـ 8!</p>' +
        '<div class="btn-row" style="justify-content:center;">' +
          '<button type="button" class="btn btn-primary btn-sm" data-route="projects">الذهاب إلى المشاريع</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-market-tab="ecosystem">🌿 النظام البيئي</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="go-custom-soc">★ معالجك الخاص</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-market-tab="rivals">المنافسون (8)</button>' +
        '</div>' +
      '</div>';
      root.innerHTML = html;
      return;
    }

    var clearRatio = PW.FinanceData ? PW.FinanceData.CLEARANCE_RECOVERY_RATIO : 0.72;

    for (var k = 0; k < phones.length; k++) {
      var ph = phones[k];
      var netProfit = ph.totalRevenue - ph.totalSpent;
      var profitPerUnit = ph.currentPrice - ph.bomCost;
      var otaCount = (ph.otaPatches && ph.otaPatches.length) || 0;
      var statusBadge = ph.status === 'retired'
        ? '<span class="badge badge-info">متوقف (بالمتحف)</span>'
        : (ph.inventory <= 0
            ? '<span class="badge badge-danger">نفد المخزون!</span>'
            : '<span class="badge badge-success">معروض للبيع • أسبوع ' + ph.weeksOnSale + '</span>');

      var otaBadge = otaCount > 0 ? '<span class="badge badge-accent">OTA ×' + otaCount + '</span>' : '';
      var crisisBadge = ph.activeCrisisId ? '<span class="badge badge-danger">أزمة نشطة!</span>' : '';
      var adBadge = (ph.activeAdCampaign && ph.activeAdCampaign.weeksLeft > 0)
        ? '<span class="badge badge-success">إعلان: ' + esc(PW.Market.getSegmentName(ph.activeAdCampaign.segmentId)) + ' (' + ph.activeAdCampaign.weeksLeft + 'أ)</span>'
        : '';

      var compBadge = '';
      if (ph.status === 'on_sale' && typeof ph.lastCompMult === 'number') {
        var cPct = Math.round((ph.lastCompMult - 1) * 100);
        if (cPct >= 3) compBadge = '<span class="badge badge-success">تفوق تنافسي +' + cPct + '%</span>';
        else if (cPct <= -3) compBadge = '<span class="badge badge-warning">ضغط منافسة ' + cPct + '%</span>';
      }

      var trendBadge = '';
      if (ph.status === 'on_sale' && typeof ph.lastTrendMult === 'number') {
        var trPct = Math.round((ph.lastTrendMult - 1) * 100);
        if (trPct >= 4) trendBadge = '<span class="badge badge-accent">مع الترند +' + trPct + '%</span>';
        else if (trPct <= -4) trendBadge = '<span class="badge badge-warning">عكس الترند ' + trPct + '%</span>';
      }

      var ecoHaloBadge = (ph.status === 'on_sale' && ecoSummary.phoneHaloPct > 0)
        ? '<span class="badge badge-success">🌿 هالة +' + ecoSummary.phoneHaloPct + '%</span>'
        : '';

      var foldBadge = ph.formFactor === 'fold'
        ? '<span class="badge badge-warning">كتابي Fold</span>'
        : (ph.formFactor === 'flip' ? '<span class="badge badge-warning">صدفي Flip</span>' : '');

      var customChipBadge = (ph.launchSnapshot && ph.launchSnapshot.metrics && ph.launchSnapshot.metrics.isCustomSoC)
        ? '<span class="badge badge-warning">★ ' + esc(ph.launchSnapshot.metrics.customSoCName || 'سيليكون خاص') + '</span>'
        : '';

      var awardsBadges = '';
      if (Array.isArray(ph.awardsWon) && ph.awardsWon.length > 0) {
        for (var aw = 0; aw < ph.awardsWon.length; aw++) {
          awardsBadges += '<span class="badge badge-warning">' + (ph.awardsWon[aw].icon || '🏆') + ' ' + esc(ph.awardsWon[aw].title) + ' (' + ph.awardsWon[aw].year + ')</span>';
        }
      }

      var osLabel = (ph.launchSnapshot && ph.launchSnapshot.metrics && ph.launchSnapshot.metrics.osName) || 'النظام';
      var mktLabel = ph.marketingSummary ? (' • ' + ph.marketingSummary) : '';

      var thumbSvg = PW.PhonePreview
        ? PW.PhonePreview.renderSVG({ formFactor: ph.formFactor || 'slab', foldable: ph.launchSnapshot.foldable, design: ph.launchSnapshot.design, hardware: ph.launchSnapshot.hardware, audio: ph.launchSnapshot.audio }, ph.launchSnapshot.metrics, 'back', null)
        : '';

      var boostedSeg = (ph.activeAdCampaign && ph.activeAdCampaign.segmentId) || (ph.weeksOnSale <= 8 ? ph.targetSegmentId : null);
      var segHtml = '';
      var segs = PW.Market.SEGMENTS;
      for (var sg = 0; sg < segs.length; sg++) {
        var segDef = segs[sg];
        var scVal = (ph.segmentScores && ph.segmentScores[segDef.id]) || 0;
        var isTop = ph.topSegmentId === segDef.id;
        var isBoosted = boostedSeg && boostedSeg === segDef.id;
        segHtml += '<div class="seg-pill' + (isTop ? ' top' : '') + (isBoosted ? ' ad-boosted' : '') + '">' +
          '<span>' + esc(segDef.name) + (isBoosted ? ' 📢' : '') + '</span>' +
          '<strong style="direction:ltr;text-align:right;">' + scVal + '/100</strong>' +
        '</div>';
      }

      var controlsHtml = '<div class="market-controls-bar">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="open-reviews-modal" data-id="' + ph.id + '">المراجعات (' + ph.reviews.length + ')</button>';

      if (ph.activeCrisisId) {
        controlsHtml += '<button type="button" class="btn btn-danger btn-sm" data-action="open-crisis-modal" data-id="' + ph.activeCrisisId + '">⚠️ حل الأزمة</button>';
      }

      if (ph.status === 'on_sale') {
        controlsHtml +=
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-ota-modal" data-id="' + ph.id + '">تحديثات OTA (' + otaCount + '/4)</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="open-ad-modal" data-id="' + ph.id + '">📢 حملة إعلانية</button>' +
          '<div class="inline-price-box">' +
            '<span style="font-size:0.74rem;color:var(--text-secondary);">$</span>' +
            '<input type="number" class="inline-price-input" id="price-input-' + ph.id + '" value="' + ph.currentPrice + '" min="50" max="3000" step="10">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="phone-set-price" data-id="' + ph.id + '">تحديث السعر</button>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="phone-restock" data-id="' + ph.id + '" data-units="500">+500 (' + fmtMoney(500 * ph.bomCost) + ')</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="phone-restock" data-id="' + ph.id + '" data-units="2000">+2000 (' + fmtMoney(2000 * ph.bomCost) + ')</button>';

        if (ph.inventory > 0) {
          var clearVal = Math.round(ph.inventory * ph.bomCost * clearRatio);
          controlsHtml += '<button type="button" class="btn btn-secondary btn-sm" data-action="phone-clearance" data-id="' + ph.id + '">تصفية (+' + fmtMoney(clearVal) + ')</button>';
        }
        controlsHtml += '<button type="button" class="btn btn-danger btn-sm" data-action="phone-discontinue" data-id="' + ph.id + '">إيقاف البيع</button>';
      }
      controlsHtml += '</div>';

      html += '<div class="market-phone-card' + (ph.status === 'retired' ? ' retired' : '') + (ph.activeCrisisId ? ' has-crisis' : '') + '">' +
        '<div class="market-phone-top">' +
          '<div style="display:flex;gap:10px;align-items:center;min-width:0;">' +
            '<div class="market-phone-thumb">' + thumbSvg + '</div>' +
            '<div style="min-width:0;">' +
              '<div style="font-weight:800;font-size:1rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' + esc(ph.name) + ' ' + foldBadge + ' ' + statusBadge + ' ' + customChipBadge + ' ' + ecoHaloBadge + ' ' + crisisBadge + ' ' + otaBadge + ' ' + adBadge + ' ' + compBadge + ' ' + trendBadge + '</div>' +
              (awardsBadges ? '<div class="project-tags" style="margin:4px 0;">' + awardsBadges + '</div>' : '') +
              '<div class="stat-hint">النظام: ' + esc(osLabel) + esc(mktLabel) + '</div>' +
              '<div class="stat-hint">السعر: $' + ph.currentPrice + ' • التكلفة: $' + ph.bomCost + ' • ربح الوحدة: ' + (profitPerUnit >= 0 ? '+$' : '-$') + Math.abs(profitPerUnit) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="review-score-pill ' + scoreTone(ph.avgReviewScore) + '"><span>' + ph.avgReviewScore + '</span><small>/ 10</small></div>' +
        '</div>' +

        '<div class="market-kpi-grid">' +
          '<div class="compact-pill"><span class="compact-pill-label">المخزون المتبقي</span><span class="compact-pill-val ' + (ph.inventory === 0 && ph.status === 'on_sale' ? 'bad' : '') + '">' + ph.inventory.toLocaleString('en-US') + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">مبيعات آخر أسبوع</span><span class="compact-pill-val">' + (ph.lastWeekSold || 0).toLocaleString('en-US') + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">إجمالي المباع</span><span class="compact-pill-val">' + ph.totalSold.toLocaleString('en-US') + '</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">صافي الربح/الخسارة</span><span class="compact-pill-val ' + (netProfit >= 0 ? 'good' : 'bad') + '">' + fmtMoney(netProfit) + '</span></div>' +
        '</div>' +

        '<div class="sparkline-box">' +
          '<div class="slider-top" style="margin-bottom:4px;"><span class="stat-hint">منحنى المبيعات الأسبوعية</span><span class="stat-hint">إجمالي الإيرادات: ' + fmtMoney(ph.totalRevenue) + '</span></div>' +
          renderSparklineSVG(ph.weeklyHistory) +
        '</div>' +

        '<div><div class="stat-hint" style="margin-bottom:5px;">جاذبية الهاتف لدى الشرائح الخمس (📢 = مستهدفة إعلانياً):</div><div class="seg-bars">' + segHtml + '</div></div>' +
        controlsHtml +
      '</div>';
    }

    if (resolvedCrises.length) {
      html += '<div class="card"><div class="card-header"><h2 class="card-title">سجل إدارة الأزمات السابقة</h2></div><div class="ledger-table">';
      var cLimit = Math.min(resolvedCrises.length, 6);
      for (var rc = 0; rc < cLimit; rc++) {
        var rci = resolvedCrises[rc];
        var tCls = rci.trustDelta >= 0 ? 'badge-success' : 'badge-danger';
        html += '<div class="ledger-row">' +
          '<div><div style="font-weight:700;">' + esc(rci.phoneName) + ': ' + esc(rci.title) + '</div>' +
          '<div class="stat-hint">' + esc(rci.choiceLabel) + ' • ' + esc(rci.resolvedDateText) + '</div></div>' +
          '<span class="badge ' + tCls + '">الثقة ' + (rci.trustDelta >= 0 ? '+' : '') + rci.trustDelta + '</span>' +
        '</div>';
      }
      html += '</div></div>';
    }

    root.innerHTML = html;
  }

  function openLaunchModal(projectId) {
    var prj = PW.State.findProject(projectId);
    if (!prj || !prj.labReport || !prj.labReport.canCertify) {
      PW.UI.showToast('يجب اجتياز مختبر الفيزياء واعتماد الشهادة أولاً!', 'warning');
      return;
    }
    var st = PW.State.getState();
    var metrics = PW.Physics.evaluateFullPhone(prj, st.company.specialtyId, st.clock.eraLevel);
    var rec = PW.Market.getRecommendedPrice(metrics.totalBomCost, metrics);

    var rt = PW.State.getRuntime();
    rt.launchProjectId = prj.id;
    rt.launchDraft = {
      price: rec.balanced,
      units: Math.max(500, Math.min(2000, Math.floor((st.finance.cash * 0.42) / Math.max(1, metrics.totalBomCost) / 100) * 100 || 500)),
      leakId: 'leak_renders',
      keynoteId: st.finance.cash > 90000 ? 'keynote_stream' : 'keynote_press',
      seedingId: 'seed_embargo',
      targetSegmentId: 'all'
    };

    renderLaunchModalBody();
    PW.UI.openModal('modal-launch');
  }

  function renderLaunchModalBody() {
    var rt = PW.State.getRuntime();
    var prj = PW.State.findProject(rt.launchProjectId);
    if (!prj || !PW.MarketingData || !PW.Marketing) return;

    var st = PW.State.getState();
    var metrics = PW.Physics.evaluateFullPhone(prj, st.company.specialtyId, st.clock.eraLevel);
    var rec = PW.Market.getRecommendedPrice(metrics.totalBomCost, metrics);
    var draft = rt.launchDraft;
    var plan = PW.Marketing.calculateLaunchPlan(draft, prj.labReport.overallScore);

    var snap = {
      formFactor: prj.formFactor || 'slab',
      design: prj.design,
      hardware: PW.Physics.normalizeHardware(prj.hardware),
      software: PW.Physics.normalizeSoftware(prj.software),
      audio: PW.Physics.normalizeAudio(prj.audio),
      metrics: metrics,
      lab: prj.labReport
    };
    var segPreview = PW.Market.evaluateSegments(snap, draft.price);

    var mfgCost = draft.units * metrics.totalBomCost;
    var totalCost = mfgCost + plan.totalCost;
    var canAfford = totalCost <= st.finance.cash;
    var unitMargin = draft.price - metrics.totalBomCost;
    var totalHypeShown = Math.min(100, plan.totalHype + (metrics.exclusiveHypeBonus || 0) + (metrics.customSoCHypeBonus || 0) + (metrics.isFoldable ? 8 : 0));

    document.getElementById('launch-modal-title').textContent = 'خطة مؤتمر وإطلاق «' + prj.name + '»';

    var priceInp = document.getElementById('input-launch-price');
    if (document.activeElement !== priceInp) priceInp.value = draft.price;
    document.getElementById('launch-rec-prices').innerHTML =
      '<button type="button" class="btn btn-secondary btn-sm" data-action="launch-set-price" data-val="' + rec.aggressive + '">هجومي $' + rec.aggressive + '</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="launch-set-price" data-val="' + rec.balanced + '">متوازن $' + rec.balanced + '</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="launch-set-price" data-val="' + rec.premium + '">فاخر $' + rec.premium + '</button>';

    var unitsPresets = [500, 1000, 2500, 5000];
    var uHtml = '';
    for (var u = 0; u < unitsPresets.length; u++) {
      var uVal = unitsPresets[u];
      uHtml += '<button type="button" class="btn btn-sm ' + (draft.units === uVal ? 'btn-primary' : 'btn-secondary') + '" data-action="launch-set-units" data-val="' + uVal + '">' + uVal.toLocaleString('en-US') + ' وحدة</button>';
    }
    document.getElementById('launch-units-grid').innerHTML = uHtml;

    var leakHtml = '', leaks = PW.MarketingData.LEAK_STRATEGIES;
    for (var l = 0; l < leaks.length; l++) {
      var lk = leaks[l];
      leakHtml += '<button type="button" class="part-btn' + (draft.leakId === lk.id ? ' selected' : '') + '" data-action="launch-set-leak" data-val="' + lk.id + '"><div class="part-title">' + esc(lk.name) + ' <span class="badge badge-info">' + fmtMoney(lk.cost) + '</span></div><div class="part-meta">حماس +' + lk.hypeAdd + '% • ' + esc(lk.desc) + '</div></button>';
    }
    document.getElementById('launch-leak-grid').innerHTML = leakHtml;

    var knHtml = '', keynotes = PW.MarketingData.KEYNOTE_EVENTS;
    for (var k = 0; k < keynotes.length; k++) {
      var kn = keynotes[k];
      knHtml += '<button type="button" class="part-btn' + (draft.keynoteId === kn.id ? ' selected' : '') + '" data-action="launch-set-keynote" data-val="' + kn.id + '"><div class="part-title">' + esc(kn.name) + ' <span class="badge badge-info">' + fmtMoney(kn.cost) + '</span></div><div class="part-meta">حماس +' + kn.hypeAdd + '% • ثقة +' + kn.trustDelta + ' • ' + esc(kn.desc) + '</div></button>';
    }
    document.getElementById('launch-keynote-grid').innerHTML = knHtml;

    var sdHtml = '', seeds = PW.MarketingData.REVIEWER_SEEDING;
    for (var s = 0; s < seeds.length; s++) {
      var sd = seeds[s];
      sdHtml += '<button type="button" class="part-btn' + (draft.seedingId === sd.id ? ' selected' : '') + '" data-action="launch-set-seeding" data-val="' + sd.id + '"><div class="part-title">' + esc(sd.name) + ' <span class="badge badge-info">' + fmtMoney(sd.cost) + '</span></div><div class="part-meta">' + esc(sd.desc) + '</div></button>';
    }
    document.getElementById('launch-seeding-grid').innerHTML = sdHtml;

    var tgHtml = '', targets = PW.MarketingData.TARGET_SEGMENTS;
    for (var t = 0; t < targets.length; t++) {
      var tg = targets[t];
      tgHtml += '<button type="button" class="part-btn' + (draft.targetSegmentId === tg.id ? ' selected' : '') + '" data-action="launch-set-target" data-val="' + tg.id + '"><div class="part-title">' + esc(tg.name) + ' <span class="badge badge-info">' + fmtMoney(tg.cost) + '</span></div><div class="part-meta">' + esc(tg.desc) + '</div></button>';
    }
    document.getElementById('launch-target-grid').innerHTML = tgHtml;

    var revModTxt = plan.reviewMod === 0 ? 'محايد (0)' : ((plan.reviewMod > 0 ? '+' : '') + plan.reviewMod + ' متوقع');
    var revModCol = plan.reviewMod > 0 ? 'var(--success)' : (plan.reviewMod < 0 ? 'var(--danger)' : 'var(--text-secondary)');
    var ecoHalo = PW.Ecosystem ? PW.Ecosystem.getEcosystemSummary(st).phoneHaloPct : 0;
    var supRow = '';
    if (metrics.supplyCostDelta !== 0 || metrics.exclusiveHypeBonus > 0 || metrics.rdCostSavings > 0 || metrics.customSoCHypeBonus > 0 || ecoHalo > 0) {
      var sParts = [];
      if (ecoHalo > 0) sParts.push('🌿 هالة منظومة +' + ecoHalo + '% مبيعات');
      if (metrics.isCustomSoC) sParts.push('★ سيليكون خاص +' + metrics.customSoCHypeBonus + '% حماس');
      if (metrics.supplyCostDelta < 0) sParts.push('وفر عقود -$' + Math.abs(metrics.supplyCostDelta) + '/وحدة');
      else if (metrics.supplyCostDelta > 0) sParts.push('تقلب سوق +$' + metrics.supplyCostDelta + '/وحدة');
      if (metrics.rdCostSavings > 0) sParts.push('مصانع R&D -$' + metrics.rdCostSavings + '/وحدة');
      if (metrics.exclusiveHypeBonus > 0) sParts.push('حصري +' + metrics.exclusiveHypeBonus + '% حماس');
      supRow = '<div class="launch-summary-row"><span>المزايا النشطة:</span><strong style="color:' + (metrics.supplyCostDelta <= 0 ? 'var(--success)' : 'var(--warning)') + ';">' + esc(sParts.join(' • ')) + '</strong></div>';
    }

    document.getElementById('launch-summary-box').innerHTML =
      '<div class="launch-summary-row"><span>ربح الوحدة / الشريحة الأقوى:</span><strong style="direction:ltr;">' + (unitMargin >= 0 ? '+$' : '-$') + Math.abs(unitMargin) + ' • ' + esc(PW.Market.getSegmentName(segPreview.topSegmentId)) + '</strong></div>' +
      supRow +
      '<div class="launch-summary-row"><span>حماس الإطلاق / أثر الشفافية:</span><strong style="color:' + revModCol + ';">' + totalHypeShown + '% حماس • ' + revModTxt + '</strong></div>' +
      '<div class="launch-summary-row"><span>تصنيع (' + draft.units.toLocaleString('en-US') + ' وحدة) + التسويق والمؤتمر:</span><strong style="direction:ltr;">' + fmtMoney(mfgCost) + ' + ' + fmtMoney(plan.totalCost) + '</strong></div>' +
      '<hr style="border:none;border-top:1px solid var(--border-subtle);width:100%;margin:2px 0;">' +
      '<div class="launch-summary-row"><span>الإجمالي المطلوب الآن (رصيدك ' + fmtMoney(st.finance.cash) + '):</span><strong style="direction:ltr;color:' + (canAfford ? 'var(--success)' : 'var(--danger)') + ';">' + fmtMoney(totalCost) + '</strong></div>';

    var confirmBtn = document.getElementById('btn-confirm-launch');
    confirmBtn.disabled = !canAfford;
    confirmBtn.textContent = canAfford ? 'بدء المؤتمر وإطلاق الهاتف رسمياً!' : 'السيولة غير كافية (قلّل الكمية أو الميزانية أو خذ قرضاً)';
  }

  function openAdModal(phoneId) {
    var ph = PW.State.findReleasedPhone(phoneId);
    if (!ph || ph.status !== 'on_sale') return;
    PW.State.getRuntime().adPhoneId = phoneId;
    renderAdModalBody();
    PW.UI.openModal('modal-ad-boost');
  }

  function renderAdModalBody() {
    var ph = PW.State.findReleasedPhone(PW.State.getRuntime().adPhoneId);
    if (!ph || !PW.MarketingData) return;
    var st = PW.State.getState();
    document.getElementById('ad-modal-title').textContent = 'حملة تنشيط إعلانية — «' + ph.name + '»';

    var html = (ph.activeAdCampaign && ph.activeAdCampaign.weeksLeft > 0)
      ? '<div class="flag-alert good" style="margin-bottom:8px;">حملة نشطة حالياً: ' + esc(ph.activeAdCampaign.name) + ' (متبقي ' + ph.activeAdCampaign.weeksLeft + ' أسابيع).</div>'
      : '<div class="stat-hint" style="margin-bottom:8px;">اختر شريحة مستهدفة لرفع جاذبيتها وحماس المبيعات لمدة 6 أسابيع. رصيدك: <strong>' + fmtMoney(st.finance.cash) + '</strong></div>';

    var ads = PW.MarketingData.POST_LAUNCH_ADS;
    for (var i = 0; i < ads.length; i++) {
      var ad = ads[i], canAfford = st.finance.cash >= ad.cost;
      html += '<div class="ota-patch-card">' +
        '<div class="review-card-head"><strong>' + esc(ad.name) + '</strong><span class="badge badge-info">' + fmtMoney(ad.cost) + '</span></div>' +
        '<div class="stat-hint">شريحة: ' + esc(PW.Market.getSegmentName(ad.segmentId)) + ' • تعزيز +' + ad.boostPct + '% • حماس +' + ad.hypeAdd + '%</div>' +
        '<div class="btn-row" style="margin-top:4px;"><button type="button" class="btn btn-primary btn-sm" data-action="launch-post-ad" data-phone-id="' + ph.id + '" data-ad-id="' + ad.id + '"' + (canAfford ? '' : ' disabled') + '>' + (canAfford ? 'إطلاق الحملة (' + fmtMoney(ad.cost) + ')' : 'السيولة غير كافية') + '</button></div>' +
      '</div>';
    }
    document.getElementById('ad-modal-body').innerHTML = html;
  }

  function openCrisisModal(crisisId) {
    var st = PW.State.getState();
    var list = (st.market && st.market.activeCrises) || [];
    var crisis = null;
    for (var i = 0; i < list.length; i++) if (!crisisId || list[i].id === crisisId) { crisis = list[i]; break; }
    if (!crisis) return;
    PW.State.getRuntime().activeCrisisModalId = crisis.id;
    renderCrisisModalBody(crisis);
    PW.UI.openModal('modal-crisis');
  }

  function renderCrisisModalBody(crisis) {
    if (!crisis || !PW.MarketingData || !PW.Marketing) return;
    var tpl = PW.MarketingData.getCrisisTemplate(crisis.code);
    if (!tpl) return;
    var st = PW.State.getState();
    document.getElementById('crisis-modal-title').textContent = '⚠️ ' + crisis.title;

    var headHtml = '<div class="flag-alert danger" style="margin-bottom:8px;"><strong>الهاتف المتأثر: ' + esc(crisis.phoneName) + '</strong> (' + esc(crisis.dateText) + ')<br>' + esc(crisis.summary) + '<br>رصيدك النقدي: <strong>' + fmtMoney(st.finance.cash) + '</strong> • الثقة: <strong>' + st.company.brandTrust + '%</strong></div>';
    var choicesHtml = '';
    for (var i = 0; i < tpl.choices.length; i++) {
      var ch = tpl.choices[i], cost = PW.Marketing.getChoiceCost(crisis, ch), canAfford = st.finance.cash >= cost;
      choicesHtml += '<div class="crisis-choice-card">' +
        '<div class="crisis-choice-head"><strong>' + esc(ch.label) + '</strong><span class="badge ' + (cost > 0 ? 'badge-warning' : 'badge-info') + '">' + (cost > 0 ? fmtMoney(cost) : 'مجاني $0') + '</span></div>' +
        '<div class="crisis-impact-row">' +
          '<span class="badge ' + (ch.trustDelta >= 0 ? 'badge-success' : 'badge-danger') + '">الثقة ' + (ch.trustDelta >= 0 ? '+' : '') + ch.trustDelta + '</span>' +
          (ch.reviewDelta !== 0 ? '<span class="badge ' + (ch.reviewDelta > 0 ? 'badge-success' : 'badge-danger') + '">المراجعات ' + (ch.reviewDelta > 0 ? '+' : '') + ch.reviewDelta + '</span>' : '') +
          (ch.removesTag ? '<span class="badge badge-accent">يزيل العيب نهائياً</span>' : '') +
        '</div>' +
        '<button type="button" class="btn ' + (ch.trustDelta >= 0 ? 'btn-primary' : 'btn-secondary') + ' btn-sm" style="margin-top:4px;" data-action="resolve-crisis" data-crisis-id="' + crisis.id + '" data-choice-id="' + ch.id + '"' + (canAfford ? '' : ' disabled') + '>' + (canAfford ? 'اعتماد هذا القرار الآن' : 'السيولة لا تكفي') + '</button>' +
      '</div>';
    }
    document.getElementById('crisis-modal-body').innerHTML = headHtml + choicesHtml;
  }

  function openOtaModal(phoneId) {
    var ph = PW.State.findReleasedPhone(phoneId);
    if (!ph || ph.status !== 'on_sale') return;
    PW.State.getRuntime().otaPhoneId = phoneId;
    renderOtaModalBody();
    PW.UI.openModal('modal-ota');
  }

  function renderOtaModalBody() {
    var ph = PW.State.findReleasedPhone(PW.State.getRuntime().otaPhoneId);
    if (!ph || !PW.Software) return;
    var st = PW.State.getState();
    var m = ph.launchSnapshot.metrics, lab = ph.launchSnapshot.lab;
    var appliedIds = {}, patchesDone = ph.otaPatches || [];
    for (var d = 0; d < patchesDone.length; d++) appliedIds[patchesDone[d].id] = patchesDone[d];
    document.getElementById('ota-modal-title').textContent = 'تحديثات هوائية OTA — «' + ph.name + '»';

    var statusHtml = '<div class="launch-summary-box" style="margin-bottom:10px;">' +
      '<div class="launch-summary-row"><span>تقييم المراجعات الحالي:</span><strong style="color:var(--accent);">' + ph.avgReviewScore + ' / 10</strong></div>' +
      '<div class="launch-summary-row"><span>سلاسة النظام / نسبة الأعطال:</span><strong style="direction:ltr;">UX ' + (m.uxScore || 75) + ' • Bugs ' + (m.bugRiskPct || 10) + '%</strong></div>' +
      '<div class="launch-summary-row"><span>البطارية / الثبات / التصوير الليلي:</span><strong style="direction:ltr;">' + m.sotDailyHours + 'h • ' + m.stabilityPct + '% • ' + lab.optics.nightScore + '/100</strong></div>' +
      '<div class="launch-summary-row"><span>رصيدك النقدي المتاح:</span><strong style="direction:ltr;color:var(--success);">' + fmtMoney(st.finance.cash) + '</strong></div>' +
    '</div>';

    var cardsHtml = '', list = PW.Software.OTA_PATCHES;
    for (var i = 0; i < list.length; i++) {
      var pt = list[i], doneInfo = appliedIds[pt.id], canAfford = st.finance.cash >= pt.cost;
      if (doneInfo) cardsHtml += '<div class="ota-patch-card applied"><div class="review-card-head"><strong>' + esc(pt.name) + '</strong><span class="badge badge-success">تم الإرسال ✓</span></div><div class="stat-hint">أُرسل في ' + esc(doneInfo.dateText) + ' • رفع التقييم من ' + doneInfo.oldScore + ' إلى ' + doneInfo.newScore + '/10</div></div>';
      else cardsHtml += '<div class="ota-patch-card"><div class="review-card-head"><strong>' + esc(pt.name) + '</strong><span class="badge badge-info">' + fmtMoney(pt.cost) + '</span></div><div class="lab-note">' + esc(pt.desc) + '</div><div class="btn-row" style="margin-top:4px;"><button type="button" class="btn btn-primary btn-sm" data-action="push-ota-patch" data-phone-id="' + ph.id + '" data-patch-id="' + pt.id + '"' + (canAfford ? '' : ' disabled') + '>' + (canAfford ? 'إرسال التحديث الهوائي (' + fmtMoney(pt.cost) + ')' : 'السيولة غير كافية') + '</button></div></div>';
    }
    document.getElementById('ota-modal-body').innerHTML = statusHtml + cardsHtml;
  }

  function openReviewsModal(phoneId) {
    var ph = PW.State.findReleasedPhone(phoneId);
    if (!ph) return;
    PW.State.getRuntime().reviewPhoneId = phoneId;
    document.getElementById('reviews-modal-title').textContent = 'مراجعات «' + ph.name + '» (' + ph.avgReviewScore + '/10)';
    var listHtml = '';
    for (var i = 0; i < ph.reviews.length; i++) {
      var rv = ph.reviews[i];
      listHtml += '<div class="review-card"><div class="review-card-head"><div><strong>' + esc(rv.channel) + '</strong> <span class="stat-hint">• ' + esc(rv.author) + '</span></div><span class="badge ' + (rv.score >= 7.8 ? 'badge-success' : (rv.score >= 5.8 ? 'badge-warning' : 'badge-danger')) + '">' + rv.score + ' / 10</span></div><div class="review-quote">«' + esc(rv.text) + '»</div></div>';
    }
    var tags = (ph.launchSnapshot && ph.launchSnapshot.lab && ph.launchSnapshot.lab.tags) || [];
    if (tags.length) {
      listHtml += '<div style="margin-top:4px;"><div class="stat-hint" style="margin-bottom:6px;">الوسوم التي رصدها المراجعون:</div><div class="project-tags">';
      for (var t = 0; t < tags.length; t++) listHtml += '<span class="badge ' + (tags[t].type === 'positive' ? 'badge-success' : 'badge-warning') + '">' + esc(tags[t].code) + '</span>';
      listHtml += '</div></div>';
    }
    document.getElementById('reviews-modal-body').innerHTML = listHtml;
    PW.UI.openModal('modal-reviews');
  }

  PW.UIMarket = {
    buildCrisisBannerHTML: buildCrisisBannerHTML,
    renderMarket: renderMarket,
    openLaunchModal: openLaunchModal,
    renderLaunchModalBody: renderLaunchModalBody,
    openAdModal: openAdModal,
    renderAdModalBody: renderAdModalBody,
    openCrisisModal: openCrisisModal,
    openOtaModal: openOtaModal,
    renderOtaModalBody: renderOtaModalBody,
    openReviewsModal: openReviewsModal
  };
})(window.PW = window.PW || {});
