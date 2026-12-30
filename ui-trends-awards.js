/* =========================================================
   واجهة المواسم السنوية، الترندات، حروب الشرائح، وجوائز العام (Batch 14B)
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

  function fmtDeltaPct(mult) {
    var pct = Math.round((Number(mult) - 1) * 100);
    if (pct === 0) return '0%';
    return (pct > 0 ? '+' : '') + pct + '%';
  }

  /* ---------------------------------------------------------
     بطاقة نبض الموسم والترند السريعة في لوحة المقر (Dashboard)
     --------------------------------------------------------- */
  function buildDashboardPulseHTML() {
    if (!PW.TrendsAwards || !PW.TrendsAwardsData) return '';
    var st = PW.State.getState();
    var mk = PW.TrendsAwards.ensureTrendsAwardsSlice(st);
    var season = PW.TrendsAwards.getCurrentSeason(st);
    var trend = PW.TrendsAwards.getActiveTrendDef(st);
    var activeEvents = mk.activeEvents || [];
    var html = '';

    // 1. شريط إعلان حفل جوائز العام المعلّق إن وُجد
    if (mk.pendingAwardCeremonyId) {
      var pending = findCeremony(st, mk.pendingAwardCeremonyId);
      if (pending) {
        html += '<div class="awards-alert-banner" style="margin-bottom:10px;">' +
          '<div style="flex:1;min-width:200px;">' +
            '<div style="font-weight:900;font-size:0.96rem;color:var(--warning);">🏆 نتائج حفل جوائز عالم الهواتف ' + pending.year + ' جاهزة!</div>' +
            '<div class="stat-hint" style="color:var(--text-primary);margin-top:2px;">' +
              (pending.playerWinsCount > 0
                ? ('مبروك! حصدت شركتك ' + pending.playerWinsCount + ' جوائز ومكافآت نقدية بقيمة ' + fmtMoney(pending.totalPlayerCashPrize) + '!')
                : 'اطّلع على الهواتف الفائزة بالـ 6 جوائز هذا العام!') +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-awards-modal" data-id="' + pending.id + '">عرض حفل الجوائز</button>' +
        '</div>';
      }
    }

    var evBadge = activeEvents.length > 0
      ? '<span class="badge ' + (activeEvents[0].severity === 'warning' ? 'badge-warning' : 'badge-success') + '">🌍 ' + esc(activeEvents[0].title) + ' (' + activeEvents[0].weeksLeft + 'أ)</span>'
      : '<span class="badge badge-info">أجواء عالمية مستقرة</span>';

    html += '<div class="season-pulse-card">' +
      '<div class="season-pulse-top">' +
        '<div>' +
          '<div style="font-weight:800;font-size:0.92rem;">' + esc(season.name) + ' • ' + (trend ? (trend.icon + ' ' + esc(trend.name)) : '') + '</div>' +
          '<div class="stat-hint">' + (trend ? esc(trend.desc) : esc(season.desc)) + '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="go-trends">التفاصيل والجوائز</button>' +
      '</div>' +
      '<div class="season-pills-row">' +
        '<span class="badge ' + (season.globalMult >= 1.12 ? 'badge-success' : 'badge-accent') + '">طلب الموسم: ' + fmtDeltaPct(season.globalMult) + '</span>' +
        evBadge +
      '</div>' +
    '</div>';

    return html;
  }

  /* ---------------------------------------------------------
     لوحة المواسم والترندات وحروب الشرائح وقاعة الجوائز (Market Tab #3)
     --------------------------------------------------------- */
  function buildTrendsAwardsHTML() {
    if (!PW.TrendsAwards || !PW.TrendsAwardsData) {
      return '<div class="card"><div class="stat-hint">محرك المواسم والجوائز غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var mk = PW.TrendsAwards.ensureTrendsAwardsSlice(st);
    var season = PW.TrendsAwards.getCurrentSeason(st);
    var trend = PW.TrendsAwards.getActiveTrendDef(st);
    var leaders = PW.TrendsAwards.computeSegmentLeaders(st);
    var activeEvents = mk.activeEvents || [];
    var awardsHistory = mk.awards || [];

    // حساب تيجان الشرائح التي يتصدرها اللاعب + إجمالي جوائز شركته
    var playerCrowns = 0;
    var segKeys = Object.keys(leaders);
    for (var s = 0; s < segKeys.length; s++) {
      if (leaders[segKeys[s]] && leaders[segKeys[s]].isPlayer) playerCrowns += 1;
    }

    var totalCompanyAwards = 0;
    var totalAwardPrizes = 0;
    for (var a = 0; a < awardsHistory.length; a++) {
      totalCompanyAwards += awardsHistory[a].playerWinsCount || 0;
      totalAwardPrizes += awardsHistory[a].totalPlayerCashPrize || 0;
    }

    // حساب الأسابيع المتبقية حتى حفل جوائز العام القادم
    var c = st.clock;
    var weeksPassedThisYear = ((c.quarter - 1) * 12) + (c.week - 1);
    var weeksToCeremony = Math.max(1, 48 - weeksPassedThisYear);

    // 1. مؤشرات علوية
    var html = '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">الموسم الحالي</span><span class="stat-value">' + esc(season.shortName) + '</span><span class="stat-hint">تأثير عالمي ' + fmtDeltaPct(season.globalMult) + '</span></div>' +
      '<div class="stat-box"><span class="stat-label">الترند السائد</span><span class="stat-value" style="font-size:0.9rem;">' + (trend ? (trend.icon + ' ' + esc(PW.Market.getSegmentName(trend.focusSegment))) : '—') + '</span><span class="stat-hint">يتجدّد كل ربع سنة</span></div>' +
      '<div class="stat-box"><span class="stat-label">تيجان الشرائح</span><span class="stat-value" style="color:var(--warning);">' + playerCrowns + ' / 5</span><span class="stat-hint">صدارة شرائح السوق</span></div>' +
      '<div class="stat-box"><span class="stat-label">جوائز شركتك</span><span class="stat-value" style="color:var(--success);">🏆 ' + totalCompanyAwards + '</span><span class="stat-hint">' + (totalAwardPrizes > 0 ? ('مكافآت ' + fmtMoney(totalAwardPrizes)) : ('الحفل بعد ' + weeksToCeremony + ' أسبوع')) + '</span></div>' +
    '</div>';

    // 2. الأحداث العالمية النشطة حالياً
    if (activeEvents.length > 0) {
      for (var e = 0; e < activeEvents.length; e++) {
        var ev = activeEvents[e];
        var pctLeft = Math.max(8, Math.round((ev.weeksLeft / Math.max(1, ev.totalWeeks)) * 100));
        var evCls = ev.severity === 'warning' ? 'warning' : (ev.severity === 'positive' ? 'positive' : '');
        html += '<div class="global-event-card ' + evCls + '">' +
          '<div class="slider-top"><strong>🌍 حدث عالمي نشط: ' + esc(ev.title) + '</strong><span class="badge badge-accent">متبقي ' + ev.weeksLeft + ' أسابيع</span></div>' +
          '<div class="stat-hint" style="color:var(--text-primary);">' + esc(ev.desc) + '</div>' +
          '<div class="progress-track" style="height:6px;"><div class="progress-fill" style="width:' + pctLeft + '%;"></div></div>' +
        '</div>';
      }
    }

    // 3. بطاقة الموسم والترند وتأثيرهما على الشرائح الخمس
    var tagHints = '';
    if (trend && trend.tagBonuses) {
      var tKeys = Object.keys(trend.tagBonuses);
      for (var tk = 0; tk < tKeys.length; tk++) {
        var tCode = tKeys[tk];
        var tVal = trend.tagBonuses[tCode];
        var tCls = tVal >= 1 ? 'badge-success' : 'badge-danger';
        tagHints += '<span class="badge ' + tCls + '">' + esc(tCode) + ' ' + fmtDeltaPct(tVal) + '</span>';
      }
    }

    var segMultHtml = '';
    var segs = PW.Market.SEGMENTS;
    for (var sm = 0; sm < segs.length; sm++) {
      var sg = segs[sm];
      var mult = PW.TrendsAwards.getSegmentDemandMultiplier(st, sg.id);
      var pillCls = mult >= 1.12 ? 'hot' : (mult <= 0.93 ? 'cold' : '');
      segMultHtml += '<div class="demand-mult-pill ' + pillCls + '">' +
        '<span class="compact-pill-label">' + esc(sg.name) + '</span>' +
        '<span class="demand-mult-val">' + fmtDeltaPct(mult) + '</span>' +
      '</div>';
    }

    html += '<div class="card">' +
      '<div class="card-header">' +
        '<div><h2 class="card-title">' + (trend ? (trend.icon + ' ' + esc(trend.name)) : 'الموسم والترند') + '</h2><p class="card-subtitle">' + esc(season.name) + ' — ' + esc(season.desc) + '</p></div>' +
        '<span class="badge badge-info">Q' + c.quarter + ' ' + c.year + '</span>' +
      '</div>' +
      '<div class="stat-hint" style="margin-bottom:8px;">' + (trend ? esc(trend.desc) : '') + '</div>' +
      (tagHints ? '<div class="project-tags" style="margin-bottom:10px;">' + tagHints + '</div>' : '') +
      '<div class="stat-hint" style="margin-bottom:6px;">صافي معامل الطلب الحي للشرائح الخمس (الموسم + الترند + الأحداث):</div>' +
      '<div class="demand-mult-grid">' + segMultHtml + '</div>' +
    '</div>';

    // 4. حروب الشرائح الخمس (متصدّر كل شريحة الآن)
    var warsHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">حروب الشرائح السوقية الخمس (المتصدّر الآن)</h2><p class="card-subtitle">انتزع صدارة الشرائح من الشركات الـ 8 عبر تصميم هواتف متخصصة تتفوق فيزيائياً وسعرياً</p></div></div><div class="seg-wars-grid">';
    for (var sw = 0; sw < segs.length; sw++) {
      var segDef = segs[sw];
      var ld = leaders[segDef.id];
      if (!ld) continue;
      warsHtml += '<div class="seg-war-card' + (ld.isPlayer ? ' is-player' : '') + '">' +
        '<div class="seg-war-head">' +
          '<strong style="font-size:0.86rem;">' + (ld.isPlayer ? '👑 ' : '') + esc(segDef.name) + '</strong>' +
          '<span class="badge ' + (ld.isPlayer ? 'badge-warning' : 'badge-info') + '">' + esc(ld.companyName) + '</span>' +
        '</div>' +
        '<div style="font-weight:800;font-size:0.9rem;color:' + (ld.isPlayer ? 'var(--accent)' : 'var(--text-primary)') + ';">' + esc(ld.phoneName) + '</div>' +
        '<div class="stat-hint">السعر: $' + ld.price + ' • جاذبية الشريحة: ' + ld.segmentScore + '/100 • المراجعات: ' + ld.avgScore + '/10</div>' +
      '</div>';
    }
    warsHtml += '</div></div>';
    html += warsHtml;

    // 5. قاعة الكؤوس وأرشيف حفلات جوائز العام
    var awardsSection = '<div class="card"><div class="card-header"><div><h2 class="card-title">🏆 حفل جوائز «عالم الهواتف» السنوي</h2><p class="card-subtitle">يُقام تلقائياً نهاية كل عام (بعد ' + weeksToCeremony + ' أسبوع لحفل ' + c.year + ') وتمنح الجوائز كاشاً وثقة ودفعة مبيعات!</p></div></div>';

    if (awardsHistory.length > 0) {
      awardsSection += '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">';
      for (var h = 0; h < awardsHistory.length; h++) {
        var cer = awardsHistory[h];
        var gotyWin = cer.winners && cer.winners[0];
        awardsSection += '<div class="award-archive-row">' +
          '<div>' +
            '<div style="font-weight:800;font-size:0.92rem;">حفل جوائز عام ' + cer.year + ' ' +
              (cer.playerWinsCount > 0 ? '<span class="badge badge-success">فزت بـ ' + cer.playerWinsCount + ' جوائز</span>' : '<span class="badge badge-info">0 جوائز لشركتك</span>') +
            '</div>' +
            '<div class="stat-hint">هاتف العام: ' + (gotyWin ? (esc(gotyWin.phoneName) + ' (' + esc(gotyWin.companyName) + ')') : '—') +
              (cer.totalPlayerCashPrize > 0 ? (' • مكافأتك: +' + fmtMoney(cer.totalPlayerCashPrize)) : '') +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-awards-modal" data-id="' + cer.id + '">عرض الفائزين (6)</button>' +
        '</div>';
      }
      awardsSection += '</div>';
    }

    // استعراض فئات الجوائز الـ 6 وجوائزها
    var cats = PW.TrendsAwardsData.AWARD_CATEGORIES;
    awardsSection += '<div class="stat-hint" style="margin-bottom:7px;">فئات الجوائز السنوية الـ 6 ومكافآتها:</div><div class="awards-grid">';
    for (var ci = 0; ci < cats.length; ci++) {
      var cat = cats[ci];
      awardsSection += '<div class="award-cat-card">' +
        '<div class="seg-war-head"><strong>' + cat.icon + ' ' + esc(cat.title) + '</strong><span class="badge badge-success">+' + fmtMoney(cat.cashPrize) + '</span></div>' +
        '<div class="stat-hint">' + esc(cat.desc) + '</div>' +
        '<div class="project-tags"><span class="badge badge-info">ثقة +' + cat.trustBonus + '</span><span class="badge badge-accent">مبيعات ' + fmtDeltaPct(cat.salesBoostMult) + '</span></div>' +
      '</div>';
    }
    awardsSection += '</div></div>';
    html += awardsSection;

    return html;
  }

  function findCeremony(state, ceremonyId) {
    var list = (state.market && state.market.awards) || [];
    if (!list.length) return null;
    if (!ceremonyId) return list[0];
    for (var i = 0; i < list.length; i++) if (list[i].id === ceremonyId) return list[i];
    return list[0];
  }

  function openAwardsModal(ceremonyId) {
    var st = PW.State.getState();
    var ceremony = findCeremony(st, ceremonyId);
    if (!ceremony) {
      PW.UI.showToast('لم يُقَم أول حفل جوائز سنوي بعد؛ يقام مع نهاية العام الأول!', 'info');
      return;
    }

    PW.State.getRuntime().activeCeremonyId = ceremony.id;
    document.getElementById('awards-modal-title').textContent = '🏆 حفل جوائز عالم الهواتف — عام ' + ceremony.year;

    var heroHtml = '<div class="award-ceremony-hero">' +
      '<div style="font-weight:900;font-size:1.05rem;">' +
        (ceremony.playerWinsCount > 0
          ? ('🎉 مبروك! حصدت شركتك ' + ceremony.playerWinsCount + ' من أصل 6 جوائز عالمية!')
          : ('نتائج حفل جوائز عام ' + ceremony.year + ' — واصل التطوير لاكتساح العام القادم!')) +
      '</div>' +
      (ceremony.playerWinsCount > 0
        ? '<div class="stat-hint" style="color:var(--success);font-weight:700;">أُضيفت مكافأة ' + fmtMoney(ceremony.totalPlayerCashPrize) + ' لرصيدك وارتفعت ثقة الجمهور +' + ceremony.totalPlayerTrustGain + ' نقطة!</div>'
        : '<div class="stat-hint">أطلق هواتف عالية التقييم في الألعاب أو التصوير أو القيمة تحت $450 للفوز بجوائز العام القادم.</div>') +
    '</div>';

    var listHtml = '<div class="awards-grid">';
    var winners = ceremony.winners || [];
    for (var i = 0; i < winners.length; i++) {
      var w = winners[i];
      listHtml += '<div class="award-cat-card' + (w.isPlayer ? ' player-win' : '') + '">' +
        '<div class="seg-war-head"><strong>' + w.icon + ' ' + esc(w.categoryTitle) + '</strong>' +
          (w.isPlayer ? '<span class="badge badge-warning">شركتك 🏆</span>' : '<span class="badge badge-info">' + esc(w.companyName) + '</span>') +
        '</div>' +
        '<div style="font-weight:900;font-size:0.94rem;color:' + (w.isPlayer ? 'var(--accent)' : 'var(--text-primary)') + ';">' + esc(w.phoneName) + '</div>' +
        '<div class="stat-hint">التقييم: ' + w.avgScore + '/10 • السعر: $' + w.price + ' • الجائزة: ' + fmtMoney(w.cashPrize) + '</div>' +
      '</div>';
    }
    listHtml += '</div>';

    document.getElementById('awards-modal-body').innerHTML = heroHtml + listHtml;

    if (st.market && st.market.pendingAwardCeremonyId === ceremony.id) {
      PW.State.dispatch('AWARDS_MARK_SEEN', {});
    }
    PW.UI.openModal('modal-awards');
  }

  PW.UITrendsAwards = {
    buildDashboardPulseHTML: buildDashboardPulseHTML,
    buildTrendsAwardsHTML: buildTrendsAwardsHTML,
    openAwardsModal: openAwardsModal
  };
})(window.PW = window.PW || {});
