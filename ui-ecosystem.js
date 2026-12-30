/* =========================================================
   واجهة النظام البيئي والملحقات الذكية (Ecosystem UI — Batch 17B-1)
   السماعات اللاسلكية، الساعات الذكية، الشواحن، والأجهزة اللوحية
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

  function buildEcosystemHTML() {
    if (!PW.EcosystemData || !PW.Ecosystem) {
      return '<div class="card"><div class="stat-hint">محرك النظام البيئي غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var comp = PW.Ecosystem.ensureEcosystemSlice(st);
    var catFilter = rt.ecoCatFilter || 'all';
    var summary = PW.Ecosystem.getEcosystemSummary(st);
    var actProj = comp.activeEcoProject;
    var cats = PW.EcosystemData.CATEGORIES;

    // 1. مؤشرات النظام البيئي العليا
    var html = '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">ولاء المنظومة</span><span class="stat-value" style="color:var(--accent);">' + summary.loyaltyScore + '/100</span><span class="stat-hint">' + summary.coveredCategories + ' / 4 فئات نشطة</span></div>' +
      '<div class="stat-box"><span class="stat-label">هالة مبيعات الهواتف</span><span class="stat-value ltr" style="color:var(--success);">+' + summary.phoneHaloPct + '%</span><span class="stat-hint">دفعة دائمة لكل هواتفك</span></div>' +
      '<div class="stat-box"><span class="stat-label">ربح الملحقات الأسبوعي</span><span class="stat-value ltr" style="color:var(--success);">+' + fmtMoney(summary.lastWeekProfit) + '</span><span class="stat-hint">إجمالي: ' + fmtMoney(summary.totalLifetimeProfit) + '</span></div>' +
      '<div class="stat-box"><span class="stat-label">قيمة النظام البيئي</span><span class="stat-value ltr" style="color:var(--info);">' + fmtMoney(summary.valuation) + '</span><span class="stat-hint">تُضاف لصافي تقييم الشركة</span></div>' +
    '</div>';

    // 2. شريط مكافأة المنظومة المتكاملة (Walled Garden)
    var gardenSlots = '';
    for (var c = 0; c < cats.length; c++) {
      var cat = cats[c];
      var ownedInCat = PW.Ecosystem.getOwnedProductByCategory(st, cat.id);
      gardenSlots += '<div class="eco-garden-slot' + (ownedInCat ? ' filled' : '') + '">' +
        '<span>' + cat.icon + ' ' + esc(cat.name) + '</span>' +
        '<span class="badge ' + (ownedInCat ? 'badge-success' : 'badge-info') + '">' + (ownedInCat ? ('مستوى ' + ownedInCat.tier + ' ✓') : 'غير متوفر') + '</span>' +
      '</div>';
    }

    html += '<div class="eco-garden-banner' + (summary.hasWalledGarden ? ' unlocked' : '') + '">' +
      '<div class="slider-top" style="flex-wrap:wrap;gap:6px;">' +
        '<strong style="font-size:0.92rem;">' + (summary.hasWalledGarden ? '🌿 المنظومة المتكاملة مفعّلة (Walled Garden) ✓' : '🎯 هدف المنظومة المتكاملة (Walled Garden): ' + summary.coveredCategories + ' / 4 فئات') + '</strong>' +
        '<span class="badge ' + (summary.hasWalledGarden ? 'badge-success' : 'badge-warning') + '">' + (summary.hasWalledGarden ? 'مكافآت نشطة!' : '+5% هالة هواتف • +18% مبيعات ملحقات • +15% تقييم') + '</span>' +
      '</div>' +
      '<div class="eco-garden-dots">' + gardenSlots + '</div>' +
    '</div>';

    // 3. بطاقة مشروع تطوير الملحق النشط حالياً
    if (actProj) {
      var doneW = Math.max(0, actProj.totalWeeks - actProj.remainingWeeks);
      var pct = Math.min(100, Math.max(8, Math.round((doneW / Math.max(1, actProj.totalWeeks)) * 100)));
      var actCat = PW.EcosystemData.getCategory(actProj.category);
      var refCash = Math.round(actProj.devCash * 0.5);
      var refRp = Math.round(actProj.devRp * 0.5);

      html += '<div class="eco-active-card">' +
        '<div class="rd-active-head">' +
          '<div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
              '<span class="badge badge-accent">جارٍ تطوير منتج نظام بيئي</span>' +
              '<span class="badge badge-info">' + actCat.icon + ' ' + esc(actCat.name) + ' • مستوى ' + actProj.tier + '</span>' +
            '</div>' +
            '<div style="font-weight:900;font-size:1rem;margin-top:4px;">' + esc(actProj.name) + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-danger btn-sm" data-action="eco-cancel">إلغاء (استرداد ' + fmtMoney(refCash) + ' + ' + refRp + 'RP)</button>' +
        '</div>' +
        '<div class="slider-top"><span class="stat-hint">بدأ: ' + esc(actProj.startedDateText) + '</span><strong style="color:var(--accent);font-size:0.84rem;">متبقي ' + actProj.remainingWeeks + ' من ' + actProj.totalWeeks + ' أسابيع (' + pct + '%)</strong></div>' +
        '<div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
      '</div>';
    }

    // 4. منتجات النظام البيئي المطروحة للبيع حالياً
    var activeOwned = [];
    for (var o = 0; o < comp.ecosystem.length; o++) {
      if (comp.ecosystem[o].status === 'on_sale') activeOwned.push(comp.ecosystem[o]);
    }

    if (activeOwned.length) {
      html += '<div class="card"><div class="card-header"><div><h2 class="card-title">منتجات نظامك البيئي المعروضة بالسوق (' + activeOwned.length + ')</h2><p class="card-subtitle">تحقق أرباحاً أسبوعية تلقائية مع كل هاتف تبيعه وترفع ولاء جمهورك</p></div></div><div class="eco-owned-grid">';
      for (var i = 0; i < activeOwned.length; i++) {
        var item = activeOwned[i];
        var itemCat = PW.EcosystemData.getCategory(item.category);
        var margin = item.retailPrice - item.unitCost;
        html += '<div class="eco-owned-card">' +
          '<div class="slider-top">' +
            '<strong style="font-size:0.93rem;">' + itemCat.icon + ' ' + esc(item.name) + '</strong>' +
            '<span class="badge badge-success">هالة +' + item.phoneHaloPct + '%</span>' +
          '</div>' +
          '<div class="stat-hint">السعر: $' + item.retailPrice + ' • ربح الوحدة: +$' + margin + ' • أسبوع ' + (item.weeksOnSale || 0) + '</div>' +
          '<div class="rd-cost-row">' +
            '<div class="compact-pill"><span class="compact-pill-label">مبيع الأسبوع</span><span class="compact-pill-val">' + (item.lastWeekUnits || 0).toLocaleString('en-US') + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">ربح الأسبوع</span><span class="compact-pill-val good">+' + fmtMoney(item.lastWeekProfit || 0) + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">إجمالي الأرباح</span><span class="compact-pill-val">' + fmtMoney(item.totalProfit || 0) + '</span></div>' +
          '</div>' +
          '<div class="slider-top">' +
            '<span class="stat-hint">إجمالي المباع: ' + (item.totalSold || 0).toLocaleString('en-US') + ' وحدة</span>' +
            '<button type="button" class="btn btn-danger btn-sm" data-action="eco-retire" data-id="' + item.id + '">إيقاف البيع</button>' +
          '</div>' +
        '</div>';
      }
      html += '</div></div>';
    }

    // 5. شريط تصفية الفئات الأربع
    var fHtml = '<div class="card">' +
      '<div class="card-header"><div><h2 class="card-title">كتالوج تطوير النظام البيئي (4 فئات × 3 أجيال)</h2><p class="card-subtitle">تتفاعل الملحقات مع أبحاث R&amp;D ومعالجك الخاص (خصم -15% لتطوير الساعات واللوحيات مع سيليكون خاص!)</p></div></div>' +
      '<div class="sup-filter-row">' +
        '<button type="button" class="sup-filter-btn' + (catFilter === 'all' ? ' active' : '') + '" data-eco-cat="all">الكل (12)</button>';
    for (var fi = 0; fi < cats.length; fi++) {
      fHtml += '<button type="button" class="sup-filter-btn' + (catFilter === cats[fi].id ? ' active' : '') + '" data-eco-cat="' + cats[fi].id + '">' + cats[fi].icon + ' ' + esc(cats[fi].name) + '</button>';
    }
    fHtml += '</div></div>';
    html += fHtml;

    // 6. عرض الفئات والمنتجات
    var hasGanRd = PW.RD ? PW.RD.isTechUnlocked(st, 'rd_gan_charging') : false;
    var hasAudioRd = PW.RD ? PW.RD.isTechUnlocked(st, 'rd_acoustic_metamaterial') : false;
    var hasCustomSoC = Boolean(st.supplyChain && st.supplyChain.customSoCs && st.supplyChain.customSoCs.length > 0);

    for (var ci = 0; ci < cats.length; ci++) {
      var cObj = cats[ci];
      if (catFilter !== 'all' && catFilter !== cObj.id) continue;

      var catProds = [];
      for (var p = 0; p < PW.EcosystemData.PRODUCTS.length; p++) {
        if (PW.EcosystemData.PRODUCTS[p].category === cObj.id) catProds.push(PW.EcosystemData.PRODUCTS[p]);
      }

      var synHint = '';
      if (cObj.id === 'charger' && hasGanRd) synHint = '<span class="badge badge-success">تآزر GaN (+25% مبيعات)</span>';
      else if (cObj.id === 'earbuds' && hasAudioRd) synHint = '<span class="badge badge-success">تآزر صوتي (+20% مبيعات)</span>';
      else if ((cObj.id === 'watch' || cObj.id === 'tablet') && hasCustomSoC) synHint = '<span class="badge badge-warning">★ سيليكون خاص (-15% تطوير / +15% مبيعات)</span>';

      html += '<div class="rd-branch-section">' +
        '<div class="rd-branch-header">' +
          '<span>' + cObj.icon + ' ' + esc(cObj.name) + '</span>' +
          (synHint || '<span class="badge badge-info">3 مستويات</span>') +
        '</div>' +
        '<div class="eco-catalog-grid">';

      for (var j = 0; j < catProds.length; j++) {
        var pr = catProds[j];
        var isOwned = PW.Ecosystem.hasProductId(st, pr.id);
        var isDev = actProj && actProj.productId === pr.id;
        var chk = PW.Ecosystem.canStartEcoProject(st, pr.id);
        var terms = PW.Ecosystem.getEffectiveDevTerms(st, pr);
        var unitMargin = pr.retailPrice - pr.unitCost;

        var cardCls = 'eco-prod-card' + (isOwned ? ' owned' : (isDev ? ' developing' : (!chk.ok ? ' locked' : '')));
        var statusBdg = isOwned
          ? '<span class="badge badge-success">بالسوق ✓</span>'
          : (isDev
              ? '<span class="badge badge-accent">قيد التطوير</span>'
              : (chk.ok
                  ? '<span class="badge badge-warning">جاهز للتطوير</span>'
                  : '<span class="badge badge-info">مستوى ' + pr.tier + '</span>'));

        var btnHtml = '';
        if (isOwned) {
          btnHtml = '<button type="button" class="btn btn-secondary btn-sm" disabled>معروض في متجرك حالياً ✓</button>';
        } else if (isDev) {
          btnHtml = '<button type="button" class="btn btn-primary btn-sm" disabled>قيد التطوير (' + actProj.remainingWeeks + ' أسبوع)</button>';
        } else {
          btnHtml = '<button type="button" class="btn ' + (chk.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="eco-start" data-id="' + pr.id + '"' + (chk.ok ? '' : ' disabled') + '>' +
            esc(chk.ok ? ('بدء التطوير (' + fmtMoney(terms.devCash) + ')') : chk.reason) +
          '</button>';
        }

        html += '<div class="' + cardCls + '">' +
          '<div class="rd-tech-head"><div class="rd-tech-title">' + esc(pr.name) + '</div>' + statusBdg + '</div>' +
          '<div class="stat-hint">' + esc(pr.desc) + '</div>' +
          '<div class="eco-synergy-strip">سعر $' + pr.retailPrice + ' (ربح +$' + unitMargin + '/وحدة) • هالة هواتف +' + pr.phoneHaloPct + '% • ولاء +' + pr.loyaltyPoints + '</div>' +
          '<div class="rd-cost-row">' +
            '<div class="compact-pill"><span class="compact-pill-label">التطوير</span><span class="compact-pill-val">' + fmtMoney(terms.devCash) + '</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">نقاط RP</span><span class="compact-pill-val">' + terms.devRp + ' RP</span></div>' +
            '<div class="compact-pill"><span class="compact-pill-label">المدة</span><span class="compact-pill-val">' + terms.devWeeks + ' أ</span></div>' +
          '</div>' +
          '<div class="stat-hint">معدل الاقتران: ' + Math.round(pr.attachRate * 100) + '% • ثقة مطلوبة: ' + pr.minTrust + '%+ • قيمة: ' + fmtMoney(pr.valuation) + '</div>' +
          btnHtml +
        '</div>';
      }

      html += '</div></div>';
    }

    return html;
  }

  PW.UIEcosystem = {
    buildEcosystemHTML: buildEcosystemHTML
  };
})(window.PW = window.PW || {});
