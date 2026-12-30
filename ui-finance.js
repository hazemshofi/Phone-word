/* =========================================================
   واجهة النظام المالي والبنك والقروض وبراءات الاختراع والمنظومة والمقر والفرق (Batch 19B-1)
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

  function renderQuarterlyChartSVG(reports) {
    if (!reports || reports.length === 0) {
      return '<div class="stat-hint" style="text-align:center;padding:12px 0;">سيظهر الرسم البياني للأرباح والخسائر تلقائياً عند إغلاق أول ربع سنة (12 أسبوعاً).</div>';
    }

    var slice = reports.slice(0, 8).reverse();
    var W = 340, H = 132, padL = 14, padR = 14, padT = 14, padB = 26;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var maxVal = 10000;
    for (var i = 0; i < slice.length; i++) {
      if (slice[i].income > maxVal) maxVal = slice[i].income;
      if (slice[i].expense > maxVal) maxVal = slice[i].expense;
    }

    var groupW = plotW / Math.max(1, slice.length);
    var barW = Math.min(14, Math.max(6, groupW * 0.28));
    var barsSvg = '';

    for (var j = 0; j < slice.length; j++) {
      var r = slice[j];
      var cx = padL + groupW * j + groupW / 2;
      var incH = Math.max(2, (r.income / maxVal) * plotH);
      var expH = Math.max(2, (r.expense / maxVal) * plotH);
      var incY = (padT + plotH - incH).toFixed(1);
      var expY = (padT + plotH - expH).toFixed(1);

      barsSvg +=
        '<rect x="' + (cx - barW - 1.5).toFixed(1) + '" y="' + incY + '" width="' + barW.toFixed(1) + '" height="' + incH.toFixed(1) + '" rx="2" fill="#34d399"/>' +
        '<rect x="' + (cx + 1.5).toFixed(1) + '" y="' + expY + '" width="' + barW.toFixed(1) + '" height="' + expH.toFixed(1) + '" rx="2" fill="#f87171"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" fill="#94a3b8" font-size="7.5" font-family="monospace">' + esc(r.period.replace(' ', '')) + '</text>';
    }

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="pnl-svg" xmlns="http://www.w3.org/2000/svg">' +
      '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="rgba(148,163,184,0.28)" stroke-width="1"/>' +
      barsSvg +
      '</svg>' +
      '<div class="lab-legend">' +
        '<span><i style="background:#34d399"></i>إيرادات الربع</span>' +
        '<span><i style="background:#f87171"></i>مصاريف الربع</span>' +
      '</div>';
  }

  function renderFinance() {
    var root = document.getElementById('finance-root');
    if (!root || !PW.Finance) return;

    var st = PW.State.getState();
    var fin = st.finance;
    var health = PW.Finance.getFinancialHealth(st);
    var val = health.valuation;
    var burn = health.burn;
    var offers = PW.Finance.getAvailableLoanOffers(st);
    var activeLoans = fin.loans || [];
    var patentVal = val.patentValue || 0;
    var ecoVal = val.ecosystemValue || 0;
    var officeVal = val.officeValue || 0;
    var patentRoyalties = burn.patentRoyalties || 0;
    var ecoProfit = burn.ecoProfit || 0;
    var rdBudget = burn.rdBudget || 0;
    var staffSalaries = burn.staffSalaries || 0;

    var offMods = (PW.Office && PW.Office.getOfficeModifiers) ? PW.Office.getOfficeModifiers(st) : { warehouseDiscountMult: 1, loanRateDiscountPct: 0 };
    var whDiscPct = Math.round((1 - (offMods.warehouseDiscountMult || 1)) * 100);
    var loanDiscPct = offMods.loanRateDiscountPct || 0;

    var runwayTxt = health.runwayWeeks >= 999 ? '∞' : (health.runwayWeeks + ' أسبوع');
    var runwayCls = health.runwayWeeks < 6 ? 'bad' : (health.runwayWeeks < 14 ? 'warn' : 'good');

    var brandSubParts = [];
    if (officeVal > 0) brandSubParts.push(fmtMoney(officeVal) + ' مقر');
    if (patentVal > 0) brandSubParts.push(fmtMoney(patentVal) + ' براءات');
    if (ecoVal > 0) brandSubParts.push(fmtMoney(ecoVal) + ' منظومة');

    var valuationHtml = '<div class="valuation-banner">' +
      '<div class="valuation-top">' +
        '<div>' +
          '<div class="stat-label">صافي تقييم الشركة (Net Worth)</div>' +
          '<div class="valuation-amount">' + fmtMoney(val.netWorth) + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
          '<span class="badge ' + health.creditBadge + '">الائتمان: ' + health.creditScore + ' (' + esc(health.creditTierLabel) + ')</span>' +
          '<span class="badge ' + (runwayCls === 'bad' ? 'badge-danger' : (runwayCls === 'warn' ? 'badge-warning' : 'badge-success')) + '">الصمود: ' + runwayTxt + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="stats-grid">' +
        '<div class="stat-box"><span class="stat-label">السيولة النقدية</span><span class="stat-value ltr" style="color:' + (val.cash < 0 ? 'var(--danger)' : 'var(--success)') + ';">' + fmtMoney(val.cash) + '</span></div>' +
        '<div class="stat-box"><span class="stat-label">قيمة المخزون (BOM)</span><span class="stat-value ltr">' + fmtMoney(val.inventoryValue) + '</span></div>' +
        '<div class="stat-box"><span class="stat-label">العلامة والأصول</span><span class="stat-value ltr" style="color:var(--info);">' + fmtMoney(val.brandValue) + '</span>' + (brandSubParts.length ? '<span class="stat-hint">' + esc(brandSubParts.join(' • ')) + '</span>' : '') + '</div>' +
        '<div class="stat-box"><span class="stat-label">إجمالي الديون</span><span class="stat-value ltr" style="color:' + (val.totalDebt > 0 ? 'var(--danger)' : 'var(--text-primary)') + ';">' + fmtMoney(val.totalDebt) + '</span></div>' +
      '</div>' +
    '</div>';

    var passiveIncome = patentRoyalties + ecoProfit;
    var finRoomNote = (whDiscPct > 0 || loanDiscPct > 0)
      ? (' • خصم قاعة المالية: مستودع -' + whDiscPct + '% وفوائد -' + loanDiscPct + '%')
      : '';

    var burnHtml = '<div class="card">' +
      '<div class="card-header">' +
        '<div><h2 class="card-title">التدفق الأسبوعي والمصاريف الثابتة</h2><p class="card-subtitle">إجمالي الالتزامات: <strong style="direction:ltr;color:var(--danger);">-' + fmtMoney(burn.totalWeeklyBurn) + '/أ</strong>' + (passiveIncome > 0 ? (' • دخل جانبي: <strong style="direction:ltr;color:var(--success);">+' + fmtMoney(passiveIncome) + '/أ</strong>') : '') + esc(finRoomNote) + '</p></div>' +
        '<span class="badge badge-info">ربع حالي: +' + fmtMoney(fin.quarterIncome) + ' / -' + fmtMoney(fin.quarterExpense) + '</span>' +
      '</div>' +
      '<div class="burn-breakdown-grid cols-fin-7">' +
        '<div class="compact-pill"><span class="compact-pill-label">مقر وغرف</span><span class="compact-pill-val">-' + fmtMoney(burn.overhead) + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">رواتب الفرق</span><span class="compact-pill-val ' + (staffSalaries > 0 ? 'warn' : '') + '">-' + fmtMoney(staffSalaries) + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">مستودع (' + burn.unsoldUnits.toLocaleString('en-US') + ')</span><span class="compact-pill-val ' + (burn.warehouse > 1200 ? 'warn' : '') + '">-' + fmtMoney(burn.warehouse) + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">أقساط قروض</span><span class="compact-pill-val ' + (burn.loanPayments > 0 ? 'bad' : '') + '">-' + fmtMoney(burn.loanPayments) + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">مختبر R&amp;D</span><span class="compact-pill-val ' + (rdBudget > 0 ? 'warn' : '') + '">-' + fmtMoney(rdBudget) + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">إتاوات براءات</span><span class="compact-pill-val ' + (patentRoyalties > 0 ? 'good' : '') + '">+' + fmtMoney(patentRoyalties) + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">النظام البيئي</span><span class="compact-pill-val ' + (ecoProfit > 0 ? 'good' : '') + '">+' + fmtMoney(ecoProfit) + '</span></div>' +
      '</div>' +
    '</div>';

    var activeLoansHtml = '';
    if (activeLoans.length) {
      activeLoansHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">القروض النشطة (' + activeLoans.length + ' / 3)</h2><p class="card-subtitle">السداد المبكر الكامل يمنحك خصم 5% ويرفع تصنيفك الائتماني +6 نقاط</p></div></div><div class="loan-grid">';
      for (var i = 0; i < activeLoans.length; i++) {
        var ln = activeLoans[i];
        var payoff = PW.Finance.getEarlyPayoffAmount(ln);
        var canPayoff = fin.cash >= payoff;
        var paidPct = Math.round(((ln.totalRepayable - ln.remainingBalance) / Math.max(1, ln.totalRepayable)) * 100);
        activeLoansHtml += '<div class="loan-card active-loan">' +
          '<div class="loan-head"><strong>' + esc(ln.name) + '</strong><span class="badge badge-warning">متبقي ' + ln.remainingWeeks + ' أسبوع</span></div>' +
          '<div class="stat-hint">' + esc(ln.bank) + ' • فائدة ' + ln.interestPct + '%</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + paidPct + '%;"></div></div>' +
          '<div class="loan-meta-grid">' +
            '<div class="compact-pill"><span class="compact-pill-label">المتبقي</span><span class="compact-pill-val bad">' + fmtMoney(ln.remainingBalance) + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">القسط الأسبوعي</span><span class="compact-pill-val">' + fmtMoney(ln.weeklyPayment) + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">سداد مبكر (-5%)</span><span class="compact-pill-val good">' + fmtMoney(payoff) + '</span></div>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="finance-repay-loan" data-id="' + ln.id + '"' + (canPayoff ? '' : ' disabled') + '>' +
            (canPayoff ? 'سداد مبكر كامل (' + fmtMoney(payoff) + ')' : 'السيولة لا تكفي للسداد المبكر') +
          '</button>' +
        '</div>';
      }
      activeLoansHtml += '</div></div>';
    }

    var offersHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">البنوك وعروض التمويل</h2><p class="card-subtitle">تتغيّر نسبة الفائدة تلقائياً حسب تصنيفك الائتماني (' + health.creditScore + ')' + (loanDiscPct > 0 ? (' وخصم قاعة المالية (-' + loanDiscPct + '%)') : '') + '</p></div></div><div class="loan-grid">';
    for (var o = 0; o < offers.length; o++) {
      var of = offers[o];
      offersHtml += '<div class="loan-card' + (of.canTake ? '' : ' locked') + '">' +
        '<div class="loan-head"><strong>' + esc(of.name) + '</strong><span class="badge badge-success" style="direction:ltr;">' + fmtMoney(of.principal) + '</span></div>' +
        '<div class="stat-hint">' + esc(of.bank) + ' • ' + esc(of.desc) + '</div>' +
        '<div class="loan-meta-grid">' +
          '<div class="compact-pill"><span class="compact-pill-label">الفائدة</span><span class="compact-pill-val">' + of.interestPct + '%</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">المدة</span><span class="compact-pill-val">' + of.weeks + ' أسبوع</span></div>' +
          '<div class="compact-pill"><span class="compact-pill-label">القسط الأسبوعي</span><span class="compact-pill-val">' + fmtMoney(of.weeklyPayment) + '</span></div>' +
        '</div>' +
        '<button type="button" class="btn ' + (of.canTake ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="finance-take-loan" data-id="' + of.id + '"' + (of.canTake ? '' : ' disabled') + '>' +
          (of.canTake ? 'استلام التمويل الآن (' + fmtMoney(of.principal) + ')' : esc(of.reason)) +
        '</button>' +
      '</div>';
    }
    offersHtml += '</div></div>';

    var repRows = '';
    if (!fin.quarterlyReports.length) {
      repRows = '<div class="stat-hint">يصدر أول تقرير مالي تلقائياً مع نهاية الربع الأول (12 أسبوعاً).</div>';
    } else {
      for (var r = 0; r < fin.quarterlyReports.length; r++) {
        var rep = fin.quarterlyReports[r];
        var nCls = rep.net >= 0 ? 'amount-pos' : 'amount-neg';
        repRows += '<div class="ledger-row">' +
          '<div><div style="font-weight:700;">' + esc(rep.period) + '</div><div style="font-size:0.74rem;color:var(--text-muted);">إغلاق: ' + fmtMoney(rep.endingCash) + ' • دخل ' + fmtMoney(rep.income) + '</div></div>' +
          '<div class="' + nCls + '">' + (rep.net >= 0 ? '+' : '') + fmtMoney(rep.net) + '</div>' +
        '</div>';
      }
    }

    var reportsHtml = '<div class="card">' +
      '<div class="card-header"><h2 class="card-title">تحليل الأرباح والخسائر الربع سنوي</h2></div>' +
      '<div class="pnl-chart-box">' + renderQuarterlyChartSVG(fin.quarterlyReports) + '</div>' +
      '<div class="ledger-table">' + repRows + '</div>' +
    '</div>';

    var ledRows = '';
    if (!fin.recentLedger.length) {
      ledRows = '<div class="stat-hint">لا توجد حركات مالية بعد.</div>';
    } else {
      var limit = Math.min(fin.recentLedger.length, 30);
      for (var l = 0; l < limit; l++) {
        var tx = fin.recentLedger[l];
        var tCls = tx.amount >= 0 ? 'amount-pos' : 'amount-neg';
        ledRows += '<div class="ledger-row">' +
          '<div><div style="font-weight:600;">' + esc(tx.label) + '</div><div style="font-size:0.74rem;color:var(--text-muted);">' + esc(tx.dateText) + '</div></div>' +
          '<div class="' + tCls + '">' + (tx.amount >= 0 ? '+' : '') + fmtMoney(tx.amount) + '</div>' +
        '</div>';
      }
    }

    var ledgerHtml = '<div class="card"><div class="card-header"><h2 class="card-title">دفتر الحركات المالية الأخيرة</h2></div><div class="ledger-table">' + ledRows + '</div></div>';

    root.innerHTML = valuationHtml + burnHtml + activeLoansHtml + offersHtml + reportsHtml + ledgerHtml;
  }

  PW.UIFinance = { renderFinance: renderFinance };
})(window.PW = window.PW || {});
