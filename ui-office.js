/* =========================================================
   واجهة خريطة المقر التفاعلية وغرف العمل الست (Office UI — Batch 18B-1)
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

  /* ---------------------------------------------------------
     رسم خريطة المقر الهندسية التفاعلية (SVG Floorplan — 6 غرف)
     --------------------------------------------------------- */
  function renderFloorplanSVG(state, selectedRoomId) {
    var sum = PW.Office.getOfficeSummary(state);
    var tier = sum.tier;
    var compName = (state.company && state.company.name) || 'HQ';
    var accent = (state.company && state.company.accentColor) || '#38bdf8';

    // إحداثيات الـ 6 غرف داخل مخطط 420×250 مع ممر مركزي مضاء
    var layout = {
      main_desk:           { x: 16,  y: 26,  w: 122, h: 92, label: 'القيادة والإدارة',  furn: 'desk' },
      design_corner:       { x: 149, y: 26,  w: 122, h: 92, label: 'استوديو التصميم',  furn: 'design' },
      hardware_lab:        { x: 282, y: 26,  w: 122, h: 92, label: 'مختبر العتاد',     furn: 'hw' },
      software_audio_room: { x: 16,  y: 138, w: 122, h: 92, label: 'السوفتوير والصوت', furn: 'sw' },
      rd_server_room:      { x: 149, y: 138, w: 122, h: 92, label: 'السيرفرات وR&D',  furn: 'rd' },
      finance_boardroom:   { x: 282, y: 138, w: 122, h: 92, label: 'المالية والمجلس',  furn: 'fin' }
    };

    var frameStroke = tier === 4 ? '#fbbf24' : (tier === 3 ? '#818cf8' : (tier === 2 ? '#38bdf8' : '#475569'));
    var tierTag = 'TIER ' + tier + ' • ' + sum.tierDef.shortName;

    function furnGraphic(kind, rx, ry, col, unlocked) {
      var op = unlocked ? '0.85' : '0.25';
      if (kind === 'desk') {
        return '<rect x="' + (rx + 36) + '" y="' + (ry + 36) + '" width="50" height="22" rx="4" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>' +
          '<circle cx="' + (rx + 61) + '" cy="' + (ry + 27) + '" r="6" fill="' + col + '" fill-opacity="0.35" opacity="' + op + '"/>';
      }
      if (kind === 'design') {
        return '<rect x="' + (rx + 28) + '" y="' + (ry + 34) + '" width="26" height="32" rx="5" fill="none" stroke="' + col + '" stroke-width="1.4" opacity="' + op + '"/>' +
          '<circle cx="' + (rx + 78) + '" cy="' + (ry + 49) + '" r="13" fill="' + col + '" fill-opacity="0.18" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>';
      }
      if (kind === 'hw') {
        return '<rect x="' + (rx + 22) + '" y="' + (ry + 35) + '" width="78" height="24" rx="4" fill="' + col + '" fill-opacity="0.16" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>' +
          '<polyline points="' + (rx + 28) + ',' + (ry + 49) + ' ' + (rx + 42) + ',' + (ry + 49) + ' ' + (rx + 48) + ',' + (ry + 40) + ' ' + (rx + 56) + ',' + (ry + 54) + ' ' + (rx + 64) + ',' + (ry + 47) + ' ' + (rx + 92) + ',' + (ry + 47) + '" fill="none" stroke="' + col + '" stroke-width="1.5" opacity="' + op + '"/>';
      }
      if (kind === 'sw') {
        return '<rect x="' + (rx + 26) + '" y="' + (ry + 34) + '" width="34" height="24" rx="3" fill="' + col + '" fill-opacity="0.18" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>' +
          '<path d="M' + (rx + 74) + ' ' + (ry + 38) + ' Q' + (rx + 84) + ' ' + (ry + 46) + ' ' + (rx + 74) + ' ' + (ry + 54) + ' M' + (rx + 82) + ' ' + (ry + 34) + ' Q' + (rx + 96) + ' ' + (ry + 46) + ' ' + (rx + 82) + ' ' + (ry + 58) + '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round" opacity="' + op + '"/>';
      }
      if (kind === 'rd') {
        return '<rect x="' + (rx + 24) + '" y="' + (ry + 33) + '" width="20" height="32" rx="3" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>' +
          '<rect x="' + (rx + 51) + '" y="' + (ry + 33) + '" width="20" height="32" rx="3" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>' +
          '<rect x="' + (rx + 78) + '" y="' + (ry + 33) + '" width="20" height="32" rx="3" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.2" opacity="' + op + '"/>';
      }
      return '<ellipse cx="' + (rx + 61) + '" cy="' + (ry + 48) + '" rx="34" ry="15" fill="' + col + '" fill-opacity="0.20" stroke="' + col + '" stroke-width="1.4" opacity="' + op + '"/>' +
        '<circle cx="' + (rx + 36) + '" cy="' + (ry + 32) + '" r="3.5" fill="' + col + '" opacity="' + op + '"/>' +
        '<circle cx="' + (rx + 86) + '" cy="' + (ry + 32) + '" r="3.5" fill="' + col + '" opacity="' + op + '"/>' +
        '<circle cx="' + (rx + 61) + '" cy="' + (ry + 67) + '" r="3.5" fill="' + col + '" opacity="' + op + '"/>';
    }

    var roomsSvg = '';
    var list = PW.OfficeData.WORKROOMS;
    for (var i = 0; i < list.length; i++) {
      var rm = list[i];
      var box = layout[rm.id];
      if (!box) continue;
      var unlocked = PW.Office.isRoomUnlocked(state, rm.id);
      var lv = PW.Office.getRoomLevel(state, rm.id);
      var isSel = selectedRoomId === rm.id;
      var col = rm.color || accent;
      var bgFill = unlocked ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.50)';
      var strokeCol = isSel ? '#ffffff' : (unlocked ? col : '#334155');
      var strokeW = isSel ? '2.4' : (unlocked ? '1.5' : '1.1');
      var dash = unlocked ? '' : ' stroke-dasharray="4 3"';

      var statusPill = unlocked
        ? '<rect x="' + (box.x + box.w - 40) + '" y="' + (box.y + 6) + '" width="34" height="15" rx="7" fill="' + col + '" fill-opacity="0.24" stroke="' + col + '" stroke-width="0.9"/>' +
          '<text x="' + (box.x + box.w - 23) + '" y="' + (box.y + 16.5) + '" text-anchor="middle" fill="' + col + '" font-size="8.5" font-weight="800" font-family="monospace">Lv' + lv + '</text>'
        : '<rect x="' + (box.x + box.w - 42) + '" y="' + (box.y + 6) + '" width="36" height="15" rx="7" fill="rgba(51,65,85,0.65)"/>' +
          '<text x="' + (box.x + box.w - 24) + '" y="' + (box.y + 16.5) + '" text-anchor="middle" fill="#94a3b8" font-size="8" font-weight="700">مغلقة</text>';

      var ledDot = unlocked
        ? '<circle cx="' + (box.x + 12) + '" cy="' + (box.y + 13) + '" r="3.5" fill="#34d399"/>'
        : '<circle cx="' + (box.x + 12) + '" cy="' + (box.y + 13) + '" r="3.5" fill="#475569"/>';

      roomsSvg += '<g class="office-svg-room' + (isSel ? ' is-selected' : '') + '" data-action="office-select-room" data-id="' + rm.id + '">' +
        '<rect x="' + box.x + '" y="' + box.y + '" width="' + box.w + '" height="' + box.h + '" rx="9" fill="' + bgFill + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"' + dash + '/>' +
        ledDot + statusPill +
        furnGraphic(box.furn, box.x, box.y, col, unlocked) +
        '<text x="' + (box.x + box.w / 2) + '" y="' + (box.y + box.h - 10) + '" text-anchor="middle" fill="' + (unlocked ? '#f8fafc' : '#64748b') + '" font-size="9.5" font-weight="800">' + esc(box.label) + '</text>' +
      '</g>';
    }

    return '<svg viewBox="0 0 420 250" class="office-floorplan-svg" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
        '<pattern id="hqGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.08)" stroke-width="0.8"/></pattern>' +
      '</defs>' +
      '<rect x="4" y="4" width="412" height="242" rx="14" fill="#070d1b" stroke="' + frameStroke + '" stroke-width="2"/>' +
      '<rect x="8" y="8" width="404" height="234" rx="11" fill="url(#hqGrid)"/>' +
      '<rect x="16" y="122" width="388" height="12" rx="4" fill="rgba(56,189,248,0.09)" stroke="rgba(56,189,248,0.22)" stroke-width="0.8"/>' +
      '<text x="210" y="131" text-anchor="middle" fill="#64748b" font-size="7.5" font-family="monospace" letter-spacing="1.4">MAIN CORRIDOR • ' + esc(compName.slice(0, 14).toUpperCase()) + ' • ' + esc(tierTag) + '</text>' +
      '<text x="210" y="18" text-anchor="middle" fill="' + frameStroke + '" font-size="8.5" font-weight="800">مخطط المقر الحي — اضغط على أي غرفة لفحصها أو ترقيتها</text>' +
      roomsSvg +
    '</svg>';
  }

  function renderLevelPips(curLv, maxInTier) {
    var html = '<div class="level-pips">';
    for (var i = 1; i <= 5; i++) {
      var cls = i <= curLv ? 'filled' : (i > maxInTier ? 'capped' : '');
      html += '<span class="level-pip ' + cls + '" title="مستوى ' + i + '"></span>';
    }
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     بطاقة المقر المختصرة في نظرة عامة (Overview)
     --------------------------------------------------------- */
  function buildDashboardOfficeMiniCardHTML() {
    if (!PW.Office || !PW.OfficeData) return '';
    var st = PW.State.getState();
    var sum = PW.Office.getOfficeSummary(st);
    var upgChk = PW.Office.canUpgradeOfficeTier(st);
    var badgeHtml = upgChk.ok
      ? '<span class="badge badge-success">ترقية مقر متاحة!</span>'
      : '<span class="badge badge-info">مستوى ' + sum.tier + ' / 4</span>';

    return '<div class="office-mini-card">' +
      '<div style="min-width:200px;flex:1;">' +
        '<div style="font-weight:800;font-size:0.94rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">🏢 ' + esc(sum.tierDef.name) + ' ' + badgeHtml + '</div>' +
        '<div class="stat-hint">غرف العمل المفتوحة: <strong>' + sum.unlockedRoomsCount + '/' + sum.totalRoomsCatalog + '</strong> • مشاريع متزامنة: <strong>' + sum.tierDef.maxConcurrentProjects + '</strong> • أصول المقر: <strong>' + fmtMoney(sum.valuation) + '</strong></div>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="go-office">إدارة غرف العمل</button>' +
    '</div>';
  }

  /* ---------------------------------------------------------
     لوحة غرف العمل وتوسعة المقر الحي الكاملة
     --------------------------------------------------------- */
  function buildOfficeHTML() {
    if (!PW.Office || !PW.OfficeData) {
      return '<div class="card"><div class="stat-hint">محرك المقر وغرف العمل غير محمّل.</div></div>';
    }

    var st = PW.State.getState();
    var rt = PW.State.getRuntime();
    var sum = PW.Office.getOfficeSummary(st);
    var mods = sum.mods;
    var selectedId = rt.selectedRoomId || 'main_desk';
    if (!PW.OfficeData.getRoomDef(selectedId)) selectedId = 'main_desk';
    rt.selectedRoomId = selectedId;

    // 1. المؤشرات الأربعة العليا للمقر
    var html = '<div class="stats-grid">' +
      '<div class="stat-box"><span class="stat-label">مستوى المقر</span><span class="stat-value">' + sum.tier + ' / 4</span><span class="stat-hint">' + esc(sum.tierDef.shortName) + '</span></div>' +
      '<div class="stat-box"><span class="stat-label">غرف العمل</span><span class="stat-value" style="color:var(--accent);">' + sum.unlockedRoomsCount + ' / ' + sum.totalRoomsCatalog + '</span><span class="stat-hint">سعة المقر الحالي: ' + sum.maxRoomsInTier + ' غرف</span></div>' +
      '<div class="stat-box"><span class="stat-label">سقف التطوير</span><span class="stat-value">Lv ' + sum.maxStationLevel + '</span><span class="stat-hint">حتى ' + sum.tierDef.maxConcurrentProjects + ' مشاريع متزامنة</span></div>' +
      '<div class="stat-box"><span class="stat-label">قيمة المقر والغرف</span><span class="stat-value ltr" style="color:var(--success);">' + fmtMoney(sum.valuation) + '</span><span class="stat-hint">تشغيل: -' + fmtMoney(st.finance.weeklyOverhead) + '/أ</span></div>' +
    '</div>';

    // 2. بطاقة توسعة المقر (4 مراحل)
    var tiers = PW.OfficeData.OFFICE_TIERS;
    var stepsHtml = '<div class="hq-steps-row">';
    for (var t = 0; t < tiers.length; t++) {
      var td = tiers[t];
      var sCls = td.tier < sum.tier ? 'done' : (td.tier === sum.tier ? 'current' : '');
      stepsHtml += '<div class="hq-step-pill ' + sCls + '">' +
        '<strong>' + td.tier + '. ' + esc(td.shortName) + (td.tier <= sum.tier ? ' ✓' : '') + '</strong>' +
        '<span class="stat-hint">' + td.maxRooms + ' غرف • Lv' + td.maxStationLevel + ' • ' + td.maxConcurrentProjects + ' مشاريع</span>' +
      '</div>';
    }
    stepsHtml += '</div>';

    var upgradeRowHtml = '';
    if (sum.nextTierDef) {
      var upChk = PW.Office.canUpgradeOfficeTier(st);
      var nt = sum.nextTierDef;
      upgradeRowHtml = '<div class="office-inspector-top" style="margin-top:4px;padding-top:8px;border-top:1px solid var(--border-subtle);">' +
        '<div style="flex:1;min-width:200px;">' +
          '<div style="font-weight:800;font-size:0.9rem;">التوسعة التالية: ' + esc(nt.name) + ' <span class="badge badge-warning">' + fmtMoney(nt.upgradeCost) + '</span></div>' +
          '<div class="stat-hint">' + esc(nt.desc) + '</div>' +
          '<div class="stat-hint">الشروط: إطلاق ' + nt.minReleasedPhones + ' هاتف • ثقة ' + nt.minTrust + '%+ • إيجار أسبوعي أساسي ' + fmtMoney(nt.weeklyOverhead) + '</div>' +
        '</div>' +
        '<button type="button" class="btn ' + (upChk.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="office-upgrade-tier"' + (upChk.ok ? '' : ' disabled') + '>' +
          esc(upChk.ok ? ('توسعة المقر (' + fmtMoney(nt.upgradeCost) + ')') : upChk.reason) +
        '</button>' +
      '</div>';
    } else {
      upgradeRowHtml = '<div class="flag-alert good">🏆 وصلت إلى قمة العمارة التقنية العالمية (البرج العالمي الأيقوني) — كل الغرف وسقف المستوى 5 متاحة بالكامل!</div>';
    }

    html += '<div class="hq-tier-banner tier-' + sum.tier + '">' +
      '<div class="slider-top" style="flex-wrap:wrap;gap:6px;">' +
        '<div><strong style="font-size:0.98rem;">🏢 ' + esc(sum.tierDef.name) + '</strong><div class="stat-hint">' + esc(sum.tierDef.desc) + '</div></div>' +
        '<span class="badge badge-accent">حماس المقر +' + mods.launchHypeBonus + '%</span>' +
      '</div>' +
      stepsHtml +
      upgradeRowHtml +
    '</div>';

    // 3. الخريطة التفاعلية SVG + فاحص الغرفة المختارة
    var selRoom = PW.OfficeData.getRoomDef(selectedId);
    var selUnlocked = PW.Office.isRoomUnlocked(st, selectedId);
    var selLv = PW.Office.getRoomLevel(st, selectedId);
    var selActionBtn = '';
    if (!selUnlocked) {
      var uChk = PW.Office.canUnlockRoom(st, selectedId);
      selActionBtn = '<button type="button" class="btn ' + (uChk.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="office-unlock-room" data-id="' + selRoom.id + '"' + (uChk.ok ? '' : ' disabled') + '>' +
        esc(uChk.ok ? ('تجهيز وفتح الغرفة (' + fmtMoney(selRoom.unlockCost) + ')') : uChk.reason) +
      '</button>';
    } else {
      var stChk = PW.Office.canUpgradeStation(st, selectedId);
      selActionBtn = '<button type="button" class="btn ' + (stChk.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="office-upgrade-station" data-id="' + selRoom.id + '"' + (stChk.ok ? '' : ' disabled') + '>' +
        esc(stChk.ok ? ('ترقية إلى Lv ' + stChk.nextLevel + ' (' + fmtMoney(stChk.cost) + ')') : stChk.reason) +
      '</button>';
    }

    var roleReadyNote = selRoom.roleSlot === 'ceo'
      ? 'مقر المدير التنفيذي (أنت)'
      : 'مجهّزة لتعيين مدير وفريق في الدفعة 19 (تقسيم العمل)';

    var inspectorHtml = '<div class="office-inspector-box" style="border-right-color:' + selRoom.color + ';">' +
      '<div class="office-inspector-top">' +
        '<div>' +
          '<div style="font-weight:900;font-size:0.95rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
            selRoom.icon + ' ' + esc(selRoom.name) +
            (selUnlocked ? ' <span class="badge badge-success">مفتوحة • Lv ' + selLv + '</span>' : ' <span class="badge badge-warning">مغلقة • يتطلب مقر مستوى ' + selRoom.minOfficeTier + '</span>') +
          '</div>' +
          '<div class="stat-hint" style="margin-top:2px;">' + esc(selRoom.effectSummary) + '</div>' +
        '</div>' +
        selActionBtn +
      '</div>' +
      renderLevelPips(selLv, sum.maxStationLevel) +
      '<div class="eco-synergy-strip">' +
        (selUnlocked
          ? ('التأثير الحالي (Lv ' + selLv + '): ' + esc(selRoom.levelDesc(selLv)) + (selLv < 5 ? ('  |  المستوى التالي: ' + esc(selRoom.levelDesc(selLv + 1))) : ' (الحد الأقصى!)'))
          : ('عند فتح الغرفة (Lv 1): ' + esc(selRoom.levelDesc(1)) + ' • مصروف تشغيل +' + fmtMoney(selRoom.weeklyUpkeepPerLv) + '/أسبوع')) +
      '</div>' +
      '<div class="stat-hint">👥 ' + esc(roleReadyNote) + '</div>' +
    '</div>';

    html += '<div class="office-map-card">' +
      '<div class="office-svg-stage">' + renderFloorplanSVG(st, selectedId) + '</div>' +
      inspectorHtml +
    '</div>';

    // 4. شبكة إدارة الغرف الست كاملة
    var roomsGridHtml = '<div class="card"><div class="card-header"><div><h2 class="card-title">غرف العمل والمحطات الهندسية (6 غرف)</h2><p class="card-subtitle">تؤثر ترقيات الغرف مباشرة في محرك الفيزياء والعتاد والسوفتوير وR&amp;D والمالية</p></div></div><div class="office-rooms-grid">';
    var allRooms = PW.OfficeData.WORKROOMS;
    for (var r = 0; r < allRooms.length; r++) {
      var rm = allRooms[r];
      var isUnl = PW.Office.isRoomUnlocked(st, rm.id);
      var rLv = PW.Office.getRoomLevel(st, rm.id);
      var isSelCard = rm.id === selectedId;
      var cardCls = 'workroom-card' + (isUnl ? ' unlocked' : ' locked') + (isSelCard ? ' selected' : '');

      var btnHtml = '';
      if (!isUnl) {
        var cUnl = PW.Office.canUnlockRoom(st, rm.id);
        btnHtml = '<button type="button" class="btn ' + (cUnl.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="office-unlock-room" data-id="' + rm.id + '"' + (cUnl.ok ? '' : ' disabled') + '>' +
          esc(cUnl.ok ? ('فتح الغرفة (' + fmtMoney(rm.unlockCost) + ')') : cUnl.reason) +
        '</button>';
      } else {
        var cUpg = PW.Office.canUpgradeStation(st, rm.id);
        btnHtml = '<button type="button" class="btn ' + (cUpg.ok ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-action="office-upgrade-station" data-id="' + rm.id + '"' + (cUpg.ok ? '' : ' disabled') + '>' +
          esc(cUpg.ok ? ('ترقية → Lv ' + cUpg.nextLevel + ' (' + fmtMoney(cUpg.cost) + ')') : cUpg.reason) +
        '</button>';
      }

      roomsGridHtml += '<div class="' + cardCls + '" style="' + (isUnl ? ('border-right-color:' + rm.color + ';') : '') + '">' +
        '<div class="rd-tech-head">' +
          '<div class="rd-tech-title" style="cursor:pointer;" data-action="office-select-room" data-id="' + rm.id + '">' + rm.icon + ' ' + esc(rm.name) + '</div>' +
          (isUnl ? '<span class="badge badge-success">Lv ' + rLv + '/5</span>' : '<span class="badge badge-info">مقر ' + rm.minOfficeTier + '+</span>') +
        '</div>' +
        renderLevelPips(rLv, sum.maxStationLevel) +
        '<div class="stat-hint">' + esc(isUnl ? rm.levelDesc(rLv) : rm.effectSummary) + '</div>' +
        '<div class="stat-hint">قيمة الغرفة: ' + fmtMoney(rm.roomValueBase * Math.max(1, rLv)) + ' • تشغيل: ' + fmtMoney(rm.weeklyUpkeepPerLv) + '/أ لكل مستوى</div>' +
        btnHtml +
      '</div>';
    }
    roomsGridHtml += '</div></div>';
    html += roomsGridHtml;

    // 5. ملخص جميع مكافآت المقر الفعّالة حالياً
    var bomSavePct = Math.round((1 - mods.bomDiscountMult) * 1000) / 10;
    var bugCutPct = Math.round((1 - mods.bugRiskMult) * 100);
    var whCutPct = Math.round((1 - mods.warehouseDiscountMult) * 100);

    html += '<div class="card">' +
      '<div class="card-header"><div><h2 class="card-title">ملخص مكافآت غرف العمل النشطة الآن</h2><p class="card-subtitle">تُطبّق تلقائياً على جميع مشاريعك الجديدة وعملياتك الأسبوعية</p></div></div>' +
      '<div class="office-bonuses-grid">' +
        '<div class="compact-pill"><span class="compact-pill-label">جاذبية وتجعد</span><span class="compact-pill-val good">+' + mods.designAppealBonus + ' / +' + mods.creaseBonus + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">تبريد وصلابة</span><span class="compact-pill-val good">+' + mods.extraDissW + 'W / +' + mods.rigidityBonus + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">خصم تصنيع BOM</span><span class="compact-pill-val good">-' + bomSavePct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">سلاسة وصوت</span><span class="compact-pill-val good">+' + mods.uxBonus + ' / +' + mods.audioBonus + '</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">تقليص الأعطال</span><span class="compact-pill-val good">-' + bugCutPct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">نقاط بحث أسبوعية</span><span class="compact-pill-val good">+' + mods.weeklyRpBonus + ' RP/أ</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">خصم مستودع وقروض</span><span class="compact-pill-val good">-' + whCutPct + '% / -' + mods.loanRateDiscountPct + '%</span></div>' +
        '<div class="compact-pill"><span class="compact-pill-label">حماس هيبة المقر</span><span class="compact-pill-val good">+' + mods.launchHypeBonus + '%</span></div>' +
      '</div>' +
    '</div>';

    return html;
  }

  PW.UIOffice = {
    buildDashboardOfficeMiniCardHTML: buildDashboardOfficeMiniCardHTML,
    buildOfficeHTML: buildOfficeHTML
  };
})(window.PW = window.PW || {});
