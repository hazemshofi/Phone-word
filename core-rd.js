/* =========================================================
   محرك البحث والتطوير R&D وبراءات الاختراع (Batch 12A)
   يحسب نقاط البحث الأسبوعية، تقدّم الأبحاث، إتاوات البراءات،
   ومضاعفات الفيزياء الحية من التقنيات المفتوحة
   ========================================================= */
(function (PW) {
  'use strict';

  function ensureRdSlice(state) {
    if (!state.rd) state.rd = {};
    var rd = state.rd;
    if (typeof rd.researchPoints !== 'number' || isNaN(rd.researchPoints)) rd.researchPoints = 0;
    if (!rd.budgetTierId) rd.budgetTierId = 'minimal';
    if (!Array.isArray(rd.unlockedTechIds)) rd.unlockedTechIds = [];
    if (!Array.isArray(rd.patents)) rd.patents = [];
    if (rd.activeResearch === undefined) rd.activeResearch = null;
    return rd;
  }

  function isTechUnlocked(state, techId) {
    var rd = ensureRdSlice(state);
    return rd.unlockedTechIds.indexOf(techId) !== -1;
  }

  function getWeeklyRdBudgetCost(state) {
    if (!PW.RDData || !state) return 0;
    var rd = ensureRdSlice(state);
    return PW.RDData.getBudgetTier(rd.budgetTierId).weeklyCost;
  }

  function getWeeklyRpGain(state) {
    if (!PW.RDData || !state) return 0;
    var rd = ensureRdSlice(state);
    var tier = PW.RDData.getBudgetTier(rd.budgetTierId);
    var gain = tier.weeklyRp;
    // خبرة هندسية إضافية من الهواتف النشطة في السوق (+1 RP لكل هاتف نشط حتى +4)
    var phones = (state.catalog && state.catalog.releasedPhones) || [];
    var activePhones = 0;
    for (var i = 0; i < phones.length; i++) if (phones[i].status === 'on_sale') activePhones += 1;
    gain += Math.min(4, activePhones);
    return gain;
  }

  function getWeeklyPatentRoyalties(state) {
    var rd = ensureRdSlice(state);
    var sum = 0;
    for (var i = 0; i < rd.patents.length; i++) {
      sum += Number(rd.patents[i].weeklyRoyalty) || 0;
    }
    return Math.round(sum);
  }

  function getPatentsValuation(state) {
    var rd = ensureRdSlice(state);
    var sum = 0;
    for (var i = 0; i < rd.patents.length; i++) {
      sum += Number(rd.patents[i].valuation) || 0;
    }
    return Math.round(sum);
  }

  /* ---------------------------------------------------------
     تجميع كل تأثيرات التقنيات المفتوحة لتطبيقها في core-physics.js
     --------------------------------------------------------- */
  function getTechModifiers(state) {
    var mods = {
      unlockedCount: 0,
      batteryDensityMult: 1.0,
      chargeSpeedMult: 1.0,
      chargeHeatDelta: 0,
      sotBonusMult: 1.0,
      extraDissW: 0,
      thermalScoreBonus: 0,
      rigidityBonus: 0,
      weightDeltaG: 0,
      skinTempDelta: 0,
      cameraBonus: 0,
      nightBonus: 0,
      bumpReductionMm: 0,
      uxBonus: 0,
      bugRiskMult: 1.0,
      perfBonus: 0,
      boardVolDelta: 0,
      audioBonus: 0,
      bassBonus: 0,
      audioVolDelta: 0,
      bomDiscountMult: 1.0
    };
    if (!PW.RDData || !state) return mods;

    var rd = ensureRdSlice(state);
    var list = PW.RDData.TECHNOLOGIES;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (rd.unlockedTechIds.indexOf(t.id) === -1) continue;
      mods.unlockedCount += 1;
      var ef = t.effects || {};
      if (ef.batteryDensityMult) mods.batteryDensityMult *= ef.batteryDensityMult;
      if (ef.chargeSpeedMult) mods.chargeSpeedMult *= ef.chargeSpeedMult;
      if (ef.chargeHeatDelta) mods.chargeHeatDelta += ef.chargeHeatDelta;
      if (ef.sotBonusMult) mods.sotBonusMult *= ef.sotBonusMult;
      if (ef.extraDissW) mods.extraDissW += ef.extraDissW;
      if (ef.thermalScoreBonus) mods.thermalScoreBonus += ef.thermalScoreBonus;
      if (ef.rigidityBonus) mods.rigidityBonus += ef.rigidityBonus;
      if (ef.weightDeltaG) mods.weightDeltaG += ef.weightDeltaG;
      if (ef.skinTempDelta) mods.skinTempDelta += ef.skinTempDelta;
      if (ef.cameraBonus) mods.cameraBonus += ef.cameraBonus;
      if (ef.nightBonus) mods.nightBonus += ef.nightBonus;
      if (ef.bumpReductionMm) mods.bumpReductionMm += ef.bumpReductionMm;
      if (ef.uxBonus) mods.uxBonus += ef.uxBonus;
      if (ef.bugRiskMult) mods.bugRiskMult *= ef.bugRiskMult;
      if (ef.perfBonus) mods.perfBonus += ef.perfBonus;
      if (ef.boardVolDelta) mods.boardVolDelta += ef.boardVolDelta;
      if (ef.audioBonus) mods.audioBonus += ef.audioBonus;
      if (ef.bassBonus) mods.bassBonus += ef.bassBonus;
      if (ef.audioVolDelta) mods.audioVolDelta += ef.audioVolDelta;
      if (ef.bomDiscountMult) mods.bomDiscountMult *= ef.bomDiscountMult;
    }
    return mods;
  }

  function getTechEffectiveWeeks(state, tech) {
    var rd = ensureRdSlice(state);
    var tier = PW.RDData.getBudgetTier(rd.budgetTierId);
    return Math.max(2, Math.round(tech.weeks / (tier.speedMult || 1.0)));
  }

  function canStartResearch(state, techId) {
    if (!PW.RDData) return { ok: false, reason: 'بيانات البحث غير متاحة.' };
    var rd = ensureRdSlice(state);
    var tech = PW.RDData.getTech(techId);
    if (!tech) return { ok: false, reason: 'تقنية غير صالحة.' };
    if (isTechUnlocked(state, techId)) return { ok: false, reason: 'هذه التقنية مفتوحة بالفعل!' };
    if (rd.activeResearch) return { ok: false, reason: 'يوجد بحث قيد التنفيذ حالياً (' + rd.activeResearch.name + ').' };

    for (var i = 0; i < tech.requires.length; i++) {
      if (!isTechUnlocked(state, tech.requires[i])) {
        var reqTech = PW.RDData.getTech(tech.requires[i]);
        return { ok: false, reason: 'يتطلب فتح «' + (reqTech ? reqTech.name : tech.requires[i]) + '» أولاً.' };
      }
    }
    if (rd.researchPoints < tech.rpCost) {
      return { ok: false, reason: 'تحتاج ' + tech.rpCost + ' نقطة بحث RP (لديك ' + Math.floor(rd.researchPoints) + ').' };
    }
    if (state.finance.cash < tech.cashCost) {
      return { ok: false, reason: 'السيولة غير كافية ($' + tech.cashCost.toLocaleString('en-US') + ').' };
    }
    return { ok: true, tech: tech };
  }

  function startResearch(state, techId, pushLedgerFn, dateText) {
    var check = canStartResearch(state, techId);
    if (!check.ok) return check;
    var rd = ensureRdSlice(state);
    var tech = check.tech;
    var effWeeks = getTechEffectiveWeeks(state, tech);

    rd.researchPoints = Math.max(0, rd.researchPoints - tech.rpCost);
    state.finance.cash -= tech.cashCost;
    pushLedgerFn(-tech.cashCost, 'rd_project', 'بدء مشروع بحث R&D: ' + tech.name);

    rd.activeResearch = {
      techId: tech.id,
      name: tech.name,
      branch: tech.branch,
      totalWeeks: effWeeks,
      remainingWeeks: effWeeks,
      rpCost: tech.rpCost,
      cashCost: tech.cashCost,
      startedDateText: dateText
    };
    return { ok: true, research: rd.activeResearch };
  }

  function cancelResearch(state, pushLedgerFn) {
    var rd = ensureRdSlice(state);
    if (!rd.activeResearch) return { ok: false, reason: 'لا يوجد بحث نشط لإلغائه.' };
    var act = rd.activeResearch;
    var refundCash = Math.round(act.cashCost * 0.5);
    var refundRp = Math.round(act.rpCost * 0.5);
    rd.activeResearch = null;
    rd.researchPoints += refundRp;
    if (refundCash > 0) {
      state.finance.cash += refundCash;
      pushLedgerFn(refundCash, 'rd_refund', 'استرداد 50% من إلغاء بحث «' + act.name + '»');
    }
    return { ok: true, name: act.name, refundCash: refundCash, refundRp: refundRp };
  }

  /* ---------------------------------------------------------
     معالجة أسبوعية لمختبر البحث والتطوير
     --------------------------------------------------------- */
  function processWeeklyRd(state, dateText) {
    if (!PW.RDData) return { events: [], completedTech: null };
    var rd = ensureRdSlice(state);
    var events = [];
    var completedTech = null;

    // 1. توليد نقاط البحث الأسبوعية
    var rpGain = getWeeklyRpGain(state);
    rd.researchPoints += rpGain;

    // 2. تقدم البحث النشط
    if (rd.activeResearch) {
      rd.activeResearch.remainingWeeks -= 1;
      if (rd.activeResearch.remainingWeeks <= 0) {
        var tech = PW.RDData.getTech(rd.activeResearch.techId);
        rd.activeResearch = null;
        if (tech && rd.unlockedTechIds.indexOf(tech.id) === -1) {
          rd.unlockedTechIds.push(tech.id);
          completedTech = tech;

          // تسجيل براءة الاختراع إن وُجدت!
          if (tech.patent) {
            var rand = Math.floor(Math.random() * 99999).toString(36);
            rd.patents.unshift({
              id: 'pat_' + Date.now().toString(36) + '_' + rand,
              techId: tech.id,
              title: tech.patent.title,
              techName: tech.name,
              weeklyRoyalty: tech.patent.weeklyRoyalty,
              valuation: tech.patent.valuation,
              acquiredDateText: dateText
            });
            state.company.brandTrust = Math.min(100, (state.company.brandTrust || 20) + 2);
            events.push({
              type: 'finance',
              text: 'اختراق بحثي وبراءة اختراع! أُنجزت تقنية «' + tech.name + '» وتدرّ الآن +$' + tech.patent.weeklyRoyalty.toLocaleString('en-US') + '/أسبوع كإتاوات ترخيص!'
            });
          } else {
            events.push({
              type: 'info',
              text: 'أُنجز بحث «' + tech.name + '» بنجاح! طُبّقت مزاياه الفيزيائية تلقائياً على جميع هواتفك الجديدة.'
            });
          }
        }
      }
    }

    return { events: events, completedTech: completedTech, rpGain: rpGain };
  }

  PW.RD = {
    ensureRdSlice: ensureRdSlice,
    isTechUnlocked: isTechUnlocked,
    getWeeklyRdBudgetCost: getWeeklyRdBudgetCost,
    getWeeklyRpGain: getWeeklyRpGain,
    getWeeklyPatentRoyalties: getWeeklyPatentRoyalties,
    getPatentsValuation: getPatentsValuation,
    getTechModifiers: getTechModifiers,
    getTechEffectiveWeeks: getTechEffectiveWeeks,
    canStartResearch: canStartResearch,
    startResearch: startResearch,
    cancelResearch: cancelResearch,
    processWeeklyRd: processWeeklyRd
  };
})(window.PW = window.PW || {});
