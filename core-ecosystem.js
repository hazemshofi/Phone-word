/* =========================================================
   محرك النظام البيئي (Ecosystem Engine — Batch 17A)
   يدير تطوير الملحقات، الدخل الأسبوعي الجانبي، وتأثير الهالة على مبيعات الهواتف
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function ensureEcosystemSlice(state) {
    if (!state.company) state.company = {};
    if (!Array.isArray(state.company.ecosystem)) state.company.ecosystem = [];
    if (state.company.activeEcoProject === undefined) state.company.activeEcoProject = null;
    return state.company;
  }

  function getOwnedProductByCategory(state, categoryId) {
    var comp = ensureEcosystemSlice(state);
    for (var i = 0; i < comp.ecosystem.length; i++) {
      if (comp.ecosystem[i].category === categoryId && comp.ecosystem[i].status === 'on_sale') {
        return comp.ecosystem[i];
      }
    }
    return null;
  }

  function hasProductId(state, productId) {
    var comp = ensureEcosystemSlice(state);
    for (var i = 0; i < comp.ecosystem.length; i++) {
      if (comp.ecosystem[i].productId === productId && comp.ecosystem[i].status === 'on_sale') return true;
    }
    return false;
  }

  /* ---------------------------------------------------------
     حساب التكلفة والمدة الفعلية (تستفيد من المعالج الخاص وR&D)
     --------------------------------------------------------- */
  function getEffectiveDevTerms(state, prod) {
    var hasCustomSoC = Boolean(state && state.supplyChain && Array.isArray(state.supplyChain.customSoCs) && state.supplyChain.customSoCs.length > 0);
    var rdUnlocked = (state && state.rd && Array.isArray(state.rd.unlockedTechIds)) ? state.rd.unlockedTechIds.length : 0;

    var costMult = clamp(1 - rdUnlocked * 0.015, 0.82, 1.0);
    if (hasCustomSoC && (prod.category === 'watch' || prod.category === 'tablet')) {
      costMult *= 0.85; // وفورات السيليكون الخاص للساعات والأجهزة اللوحية
    }

    var weeks = prod.devWeeks;
    if (rdUnlocked >= 6 && weeks > 3) weeks -= 1;

    return {
      devCash: Math.round(prod.devCash * costMult),
      devRp: prod.devRp,
      devWeeks: weeks,
      hasSiliconDiscount: Boolean(hasCustomSoC && (prod.category === 'watch' || prod.category === 'tablet'))
    };
  }

  function getEcosystemSummary(state) {
    var comp = ensureEcosystemSlice(state);
    var active = [];
    var catsCovered = {};
    var loyaltyRaw = 0;
    var haloPct = 0;
    var valuation = 0;
    var lastWeekRevenue = 0;
    var lastWeekProfit = 0;
    var totalLifetimeProfit = 0;

    for (var i = 0; i < comp.ecosystem.length; i++) {
      var item = comp.ecosystem[i];
      totalLifetimeProfit += item.totalProfit || 0;
      if (item.status !== 'on_sale') continue;
      active.push(item);
      catsCovered[item.category] = true;
      loyaltyRaw += item.loyaltyPoints || 0;
      haloPct += item.phoneHaloPct || 0;
      valuation += item.valuation || 0;
      lastWeekRevenue += item.lastWeekRevenue || 0;
      lastWeekProfit += item.lastWeekProfit || 0;
    }

    var coveredCount = Object.keys(catsCovered).length;
    var hasWalledGarden = coveredCount >= 4;
    if (hasWalledGarden && PW.EcosystemData) {
      haloPct += PW.EcosystemData.WALLED_GARDEN_HALO_BONUS_PCT;
      loyaltyRaw += 12;
      valuation = Math.round(valuation * 1.15);
    }

    var loyaltyScore = Math.round(clamp(loyaltyRaw, 0, 100));
    var cappedHaloPct = Number(clamp(haloPct, 0, 32).toFixed(1));

    return {
      activeCount: active.length,
      coveredCategories: coveredCount,
      hasWalledGarden: hasWalledGarden,
      loyaltyScore: loyaltyScore,
      phoneHaloPct: cappedHaloPct,
      phoneHaloMult: Number((1 + cappedHaloPct / 100).toFixed(3)),
      valuation: Math.round(valuation),
      lastWeekRevenue: Math.round(lastWeekRevenue),
      lastWeekProfit: Math.round(lastWeekProfit),
      totalLifetimeProfit: Math.round(totalLifetimeProfit)
    };
  }

  function getPhoneSalesHaloMultiplier(state) {
    if (!state || !state.company) return 1.0;
    return getEcosystemSummary(state).phoneHaloMult;
  }

  function getEcosystemValuation(state) {
    if (!state || !state.company) return 0;
    return getEcosystemSummary(state).valuation;
  }

  function canStartEcoProject(state, productId) {
    if (!PW.EcosystemData) return { ok: false, reason: 'بيانات النظام البيئي غير محمّلة.' };
    var comp = ensureEcosystemSlice(state);
    var prod = PW.EcosystemData.getProduct(productId);
    if (!prod) return { ok: false, reason: 'منتج غير صالح.' };
    if (comp.activeEcoProject) {
      return { ok: false, reason: 'يوجد ملحق قيد التطوير حالياً (' + comp.activeEcoProject.name + ').' };
    }
    if (hasProductId(state, productId)) {
      return { ok: false, reason: 'هذا المنتج مطروح للبيع بالفعل!' };
    }

    var existing = getOwnedProductByCategory(state, prod.category);
    if (existing && existing.tier >= prod.tier) {
      return { ok: false, reason: 'لديك جيل مماثل أو أحدث في هذه الفئة (' + existing.name + ').' };
    }

    var trust = comp.brandTrust || 0;
    if (trust < prod.minTrust) {
      return { ok: false, reason: 'يتطلب ثقة جمهور ' + prod.minTrust + '%+ (ثقتك الحالية ' + trust + '%).' };
    }

    var terms = getEffectiveDevTerms(state, prod);
    var rp = (state.rd && state.rd.researchPoints) || 0;
    if (rp < terms.devRp) {
      return { ok: false, reason: 'تحتاج ' + terms.devRp + ' نقطة بحث RP (لديك ' + Math.floor(rp) + ' RP).' };
    }
    if (state.finance.cash < terms.devCash) {
      return { ok: false, reason: 'السيولة غير كافية ($' + terms.devCash.toLocaleString('en-US') + ').' };
    }

    return { ok: true, product: prod, terms: terms };
  }

  function startEcoProject(state, productId, customNameOpt, pushLedgerFn, dateText) {
    var chk = canStartEcoProject(state, productId);
    if (!chk.ok) return chk;
    var comp = ensureEcosystemSlice(state);
    var prod = chk.product;
    var terms = chk.terms;

    state.finance.cash -= terms.devCash;
    if (state.rd) state.rd.researchPoints = Math.max(0, state.rd.researchPoints - terms.devRp);

    var cleanCustom = String(customNameOpt || '').trim();
    var finalName = cleanCustom || ((comp.name ? (comp.name + ' ') : '') + prod.name);

    pushLedgerFn(-terms.devCash, 'eco_dev', 'تطوير منتج نظام بيئي: ' + finalName);

    var rand = Math.floor(Math.random() * 99999).toString(36);
    comp.activeEcoProject = {
      id: 'eco_' + Date.now().toString(36) + '_' + rand,
      productId: prod.id,
      category: prod.category,
      tier: prod.tier,
      name: finalName,
      devCash: terms.devCash,
      devRp: terms.devRp,
      totalWeeks: terms.devWeeks,
      remainingWeeks: terms.devWeeks,
      startedDateText: dateText
    };

    return { ok: true, project: comp.activeEcoProject };
  }

  function cancelEcoProject(state, pushLedgerFn) {
    var comp = ensureEcosystemSlice(state);
    if (!comp.activeEcoProject) return { ok: false, reason: 'لا يوجد مشروع ملحق نشط لإلغائه.' };
    var act = comp.activeEcoProject;
    var refCash = Math.round(act.devCash * 0.5);
    var refRp = Math.round(act.devRp * 0.5);
    comp.activeEcoProject = null;
    if (state.rd) state.rd.researchPoints += refRp;
    if (refCash > 0) {
      state.finance.cash += refCash;
      pushLedgerFn(refCash, 'eco_refund', 'استرداد 50% من إلغاء تطوير «' + act.name + '»');
    }
    return { ok: true, name: act.name, refundCash: refCash, refundRp: refRp };
  }

  function retireEcoProduct(state, ecoItemId) {
    var comp = ensureEcosystemSlice(state);
    for (var i = 0; i < comp.ecosystem.length; i++) {
      if (comp.ecosystem[i].id === ecoItemId && comp.ecosystem[i].status === 'on_sale') {
        comp.ecosystem[i].status = 'retired';
        comp.ecosystem[i].lastWeekUnits = 0;
        comp.ecosystem[i].lastWeekRevenue = 0;
        comp.ecosystem[i].lastWeekProfit = 0;
        return { ok: true, item: comp.ecosystem[i] };
      }
    }
    return { ok: false, reason: 'المنتج غير موجود أو متوقف بالفعل.' };
  }

  /* ---------------------------------------------------------
     معالجة أسبوعية: تقدّم تطوير الملحق + مبيعات وأرباح النظام البيئي
     --------------------------------------------------------- */
  function processWeeklyEcosystem(state, pushLedgerFn, dateText) {
    if (!PW.EcosystemData) return { events: [], completedItem: null, totalProfit: 0 };
    var comp = ensureEcosystemSlice(state);
    var events = [];
    var completedItem = null;

    // 1. تقدم المشروع النشط للنظام البيئي
    if (comp.activeEcoProject) {
      comp.activeEcoProject.remainingWeeks -= 1;
      if (comp.activeEcoProject.remainingWeeks <= 0) {
        var act = comp.activeEcoProject;
        comp.activeEcoProject = null;
        var def = PW.EcosystemData.getProduct(act.productId);
        if (def) {
          // إحالة الجيل الأقدم من نفس الفئة للتقاعد تلقائياً
          for (var r = 0; r < comp.ecosystem.length; r++) {
            if (comp.ecosystem[r].category === def.category && comp.ecosystem[r].status === 'on_sale') {
              comp.ecosystem[r].status = 'retired';
              comp.ecosystem[r].lastWeekUnits = 0;
              comp.ecosystem[r].lastWeekRevenue = 0;
              comp.ecosystem[r].lastWeekProfit = 0;
            }
          }

          var launchedItem = {
            id: act.id,
            productId: def.id,
            category: def.category,
            tier: def.tier,
            name: act.name,
            status: 'on_sale',
            retailPrice: def.retailPrice,
            unitCost: def.unitCost,
            attachRate: def.attachRate,
            loyaltyPoints: def.loyaltyPoints,
            phoneHaloPct: def.phoneHaloPct,
            valuation: def.valuation,
            launchedDateText: dateText,
            weeksOnSale: 0,
            lastWeekUnits: 0,
            lastWeekRevenue: 0,
            lastWeekProfit: 0,
            totalSold: 0,
            totalRevenue: 0,
            totalProfit: 0
          };
          comp.ecosystem.unshift(launchedItem);
          comp.brandTrust = Math.min(100, (comp.brandTrust || 20) + (def.trustOnLaunch || 1));
          completedItem = launchedItem;

          var sumNow = getEcosystemSummary(state);
          var wgText = sumNow.hasWalledGarden ? ' — اكتملت المنظومة المتكاملة (Walled Garden) بمكافأة +5% لمبيعات الهواتف!' : '';
          events.push({
            type: 'finance',
            text: 'إطلاق نظام بيئي: طرحت شركتك «' + launchedItem.name + '» بسعر $' + launchedItem.retailPrice + ' (+' + launchedItem.phoneHaloPct + '% هالة مبيعات للهواتف)' + wgText
          });
        }
      }
    }

    // 2. حساب مبيعات وأرباح منتجات النظام البيئي النشطة هذا الأسبوع
    var phones = (state.catalog && state.catalog.releasedPhones) || [];
    var weeklyPhonesSold = 0;
    var installedBase = 0;
    for (var p = 0; p < phones.length; p++) {
      installedBase += phones[p].totalSold || 0;
      if (phones[p].status === 'on_sale') weeklyPhonesSold += phones[p].lastWeekSold || 0;
    }

    var summary = getEcosystemSummary(state);
    var trustFactor = 0.65 + (clamp(comp.brandTrust || 20, 5, 100) / 100) * 0.90;
    var seasonMult = (PW.TrendsAwards && PW.TrendsAwards.getCurrentSeason) ? (PW.TrendsAwards.getCurrentSeason(state).globalMult || 1.0) : 1.0;
    var walledMult = summary.hasWalledGarden ? PW.EcosystemData.WALLED_GARDEN_ATTACH_MULT : 1.0;

    // مكافآت التآزر مع أبحاث R&D والسيليكون الخاص
    var hasGanRd = PW.RD ? PW.RD.isTechUnlocked(state, 'rd_gan_charging') : false;
    var hasAudioRd = PW.RD ? PW.RD.isTechUnlocked(state, 'rd_acoustic_metamaterial') : false;
    var hasCustomSoC = Boolean(state.supplyChain && state.supplyChain.customSoCs && state.supplyChain.customSoCs.length > 0);

    var totalEcoProfit = 0;
    var totalEcoUnits = 0;

    for (var k = 0; k < comp.ecosystem.length; k++) {
      var item = comp.ecosystem[k];
      if (item.status !== 'on_sale') continue;
      item.weeksOnSale = (item.weeksOnSale || 0) + 1;

      // الطلب يأتي من مشتري هواتفك الجدد + ترقية قاعدة المستخدمين السابقة + مبيعات مستقلة بالمتجر
      var attachBase = (weeklyPhonesSold * 0.95) + (installedBase * 0.012) + 85;
      var synergyMult = 1.0;
      if (item.category === 'charger' && hasGanRd) synergyMult *= 1.25;
      if (item.category === 'earbuds' && hasAudioRd) synergyMult *= 1.20;
      if ((item.category === 'watch' || item.category === 'tablet') && hasCustomSoC) synergyMult *= 1.15;

      var jitter = 0.90 + ((item.weeksOnSale * 23 + k * 13) % 21) * 0.01;
      var unitsSold = Math.max(8, Math.round(attachBase * (item.attachRate || 0.16) * trustFactor * seasonMult * walledMult * synergyMult * jitter));
      var unitMargin = Math.max(4, item.retailPrice - item.unitCost);
      var rev = unitsSold * item.retailPrice;
      var profit = unitsSold * unitMargin;

      item.lastWeekUnits = unitsSold;
      item.lastWeekRevenue = rev;
      item.lastWeekProfit = profit;
      item.totalSold = (item.totalSold || 0) + unitsSold;
      item.totalRevenue = (item.totalRevenue || 0) + rev;
      item.totalProfit = (item.totalProfit || 0) + profit;

      totalEcoUnits += unitsSold;
      totalEcoProfit += profit;
    }

    if (totalEcoProfit > 0) {
      state.finance.cash += totalEcoProfit;
      if (typeof pushLedgerFn === 'function') {
        pushLedgerFn(totalEcoProfit, 'ecosystem_sales', 'صافي أرباح النظام البيئي (' + totalEcoUnits.toLocaleString('en-US') + ' ملحق وجهاز)');
      }
    }

    return { events: events, completedItem: completedItem, totalProfit: totalEcoProfit, totalUnits: totalEcoUnits };
  }

  PW.Ecosystem = {
    ensureEcosystemSlice: ensureEcosystemSlice,
    getOwnedProductByCategory: getOwnedProductByCategory,
    hasProductId: hasProductId,
    getEffectiveDevTerms: getEffectiveDevTerms,
    getEcosystemSummary: getEcosystemSummary,
    getPhoneSalesHaloMultiplier: getPhoneSalesHaloMultiplier,
    getEcosystemValuation: getEcosystemValuation,
    canStartEcoProject: canStartEcoProject,
    startEcoProject: startEcoProject,
    cancelEcoProject: cancelEcoProject,
    retireEcoProduct: retireEcoProduct,
    processWeeklyEcosystem: processWeeklyEcosystem
  };
})(window.PW = window.PW || {});
