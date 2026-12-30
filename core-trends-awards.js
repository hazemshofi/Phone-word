/* =========================================================
   محرك المواسم والترندات وحروب الشرائح وحفل الجوائز السنوي (Batch 14A)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function ensureTrendsAwardsSlice(state) {
    if (!state.market) state.market = {};
    var mk = state.market;
    if (!mk.activeTrend && PW.TrendsAwardsData) {
      var firstT = PW.TrendsAwardsData.MARKET_TRENDS[0];
      mk.activeTrend = {
        id: firstT.id,
        startedQuarter: (state.clock && state.clock.quarter) || 1,
        startedYear: (state.clock && state.clock.year) || 2026
      };
    }
    if (!Array.isArray(mk.activeEvents)) mk.activeEvents = [];
    if (!Array.isArray(mk.awards)) mk.awards = [];
    if (!mk.segmentLeaders || typeof mk.segmentLeaders !== 'object') mk.segmentLeaders = {};
    if (mk.pendingAwardCeremonyId === undefined) mk.pendingAwardCeremonyId = null;
    return mk;
  }

  function getCurrentSeason(state) {
    var q = (state && state.clock && state.clock.quarter) || 1;
    return PW.TrendsAwardsData ? PW.TrendsAwardsData.getSeason(q) : { quarter: q, name: 'موسم عادي', globalMult: 1.0, segMults: {} };
  }

  function getActiveTrendDef(state) {
    if (!PW.TrendsAwardsData || !state) return null;
    var mk = ensureTrendsAwardsSlice(state);
    return PW.TrendsAwardsData.getTrend(mk.activeTrend && mk.activeTrend.id);
  }

  /* ---------------------------------------------------------
     حساب معامل الطلب الموسمي والترند والأحداث العالمية لكل شريحة
     --------------------------------------------------------- */
  function getSegmentDemandMultiplier(state, segmentId) {
    if (!PW.TrendsAwardsData || !state) return 1.0;
    var mk = ensureTrendsAwardsSlice(state);
    var season = getCurrentSeason(state);
    var trend = getActiveTrendDef(state);

    var mult = (season.globalMult || 1.0) * ((season.segMults && season.segMults[segmentId]) || 1.0);
    if (trend && trend.segMults && trend.segMults[segmentId]) {
      mult *= trend.segMults[segmentId];
    }

    var evts = mk.activeEvents || [];
    for (var i = 0; i < evts.length; i++) {
      var ev = evts[i];
      if ((ev.weeksLeft || 0) <= 0) continue;
      var def = PW.TrendsAwardsData.getGlobalEvent(ev.id);
      if (!def) continue;
      mult *= (def.globalMult || 1.0);
      if (def.segMults && def.segMults[segmentId]) mult *= def.segMults[segmentId];
    }

    return Number(clamp(mult, 0.72, 1.68).toFixed(2));
  }

  /* ---------------------------------------------------------
     حساب المكافآت الخاصة للهاتف (مطابقة وسوم الترند + فوز بجائزة سنوية + موجة الاستدامة)
     --------------------------------------------------------- */
  function getPhoneSeasonTrendBonus(state, phone) {
    if (!PW.TrendsAwardsData || !state || !phone) return 1.0;
    var mk = ensureTrendsAwardsSlice(state);
    var mult = 1.0;

    // 1. مكافأة/عقوبة مطابقة وسوم الترند الحالي
    var trend = getActiveTrendDef(state);
    var tags = (phone.launchSnapshot && phone.launchSnapshot.lab && phone.launchSnapshot.lab.tags) || [];
    if (trend && trend.tagBonuses && tags.length) {
      for (var i = 0; i < tags.length; i++) {
        var tb = trend.tagBonuses[tags[i].code];
        if (typeof tb === 'number') mult *= tb;
      }
    }

    // 2. مكافأة موجة طول عمر الأجهزة (التحديثات 5–7 سنوات)
    var updYears = (phone.launchSnapshot && phone.launchSnapshot.metrics && phone.launchSnapshot.metrics.updateYears) || 3;
    var evts = mk.activeEvents || [];
    for (var e = 0; e < evts.length; e++) {
      var def = PW.TrendsAwardsData.getGlobalEvent(evts[e].id);
      if (def && def.requiresUpdateYears && updYears >= def.requiresUpdateYears) {
        mult *= (def.updateYearsBonus || 1.12);
      }
    }

    // 3. مكافأة الفوز بجائزة سنوية (إذا فاز الهاتف بأي جائزة!)
    if (Array.isArray(phone.awardsWon) && phone.awardsWon.length > 0) {
      var bestBoost = 1.0;
      for (var a = 0; a < phone.awardsWon.length; a++) {
        var cat = PW.TrendsAwardsData.getAwardCategory(phone.awardsWon[a].categoryId);
        if (cat && cat.salesBoostMult > bestBoost) bestBoost = cat.salesBoostMult;
      }
      mult *= bestBoost;
    }

    return Number(clamp(mult, 0.78, 1.42).toFixed(2));
  }

  /* ---------------------------------------------------------
     حساب متصدّري الشرائح الخمس (حروب الشرائح السوقية: اللاعب ضد الـ 8 منافسين)
     --------------------------------------------------------- */
  function computeSegmentLeaders(state) {
    if (!PW.Market || !state) return {};
    var mk = ensureTrendsAwardsSlice(state);
    var segs = PW.Market.SEGMENTS;
    var leaders = {};

    var playerPhones = (state.catalog && state.catalog.releasedPhones) || [];
    var rivalPhones = PW.Rivals ? PW.Rivals.getAllActiveRivalPhones(state) : [];

    for (var s = 0; s < segs.length; s++) {
      var seg = segs[s];
      var best = null;

      // فحص هواتف اللاعب النشطة
      for (var p = 0; p < playerPhones.length; p++) {
        var pp = playerPhones[p];
        if (pp.status !== 'on_sale') continue;
        var pSc = (pp.segmentScores && pp.segmentScores[seg.id]) || 0;
        var power = pSc * 0.72 + (pp.avgReviewScore || 6) * 2.8;
        if (!best || power > best.power) {
          best = {
            segmentId: seg.id,
            segmentName: seg.name,
            isPlayer: true,
            companyName: (state.company && state.company.name) || 'شركتك',
            accentColor: (state.company && state.company.accentColor) || '#38bdf8',
            phoneName: pp.name,
            price: pp.currentPrice,
            segmentScore: pSc,
            avgScore: pp.avgReviewScore,
            power: Number(power.toFixed(1))
          };
        }
      }

      // فحص هواتف المنافسين النشطة
      for (var r = 0; r < rivalPhones.length; r++) {
        var rp = rivalPhones[r];
        var rSc = (rp.segmentScores && rp.segmentScores[seg.id]) || 0;
        var rPower = rSc * 0.72 + (rp.avgReviewScore || 6) * 2.8;
        var rDef = PW.RivalsData ? PW.RivalsData.getRival(rp.rivalId) : null;
        if (!best || rPower > best.power) {
          best = {
            segmentId: seg.id,
            segmentName: seg.name,
            isPlayer: false,
            companyName: rp.rivalName,
            accentColor: (rDef && rDef.accentColor) || '#94a3b8',
            phoneName: rp.name,
            price: rp.price,
            segmentScore: rSc,
            avgScore: rp.avgReviewScore,
            power: Number(rPower.toFixed(1))
          };
        }
      }

      if (best) leaders[seg.id] = best;
    }

    mk.segmentLeaders = leaders;
    return leaders;
  }

  /* ---------------------------------------------------------
     تحديث أسبوعي للأحداث العالمية وحروب الشرائح
     --------------------------------------------------------- */
  function processWeeklyTrendsAndEvents(state, dateText) {
    if (!PW.TrendsAwardsData) return { events: [] };
    var mk = ensureTrendsAwardsSlice(state);
    var logs = [];

    // 1. تقليص مدة الأحداث الجارية
    for (var i = mk.activeEvents.length - 1; i >= 0; i--) {
      mk.activeEvents[i].weeksLeft -= 1;
      if (mk.activeEvents[i].weeksLeft <= 0) {
        logs.push({ type: 'info', text: 'انتهت موجة «' + mk.activeEvents[i].title + '» وعاد السوق لإيقاعه الموسمي.' });
        mk.activeEvents.splice(i, 1);
      }
    }

    // 2. إطلاق حدث عالمي جديد (حدث واحد نشط كحد أقصى)
    if (mk.activeEvents.length === 0) {
      var c = state.clock;
      var chosen = null;

      // في الأسبوع 8 من الربع الرابع يظهر مهرجان التسوق العالمي تلقائياً
      if (c.quarter === 4 && c.week === 8) {
        chosen = PW.TrendsAwardsData.getGlobalEvent('evt_black_friday');
      } else if (c.totalDays >= 21 && Math.random() < 0.14) {
        var pool = PW.TrendsAwardsData.GLOBAL_EVENTS.filter(function (e) { return e.id !== 'evt_black_friday'; });
        chosen = pool[Math.floor(Math.random() * pool.length)];
      }

      if (chosen) {
        mk.activeEvents.push({
          id: chosen.id,
          title: chosen.title,
          severity: chosen.severity,
          desc: chosen.desc,
          totalWeeks: chosen.weeks,
          weeksLeft: chosen.weeks,
          startedDateText: dateText
        });
        logs.push({
          type: chosen.severity === 'warning' ? 'warning' : 'finance',
          text: 'حدث سوقي عالمي: ' + chosen.title + ' (لمدة ' + chosen.weeks + ' أسابيع).'
        });
      }
    }

    computeSegmentLeaders(state);
    return { events: logs };
  }

  /* ---------------------------------------------------------
     تبديل الترند السوقي مع بداية كل ربع سنة جديد
     --------------------------------------------------------- */
  function processQuarterlyTrendShift(state) {
    if (!PW.TrendsAwardsData) return { events: [] };
    var mk = ensureTrendsAwardsSlice(state);
    var list = PW.TrendsAwardsData.MARKET_TRENDS;
    var curId = mk.activeTrend && mk.activeTrend.id;
    var candidates = [];
    for (var i = 0; i < list.length; i++) if (list[i].id !== curId) candidates.push(list[i]);
    var next = candidates[Math.floor(Math.random() * candidates.length)] || list[0];

    mk.activeTrend = {
      id: next.id,
      startedQuarter: state.clock.quarter,
      startedYear: state.clock.year
    };

    var season = getCurrentSeason(state);
    return {
      events: [{
        type: 'info',
        text: 'دخول ' + season.name + ' • الترند الجديد بالسوق: ' + next.icon + ' «' + next.name + '»!'
      }],
      trend: next,
      season: season
    };
  }

  /* ---------------------------------------------------------
     حفل جوائز العام السنوي (6 فئات بين هواتف اللاعب والـ 8 منافسين!)
     --------------------------------------------------------- */
  function runAnnualAwardsCeremony(state, finishedYear, pushLedgerFn) {
    if (!PW.TrendsAwardsData) return null;
    var mk = ensureTrendsAwardsSlice(state);

    // تجميع كل الهواتف المرشحة (هواتف اللاعب + هواتف الشركات الـ 8)
    var candidates = [];

    var playerPhones = (state.catalog && state.catalog.releasedPhones) || [];
    for (var p = 0; p < playerPhones.length; p++) {
      var pp = playerPhones[p];
      var pm = (pp.launchSnapshot && pp.launchSnapshot.metrics) || {};
      var plab = (pp.launchSnapshot && pp.launchSnapshot.lab) || {};
      candidates.push({
        isPlayer: true,
        phoneRef: pp,
        phoneId: pp.id,
        phoneName: pp.name,
        companyName: (state.company && state.company.name) || 'شركتك',
        accentColor: (state.company && state.company.accentColor) || '#38bdf8',
        price: pp.currentPrice,
        avgScore: pp.avgReviewScore || 6.0,
        totalSold: pp.totalSold || 0,
        sustainedPerf: pm.sustainedPerfScore || 60,
        stabilityPct: pm.stabilityPct || 75,
        cameraScore: pm.cameraScore || 60,
        nightScore: (plab.optics && plab.optics.nightScore) || pm.cameraScore || 60,
        micScore: pm.micScore || 65,
        sotDaily: pm.sotDailyHours || 7,
        enduranceScore: pm.enduranceScore || 65,
        designAppeal: pm.designAppeal || 65,
        rigidityScore: pm.rigidityScore || 70,
        ergonomicsScore: pm.ergonomicsScore || 70,
        gamersSeg: (pp.segmentScores && pp.segmentScores.gamers) || 50,
        budgetSeg: (pp.segmentScores && pp.segmentScores.budget) || 50
      });
    }

    var rivalPhones = PW.Rivals ? PW.Rivals.getAllActiveRivalPhones(state) : [];
    for (var r = 0; r < rivalPhones.length; r++) {
      var rp = rivalPhones[r];
      var rms = rp.metricsSummary || {};
      var rDef = PW.RivalsData ? PW.RivalsData.getRival(rp.rivalId) : null;
      candidates.push({
        isPlayer: false,
        phoneRef: rp,
        phoneId: rp.id,
        phoneName: rp.name,
        companyName: rp.rivalName,
        accentColor: (rDef && rDef.accentColor) || '#94a3b8',
        price: rp.price,
        avgScore: rp.avgReviewScore || 6.5,
        totalSold: rp.totalSold || 0,
        sustainedPerf: Math.round((rp.labScore || 70) * 0.95),
        stabilityPct: rms.stabilityPct || 80,
        cameraScore: rms.cameraScore || 65,
        nightScore: rms.cameraScore || 65,
        micScore: 72,
        sotDaily: rms.sotDailyHours || 7.5,
        enduranceScore: clamp(Math.round((rms.sotDailyHours || 7.5) * 9.2), 30, 100),
        designAppeal: Math.round((rp.labScore || 72) * 0.98),
        rigidityScore: rms.rigidityScore || 74,
        ergonomicsScore: 74,
        gamersSeg: (rp.segmentScores && rp.segmentScores.gamers) || 50,
        budgetSeg: (rp.segmentScores && rp.segmentScores.budget) || 50
      });
    }

    if (!candidates.length) return null;

    function pickBest(scoreFn, filterFn) {
      var best = null, bestVal = -1;
      for (var i = 0; i < candidates.length; i++) {
        var c = candidates[i];
        if (filterFn && !filterFn(c)) continue;
        var v = scoreFn(c);
        if (v > bestVal) { bestVal = v; best = c; }
      }
      if (!best && filterFn) return pickBest(scoreFn, null);
      return best;
    }

    var winners = [];
    var playerWinsCount = 0;
    var totalPlayerCashPrize = 0;
    var totalPlayerTrustGain = 0;
    var cats = PW.TrendsAwardsData.AWARD_CATEGORIES;

    for (var ci = 0; ci < cats.length; ci++) {
      var cat = cats[ci];
      var win = null;

      if (cat.id === 'award_goty') {
        win = pickBest(function (c) { return c.avgScore * 11 + Math.min(20, c.totalSold / 600); });
      } else if (cat.id === 'award_gaming') {
        win = pickBest(function (c) { return c.stabilityPct * 0.45 + c.sustainedPerf * 0.35 + c.gamersSeg * 0.25 + c.avgScore * 2; });
      } else if (cat.id === 'award_camera') {
        win = pickBest(function (c) { return c.nightScore * 0.48 + c.cameraScore * 0.34 + c.micScore * 0.18 + c.avgScore * 2; });
      } else if (cat.id === 'award_value') {
        win = pickBest(
          function (c) { return c.budgetSeg * 0.55 + c.avgScore * 6 - (c.price / 40); },
          function (c) { return c.price <= 450; }
        );
      } else if (cat.id === 'award_battery') {
        win = pickBest(function (c) { return c.sotDaily * 9.5 + c.enduranceScore * 0.45; });
      } else if (cat.id === 'award_design') {
        win = pickBest(function (c) { return c.designAppeal * 0.45 + c.rigidityScore * 0.30 + c.ergonomicsScore * 0.25; });
      }

      if (!win) continue;

      if (win.isPlayer) {
        playerWinsCount += 1;
        totalPlayerCashPrize += cat.cashPrize;
        totalPlayerTrustGain += cat.trustBonus;
        if (win.phoneRef) {
          win.phoneRef.awardsWon = win.phoneRef.awardsWon || [];
          win.phoneRef.awardsWon.push({ year: finishedYear, categoryId: cat.id, title: cat.title, icon: cat.icon });
        }
      }

      winners.push({
        categoryId: cat.id,
        categoryTitle: cat.title,
        icon: cat.icon,
        isPlayer: win.isPlayer,
        companyName: win.companyName,
        accentColor: win.accentColor,
        phoneName: win.phoneName,
        price: win.price,
        avgScore: win.avgScore,
        cashPrize: cat.cashPrize
      });
    }

    if (totalPlayerCashPrize > 0) {
      state.finance.cash += totalPlayerCashPrize;
      if (typeof pushLedgerFn === 'function') {
        pushLedgerFn(totalPlayerCashPrize, 'award_prize', 'جوائز ورعايات حفل جوائز عالم الهواتف ' + finishedYear + ' (' + playerWinsCount + ' جوائز)');
      }
    }
    if (totalPlayerTrustGain > 0) {
      state.company.brandTrust = Math.min(100, (state.company.brandTrust || 20) + totalPlayerTrustGain);
    }

    var ceremony = {
      id: 'awd_' + finishedYear + '_' + Date.now().toString(36),
      year: finishedYear,
      winners: winners,
      playerWinsCount: playerWinsCount,
      totalPlayerCashPrize: totalPlayerCashPrize,
      totalPlayerTrustGain: totalPlayerTrustGain
    };

    mk.awards.unshift(ceremony);
    if (mk.awards.length > 20) mk.awards.length = 20;
    mk.pendingAwardCeremonyId = ceremony.id;

    return ceremony;
  }

  PW.TrendsAwards = {
    ensureTrendsAwardsSlice: ensureTrendsAwardsSlice,
    getCurrentSeason: getCurrentSeason,
    getActiveTrendDef: getActiveTrendDef,
    getSegmentDemandMultiplier: getSegmentDemandMultiplier,
    getPhoneSeasonTrendBonus: getPhoneSeasonTrendBonus,
    computeSegmentLeaders: computeSegmentLeaders,
    processWeeklyTrendsAndEvents: processWeeklyTrendsAndEvents,
    processQuarterlyTrendShift: processQuarterlyTrendShift,
    runAnnualAwardsCeremony: runAnnualAwardsCeremony
  };
})(window.PW = window.PW || {});
