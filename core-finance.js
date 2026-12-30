/* =========================================================
   محرك المالية الحقيقي (Batch 19A: دمج رواتب مدراء الأقسام والفرق وخصم CFO)
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

  function getTotalRemainingDebt(finance) {
    var loans = (finance && finance.loans) || [];
    var sum = 0;
    for (var i = 0; i < loans.length; i++) if (loans[i].remainingBalance > 0) sum += loans[i].remainingBalance;
    return Math.round(sum);
  }

  function getWeeklyLoanPayments(finance) {
    var loans = (finance && finance.loans) || [];
    var sum = 0;
    for (var i = 0; i < loans.length; i++) {
      if (loans[i].remainingWeeks > 0 && loans[i].remainingBalance > 0) {
        sum += Math.min(loans[i].weeklyPayment, loans[i].remainingBalance);
      }
    }
    return Math.round(sum);
  }

  function getInventoryMetrics(state) {
    var phones = (state.catalog && state.catalog.releasedPhones) || [];
    var totalUnits = 0, bomValue = 0;
    for (var i = 0; i < phones.length; i++) {
      if (phones[i].status === 'on_sale' && phones[i].inventory > 0) {
        totalUnits += phones[i].inventory;
        bomValue += phones[i].inventory * (phones[i].bomCost || 100);
      }
    }
    var rate = PW.FinanceData ? PW.FinanceData.WAREHOUSE_COST_PER_UNIT_WEEK : 0.65;
    var whDisc = (PW.Office && PW.Office.getOfficeModifiers) ? PW.Office.getOfficeModifiers(state).warehouseDiscountMult : 1.0;
    return {
      unsoldUnits: totalUnits,
      inventoryBomValue: Math.round(bomValue),
      weeklyWarehouseCost: Math.round(totalUnits * rate * whDisc)
    };
  }

  function getWeeklyBurnBreakdown(state) {
    var rawOverhead = (state.finance && state.finance.weeklyOverhead) || 2800;
    var stfMods = (PW.Staff && PW.Staff.getStaffModifiers) ? PW.Staff.getStaffModifiers(state) : { weeklySalaries: 0, overheadDiscountMult: 1.0 };
    var overhead = Math.round(rawOverhead * (stfMods.overheadDiscountMult || 1.0));
    var staffSalaries = stfMods.weeklySalaries || 0;
    var inv = getInventoryMetrics(state);
    var loanPay = getWeeklyLoanPayments(state.finance);
    var rdBudget = PW.RD ? PW.RD.getWeeklyRdBudgetCost(state) : 0;
    var patentRoyalties = PW.RD ? PW.RD.getWeeklyPatentRoyalties(state) : 0;
    var ecoProfit = (PW.Ecosystem && PW.Ecosystem.getEcosystemSummary) ? PW.Ecosystem.getEcosystemSummary(state).lastWeekProfit : 0;
    return {
      overhead: overhead,
      staffSalaries: staffSalaries,
      warehouse: inv.weeklyWarehouseCost,
      unsoldUnits: inv.unsoldUnits,
      loanPayments: loanPay,
      rdBudget: rdBudget,
      patentRoyalties: patentRoyalties,
      ecoProfit: ecoProfit,
      totalWeeklyBurn: overhead + staffSalaries + inv.weeklyWarehouseCost + loanPay + rdBudget
    };
  }

  function getCompanyValuation(state) {
    var cash = (state.finance && state.finance.cash) || 0;
    var inv = getInventoryMetrics(state);
    var debt = getTotalRemainingDebt(state.finance);
    var trust = (state.company && state.company.brandTrust) || 20;
    var phones = (state.catalog && state.catalog.releasedPhones) || [];
    var lifetimeRev = 0;
    for (var i = 0; i < phones.length; i++) lifetimeRev += phones[i].totalRevenue || 0;

    var patentValue = PW.RD ? PW.RD.getPatentsValuation(state) : 0;
    var ecosystemValue = PW.Ecosystem ? PW.Ecosystem.getEcosystemValuation(state) : 0;
    var officeValue = PW.Office ? PW.Office.getOfficeValuation(state) : 0;
    var brandValue = Math.round(trust * 2800 + lifetimeRev * 0.18 + patentValue + ecosystemValue + officeValue);
    var netWorth = Math.round(cash + inv.inventoryBomValue + brandValue - debt);
    return {
      cash: Math.round(cash),
      inventoryValue: inv.inventoryBomValue,
      brandValue: brandValue,
      patentValue: patentValue,
      ecosystemValue: ecosystemValue,
      officeValue: officeValue,
      totalDebt: debt,
      netWorth: netWorth
    };
  }

  function getAvailableLoanOffers(state) {
    if (!PW.FinanceData) return [];
    var score = (state.finance && state.finance.creditScore) || 70;
    var tier = PW.FinanceData.getCreditTier(score);
    var activeLoans = (state.finance && state.finance.loans) || [];
    var activeCount = 0;
    for (var a = 0; a < activeLoans.length; a++) if (activeLoans[a].remainingBalance > 0) activeCount += 1;

    var loanDisc = (PW.Office && PW.Office.getOfficeModifiers) ? (PW.Office.getOfficeModifiers(state).loanRateDiscountPct || 0) : 0;
    var offers = PW.FinanceData.LOAN_OFFERS, out = [];
    for (var i = 0; i < offers.length; i++) {
      var o = offers[i];
      var adjRate = Number(clamp(o.baseInterestPct + tier.rateMod - loanDisc, 3.5, 24.0).toFixed(1));
      var totalRepayable = Math.round(o.principal * (1 + adjRate / 100));
      var weeklyPayment = Math.ceil(totalRepayable / o.weeks);
      var canTake = score >= o.minCreditScore && activeCount < 3;
      var reason = activeCount >= 3 ? 'لديك 3 قروض نشطة بالفعل (الحد الأقصى).' : (score < o.minCreditScore ? 'يتطلب تصنيفاً ائتمانياً ' + o.minCreditScore + '+ (تصنيفك ' + score + ').' : '');
      out.push({
        id: o.id, name: o.name, bank: o.bank, desc: o.desc, principal: o.principal,
        interestPct: adjRate, weeks: o.weeks, totalRepayable: totalRepayable,
        weeklyPayment: weeklyPayment, minCreditScore: o.minCreditScore, canTake: canTake, reason: reason
      });
    }
    return out;
  }

  function buildLoanRecord(state, offerId, dateText) {
    var list = getAvailableLoanOffers(state), chosen = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === offerId) { chosen = list[i]; break; }
    if (!chosen || !chosen.canTake) return { ok: false, reason: (chosen && chosen.reason) || 'العرض غير متاح.' };
    var rand = Math.floor(Math.random() * 99999).toString(36);
    return {
      ok: true,
      loan: {
        id: 'ln_' + Date.now().toString(36) + '_' + rand, offerId: chosen.id, name: chosen.name, bank: chosen.bank,
        principal: chosen.principal, interestPct: chosen.interestPct, totalRepayable: chosen.totalRepayable,
        remainingBalance: chosen.totalRepayable, weeklyPayment: chosen.weeklyPayment,
        totalWeeks: chosen.weeks, remainingWeeks: chosen.weeks, takenDateText: dateText
      }
    };
  }

  function getEarlyPayoffAmount(loan) {
    if (!loan || loan.remainingBalance <= 0) return 0;
    return Math.round(loan.remainingBalance * 0.95);
  }

  function getFinancialHealth(state) {
    var burn = getWeeklyBurnBreakdown(state);
    var cash = (state.finance && state.finance.cash) || 0;
    var score = (state.finance && state.finance.creditScore) || 70;
    var tier = PW.FinanceData ? PW.FinanceData.getCreditTier(score) : { label: 'جيد', badge: 'badge-accent' };
    var netBurn = Math.max(0, burn.totalWeeklyBurn - burn.patentRoyalties - burn.ecoProfit);
    var runwayWeeks = netBurn > 0 ? Math.max(0, Math.floor(cash / netBurn)) : 999;
    return {
      runwayWeeks: runwayWeeks, creditScore: score, creditTierLabel: tier.label,
      creditBadge: tier.badge, burn: burn, valuation: getCompanyValuation(state)
    };
  }

  function processWeeklyFinance(state, pushLedgerFn) {
    var fin = state.finance, events = [], burn = getWeeklyBurnBreakdown(state);

    if (burn.patentRoyalties > 0) {
      fin.cash += burn.patentRoyalties;
      pushLedgerFn(burn.patentRoyalties, 'patent_royalty', 'إتاوات ترخيص براءات الاختراع (' + state.rd.patents.length + ' براءة)');
    }

    fin.cash -= burn.overhead;
    pushLedgerFn(-burn.overhead, 'overhead', 'مصاريف تشغيل وإيجار المقر الأسبوعية');

    if (burn.staffSalaries > 0) {
      fin.cash -= burn.staffSalaries;
      pushLedgerFn(-burn.staffSalaries, 'staff_salaries', 'رواتب مدراء الأقسام والفرق (AI) الأسبوعية');
    }

    if (burn.rdBudget > 0) {
      fin.cash -= burn.rdBudget;
      pushLedgerFn(-burn.rdBudget, 'rd_budget', 'ميزانية مختبر البحث والتطوير R&D الأسبوعية');
    }

    if (burn.warehouse > 0) {
      fin.cash -= burn.warehouse;
      pushLedgerFn(-burn.warehouse, 'warehouse', 'إيجار مستودعات وتخزين (' + burn.unsoldUnits.toLocaleString('en-US') + ' هاتف غير مباع)');
    }

    var loans = fin.loans || [], paidLoanTotal = 0, finishedNames = [];
    for (var i = loans.length - 1; i >= 0; i--) {
      var ln = loans[i];
      if (ln.remainingBalance <= 0) { loans.splice(i, 1); continue; }
      var due = Math.min(ln.weeklyPayment, ln.remainingBalance);
      fin.cash -= due; ln.remainingBalance -= due; ln.remainingWeeks = Math.max(0, ln.remainingWeeks - 1);
      paidLoanTotal += due;
      if (ln.remainingBalance <= 0) { finishedNames.push(ln.name); loans.splice(i, 1); }
    }
    if (paidLoanTotal > 0) pushLedgerFn(-paidLoanTotal, 'loan_payment', 'أقساط القروض البنكية الأسبوعية');

    if (finishedNames.length > 0) {
      fin.creditScore = Math.min(100, (fin.creditScore || 70) + 5 * finishedNames.length);
      events.push({ type: 'finance', text: 'تم سداد «' + finishedNames.join('، ') + '» بالكامل! ارتفع تصنيفك الائتماني إلى ' + fin.creditScore + '.' });
    } else if (paidLoanTotal > 0 && fin.cash >= 0 && (state.clock.week % 4 === 0)) {
      fin.creditScore = Math.min(100, (fin.creditScore || 70) + 1);
    }

    if (fin.cash < 0) {
      fin.creditScore = Math.max(20, (fin.creditScore || 70) - 3);
      events.push({ type: 'danger', text: 'إنذار عجز سيولة! رصيدك سالب ($' + Math.round(fin.cash).toLocaleString('en-US') + ').' });
    } else if (fin.cash < 25000 && fin.cash + burn.totalWeeklyBurn >= 25000) {
      events.push({ type: 'warning', text: 'تحذير سيولة: الرصيد النقدي هبط تحت $25,000!' });
    }

    return { burn: burn, paidLoanTotal: paidLoanTotal, events: events };
  }

  PW.Finance = {
    getTotalRemainingDebt: getTotalRemainingDebt,
    getWeeklyLoanPayments: getWeeklyLoanPayments,
    getInventoryMetrics: getInventoryMetrics,
    getWeeklyBurnBreakdown: getWeeklyBurnBreakdown,
    getCompanyValuation: getCompanyValuation,
    getAvailableLoanOffers: getAvailableLoanOffers,
    buildLoanRecord: buildLoanRecord,
    getEarlyPayoffAmount: getEarlyPayoffAmount,
    getFinancialHealth: getFinancialHealth,
    processWeeklyFinance: processWeeklyFinance
  };
})(window.PW = window.PW || {});
