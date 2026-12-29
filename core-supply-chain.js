/* =========================================================
   محرك سلاسل التوريد والمورّدين والعقود (Batch 11A)
   يحسب الأسعار الحية، خصومات العقود، تثبيت السعر، وتطور سمعة المشتري
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function ensureSupplySlice(state) {
    if (!state.supplyChain) state.supplyChain = {};
    var sc = state.supplyChain;
    if (!sc.reputationBySupplier || typeof sc.reputationBySupplier !== 'object') sc.reputationBySupplier = {};
    if (!sc.marketPriceIndex || typeof sc.marketPriceIndex !== 'object') sc.marketPriceIndex = {};
    if (!sc.lastMeetingWeek || typeof sc.lastMeetingWeek !== 'object') sc.lastMeetingWeek = {};
    if (!Array.isArray(sc.activeContracts)) sc.activeContracts = [];

    if (PW.SuppliersData) {
      var list = PW.SuppliersData.SUPPLIERS;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (typeof sc.reputationBySupplier[s.id] !== 'number') sc.reputationBySupplier[s.id] = s.baseRep;
        if (typeof sc.marketPriceIndex[s.id] !== 'number') sc.marketPriceIndex[s.id] = 1.0;
      }
    }
    return sc;
  }

  function getActiveContract(state, supplierId) {
    var sc = ensureSupplySlice(state);
    for (var i = 0; i < sc.activeContracts.length; i++) {
      if (sc.activeContracts[i].supplierId === supplierId && sc.activeContracts[i].remainingWeeks > 0) {
        return sc.activeContracts[i];
      }
    }
    return null;
  }

  function getSupplierSnapshot(state, supplierId) {
    if (!PW.SuppliersData) return null;
    var sup = PW.SuppliersData.getSupplier(supplierId);
    if (!sup) return null;
    var sc = ensureSupplySlice(state);
    var rep = sc.reputationBySupplier[supplierId];
    var marketIdx = sc.marketPriceIndex[supplierId] || 1.0;
    var contract = getActiveContract(state, supplierId);

    // حساب المعامل السعري الفعلي للقطع من هذا المورّد
    var effectiveMult = marketIdx;
    if (contract) {
      var baseForDiscount = contract.priceLock ? Math.min(1.0, marketIdx) : marketIdx;
      effectiveMult = baseForDiscount * (1 - contract.discountPct / 100);
    }

    var marketLabel = 'مستقر (0%)';
    var marketTone = 'info';
    if (marketIdx >= 1.15) { marketLabel = 'أزمة شح (+' + Math.round((marketIdx - 1) * 100) + '%)'; marketTone = 'danger'; }
    else if (marketIdx >= 1.05) { marketLabel = 'ضغط طلب (+' + Math.round((marketIdx - 1) * 100) + '%)'; marketTone = 'warning'; }
    else if (marketIdx <= 0.94) { marketLabel = 'وفرة سوق (' + Math.round((marketIdx - 1) * 100) + '%)'; marketTone = 'success'; }

    var curTotalWeeks = Math.floor((state.clock.totalDays || 0) / 7);
    var lastMeet = sc.lastMeetingWeek[supplierId];
    var meetCooldownLeft = (typeof lastMeet === 'number')
      ? Math.max(0, PW.SuppliersData.MEETING_COOLDOWN_WEEKS - (curTotalWeeks - lastMeet))
      : 0;

    return {
      supplier: sup,
      reputation: Math.round(rep),
      marketIndex: Number(marketIdx.toFixed(2)),
      marketLabel: marketLabel,
      marketTone: marketTone,
      contract: contract,
      effectiveMultiplier: Number(effectiveMult.toFixed(3)),
      effectiveChangePct: Math.round((effectiveMult - 1) * 100),
      meetCooldownLeft: meetCooldownLeft
    };
  }

  function getPartEffectiveCost(state, partId, baseCost) {
    var cost = Number(baseCost) || 0;
    if (!PW.SuppliersData || !state || cost <= 0) return cost;
    var supId = PW.SuppliersData.getSupplierIdForPart(partId);
    if (!supId) return cost;
    var snap = getSupplierSnapshot(state, supId);
    if (!snap) return cost;
    return Math.max(1, Math.round(cost * snap.effectiveMultiplier));
  }

  /* ---------------------------------------------------------
     تحليل كامل لسلسلة توريد مشروع الهاتف الحالي
     --------------------------------------------------------- */
  function evaluateProjectSupply(state, project) {
    if (!PW.SuppliersData || !state || !project) {
      return { savingsDelta: 0, exclusiveHypeBonus: 0, usedSupplierIds: [], hasPriceLockProtection: false };
    }
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var au = PW.Physics.normalizeAudio ? PW.Physics.normalizeAudio(project.audio) : {};

    var soc = PW.Components.getSoC(hw.socId);
    var disp = PW.Components.getDisplay(hw.displayId);
    var cam = PW.Components.getMainCamera(hw.mainCamId);
    var cool = PW.Components.getCooling(hw.coolingId);
    var batChem = PW.Components.getBatteryChem(hw.batteryChemId);
    var batCostBase = Math.round((hw.batteryMah / 1000) * batChem.costPer1000Mah);

    var partsToPrice = [
      { id: soc.id, base: soc.cost },
      { id: disp.id, base: disp.cost },
      { id: cam.id, base: cam.cost },
      { id: cool.id, base: cool.cost },
      { id: batChem.id, base: batCostBase }
    ];

    if (PW.AudioParts) {
      var sp = PW.AudioParts.getSpeaker(au.speakerId);
      var mc = PW.AudioParts.getMic(au.micId);
      var hp = PW.AudioParts.getHaptic(au.hapticId);
      var tn = PW.AudioParts.getTuning(au.tuningId);
      partsToPrice.push({ id: sp.id, base: sp.cost });
      partsToPrice.push({ id: mc.id, base: mc.cost });
      partsToPrice.push({ id: hp.id, base: hp.cost });
      partsToPrice.push({ id: tn.id, base: tn.cost });
    }

    var baseSum = 0;
    var effectiveSum = 0;
    var usedSet = Object.create(null);
    var exclusiveBonus = 0;
    var hasPriceLock = false;

    for (var i = 0; i < partsToPrice.length; i++) {
      var pt = partsToPrice[i];
      baseSum += pt.base;
      var eff = getPartEffectiveCost(state, pt.id, pt.base);
      effectiveSum += eff;

      var supId = PW.SuppliersData.getSupplierIdForPart(pt.id);
      if (supId && !usedSet[supId]) {
        usedSet[supId] = true;
        var ct = getActiveContract(state, supId);
        if (ct) {
          if (ct.exclusiveHypeBonus) exclusiveBonus += ct.exclusiveHypeBonus;
          if (ct.priceLock) hasPriceLock = true;
        }
      }
    }

    return {
      // قيمة سالبة تعني وفراً (خصم)، موجبة تعني زيادة بسبب ارتفاع أسعار السوق
      supplyCostDelta: Math.round(effectiveSum - baseSum),
      exclusiveHypeBonus: Math.min(20, exclusiveBonus),
      usedSupplierIds: Object.keys(usedSet),
      hasPriceLockProtection: hasPriceLock
    };
  }

  function signContract(state, supplierId, contractTypeId, pushLedgerFn, dateText) {
    if (!PW.SuppliersData) return { ok: false, reason: 'بيانات المورّدين غير متاحة.' };
    var sup = PW.SuppliersData.getSupplier(supplierId);
    var cType = PW.SuppliersData.getContractType(contractTypeId);
    if (!sup || !cType) return { ok: false, reason: 'مورّد أو عقد غير صالح.' };

    var sc = ensureSupplySlice(state);
    var rep = sc.reputationBySupplier[supplierId];
    if (rep < cType.minRep) {
      return { ok: false, reason: 'يتطلب هذا العقد سمعة مشتري ' + cType.minRep + '+ لدى ' + sup.name + ' (سمعتك الحالية ' + Math.round(rep) + ').' };
    }
    if (state.finance.cash < cType.signingFee) {
      return { ok: false, reason: 'السيولة الحالية لا تكفي لرسوم توقيع العقد ($' + cType.signingFee.toLocaleString('en-US') + ').' };
    }

    // استبدال أي عقد سابق مع نفس المورّد
    for (var i = sc.activeContracts.length - 1; i >= 0; i--) {
      if (sc.activeContracts[i].supplierId === supplierId) sc.activeContracts.splice(i, 1);
    }

    var rand = Math.floor(Math.random() * 99999).toString(36);
    var contract = {
      id: 'ct_' + Date.now().toString(36) + '_' + rand,
      supplierId: supplierId,
      supplierName: sup.name,
      typeId: cType.id,
      typeName: cType.name,
      discountPct: cType.discountPct,
      priceLock: cType.priceLock,
      exclusiveHypeBonus: cType.exclusiveHypeBonus,
      totalWeeks: cType.weeks,
      remainingWeeks: cType.weeks,
      signingFee: cType.signingFee,
      signedDateText: dateText
    };

    state.finance.cash -= cType.signingFee;
    sc.activeContracts.push(contract);
    sc.reputationBySupplier[supplierId] = clamp(rep + cType.repGain, 0, 100);
    pushLedgerFn(-cType.signingFee, 'supply_contract', 'توقيع ' + cType.name + ' مع ' + sup.name);

    return { ok: true, contract: contract, supplier: sup };
  }

  function holdSupplierMeeting(state, supplierId, pushLedgerFn) {
    if (!PW.SuppliersData) return { ok: false, reason: 'بيانات المورّدين غير متاحة.' };
    var snap = getSupplierSnapshot(state, supplierId);
    if (!snap) return { ok: false, reason: 'مورّد غير صالح.' };
    if (snap.meetCooldownLeft > 0) {
      return { ok: false, reason: 'يمكنك عقد اجتماع تفاوض جديد بعد ' + snap.meetCooldownLeft + ' أسابيع.' };
    }
    var cost = PW.SuppliersData.MEETING_COST;
    if (state.finance.cash < cost) {
      return { ok: false, reason: 'تحتاج $' + cost.toLocaleString('en-US') + ' لتنظيم وفد التفاوض.' };
    }

    var sc = ensureSupplySlice(state);
    state.finance.cash -= cost;
    sc.reputationBySupplier[supplierId] = clamp(sc.reputationBySupplier[supplierId] + PW.SuppliersData.MEETING_REP_GAIN, 0, 100);
    sc.lastMeetingWeek[supplierId] = Math.floor((state.clock.totalDays || 0) / 7);
    pushLedgerFn(-cost, 'supply_pr', 'اجتماع تفاوض وشراكة مع ' + snap.supplier.name);

    return { ok: true, supplier: snap.supplier, newRep: Math.round(sc.reputationBySupplier[supplierId]) };
  }

  function recordOrderReputation(state, usedSupplierIds, units) {
    if (!Array.isArray(usedSupplierIds) || !usedSupplierIds.length) return;
    var sc = ensureSupplySlice(state);
    var gain = units >= 3000 ? 5 : (units >= 1500 ? 3 : (units >= 500 ? 2 : 1));
    for (var i = 0; i < usedSupplierIds.length; i++) {
      var id = usedSupplierIds[i];
      if (typeof sc.reputationBySupplier[id] === 'number') {
        sc.reputationBySupplier[id] = clamp(sc.reputationBySupplier[id] + gain, 0, 100);
      }
    }
  }

  function processWeeklySupplyChain(state) {
    if (!PW.SuppliersData) return { events: [] };
    var sc = ensureSupplySlice(state);
    var events = [];

    // 1. تحديث مدد العقود النشطة
    for (var i = sc.activeContracts.length - 1; i >= 0; i--) {
      var ct = sc.activeContracts[i];
      ct.remainingWeeks -= 1;
      if (ct.remainingWeeks <= 0) {
        events.push({ type: 'warning', text: 'انتهت مدة عقد «' + ct.typeName + '» مع ' + ct.supplierName + '؛ يمكنك تجديده من قسم المورّدين.' });
        sc.activeContracts.splice(i, 1);
      }
    }

    // 2. تذبذب أسعار سلاسل التوريد كل 6 أسابيع
    var totalWeeks = Math.floor((state.clock.totalDays || 0) / 7);
    if (totalWeeks > 0 && totalWeeks % 6 === 0) {
      var list = PW.SuppliersData.SUPPLIERS;
      var bigAlert = null;
      for (var s = 0; s < list.length; s++) {
        var sup = list[s];
        var cur = sc.marketPriceIndex[sup.id] || 1.0;
        // ارتداد نحو 1.0 + تقلب عشوائي حسب volatility المورّد
        var drift = (1.0 - cur) * 0.35;
        var shock = (Math.random() * 2 - 0.92) * sup.volatility;
        var nextIdx = Number(clamp(cur + drift + shock, 0.88, 1.24).toFixed(2));
        sc.marketPriceIndex[sup.id] = nextIdx;

        if (!bigAlert && nextIdx >= 1.16 && cur < 1.16) {
          bigAlert = { type: 'warning', text: 'تقرير التوريد: ضغط طلب عالمي رفع أسعار ' + sup.name + ' بنسبة +' + Math.round((nextIdx - 1) * 100) + '%!' };
        } else if (!bigAlert && nextIdx <= 0.92 && cur > 0.92) {
          bigAlert = { type: 'finance', text: 'فرصة توريد: وفرة في مصانع ' + sup.name + ' خفضت الأسعار بنسبة ' + Math.round((nextIdx - 1) * 100) + '%!' };
        }
      }
      if (bigAlert) events.push(bigAlert);
    }

    return { events: events };
  }

  PW.SupplyChain = {
    ensureSupplySlice: ensureSupplySlice,
    getActiveContract: getActiveContract,
    getSupplierSnapshot: getSupplierSnapshot,
    getPartEffectiveCost: getPartEffectiveCost,
    evaluateProjectSupply: evaluateProjectSupply,
    signContract: signContract,
    holdSupplierMeeting: holdSupplierMeeting,
    recordOrderReputation: recordOrderReputation,
    processWeeklySupplyChain: processWeeklySupplyChain
  };
})(window.PW = window.PW || {});
