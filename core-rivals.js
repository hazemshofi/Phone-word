/* =========================================================
   محرك الشركات الـ 8 المنافسة بالذكاء الاصطناعي (Batch 13A)
   تبني هواتفها وتختبرها وتُقيّمها بنفس محرك الفيزياء والمختبر والمراجعات
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function pickValidBackColor(idx) {
    var list = (PW.DesignParts && PW.DesignParts.BACK_COLORS) || [];
    if (!list.length) return 'glacier_blue';
    return list[Math.abs(idx) % list.length].id;
  }

  function pickValidFrameColor(idx) {
    var list = (PW.DesignParts && PW.DesignParts.FRAME_COLORS) || [];
    if (!list.length) return 'graphite';
    return list[Math.abs(idx) % list.length].id;
  }

  function buildRivalPhoneObject(rival, eraLevel, state, startWeeksAgo) {
    var def = PW.RivalsData.getRival(rival.id);
    if (!def) return null;

    var counter = (rival.modelCounter || 0) + 1;
    rival.modelCounter = counter;
    var useAlt = (counter % 2 === 0 && def.altArchetype);
    var arch = clone(useAlt ? def.altArchetype : def.archetype);

    // اختيار لون ظهر وإطار متوافقين مع الكتالوج الحالي
    arch.design.backColorId = pickValidBackColor(counter + def.name.length);
    arch.design.frameColorId = pickValidFrameColor(counter);

    // ترقية طفيفة مع تقدّم السنوات (eraLevel)
    if (eraLevel >= 1.30 && arch.hardware.batteryChemId === 'lipo_std') {
      arch.hardware.batteryChemId = 'lipo_hd';
    }
    if (eraLevel >= 1.45 && arch.hardware.batteryMah < 5800 && arch.design.thicknessMm >= 8.3) {
      arch.hardware.batteryMah = Math.min(6400, arch.hardware.batteryMah + 250);
    }

    var series = def.seriesNames[(counter - 1) % def.seriesNames.length] || def.name;
    var genNum = 10 + Math.floor((counter - 1) / def.seriesNames.length) + Math.max(0, Math.floor((eraLevel - 1.0) * 6));
    var phoneName = series + ' ' + genNum;

    var projectStub = {
      id: 'rvp_' + rival.id + '_' + counter,
      name: phoneName,
      _isRival: true, // يمنع تسرّب أبحاث R&D أو عقود اللاعب إلى المنافس
      design: arch.design,
      hardware: arch.hardware,
      software: arch.software,
      audio: arch.audio
    };

    // التحقق من امتلاء الغرفة المغلقة وضبط البطارية تلقائياً كما يفعل اللاعب!
    var metrics = PW.Physics.evaluateFullPhone(projectStub, def.specialtyId, eraLevel);
    if (metrics.isOvercrowded) {
      var safeMah = Math.floor((metrics.maxBatteryEstMah * 0.96) / 100) * 100;
      projectStub.hardware.batteryMah = clamp(safeMah, 3200, 7500);
      metrics = PW.Physics.evaluateFullPhone(projectStub, def.specialtyId, eraLevel);
    }
    if (metrics.hasBlockingConflict && projectStub.hardware.wirelessCharging && !metrics.wirelessSupported) {
      projectStub.hardware.wirelessCharging = false;
      metrics = PW.Physics.evaluateFullPhone(projectStub, def.specialtyId, eraLevel);
    }
    if (metrics.hasBlockingConflict && projectStub.hardware.ipRatingId === 'ip68') {
      projectStub.hardware.ipRatingId = 'ip54';
      metrics = PW.Physics.evaluateFullPhone(projectStub, def.specialtyId, eraLevel);
    }

    // تشغيل نفس مختبر الاختبارات ونفس المراجعين!
    var labReport = PW.LabTests.runAllTests(projectStub, def.specialtyId, eraLevel);
    var priceNoise = 0.94 + ((counter * 23) % 13) * 0.01;
    var rawPrice = Math.round((metrics.totalBomCost * def.pricingMult * priceNoise) / 10) * 10;
    var launchPrice = Math.max(metrics.totalBomCost + 35, rawPrice);

    var snapshot = {
      design: clone(projectStub.design),
      hardware: clone(PW.Physics.normalizeHardware(projectStub.hardware)),
      software: clone(PW.Physics.normalizeSoftware(projectStub.software)),
      audio: clone(PW.Physics.normalizeAudio(projectStub.audio)),
      metrics: clone(metrics),
      lab: clone(labReport)
    };

    var revBundle = PW.Market.generateReviews(phoneName, snapshot, launchPrice, 0);
    var weeksAge = Math.max(0, Number(startWeeksAgo) || 0);
    var estInitSold = weeksAge > 0 ? Math.round(weeksAge * 680 * def.baseWeeklyReach * (revBundle.avgScore / 7.5)) : 0;

    return {
      id: 'rvph_' + rival.id + '_' + counter,
      rivalId: rival.id,
      rivalName: def.name,
      name: phoneName,
      launchedDateText: 'سنة ' + state.clock.year + ' • ربع ' + state.clock.quarter,
      price: launchPrice,
      bomCost: metrics.totalBomCost,
      avgReviewScore: revBundle.avgScore,
      labScore: labReport.overallScore,
      segmentScores: revBundle.segments.scores,
      topSegmentId: revBundle.segments.topSegmentId,
      weeksOnSale: weeksAge,
      lastWeekSold: Math.round(estInitSold / Math.max(1, weeksAge)),
      totalSold: estInitSold,
      totalRevenue: estInitSold * launchPrice,
      reviews: revBundle.reviews,
      tags: (labReport.tags || []).map(function (t) { return { code: t.code, type: t.type }; }),
      design: snapshot.design,
      hardware: snapshot.hardware,
      audio: snapshot.audio,
      metricsSummary: {
        socName: PW.Components.getSoC(snapshot.hardware.socId).name,
        batteryMah: snapshot.hardware.batteryMah,
        sotDailyHours: metrics.sotDailyHours,
        stabilityPct: metrics.stabilityPct,
        cameraScore: metrics.cameraScore,
        uxScore: metrics.uxScore,
        audioScore: metrics.audioScore,
        rigidityScore: metrics.rigidityScore,
        weightG: metrics.estTotalWeightG,
        screenInches: metrics.screenInches,
        thicknessMm: snapshot.design.thicknessMm
      }
    };
  }

  function ensureRivals(state) {
    if (!state.market) state.market = {};
    if (!PW.RivalsData) return [];
    if (!Array.isArray(state.market.rivals)) state.market.rivals = [];

    var defs = PW.RivalsData.RIVALS;
    var existingById = Object.create(null);
    for (var i = 0; i < state.market.rivals.length; i++) {
      existingById[state.market.rivals[i].id] = state.market.rivals[i];
    }

    var era = (state.clock && state.clock.eraLevel) || 1.0;

    for (var j = 0; j < defs.length; j++) {
      var d = defs[j];
      var rv = existingById[d.id];
      if (!rv) {
        rv = {
          id: d.id,
          name: d.name,
          englishName: d.englishName,
          origin: d.origin,
          logoId: d.logoId,
          accentColor: d.accentColor,
          specialtyId: d.specialtyId,
          focusSegment: d.focusSegment,
          focusLabel: d.focusLabel,
          brandTrust: d.baseTrust,
          releaseCooldownWeeks: 4 + (j * 2),
          modelCounter: 0,
          activePhones: [],
          retiredCount: 0,
          lastWeekUnits: 0,
          totalSold: 0,
          totalRevenue: 0,
          marketSharePct: 0,
          avgScore: 7.0
        };
        // إطلاق هاتف افتتاحي حي لكل شركة منافسة بأعمار متفاوتة (2 إلى 9 أسابيع)
        var initialPhone = buildRivalPhoneObject(rv, era, state, 2 + (j % 8));
        if (initialPhone) {
          rv.activePhones.push(initialPhone);
          rv.totalSold += initialPhone.totalSold;
          rv.totalRevenue += initialPhone.totalRevenue;
          rv.lastWeekUnits = initialPhone.lastWeekSold;
          rv.avgScore = initialPhone.avgReviewScore;
        }
        state.market.rivals.push(rv);
      } else {
        if (!Array.isArray(rv.activePhones)) rv.activePhones = [];
        if (rv.activePhones.length === 0) {
          var seedPh = buildRivalPhoneObject(rv, era, state, 3);
          if (seedPh) rv.activePhones.push(seedPh);
        }
      }
    }

    recalculateMarketShares(state);
    return state.market.rivals;
  }

  /* ---------------------------------------------------------
     معامل المنافسة العادل على مبيعات اللاعب (بين 0.78 و 1.26)
     --------------------------------------------------------- */
  function getCompetitiveMultiplier(state, playerPhone, segEval) {
    var rivals = (state.market && state.market.rivals) || [];
    if (!rivals.length || !playerPhone) return 1.0;

    var topSeg = segEval.topSegmentId || 'mainstream';
    var playerSegScore = (segEval.scores && segEval.scores[topSeg]) || 50;
    var bestRivalSegScore = 0;

    for (var i = 0; i < rivals.length; i++) {
      var phones = rivals[i].activePhones || [];
      for (var p = 0; p < phones.length; p++) {
        var rPh = phones[p];
        var sc = (rPh.segmentScores && rPh.segmentScores[topSeg]) || 0;
        if (sc > bestRivalSegScore) bestRivalSegScore = sc;
      }
    }

    if (bestRivalSegScore <= 0) return 1.0;
    var diff = playerSegScore - bestRivalSegScore;
    // إذا تفوّق هاتفك على أفضل منافس في الشريحة تكسب دفعة مبيعات، وإذا تأخر كثيراً تشعر بالمنافسة
    return Number(clamp(1.0 + diff * 0.008, 0.78, 1.26).toFixed(2));
  }

  function recalculateMarketShares(state) {
    var rivals = (state.market && state.market.rivals) || [];
    var playerPhones = (state.catalog && state.catalog.releasedPhones) || [];
    var playerWeekly = 0;
    for (var p = 0; p < playerPhones.length; p++) {
      if (playerPhones[p].status === 'on_sale') playerWeekly += playerPhones[p].lastWeekSold || 0;
    }

    var totalWeeklyAll = playerWeekly;
    for (var i = 0; i < rivals.length; i++) {
      totalWeeklyAll += Math.max(0, rivals[i].lastWeekUnits || 0);
    }

    if (totalWeeklyAll <= 0) {
      for (var k = 0; k < rivals.length; k++) rivals[k].marketSharePct = Number((100 / Math.max(1, rivals.length)).toFixed(1));
      if (state.market) state.market.playerMarketSharePct = 0;
      return;
    }

    for (var r = 0; r < rivals.length; r++) {
      rivals[r].marketSharePct = Number((((rivals[r].lastWeekUnits || 0) / totalWeeklyAll) * 100).toFixed(1));
    }
    state.market.playerMarketSharePct = Number(((playerWeekly / totalWeeklyAll) * 100).toFixed(1));
  }

  /* ---------------------------------------------------------
     محاكاة أسبوعية للشركات الـ 8 المنافسة
     --------------------------------------------------------- */
  function processWeeklyRivals(state, dateText) {
    if (!PW.RivalsData) return { events: [], launched: [] };
    var rivals = ensureRivals(state);
    var era = (state.clock && state.clock.eraLevel) || 1.0;
    var events = [];
    var launched = [];

    for (var i = 0; i < rivals.length; i++) {
      var rv = rivals[i];
      var def = PW.RivalsData.getRival(rv.id);
      if (!def) continue;

      rv.releaseCooldownWeeks = (rv.releaseCooldownWeeks || 10) - 1;

      // إطلاق هاتف منافس جديد عند انتهاء فترة التحضير
      if (rv.releaseCooldownWeeks <= 0) {
        var newPh = buildRivalPhoneObject(rv, era, state, 0);
        if (newPh) {
          newPh.launchedDateText = dateText;
          rv.activePhones.unshift(newPh);
          // احتفاظ المنافس بآخر هاتفين نشطين فقط ليبقى السوق منظماً وخفيفاً
          while (rv.activePhones.length > 2) {
            rv.activePhones.pop();
            rv.retiredCount = (rv.retiredCount || 0) + 1;
          }
          launched.push(newPh);
          events.push({
            type: 'info',
            text: 'إطلاق منافس: شركة «' + rv.name + '» طرحت هاتف «' + newPh.name + '» بسعر $' + newPh.price + ' وتقييم ' + newPh.avgReviewScore + '/10!'
          });
        }
        rv.releaseCooldownWeeks = def.releaseEveryWeeks + (i % 4);
      }

      // محاكاة مبيعات هواتف المنافس الأسبوعية
      var weekUnitsSum = 0;
      var scoreSum = 0;
      var brandFactor = 0.65 + (clamp(rv.brandTrust || 60, 20, 100) / 100) * 0.95;

      for (var p = rv.activePhones.length - 1; p >= 0; p--) {
        var ph = rv.activePhones[p];
        ph.weeksOnSale = (ph.weeksOnSale || 0) + 1;

        var topSc = (ph.segmentScores && ph.segmentScores[ph.topSegmentId]) || 65;
        var revNorm = (ph.avgReviewScore || 6.8) / 10;
        var decay = ph.weeksOnSale <= 10 ? 1.0 : Math.exp(-0.075 * (ph.weeksOnSale - 10));
        var jitter = 0.88 + ((ph.weeksOnSale * 29 + i * 17) % 25) * 0.01;

        var sold = Math.max(40, Math.round(780 * def.baseWeeklyReach * brandFactor * (topSc / 80) * (0.6 + revNorm * 0.7) * decay * jitter));
        var rev = sold * ph.price;

        ph.lastWeekSold = sold;
        ph.totalSold = (ph.totalSold || 0) + sold;
        ph.totalRevenue = (ph.totalRevenue || 0) + rev;

        weekUnitsSum += sold;
        scoreSum += ph.avgReviewScore || 6.5;

        rv.totalSold = (rv.totalSold || 0) + sold;
        rv.totalRevenue = (rv.totalRevenue || 0) + rev;

        // تقاعد الهاتف القديم جداً إذا كان هناك هاتف أحدث
        if (ph.weeksOnSale > 28 && rv.activePhones.length > 1) {
          rv.activePhones.splice(p, 1);
          rv.retiredCount = (rv.retiredCount || 0) + 1;
        }
      }

      rv.lastWeekUnits = weekUnitsSum;
      if (rv.activePhones.length > 0) {
        rv.avgScore = Number((scoreSum / rv.activePhones.length).toFixed(1));
      }
      // تحرّك بطيء وواقعي لسمعة المنافس
      if (rv.avgScore >= 8.2 && state.clock.week % 6 === 0) rv.brandTrust = Math.min(98, rv.brandTrust + 1);
      else if (rv.avgScore < 5.6 && state.clock.week % 6 === 0) rv.brandTrust = Math.max(25, rv.brandTrust - 1);
    }

    recalculateMarketShares(state);
    return { events: events, launched: launched };
  }

  function getMarketShareLeaderboard(state) {
    var rivals = ensureRivals(state);
    var playerPhones = (state.catalog && state.catalog.releasedPhones) || [];
    var pActive = 0, pWeekly = 0, pTotalSold = 0, pRev = 0, pRevScoreSum = 0;
    var bestPlayerPhone = null;

    for (var p = 0; p < playerPhones.length; p++) {
      var pp = playerPhones[p];
      pTotalSold += pp.totalSold || 0;
      pRev += pp.totalRevenue || 0;
      pRevScoreSum += pp.avgReviewScore || 0;
      if (pp.status === 'on_sale') {
        pActive += 1;
        pWeekly += pp.lastWeekSold || 0;
        if (!bestPlayerPhone || (pp.avgReviewScore || 0) > (bestPlayerPhone.avgReviewScore || 0)) {
          bestPlayerPhone = pp;
        }
      }
    }

    var rows = [{
      id: 'player',
      isPlayer: true,
      name: (state.company && state.company.name) || 'شركتك',
      englishName: 'Your Company',
      accentColor: (state.company && state.company.accentColor) || '#38bdf8',
      logoId: (state.company && state.company.logoId) || 'chip',
      focusLabel: 'شركتك أنت',
      brandTrust: (state.company && state.company.brandTrust) || 20,
      activePhonesCount: pActive,
      lastWeekUnits: pWeekly,
      totalSold: pTotalSold,
      totalRevenue: pRev,
      marketSharePct: (state.market && state.market.playerMarketSharePct) || 0,
      avgScore: playerPhones.length ? Number((pRevScoreSum / playerPhones.length).toFixed(1)) : 0,
      topPhone: bestPlayerPhone ? { name: bestPlayerPhone.name, price: bestPlayerPhone.currentPrice, score: bestPlayerPhone.avgReviewScore } : null
    }];

    for (var i = 0; i < rivals.length; i++) {
      var rv = rivals[i];
      var bestRPh = null;
      for (var j = 0; j < rv.activePhones.length; j++) {
        var rp = rv.activePhones[j];
        if (!bestRPh || rp.avgReviewScore > bestRPh.avgReviewScore) bestRPh = rp;
      }
      rows.push({
        id: rv.id,
        isPlayer: false,
        name: rv.name,
        englishName: rv.englishName,
        accentColor: rv.accentColor,
        logoId: rv.logoId,
        focusLabel: rv.focusLabel,
        brandTrust: rv.brandTrust,
        activePhonesCount: rv.activePhones.length,
        lastWeekUnits: rv.lastWeekUnits || 0,
        totalSold: rv.totalSold || 0,
        totalRevenue: rv.totalRevenue || 0,
        marketSharePct: rv.marketSharePct || 0,
        avgScore: rv.avgScore || 0,
        topPhone: bestRPh ? { name: bestRPh.name, price: bestRPh.price, score: bestRPh.avgReviewScore } : null
      });
    }

    rows.sort(function (a, b) {
      if (b.marketSharePct !== a.marketSharePct) return b.marketSharePct - a.marketSharePct;
      return b.totalSold - a.totalSold;
    });
    return rows;
  }

  function getAllActiveRivalPhones(state) {
    var rivals = ensureRivals(state);
    var out = [];
    for (var i = 0; i < rivals.length; i++) {
      var rv = rivals[i];
      for (var p = 0; p < rv.activePhones.length; p++) {
        out.push(rv.activePhones[p]);
      }
    }
    out.sort(function (a, b) { return b.avgReviewScore - a.avgReviewScore; });
    return out;
  }

  PW.Rivals = {
    ensureRivals: ensureRivals,
    getCompetitiveMultiplier: getCompetitiveMultiplier,
    recalculateMarketShares: recalculateMarketShares,
    processWeeklyRivals: processWeeklyRivals,
    getMarketShareLeaderboard: getMarketShareLeaderboard,
    getAllActiveRivalPhones: getAllActiveRivalPhones
  };
})(window.PW = window.PW || {});
