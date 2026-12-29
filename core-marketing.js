/* =========================================================
   محرك التسويق والمؤتمرات وإدارة الأزمات (Batch 10A)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function hasTag(tags, code) {
    if (!Array.isArray(tags)) return false;
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].code === code) return true;
    }
    return false;
  }

  /* ---------------------------------------------------------
     حساب خطة الإطلاق التسويقية الكاملة (تسريبات + مؤتمر + مراجعين + استهداف)
     يدعم التوافق الكامل مع marketingId القديم للدفعة 5
     --------------------------------------------------------- */
  function calculateLaunchPlan(planInput, labScore) {
    planInput = planInput || {};
    var score = Number(labScore) || 70;

    // توافق خلفي إذا استُدعي الإطلاق عبر marketingId القديم فقط (قبل 10B)
    if (!planInput.keynoteId && planInput.marketingId) {
      var legacyMap = {
        none:   { leakId: 'leak_none',      keynoteId: 'keynote_press',  seedingId: 'seed_none',    targetSegmentId: 'all' },
        social: { leakId: 'leak_renders',   keynoteId: 'keynote_stream', seedingId: 'seed_embargo', targetSegmentId: 'all' },
        event:  { leakId: 'leak_specs',     keynoteId: 'keynote_hall',   seedingId: 'seed_embargo', targetSegmentId: 'all' },
        global: { leakId: 'leak_prototype', keynoteId: 'keynote_arena',  seedingId: 'seed_open',    targetSegmentId: 'all' }
      };
      var mapped = legacyMap[planInput.marketingId] || legacyMap.social;
      planInput = {
        leakId: mapped.leakId,
        keynoteId: mapped.keynoteId,
        seedingId: mapped.seedingId,
        targetSegmentId: planInput.targetSegmentId || mapped.targetSegmentId
      };
    }

    var leak = PW.MarketingData.getLeak(planInput.leakId || 'leak_none');
    var keynote = PW.MarketingData.getKeynote(planInput.keynoteId || 'keynote_press');
    var seeding = PW.MarketingData.getSeeding(planInput.seedingId || 'seed_none');
    var target = PW.MarketingData.getTargetSegment(planInput.targetSegmentId || 'all');

    var totalCost = leak.cost + keynote.cost + seeding.cost + target.cost;
    var totalHype = clamp(12 + leak.hypeAdd + keynote.hypeAdd + seeding.hypeAdd, 12, 100);
    var trustDelta = leak.trustDelta + keynote.trustDelta + seeding.trustDelta;

    // تأثير الشفافية والتسريبات على تقييم المراجعين: الهاتف القوي يكافأ، الضعيف يُحرج!
    var isGoodPhone = score >= 74;
    var reviewMod = isGoodPhone ? seeding.reviewModGood : (seeding.reviewModBad - leak.expectationPenalty);

    return {
      leak: leak,
      keynote: keynote,
      seeding: seeding,
      target: target,
      totalCost: totalCost,
      totalHype: totalHype,
      trustDelta: trustDelta,
      reviewMod: Number(reviewMod.toFixed(2)),
      targetSegmentId: target.id,
      targetBoostPct: target.boostPct,
      summaryLabel: keynote.name + (leak.id !== 'leak_none' ? ' + ' + leak.name : '')
    };
  }

  /* ---------------------------------------------------------
     فحص الأزمات الأسبوعي للهواتف المعروضة في السوق
     --------------------------------------------------------- */
  function checkWeeklyCrises(state, dateText) {
    if (!PW.MarketingData || !state.market) return [];
    if (!Array.isArray(state.market.activeCrises)) state.market.activeCrises = [];
    if (!Array.isArray(state.market.resolvedCrises)) state.market.resolvedCrises = [];

    // أزمة نشطة واحدة في كل وقت حتى تكون مركّزة وممتعة
    if (state.market.activeCrises.length > 0) return [];

    var phones = (state.catalog && state.catalog.releasedPhones) || [];
    var spawned = [];

    for (var i = 0; i < phones.length; i++) {
      var ph = phones[i];
      if (ph.status !== 'on_sale') continue;
      if ((ph.weeksOnSale || 0) < 2 || (ph.totalSold || 0) < 80) continue;

      ph.triggeredCrises = ph.triggeredCrises || [];
      var tags = (ph.launchSnapshot && ph.launchSnapshot.lab && ph.launchSnapshot.lab.tags) || [];
      var hw = (ph.launchSnapshot && ph.launchSnapshot.hardware) || {};
      var chg = PW.Components ? PW.Components.getCharging(hw.chargingId) : { watts: 33 };

      var candidateCode = null;
      var chance = 0;

      if (hasTag(tags, 'BEND_SNAP') && ph.triggeredCrises.indexOf('bend_scandal') === -1) {
        candidateCode = 'bend_scandal';
        chance = 0.42;
      } else if (hasTag(tags, 'THROTTLE_OVEN') && ph.triggeredCrises.indexOf('overheat_scandal') === -1) {
        candidateCode = 'overheat_scandal';
        chance = 0.36;
      } else if (hasTag(tags, 'BUGGY_LAUNCH') && ph.triggeredCrises.indexOf('bug_uprising') === -1) {
        candidateCode = 'bug_uprising';
        chance = 0.38;
      } else if (hasTag(tags, 'BLOATWARE_DRAG') && ph.triggeredCrises.indexOf('ad_backlash') === -1) {
        candidateCode = 'ad_backlash';
        chance = 0.28;
      } else if (chg.watts >= 100 && ph.weeksOnSale >= 4 && ph.triggeredCrises.indexOf('battery_batch_recall') === -1) {
        candidateCode = 'battery_batch_recall';
        chance = 0.08;
      }

      if (!candidateCode) continue;

      // عشوائية مستقرة ومتوازنة
      var roll = Math.random();
      if (roll <= chance) {
        var tpl = PW.MarketingData.getCrisisTemplate(candidateCode);
        if (!tpl) continue;

        var rand = Math.floor(Math.random() * 99999).toString(36);
        var crisis = {
          id: 'cr_' + Date.now().toString(36) + '_' + rand,
          code: tpl.code,
          phoneId: ph.id,
          phoneName: ph.name,
          title: tpl.title,
          severity: tpl.severity,
          summary: tpl.summary,
          dateText: dateText,
          salesMultiplierWhileActive: tpl.salesMultiplierWhileActive,
          unitsSoldAtTrigger: ph.totalSold || 0
        };

        ph.triggeredCrises.push(tpl.code);
        ph.activeCrisisId = crisis.id;
        ph.crisisSalesMultiplier = tpl.salesMultiplierWhileActive;
        state.market.activeCrises.unshift(crisis);
        spawned.push(crisis);
        break; // أزمة واحدة فقط في المرة
      }
    }

    return spawned;
  }

  function getChoiceCost(crisis, choice) {
    var sold = (crisis && crisis.unitsSoldAtTrigger) || 0;
    return Math.round((choice.costFixed || 0) + Math.min(35000, sold * (choice.costPerSold || 0)));
  }

  function resolveCrisis(state, crisisId, choiceId, pushLedgerFn, dateText) {
    var list = (state.market && state.market.activeCrises) || [];
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === crisisId) { idx = i; break; }
    }
    if (idx === -1) return { ok: false, reason: 'الأزمة غير موجودة أو تم حلّها بالفعل.' };

    var crisis = list[idx];
    var tpl = PW.MarketingData.getCrisisTemplate(crisis.code);
    if (!tpl) return { ok: false, reason: 'بيانات الأزمة غير صالحة.' };

    var choice = null;
    for (var c = 0; c < tpl.choices.length; c++) {
      if (tpl.choices[c].id === choiceId) { choice = tpl.choices[c]; break; }
    }
    if (!choice) return { ok: false, reason: 'خيار غير صالح.' };

    var cost = getChoiceCost(crisis, choice);
    if (cost > 0 && state.finance.cash < cost) {
      return { ok: false, reason: 'السيولة الحالية لا تكفي لهذا الحل ($' + cost.toLocaleString('en-US') + ')؛ خذ قرضاً أو اختر حلاً أقل تكلفة.' };
    }

    // 1. خصم التكلفة إن وجدت
    if (cost > 0) {
      state.finance.cash -= cost;
      pushLedgerFn(-cost, 'crisis_pr', 'إدارة أزمة «' + crisis.phoneName + '»: ' + choice.label);
    }

    // 2. تحديث ثقة العلامة التجارية
    state.company.brandTrust = clamp((state.company.brandTrust || 20) + choice.trustDelta, 5, 100);

    // 3. تحديث الهاتف المتأثر
    var phone = PW.State.findReleasedPhone(crisis.phoneId);
    if (phone) {
      phone.activeCrisisId = null;
      phone.crisisSalesMultiplier = 1.0;
      phone.totalSpent += cost;
      phone.avgReviewScore = Number(clamp((phone.avgReviewScore || 6.5) + choice.reviewDelta, 2.0, 9.9).toFixed(1));

      if (choice.removesTag && phone.launchSnapshot && phone.launchSnapshot.lab && Array.isArray(phone.launchSnapshot.lab.tags)) {
        var tgs = phone.launchSnapshot.lab.tags;
        for (var t = tgs.length - 1; t >= 0; t--) {
          if (tgs[t].code === choice.removesTag) tgs.splice(t, 1);
        }
        var reEval = PW.Market.evaluateSegments(phone.launchSnapshot, phone.currentPrice);
        phone.segmentScores = reEval.scores;
        phone.topSegmentId = reEval.topSegmentId;
      }

      phone.reviews.unshift({
        channel: 'بيان الأزمة والصحافة',
        author: 'تغطية عاجلة • ' + dateText,
        score: phone.avgReviewScore,
        text: choice.outcome
      });
    }

    // 4. نقل الأزمة للأرشيف
    list.splice(idx, 1);
    if (!Array.isArray(state.market.resolvedCrises)) state.market.resolvedCrises = [];
    state.market.resolvedCrises.unshift({
      id: crisis.id,
      phoneName: crisis.phoneName,
      title: crisis.title,
      choiceLabel: choice.label,
      cost: cost,
      trustDelta: choice.trustDelta,
      outcome: choice.outcome,
      resolvedDateText: dateText
    });
    if (state.market.resolvedCrises.length > 25) state.market.resolvedCrises.length = 25;

    return { ok: true, crisis: crisis, choice: choice, cost: cost };
  }

  PW.Marketing = {
    calculateLaunchPlan: calculateLaunchPlan,
    checkWeeklyCrises: checkWeeklyCrises,
    getChoiceCost: getChoiceCost,
    resolveCrisis: resolveCrisis
  };
})(window.PW = window.PW || {});
