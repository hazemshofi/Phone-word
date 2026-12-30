/* =========================================================
   راسم معاينة الهاتف الحية بـ SVG (Batch 16B-1: دعم القابل للطي Fold & Flip)
   يدعم الظهر، الواجهة، الجانب (بالمفصلة والفجوة)، وأشعة X (بالبطارية المزدوجة)
   ========================================================= */
(function (PW) {
  'use strict';

  function renderCameraModule(islandId, x, y, w, h, frameHex) {
    var lensColor = '#0b1120';
    var ringColor = frameHex || '#94a3b8';

    function lens(cx, cy, r) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + lensColor + '" stroke="' + ringColor + '" stroke-width="1.8"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.56).toFixed(1) + '" fill="#1e293b"/>' +
        '<circle cx="' + (cx - r * 0.2).toFixed(1) + '" cy="' + (cy - r * 0.2).toFixed(1) + '" r="' + (r * 0.18).toFixed(1) + '" fill="#38bdf8" opacity="0.65"/>';
    }
    var flash = function (cx, cy) { return '<circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8"/>'; };
    var bx = x + 12, by = y + 12;

    if (islandId === 'vertical_pill') return '<rect x="' + bx + '" y="' + by + '" width="26" height="58" rx="13" fill="rgba(15,23,42,0.78)" stroke="' + ringColor + '" stroke-width="1.2"/>' + lens(bx + 13, by + 16, 8) + lens(bx + 13, by + 40, 8) + flash(bx + 35, by + 28);
    if (islandId === 'vertical_triple') return '<rect x="' + bx + '" y="' + by + '" width="28" height="78" rx="14" fill="rgba(15,23,42,0.8)" stroke="' + ringColor + '" stroke-width="1.2"/>' + lens(bx + 14, by + 15, 7.5) + lens(bx + 14, by + 39, 7.5) + lens(bx + 14, by + 63, 7.5) + flash(bx + 38, by + 24);
    if (islandId === 'square_matrix') return '<rect x="' + bx + '" y="' + by + '" width="54" height="54" rx="14" fill="rgba(15,23,42,0.76)" stroke="' + ringColor + '" stroke-width="1.4"/>' + lens(bx + 16, by + 16, 8.5) + lens(bx + 16, by + 38, 8.5) + lens(bx + 39, by + 27, 8.5) + flash(bx + 39, by + 11);
    if (islandId === 'center_circle') {
      var cx = x + w / 2, cy = y + 46;
      return '<circle cx="' + cx + '" cy="' + cy + '" r="31" fill="rgba(15,23,42,0.88)" stroke="' + ringColor + '" stroke-width="2"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="26" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>' +
        lens(cx - 11, cy - 10, 7.2) + lens(cx + 11, cy - 10, 7.2) + lens(cx - 11, cy + 10, 7.2) + lens(cx + 11, cy + 10, 7.2) + flash(cx, cy);
    }
    if (islandId === 'visor_bar') return '<rect x="' + (x + 2) + '" y="' + (y + 22) + '" width="' + (w - 4) + '" height="28" rx="7" fill="#0f172a" stroke="' + ringColor + '" stroke-width="1.4"/>' + lens(x + 22, y + 36, 7.5) + lens(x + 44, y + 36, 7.5) + lens(x + 66, y + 36, 7.5) + flash(x + w - 18, y + 36);
    return lens(bx + 12, by + 14, 8.2) + lens(bx + 12, by + 36, 8.2) + lens(bx + 12, by + 58, 8.2) + flash(bx + 32, by + 25);
  }

  function renderLabOverlay(effect, metrics, x, y, pw, ph, vbW) {
    if (!effect) return '';
    if (effect === 'thermal') {
      var hot = metrics.stabilityPct < 75, warm = metrics.stabilityPct < 88;
      var c1 = hot ? '#ef4444' : (warm ? '#f59e0b' : '#22c55e');
      var c2 = hot ? '#f97316' : (warm ? '#facc15' : '#38bdf8');
      return '<defs><radialGradient id="thermGlow" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="' + c1 + '" stop-opacity="0.88"/><stop offset="55%" stop-color="' + c2 + '" stop-opacity="0.45"/><stop offset="100%" stop-color="' + c2 + '" stop-opacity="0"/></radialGradient></defs>' +
        '<ellipse cx="' + Math.round(x + pw * 0.56) + '" cy="' + Math.round(y + ph * 0.36) + '" rx="' + Math.round(pw * 0.48) + '" ry="' + Math.round(ph * 0.28) + '" fill="url(#thermGlow)"/>' +
        '<rect x="' + (vbW / 2 - 44) + '" y="' + (y + ph - 22) + '" width="88" height="16" rx="8" fill="rgba(2,6,23,0.86)" stroke="' + c1 + '" stroke-width="1"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (y + ph - 11) + '" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-weight="800" font-family="monospace">' + metrics.socPeakTempC + '°C / ' + metrics.stabilityPct + '%</text>';
    }
    if (effect === 'bend') {
      var snap = metrics.rigidityScore < 52, warn = metrics.rigidityScore < 68;
      var bCol = snap ? '#ef4444' : (warn ? '#fbbf24' : '#34d399');
      var midY = Math.round(y + ph / 2);
      var crack = snap
        ? '<path d="M' + (x + 2) + ' ' + midY + ' L' + (x + pw * 0.36) + ' ' + (midY - 7) + ' L' + (x + pw * 0.62) + ' ' + (midY + 8) + ' L' + (x + pw - 2) + ' ' + (midY - 2) + '" fill="none" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>'
        : '<line x1="' + (x + 8) + '" y1="' + midY + '" x2="' + (x + pw - 8) + '" y2="' + midY + '" stroke="' + bCol + '" stroke-width="2" stroke-dasharray="4 3"/>';
      return crack +
        '<path d="M' + (x - 18) + ' ' + midY + ' L' + (x - 5) + ' ' + midY + ' M' + (x - 10) + ' ' + (midY - 4) + ' L' + (x - 5) + ' ' + midY + ' L' + (x - 10) + ' ' + (midY + 4) + '" stroke="' + bCol + '" stroke-width="2" fill="none"/>' +
        '<path d="M' + (x + pw + 18) + ' ' + midY + ' L' + (x + pw + 5) + ' ' + midY + ' M' + (x + pw + 10) + ' ' + (midY - 4) + ' L' + (x + pw + 5) + ' ' + midY + ' L' + (x + pw + 10) + ' ' + (midY + 4) + '" stroke="' + bCol + '" stroke-width="2" fill="none"/>' +
        '<rect x="' + (vbW / 2 - 42) + '" y="' + (y + ph - 22) + '" width="84" height="16" rx="8" fill="rgba(2,6,23,0.86)" stroke="' + bCol + '" stroke-width="1"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (y + ph - 11) + '" text-anchor="middle" fill="' + bCol + '" font-size="9.5" font-weight="800">' + (snap ? 'SNAP! ' : 'صلابة ') + metrics.rigidityScore + '/100</text>';
    }
    return '';
  }

  function renderPatternLayer(patternId, x, y, pw, ph, r, hex2) {
    if (!patternId || patternId === 'none') return '';
    if (patternId === 'aurora_split') return '<rect x="' + x + '" y="' + (y + ph * 0.56) + '" width="' + pw + '" height="' + (ph * 0.44) + '" rx="' + Math.max(6, r - 4) + '" fill="' + hex2 + '" opacity="0.34"/>';
    if (patternId === 'carbon_weave') return '<defs><pattern id="patCarbon" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#ffffff" opacity="0.09"/><rect x="5" y="5" width="5" height="5" fill="#000000" opacity="0.18"/></pattern></defs><rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="url(#patCarbon)"/>';
    if (patternId === 'diagonal_waves') return '<defs><pattern id="patWave" width="18" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 Q4.5 0 9 6 T18 6" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.18"/></pattern></defs><rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="url(#patWave)"/>';
    if (patternId === 'micro_dots') return '<defs><pattern id="patDots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#ffffff" opacity="0.22"/></pattern></defs><rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="url(#patDots)"/>';
    if (patternId === 'geometric_grid') return '<defs><pattern id="patGrid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0 L0 0 0 16" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.15"/></pattern></defs><rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="url(#patGrid)"/>';
    return '';
  }

  function renderXRayView(project, metrics, x, y, pw, ph, r, vbW, vbH, effect) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var au = PW.Physics.normalizeAudio ? PW.Physics.normalizeAudio(project.audio) : { speakerId: 'stereo_hybrid', chamberId: 'chamber_std', hapticId: 'z_linear', headphoneJack: false };
    var cooling = PW.Components.getCooling(hw.coolingId);
    var soc = PW.Components.getSoC(hw.socId);
    var chem = PW.Components.getBatteryChem(hw.batteryChemId);
    var chamber = PW.AudioParts ? PW.AudioParts.getChamber(au.chamberId) : { volumeCm3: 1.1 };
    var ffId = (project && project.formFactor) || (metrics && metrics.formFactor) || 'slab';
    var isFlip = ffId === 'flip';
    var isFold = ffId === 'fold';

    // للـ Fold نوسّع عرض الهيكل بزاوية الأشعة لإظهار النصفين والمفصلة الوسطية
    if (isFold) {
      pw = Math.min(198, Math.round(pw * 1.56));
      x = Math.round((vbW - pw) / 2);
    }

    var borderCol = metrics.isOvercrowded ? '#ef4444' : (isFlip || isFold ? '#fbbf24' : '#38bdf8');
    var innerX = x + 6, innerY = y + 6, innerW = pw - 12, innerH = ph - 12;

    var topSpeakerEl = '';
    if (au.speakerId === 'stereo_sym' || au.speakerId === 'quad_cinema') {
      var tsW = au.speakerId === 'quad_cinema' ? Math.round(innerW * 0.62) : Math.round(innerW * 0.42);
      topSpeakerEl = '<rect x="' + Math.round(vbW / 2 - tsW / 2) + '" y="' + (innerY + 1) + '" width="' + tsW + '" height="7" rx="3" fill="rgba(244,114,182,0.3)" stroke="#f472b6" stroke-width="1.1"/>';
    }
    var topOff = topSpeakerEl ? 11 : 4;
    var camH = Math.round(innerH * 0.21);
    var camBox = '<rect x="' + (innerX + 4) + '" y="' + (innerY + topOff) + '" width="' + Math.round(innerW * 0.42) + '" height="' + camH + '" rx="6" fill="rgba(129,140,248,0.22)" stroke="#818cf8" stroke-width="1.2"/>' +
      '<circle cx="' + (innerX + 4 + Math.round(innerW * 0.21)) + '" cy="' + (innerY + topOff + Math.round(camH * 0.5)) + '" r="8" fill="none" stroke="#c7d2fe" stroke-width="1.3"/>';

    var socBoxX = innerX + Math.round(innerW * 0.54), socBoxW = Math.round(innerW * 0.42);
    var heatCol = metrics.stabilityPct < 72 ? '#ef4444' : (metrics.stabilityPct < 88 ? '#fbbf24' : '#34d399');
    var socBox = '<rect x="' + socBoxX + '" y="' + (innerY + topOff) + '" width="' + socBoxW + '" height="' + Math.round(innerH * 0.30) + '" rx="6" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="1"/>' +
      '<rect x="' + (socBoxX + 7) + '" y="' + (innerY + topOff + 9) + '" width="' + Math.min(34, socBoxW - 14) + '" height="' + Math.min(34, socBoxW - 14) + '" rx="4" fill="' + heatCol + '" fill-opacity="0.28" stroke="' + heatCol + '" stroke-width="1.5"/>' +
      '<text x="' + (socBoxX + 7 + Math.min(34, socBoxW - 14) / 2) + '" y="' + (innerY + topOff + 9 + Math.min(34, socBoxW - 14) / 2 + 3) + '" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800">SoC</text>';

    var coolEl = '', coolY = innerY + Math.round(innerH * 0.30);
    if (cooling.id === 'active_fan') {
      var fx = innerX + Math.round(innerW * 0.26), fy = coolY + 9;
      coolEl = '<circle cx="' + fx + '" cy="' + fy + '" r="13" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.5"/><path d="M' + (fx - 8) + ' ' + fy + ' L' + (fx + 8) + ' ' + fy + ' M' + fx + ' ' + (fy - 8) + ' L' + fx + ' ' + (fy + 8) + '" stroke="#e0f2fe" stroke-width="2"/>';
    } else if (cooling.id === 'vapor_xl' || cooling.id === 'vapor_std') {
      var vcH = cooling.id === 'vapor_xl' ? Math.round(innerH * 0.21) : Math.round(innerH * 0.13);
      coolEl = '<rect x="' + (innerX + 8) + '" y="' + coolY + '" width="' + (innerW - 16) + '" height="' + vcH + '" rx="5" fill="rgba(251,146,60,0.22)" stroke="#fb923c" stroke-width="1.2" stroke-dasharray="3 2"/>';
    } else if (cooling.id === 'copper_pipe') {
      coolEl = '<line x1="' + (socBoxX + 10) + '" y1="' + (innerY + 38) + '" x2="' + (innerX + 18) + '" y2="' + (coolY + 24) + '" stroke="#fb923c" stroke-width="4" stroke-linecap="round"/>';
    }

    var chamberH = Math.round(10 + chamber.volumeCm3 * 4.2);
    var bottomZoneY = innerY + innerH - chamberH - 4;
    var spkW = Math.round(innerW * 0.44);
    var speakerChamberEl = '<rect x="' + (innerX + innerW - spkW - 3) + '" y="' + bottomZoneY + '" width="' + spkW + '" height="' + chamberH + '" rx="4" fill="rgba(244,114,182,0.22)" stroke="#f472b6" stroke-width="1.3"/>' +
      '<text x="' + (innerX + innerW - spkW / 2 - 3) + '" y="' + (bottomZoneY + chamberH / 2 + 3) + '" text-anchor="middle" fill="#fbcfe8" font-size="6.8" font-weight="700">SPK ' + chamber.volumeCm3 + 'cc</text>';

    var hapticEl = '', hapX = innerX + 4, hapY = innerY + innerH - 17;
    if (au.hapticId === 'erm_rotor') hapticEl = '<circle cx="' + (hapX + 8) + '" cy="' + (hapY + 6) + '" r="6" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" stroke-width="1.2"/>';
    else if (au.hapticId === 'dual_x_acoustica') hapticEl = '<rect x="' + hapX + '" y="' + (hapY - 1) + '" width="22" height="12" rx="3" fill="rgba(45,212,191,0.28)" stroke="#2dd4bf" stroke-width="1.3"/><rect x="' + hapX + '" y="' + (innerY + topOff + camH + 4) + '" width="18" height="9" rx="2.5" fill="rgba(45,212,191,0.24)" stroke="#2dd4bf" stroke-width="1.1"/>';
    else hapticEl = '<rect x="' + hapX + '" y="' + hapY + '" width="' + (au.hapticId === 'x_linear_pro' ? 22 : 16) + '" height="11" rx="3" fill="rgba(45,212,191,0.24)" stroke="#2dd4bf" stroke-width="1.2"/>';

    var jackEl = au.headphoneJack ? '<rect x="' + (innerX + 28) + '" y="' + (innerY + innerH - 15) + '" width="7" height="14" rx="2" fill="' + ((isFlip || isFold ? metrics.unfoldedThicknessMm < 4.5 : project.design.thicknessMm < 6.5) ? '#ef4444' : '#a78bfa') + '" fill-opacity="0.45" stroke="' + ((isFlip || isFold ? metrics.unfoldedThicknessMm < 4.5 : project.design.thicknessMm < 6.5) ? '#ef4444' : '#a78bfa') + '" stroke-width="1.2"/>' : '';

    var batFrac = Math.min(1.06, hw.batteryMah / Math.max(3200, metrics.maxBatteryEstMah));
    var availForBatH = Math.max(36, bottomZoneY - (innerY + Math.round(innerH * 0.42)) - 4);
    var batH = Math.min(availForBatH, Math.round(innerH * (0.28 + 0.14 * batFrac)));
    var batY = bottomZoneY - batH - 4;
    var batStroke = metrics.isOvercrowded ? '#ef4444' : (chem.id === 'sic_voltex' ? '#34d399' : '#38bdf8');
    var batFill = metrics.isOvercrowded ? 'rgba(239,68,68,0.24)' : 'rgba(52,211,153,0.18)';

    // البطارية وآلية المفصلة في الأشعة السينية (Batch 16B-1)
    var batBox = '';
    var hingeXrayEl = '';
    if (isFold) {
      var halfW = Math.round((innerW - 22) / 2);
      var cellMah = Math.round(hw.batteryMah / 2);
      batBox =
        '<rect x="' + (innerX + 5) + '" y="' + batY + '" width="' + halfW + '" height="' + batH + '" rx="6" fill="' + batFill + '" stroke="' + batStroke + '" stroke-width="1.3"/>' +
        '<text x="' + (innerX + 5 + halfW / 2) + '" y="' + (batY + batH / 2 + 3) + '" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800" font-family="monospace">' + cellMah + '</text>' +
        '<rect x="' + (vbW / 2 + 6) + '" y="' + batY + '" width="' + halfW + '" height="' + batH + '" rx="6" fill="' + batFill + '" stroke="' + batStroke + '" stroke-width="1.3"/>' +
        '<text x="' + (vbW / 2 + 6 + halfW / 2) + '" y="' + (batY + batH / 2 + 3) + '" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800" font-family="monospace">' + cellMah + '</text>';
      hingeXrayEl =
        '<rect x="' + (vbW / 2 - 4) + '" y="' + (y + 3) + '" width="8" height="' + (ph - 6) + '" rx="3" fill="rgba(251,191,36,0.26)" stroke="#fbbf24" stroke-width="1.2"/>' +
        '<line x1="' + (vbW / 2) + '" y1="' + (y + 8) + '" x2="' + (vbW / 2) + '" y2="' + (y + ph - 8) + '" stroke="#fde68a" stroke-width="1" stroke-dasharray="4 3"/>';
    } else if (isFlip) {
      var midY = Math.round(y + ph / 2);
      var topCellMah = Math.round(hw.batteryMah * 0.34);
      var botCellMah = hw.batteryMah - topCellMah;
      batBox =
        '<rect x="' + (innerX + 6) + '" y="' + (midY - 30) + '" width="' + (innerW - 12) + '" height="22" rx="5" fill="' + batFill + '" stroke="' + batStroke + '" stroke-width="1.2"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (midY - 16) + '" text-anchor="middle" fill="#f8fafc" font-size="7.5" font-weight="800" font-family="monospace">Cell A: ' + topCellMah + ' mAh</text>' +
        '<rect x="' + (innerX + 6) + '" y="' + (midY + 10) + '" width="' + (innerW - 12) + '" height="' + Math.max(26, bottomZoneY - midY - 14) + '" rx="6" fill="' + batFill + '" stroke="' + batStroke + '" stroke-width="1.4"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (midY + 10 + Math.max(26, bottomZoneY - midY - 14) / 2 + 3) + '" text-anchor="middle" fill="#f8fafc" font-size="8.5" font-weight="800" font-family="monospace">Cell B: ' + botCellMah + ' mAh</text>';
      hingeXrayEl =
        '<rect x="' + (x + 2) + '" y="' + (midY - 4) + '" width="' + (pw - 4) + '" height="8" rx="3" fill="rgba(251,191,36,0.28)" stroke="#fbbf24" stroke-width="1.2"/>' +
        '<line x1="' + (x + 8) + '" y1="' + midY + '" x2="' + (x + pw - 8) + '" y2="' + midY + '" stroke="#fde68a" stroke-width="1" stroke-dasharray="4 3"/>';
    } else {
      batBox = '<rect x="' + (innerX + 6) + '" y="' + batY + '" width="' + (innerW - 12) + '" height="' + batH + '" rx="7" fill="' + batFill + '" stroke="' + batStroke + '" stroke-width="1.4"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (batY + batH / 2 - 2) + '" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="800" font-family="monospace">' + hw.batteryMah + ' mAh</text>' +
        '<text x="' + (vbW / 2) + '" y="' + (batY + batH / 2 + 9) + '" text-anchor="middle" fill="#94a3b8" font-size="7.3">' + (chem.id === 'sic_voltex' ? 'Si/C' : 'Li-Po') + ' • ' + metrics.spaceUsagePct + '%</text>';
    }

    var coilEl = hw.wirelessCharging ? '<circle cx="' + (isFold ? Math.round(x + pw * 0.27) : vbW / 2) + '" cy="' + (batY + batH / 2) + '" r="18" fill="none" stroke="' + (metrics.wirelessSupported ? '#fbbf24' : '#ef4444') + '" stroke-width="1.8" stroke-dasharray="4 2" opacity="0.85"/>' : '';
    var overlay = renderLabOverlay(effect || 'thermal', metrics, x, y, pw, ph, vbW);
    var headLabel = (isFold ? 'X-RAY FOLD • ' : (isFlip ? 'X-RAY FLIP • ' : 'X-RAY • ')) + soc.nodeNm + 'nm • ' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + 'cm³';

    return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (pw + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="#020617" stroke="' + borderCol + '" stroke-width="2"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="#091326"/>' +
      topSpeakerEl + camBox + socBox + coolEl + batBox + hingeXrayEl + coilEl + speakerChamberEl + hapticEl + jackEl + overlay +
      '<text x="' + (vbW / 2) + '" y="' + (y - 7) + '" text-anchor="middle" fill="#94a3b8" font-size="8.1" font-family="monospace">' + headLabel + '</text>' +
      '</svg>';
  }

  function renderSVG(project, metrics, angle, labEffect) {
    var d = project.design;
    var edge = PW.DesignParts.getEdge(d.edgeProfile);
    var backMat = PW.DesignParts.getBackMat(d.backMaterial);
    var backCol = PW.DesignParts.getBackColor(d.backColorId);
    var frameCol = PW.DesignParts.getFrameColor(d.frameColorId);
    var bezel = PW.DesignParts.getBezel(d.bezelProfile);
    var company = PW.State.getState().company;

    var ffId = (project && project.formFactor) || (metrics && metrics.formFactor) || 'slab';
    var isFlip = ffId === 'flip';
    var isFold = ffId === 'fold';
    var isFoldable = isFlip || isFold;
    var fl = PW.Physics.normalizeFoldable ? PW.Physics.normalizeFoldable(project.foldable) : { coverDisplayId: 'cover_full' };

    var scale = 1.48;
    var pw = Math.round(d.widthMm * scale), ph = Math.round(d.lengthMm * scale), r = edge.cornerRadius;
    var vbW = 240, vbH = 276;
    var x = Math.round((vbW - pw) / 2), y = Math.round((vbH - ph) / 2);

    if (angle === 'xray') return renderXRayView(project, metrics, x, y, pw, ph, r, vbW, vbH, labEffect);

    /* ---------- زاوية الجانب (الطي والمفصلة والفجوة) ---------- */
    if (angle === 'side') {
      var sideScale = 2.6;
      var bodyThickPx = Math.max(12, Math.round(d.thicknessMm * sideScale));
      var bumpPx = Math.round(metrics.bumpMm * sideScale);
      var sx = Math.round((vbW - bodyThickPx) / 2), sy = y;
      var bumpRect = bumpPx > 0 ? '<rect x="' + (sx - bumpPx) + '" y="' + (sy + 18) + '" width="' + (bumpPx + 3) + '" height="48" rx="4" fill="#0f172a" stroke="' + frameCol.hex + '" stroke-width="1.4"/>' : '';
      var sideBendOverlay = labEffect === 'bend' ? renderLabOverlay('bend', metrics, sx, sy, bodyThickPx, ph, vbW) : '';

      if (isFoldable) {
        var halfPx = Math.max(6, Math.round(bodyThickPx * 0.47));
        var gapPx = (metrics.hingeGapMm && metrics.hingeGapMm > 0) ? 3.2 : 1.0;
        var foldedH = isFlip ? Math.round(ph * 0.54) : ph;
        var fsy = Math.round((vbH - foldedH) / 2);
        var fsx = Math.round((vbW - (halfPx * 2 + gapPx)) / 2);
        var fBump = bumpPx > 0 ? '<rect x="' + (fsx - bumpPx) + '" y="' + (fsy + 16) + '" width="' + (bumpPx + 2) + '" height="38" rx="4" fill="#0f172a" stroke="' + frameCol.hex + '" stroke-width="1.3"/>' : '';
        var gapCol = gapPx > 2 ? '#fbbf24' : '#020617';
        var hingeCap = isFlip
          ? '<path d="M' + (fsx) + ' ' + (fsy + foldedH - 2) + ' Q' + (vbW / 2) + ' ' + (fsy + foldedH + 12) + ' ' + (fsx + halfPx * 2 + gapPx) + ' ' + (fsy + foldedH - 2) + ' Z" fill="' + frameCol.hex + '" stroke="#fbbf24" stroke-width="1.2"/>'
          : '<rect x="' + (fsx - 1) + '" y="' + (fsy - 4) + '" width="' + (halfPx * 2 + gapPx + 2) + '" height="7" rx="3" fill="' + frameCol.hex + '" stroke="#fbbf24" stroke-width="1"/>';

        return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
          fBump +
          '<rect x="' + fsx + '" y="' + fsy + '" width="' + halfPx + '" height="' + foldedH + '" rx="4" fill="' + frameCol.hex + '" stroke="rgba(255,255,255,0.3)" stroke-width="1.1"/>' +
          '<rect x="' + (fsx + halfPx + gapPx) + '" y="' + fsy + '" width="' + halfPx + '" height="' + foldedH + '" rx="4" fill="' + frameCol.hex + '" stroke="rgba(255,255,255,0.3)" stroke-width="1.1"/>' +
          '<line x1="' + (fsx + halfPx + gapPx / 2) + '" y1="' + (fsy + 6) + '" x2="' + (fsx + halfPx + gapPx / 2) + '" y2="' + (fsy + foldedH - 6) + '" stroke="' + gapCol + '" stroke-width="' + (gapPx > 2 ? '2' : '1') + '" stroke-dasharray="3 2"/>' +
          hingeCap +
          sideBendOverlay +
          '<text x="' + (vbW / 2) + '" y="' + (fsy + foldedH + 22) + '" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="monospace">مطوي ' + (metrics.foldedThicknessMm || d.thicknessMm) + 'mm | مفتوح ' + (metrics.unfoldedThicknessMm || (d.thicknessMm / 2).toFixed(1)) + 'mm</text>' +
        '</svg>';
      }

      return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="sideGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="' + frameCol.hex + '"/><stop offset="50%" stop-color="#f8fafc" stop-opacity="0.45"/><stop offset="100%" stop-color="' + frameCol.hex + '"/></linearGradient></defs>' +
        bumpRect +
        '<rect x="' + sx + '" y="' + sy + '" width="' + bodyThickPx + '" height="' + ph + '" rx="' + Math.round(bodyThickPx / 2.6) + '" fill="' + frameCol.hex + '" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>' +
        '<rect x="' + (sx + 2) + '" y="' + (sy + 6) + '" width="' + Math.max(4, bodyThickPx - 4) + '" height="' + (ph - 12) + '" rx="4" fill="url(#sideGrad)" opacity="0.35"/>' +
        '<rect x="' + (sx + bodyThickPx - 1) + '" y="' + (sy + 52) + '" width="3.5" height="32" rx="1.5" fill="' + frameCol.hex + '"/>' +
        '<rect x="' + (sx + bodyThickPx - 1) + '" y="' + (sy + 94) + '" width="3.5" height="18" rx="1.5" fill="' + company.accentColor + '"/>' +
        sideBendOverlay +
        '<line x1="' + (sx - bumpPx - 16) + '" y1="' + (sy + ph + 12) + '" x2="' + (sx + bodyThickPx + 14) + '" y2="' + (sy + ph + 12) + '" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 2"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (sy + ph + 24) + '" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="monospace">' + d.thicknessMm.toFixed(1) + 'mm | بروز +' + metrics.bumpMm + 'mm</text>' +
        '</svg>';
    }

    /* ---------- زاوية الواجهة (الشاشة الداخلية المفتوحة وخط التجعد) ---------- */
    if (angle === 'front') {
      var frontW = isFold ? Math.min(200, Math.round(pw * 1.62)) : pw;
      var fx = Math.round((vbW - frontW) / 2);
      var bzPx = Math.max(3, Math.round(bezel.bezelMm * 2.1));
      var scX = fx + bzPx, scY = y + bzPx, scW = frontW - bzPx * 2, scH = ph - bzPx * 2, scR = Math.max(8, r - bzPx + 2);
      var cutoutEl = d.frontCutout === 'punch_center'
        ? '<circle cx="' + (isFold ? Math.round(fx + frontW * 0.74) : vbW / 2) + '" cy="' + (scY + 9) + '" r="3.4" fill="#020617"/>'
        : (d.frontCutout === 'dynamic_pill'
            ? '<rect x="' + (vbW / 2 - 15) + '" y="' + (scY + 6) + '" width="30" height="8" rx="4" fill="#020617"/>'
            : '<path d="M' + (vbW / 2 - 16) + ' ' + scY + ' Q' + (vbW / 2) + ' ' + (scY + 14) + ' ' + (vbW / 2 + 16) + ' ' + scY + ' Z" fill="#020617"/>');

      // خط التجعد في منتصف الشاشة الداخلية (تتناسب شدته عكسياً مع creaseScore)
      var creaseEl = '';
      if (isFoldable) {
        var cScore = metrics.creaseScore !== undefined ? metrics.creaseScore : 75;
        var creaseOpacity = Math.max(0.08, Math.min(0.75, (105 - cScore) / 105)).toFixed(2);
        var creaseCol = cScore < 55 ? '#000000' : '#ffffff';
        if (isFold) {
          creaseEl = '<rect x="' + (vbW / 2 - 2) + '" y="' + scY + '" width="4" height="' + scH + '" fill="' + creaseCol + '" opacity="' + creaseOpacity + '"/>' +
            '<rect x="' + (scX + 8) + '" y="' + (scY + scH * 0.62) + '" width="' + Math.round(scW * 0.41) + '" height="40" rx="7" fill="rgba(15,23,42,0.42)" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>' +
            '<rect x="' + (vbW / 2 + 7) + '" y="' + (scY + scH * 0.62) + '" width="' + Math.round(scW * 0.41) + '" height="40" rx="7" fill="rgba(15,23,42,0.42)" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>';
        } else {
          var midYFront = Math.round(scY + scH / 2);
          creaseEl = '<rect x="' + scX + '" y="' + (midYFront - 2) + '" width="' + scW + '" height="4" fill="' + creaseCol + '" opacity="' + creaseOpacity + '"/>';
        }
      }

      return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="wpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + backCol.hex + '"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="' + company.accentColor + '"/></linearGradient></defs>' +
        '<rect x="' + (fx - 3) + '" y="' + (y - 3) + '" width="' + (frontW + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="' + frameCol.hex + '"/>' +
        '<rect x="' + fx + '" y="' + y + '" width="' + frontW + '" height="' + ph + '" rx="' + r + '" fill="#020617"/>' +
        '<rect x="' + scX + '" y="' + scY + '" width="' + scW + '" height="' + scH + '" rx="' + scR + '" fill="url(#wpGrad)"/>' +
        cutoutEl + creaseEl +
        '<text x="' + (vbW / 2) + '" y="' + (scY + scH * 0.40) + '" text-anchor="middle" fill="#ffffff" font-size="21" font-weight="800" font-family="system-ui">12:00</text>' +
        '<text x="' + (vbW / 2) + '" y="' + (scY + scH * 0.50) + '" text-anchor="middle" fill="rgba(255,255,255,0.82)" font-size="9.5">' + metrics.screenInches + '" • ' + (isFoldable ? ('تجعد ' + (metrics.creaseScore || 75) + '/100') : (metrics.screenRatio + '%')) + '</text>' +
        '<rect x="' + (vbW / 2 - 20) + '" y="' + (scY + scH - 8) + '" width="40" height="3" rx="1.5" fill="rgba(255,255,255,0.65)"/>' +
        renderLabOverlay(labEffect, metrics, fx, y, frontW, ph, vbW) +
        '</svg>';
    }

    /* ---------- زاوية الظهر (شاشة الغلاف الصدفية ومفصلة الكتابي) ---------- */
    var secObj = PW.DesignV2 ? PW.DesignV2.getSecondaryColor(d.secondaryColorId || 'match') : null;
    var hex2 = (secObj && secObj.hex) ? secObj.hex : backCol.hex2;
    var gStyle = PW.DesignV2 ? PW.DesignV2.getGradientStyle(d.gradientStyleId || 'diag') : { type: 'linear', x1: '0', y1: '0', x2: '1', y2: '1' };

    var gradDef = gStyle.type === 'radial'
      ? '<radialGradient id="backGrad" cx="50%" cy="42%" r="65%"><stop offset="0%" stop-color="' + hex2 + '"/><stop offset="100%" stop-color="' + backCol.hex + '"/></radialGradient>'
      : '<linearGradient id="backGrad" x1="' + gStyle.x1 + '" y1="' + gStyle.y1 + '" x2="' + gStyle.x2 + '" y2="' + gStyle.y2 + '"><stop offset="0%" stop-color="' + backCol.hex + '"/><stop offset="100%" stop-color="' + hex2 + '"/></linearGradient>';

    var patLayer = renderPatternLayer(d.backPatternId || 'none', x, y, pw, ph, r, hex2);

    var sheen = '';
    if (backMat.finish === 'gloss') sheen = '<path d="M' + x + ' ' + (y + 30) + ' L' + (x + pw) + ' ' + (y + ph * 0.45) + ' L' + (x + pw) + ' ' + (y + ph * 0.65) + ' L' + x + ' ' + (y + ph * 0.2) + ' Z" fill="#ffffff" opacity="0.14"/>';
    else if (backMat.finish === 'leather') sheen = '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (pw - 12) + '" height="' + (ph - 12) + '" rx="' + Math.max(8, r - 4) + '" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1" stroke-dasharray="3 3"/>';
    else if (backMat.finish === 'metal') sheen = '<line x1="' + x + '" y1="' + (y + 18) + '" x2="' + (x + pw) + '" y2="' + (y + 18) + '" stroke="rgba(255,255,255,0.22)" stroke-width="2"/><line x1="' + x + '" y1="' + (y + ph - 18) + '" x2="' + (x + pw) + '" y2="' + (y + ph - 18) + '" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>';

    var foldBackExtras = '';
    if (isFlip) {
      var midYBack = Math.round(y + ph / 2);
      var covH = fl.coverDisplayId === 'cover_mini' ? Math.round(ph * 0.20) : Math.round(ph * 0.42);
      var covX = fl.coverDisplayId === 'cover_mini' ? (x + Math.round(pw * 0.44)) : (x + 7);
      var covW = fl.coverDisplayId === 'cover_mini' ? Math.round(pw * 0.48) : (pw - 14);
      foldBackExtras =
        '<rect x="' + covX + '" y="' + (y + 7) + '" width="' + covW + '" height="' + covH + '" rx="11" fill="#020617" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>' +
        '<text x="' + (covX + covW / 2) + '" y="' + (y + 7 + covH * 0.56) + '" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800" font-family="system-ui">12:00</text>' +
        '<rect x="' + (x - 3) + '" y="' + (midYBack - 3) + '" width="' + (pw + 6) + '" height="6" rx="2" fill="' + frameCol.hex + '" stroke="rgba(255,255,255,0.35)" stroke-width="0.9"/>';
    } else if (isFold) {
      // عمود المفصلة الجانبي لـ Book Fold
      foldBackExtras =
        '<rect x="' + (x - 7) + '" y="' + (y + 2) + '" width="8" height="' + (ph - 4) + '" rx="3.5" fill="' + frameCol.hex + '" stroke="rgba(255,255,255,0.42)" stroke-width="1.1"/>' +
        '<text x="' + (x + pw - 8) + '" y="' + (y + 18) + '" text-anchor="end" fill="#fbbf24" font-size="7.5" font-weight="800">FOLD ' + metrics.screenInches + '"</text>';
    }

    var camSvg = renderCameraModule(d.cameraIsland, x, y, pw, ph, frameCol.hex);
    var sealSvg = metrics.hasAcousticaSeal ? '<text x="' + (vbW / 2) + '" y="' + (y + ph - 12) + '" text-anchor="middle" fill="rgba(255,255,255,0.58)" font-size="6.4" font-weight="700" letter-spacing="1.2">SOUND BY ACOUSTICA</text>' : '';

    return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' + gradDef + '</defs>' +
      '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (pw + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="' + frameCol.hex + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="url(#backGrad)"/>' +
      patLayer + sheen + foldBackExtras + camSvg +
      '<text x="' + (vbW / 2) + '" y="' + (y + ph - 26) + '" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-size="10" font-weight="700" letter-spacing="1.5">' + String(company.name || 'PHONE').slice(0, 12).toUpperCase() + '</text>' +
      sealSvg + renderLabOverlay(labEffect, metrics, x, y, pw, ph, vbW) + '</svg>';
  }

  PW.PhonePreview = { renderSVG: renderSVG };
})(window.PW = window.PW || {});
