/* =========================================================
   محرك تصميم وتصنيع المعالج الخاص بشركتك (Custom SoC — Batch 15A)
   يحسب الأداء والحرارة والكفاءة وتكلفة التطوير والوحدة ويدير دورة التصنيع (Tape-out)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function ensureCustomSoCSlice(state) {
    if (!state.supplyChain) state.supplyChain = {};
    if (!Array.isArray(state.supplyChain.customSoCs)) state.supplyChain.customSoCs = [];
    if (state.supplyChain.activeSoCProject === undefined) state.supplyChain.activeSoCProject = null;
    return state.supplyChain;
  }

  function normalizeBlueprint(bp) {
    bp = bp || {};
    return {
      name: String(bp.name || '').trim(),
      foundryId: bp.foundryId || 'node_4nm',
      cpuId: bp.cpuId || 'cpu_balanced',
      gpuId: bp.gpuId || 'gpu_mid',
      ispId: bp.ispId || 'isp_night_ai',
      tuningId: bp.tuningId || 'tune_balanced'
    };
  }

  /* ---------------------------------------------------------
     تقييم هندسي ومالي فوري لمخطط المعالج الخاص قبل بدء التصنيع
     --------------------------------------------------------- */
  function evaluateBlueprint(rawBp, state) {
    var bp = normalizeBlueprint(rawBp);
    var fnd = PW.CustomSoCData.getFoundry(bp.foundryId);
    var cpu = PW.CustomSoCData.getCpuArch(bp.cpuId);
    var gpu = PW.CustomSoCData.getGpuTier(bp.gpuId);
    var isp = PW.CustomSoCData.getIspModule(bp.ispId);
    var tune = PW.CustomSoCData.getTuning(bp.tuningId);

    // مكافأة تخصص العتاد أو تقنيات R&D المفتوحة لتسريع وتخفيض تكلفة التطوير
    var specialty = (state && state.company && state.company.specialtyId) || 'hardware';
    var rdUnlocked = (state && state.rd && Array.isArray(state.rd.unlockedTechIds)) ? state.rd.unlockedTechIds.length : 0;
    var rdSpeedDiscount = clamp(1 - rdUnlocked * 0.025, 0.72, 1.0);

    // 1. الأداء الخام (قد يتجاوز 100 للمعالجات الخارقة بدقة 2nm، ونثبّته عند 108 كسقف)
    var rawPerf = (cpu.perfPoints + gpu.perfBonus) * fnd.perfMod * tune.perfMult;
    if (specialty === 'hardware') rawPerf += 2;
    var perfScore = Math.round(clamp(rawPerf, 32, 108));

    // 2. معالج الصور ISP
    var ispScore = Math.round(clamp(isp.ispScore + (fnd.nodeNm <= 3 ? 4 : 0), 35, 100));

    // 3. استهلاك الطاقة والحرارة والكفاءة
    var rawPeakW = (cpu.powerW + gpu.powerW + isp.powerW) * fnd.powerMult * tune.powerMult;
    var peakPowerW = Number(clamp(rawPeakW, 3.6, 15.5).toFixed(1));
    var idlePowerW = Number(clamp(cpu.idleW * (0.75 + fnd.powerMult * 0.25), 0.34, 0.85).toFixed(2));
    var efficiency = Number(clamp(fnd.efficiencyBase + tune.efficiencyBonus + (rdUnlocked >= 6 ? 0.02 : 0), 0.52, 0.98).toFixed(2));

    // 4. الحجم والوزن
    var volumeCm3 = Number(clamp(cpu.volumeCm3 + (fnd.nodeNm <= 3 ? -0.2 : 0.1) + (gpu.id === 'gpu_titan' ? 0.3 : 0), 1.9, 3.3).toFixed(1));
    var weightG = Math.round(5 + (volumeCm3 - 2.0) * 2.5);

    // 5. تكلفة تصنيع الوحدة الواحدة (أرخص بوضوح من شراء كوالترون بعد دفع تكلفة التطوير!)
    var unitCost = Math.round((fnd.unitBaseCost + cpu.unitCost + gpu.unitCost + isp.unitCost) * (specialty === 'hardware' ? 0.95 : 1.0));
    unitCost = Math.max(24, unitCost);

    // 6. تكلفة التطوير لمرة واحدة (Tape-out Cash + RP + Weeks)
    var devCashCost = Math.round((fnd.devCashCost + cpu.devCash + gpu.devCash + isp.devCash) * rdSpeedDiscount);
    var devRpCost = Math.round((fnd.devRpCost + (cpu.id === 'cpu_all_big' ? 18 : 0) + (gpu.id === 'gpu_titan' ? 15 : 0) + (isp.id === 'isp_cinema_pro' ? 12 : 0)) * rdSpeedDiscount);
    var devWeeks = Math.max(4, Math.round(fnd.devWeeks * rdSpeedDiscount));

    // تصنيف الشريحة
    var tier = 'mid';
    if (perfScore >= 92) tier = 'flagship';
    else if (perfScore >= 78) tier = 'upper_mid';
    else if (perfScore < 55) tier = 'budget';

    // مكافأة الحماس والهيبة لامتلاك معالج داخلي خاص بشركتك!
    var hypeBonus = tier === 'flagship' ? 10 : (tier === 'upper_mid' ? 7 : 4);

    // تحذيرات هندسية للمخطط
    var warnings = [];
    if (peakPowerW >= 11.8) {
      warnings.push({ level: 'danger', text: 'حرارة عالية جداً (' + peakPowerW + 'W): سيحتاج هذا المعالج غرفة تبريد بخارية XL أو مروحة!' });
    } else if (peakPowerW >= 9.6) {
      warnings.push({ level: 'warn', text: 'استهلاك طاقة مرتفع (' + peakPowerW + 'W): يُنصح بتبريد Vapor Chamber على الأقل.' });
    }
    if (fnd.nodeNm >= 6 && (cpu.id === 'cpu_all_big' || gpu.id === 'gpu_titan')) {
      warnings.push({ level: 'warn', text: 'عدم توافق معماري: دقة 6nm ترفع الحرارة وتقيد أداء الأنوية العملاقة؛ الأفضل 4nm أو 3nm.' });
    }
    if (warnings.length === 0) {
      warnings.push({ level: 'good', text: 'توازن ممتاز بين القوة (' + perfScore + ') والكفاءة (' + Math.round(efficiency * 100) + '%) وتكلفة الوحدة ($' + unitCost + ')!' });
    }

    var compName = (state && state.company && state.company.name) || 'شركتك';
    var defaultChipName = compName + ' Silicon X' + (((state && state.supplyChain && state.supplyChain.customSoCs) ? state.supplyChain.customSoCs.length : 0) + 1);

    return {
      name: bp.name || defaultChipName,
      blueprint: bp,
      foundry: fnd,
      cpu: cpu,
      gpu: gpu,
      isp: isp,
      tuning: tune,
      nodeNm: fnd.nodeNm,
      tier: tier,
      perfScore: perfScore,
      ispScore: ispScore,
      peakPowerW: peakPowerW,
      idlePowerW: idlePowerW,
      efficiency: efficiency,
      volumeCm3: volumeCm3,
      weightG: weightG,
      cost: unitCost,
      devCashCost: devCashCost,
      devRpCost: devRpCost,
      devWeeks: devWeeks,
      hypeBonus: hypeBonus,
      minTrust: fnd.minTrust,
      warnings: warnings
    };
  }

  function canStartSoCProject(state, rawBp) {
    if (!PW.CustomSoCData) return { ok: false, reason: 'بيانات المعالج الخاص غير محمّلة.' };
    var sc = ensureCustomSoCSlice(state);
    if (sc.activeSoCProject) {
      return { ok: false, reason: 'يوجد مشروع معالج قيد التصنيع حالياً (' + sc.activeSoCProject.name + ').' };
    }
    if (sc.customSoCs.length >= PW.CustomSoCData.MAX_CUSTOM_SOCS) {
      return { ok: false, reason: 'وصلت للحد الأقصى للمعالجات الخاصة (' + PW.CustomSoCData.MAX_CUSTOM_SOCS + ')؛ احذف معالجاً قديماً أولاً.' };
    }

    var ev = evaluateBlueprint(rawBp, state);
    var trust = (state.company && state.company.brandTrust) || 0;
    if (trust < ev.minTrust) {
      return { ok: false, reason: 'يتطلب مسبك ' + ev.nodeNm + 'nm ثقة جمهور ' + ev.minTrust + '%+ (ثقتك الحالية ' + trust + '%).' };
    }
    var rp = (state.rd && state.rd.researchPoints) || 0;
    if (rp < ev.devRpCost) {
      return { ok: false, reason: 'تحتاج ' + ev.devRpCost + ' نقطة بحث RP (لديك ' + Math.floor(rp) + ' RP).' };
    }
    if (state.finance.cash < ev.devCashCost) {
      return { ok: false, reason: 'السيولة غير كافية لتكلفة تطوير الشريحة ($' + ev.devCashCost.toLocaleString('en-US') + ').' };
    }
    return { ok: true, evalData: ev };
  }

  function startSoCProject(state, rawBp, pushLedgerFn, dateText) {
    var chk = canStartSoCProject(state, rawBp);
    if (!chk.ok) return chk;
    var sc = ensureCustomSoCSlice(state);
    var ev = chk.evalData;

    state.finance.cash -= ev.devCashCost;
    state.rd.researchPoints = Math.max(0, state.rd.researchPoints - ev.devRpCost);
    pushLedgerFn(-ev.devCashCost, 'custom_soc_dev', 'تطوير وتصنيع أولي (Tape-out) لمعالج «' + ev.name + '» (' + ev.nodeNm + 'nm)');

    var rand = Math.floor(Math.random() * 99999).toString(36);
    var chipId = 'csoc_' + Date.now().toString(36) + '_' + rand;

    sc.activeSoCProject = {
      id: chipId,
      name: ev.name,
      nodeNm: ev.nodeNm,
      tier: ev.tier,
      perfScore: ev.perfScore,
      ispScore: ev.ispScore,
      peakPowerW: ev.peakPowerW,
      idlePowerW: ev.idlePowerW,
      efficiency: ev.efficiency,
      volumeCm3: ev.volumeCm3,
      weightG: ev.weightG,
      cost: ev.cost,
      hypeBonus: ev.hypeBonus,
      foundryName: ev.foundry.name,
      devCashCost: ev.devCashCost,
      devRpCost: ev.devRpCost,
      totalWeeks: ev.devWeeks,
      remainingWeeks: ev.devWeeks,
      startedDateText: dateText
    };

    return { ok: true, project: sc.activeSoCProject };
  }

  function cancelSoCProject(state, pushLedgerFn) {
    var sc = ensureCustomSoCSlice(state);
    if (!sc.activeSoCProject) return { ok: false, reason: 'لا يوجد مشروع معالج نشط لإلغائه.' };
    var act = sc.activeSoCProject;
    var refundCash = Math.round(act.devCashCost * 0.5);
    var refundRp = Math.round(act.devRpCost * 0.5);
    sc.activeSoCProject = null;
    if (state.rd) state.rd.researchPoints += refundRp;
    if (refundCash > 0) {
      state.finance.cash += refundCash;
      pushLedgerFn(refundCash, 'custom_soc_refund', 'استرداد 50% من إلغاء مشروع معالج «' + act.name + '»');
    }
    return { ok: true, name: act.name, refundCash: refundCash, refundRp: refundRp };
  }

  function deleteCustomSoC(state, socId) {
    var sc = ensureCustomSoCSlice(state);
    for (var i = sc.customSoCs.length - 1; i >= 0; i--) {
      if (sc.customSoCs[i].id === socId) {
        var removed = sc.customSoCs.splice(i, 1)[0];
        return { ok: true, removed: removed };
      }
    }
    return { ok: false, reason: 'المعالج غير موجود.' };
  }

  function processWeeklyCustomSoC(state, dateText) {
    var sc = ensureCustomSoCSlice(state);
    if (!sc.activeSoCProject) return { events: [], completedSoC: null };

    var act = sc.activeSoCProject;
    act.remainingWeeks -= 1;
    if (act.remainingWeeks > 0) return { events: [], completedSoC: null };

    var compName = (state.company && state.company.name) || 'شركتك';
    var finishedSoC = {
      id: act.id,
      name: act.name,
      supplier: 'سيليكون ' + compName + ' (خاص)',
      isCustom: true,
      tier: act.tier,
      nodeNm: act.nodeNm,
      perfScore: act.perfScore,
      ispScore: act.ispScore,
      peakPowerW: act.peakPowerW,
      idlePowerW: act.idlePowerW,
      efficiency: act.efficiency,
      volumeCm3: act.volumeCm3,
      weightG: act.weightG,
      cost: act.cost,
      hypeBonus: act.hypeBonus || 6,
      foundryName: act.foundryName,
      completedDateText: dateText,
      desc: 'معالج خاص من تطوير شركتك بدقة ' + act.nodeNm + 'nm؛ محصّن ضد تقلبات المورّدين ويمنحك هيبة وحماساً +' + (act.hypeBonus || 6) + '%!'
    };

    sc.activeSoCProject = null;
    sc.customSoCs.unshift(finishedSoC);
    state.company.brandTrust = Math.min(100, (state.company.brandTrust || 20) + 3);

    return {
      events: [{
        type: 'finance',
        text: 'إنجاز تاريخي! اكتمل تصنيع معالجك الخاص «' + finishedSoC.name + '» (' + finishedSoC.nodeNm + 'nm • أداء ' + finishedSoC.perfScore + ' • $' + finishedSoC.cost + '/وحدة) وأصبح متاحاً في تبويب العتاد!'
      }],
      completedSoC: finishedSoC
    };
  }

  PW.CustomSoC = {
    ensureCustomSoCSlice: ensureCustomSoCSlice,
    normalizeBlueprint: normalizeBlueprint,
    evaluateBlueprint: evaluateBlueprint,
    canStartSoCProject: canStartSoCProject,
    startSoCProject: startSoCProject,
    cancelSoCProject: cancelSoCProject,
    deleteCustomSoC: deleteCustomSoC,
    processWeeklyCustomSoC: processWeeklyCustomSoC
  };
})(window.PW = window.PW || {});
