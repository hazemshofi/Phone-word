/* =========================================================
   راسم معاينة الهاتف الحية بـ SVG (Batch 4B)
   4 زوايا: الظهر | الواجهة | الجانب | الأشعة السينية والحرارة (X-Ray)
   + تأثيرات بصرية فورية لاختبار الحرارة والانحناء على الهاتف المثبّت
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

    var flash = function (cx, cy) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8"/>';
    };

    var bx = x + 12;
    var by = y + 12;

    if (islandId === 'vertical_pill') {
      return '<rect x="' + bx + '" y="' + by + '" width="26" height="58" rx="13" fill="rgba(15,23,42,0.78)" stroke="' + ringColor + '" stroke-width="1.2"/>' +
        lens(bx + 13, by + 16, 8) + lens(bx + 13, by + 40, 8) + flash(bx + 35, by + 28);
    }
    if (islandId === 'vertical_triple') {
      return '<rect x="' + bx + '" y="' + by + '" width="28" height="78" rx="14" fill="rgba(15,23,42,0.8)" stroke="' + ringColor + '" stroke-width="1.2"/>' +
        lens(bx + 14, by + 15, 7.5) + lens(bx + 14, by + 39, 7.5) + lens(bx + 14, by + 63, 7.5) + flash(bx + 38, by + 24);
    }
    if (islandId === 'square_matrix') {
      return '<rect x="' + bx + '" y="' + by + '" width="54" height="54" rx="14" fill="rgba(15,23,42,0.76)" stroke="' + ringColor + '" stroke-width="1.4"/>' +
        lens(bx + 16, by + 16, 8.5) + lens(bx + 16, by + 38, 8.5) + lens(bx + 39, by + 27, 8.5) + flash(bx + 39, by + 11);
    }
    if (islandId === 'center_circle') {
      var cx = x + w / 2;
      var cy = y + 46;
      return '<circle cx="' + cx + '" cy="' + cy + '" r="31" fill="rgba(15,23,42,0.88)" stroke="' + ringColor + '" stroke-width="2"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="26" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>' +
        lens(cx - 11, cy - 10, 7.2) + lens(cx + 11, cy - 10, 7.2) + lens(cx - 11, cy + 10, 7.2) + lens(cx + 11, cy + 10, 7.2) + flash(cx, cy);
    }
    if (islandId === 'visor_bar') {
      return '<rect x="' + (x + 2) + '" y="' + (y + 22) + '" width="' + (w - 4) + '" height="28" rx="7" fill="#0f172a" stroke="' + ringColor + '" stroke-width="1.4"/>' +
        lens(x + 22, y + 36, 7.5) + lens(x + 44, y + 36, 7.5) + lens(x + 66, y + 36, 7.5) + flash(x + w - 18, y + 36);
    }
    return lens(bx + 12, by + 14, 8.2) + lens(bx + 12, by + 36, 8.2) + lens(bx + 12, by + 58, 8.2) + flash(bx + 32, by + 25);
  }

  function renderLabOverlay(effect, metrics, x, y, pw, ph, vbW) {
    if (!effect) return '';
    if (effect === 'thermal') {
      var hot = metrics.stabilityPct < 75;
      var warm = metrics.stabilityPct < 88;
      var c1 = hot ? '#ef4444' : (warm ? '#f59e0b' : '#22c55e');
      var c2 = hot ? '#f97316' : (warm ? '#facc15' : '#38bdf8');
      var cx = Math.round(x + pw * 0.56);
      var cy = Math.round(y + ph * 0.36);
      return '<defs><radialGradient id="thermGlow" cx="50%" cy="50%" r="55%">' +
        '<stop offset="0%" stop-color="' + c1 + '" stop-opacity="0.88"/>' +
        '<stop offset="55%" stop-color="' + c2 + '" stop-opacity="0.45"/>' +
        '<stop offset="100%" stop-color="' + c2 + '" stop-opacity="0"/>' +
        '</radialGradient></defs>' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + Math.round(pw * 0.48) + '" ry="' + Math.round(ph * 0.28) + '" fill="url(#thermGlow)"/>' +
        '<rect x="' + (vbW / 2 - 44) + '" y="' + (y + ph - 22) + '" width="88" height="16" rx="8" fill="rgba(2,6,23,0.86)" stroke="' + c1 + '" stroke-width="1"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (y + ph - 11) + '" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-weight="800" font-family="monospace">' + metrics.socPeakTempC + '°C / ' + metrics.stabilityPct + '%</text>';
    }
    if (effect === 'bend') {
      var snap = metrics.rigidityScore < 52;
      var warn = metrics.rigidityScore < 68;
      var bCol = snap ? '#ef4444' : (warn ? '#fbbf24' : '#34d399');
      var midY = Math.round(y + ph / 2);
      var crack = snap
        ? '<path d="M' + (x + 2) + ' ' + midY + ' L' + (x + pw * 0.36) + ' ' + (midY - 7) + ' L' + (x + pw * 0.62) + ' ' + (midY + 8) + ' L' + (x + pw - 2) + ' ' + (midY - 2) + '" fill="none" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>'
        : '<line x1="' + (x + 8) + '" y1="' + midY + '" x2="' + (x + pw - 8) + '" y2="' + midY + '" stroke="' + bCol + '" stroke-width="2" stroke-dasharray="4 3"/>';
      return crack +
        // أسهم الضغط الجانبي
        '<path d="M' + (x - 18) + ' ' + midY + ' L' + (x - 5) + ' ' + midY + ' M' + (x - 10) + ' ' + (midY - 4) + ' L' + (x - 5) + ' ' + midY + ' L' + (x - 10) + ' ' + (midY + 4) + '" stroke="' + bCol + '" stroke-width="2" fill="none"/>' +
        '<path d="M' + (x + pw + 18) + ' ' + midY + ' L' + (x + pw + 5) + ' ' + midY + ' M' + (x + pw + 10) + ' ' + (midY - 4) + ' L' + (x + pw + 5) + ' ' + midY + ' L' + (x + pw + 10) + ' ' + (midY + 4) + '" stroke="' + bCol + '" stroke-width="2" fill="none"/>' +
        '<rect x="' + (vbW / 2 - 42) + '" y="' + (y + ph - 22) + '" width="84" height="16" rx="8" fill="rgba(2,6,23,0.86)" stroke="' + bCol + '" stroke-width="1"/>' +
        '<text x="' + (vbW / 2) + '" y="' + (y + ph - 11) + '" text-anchor="middle" fill="' + bCol + '" font-size="9.5" font-weight="800">' + (snap ? 'SNAP! ' : 'صلابة ') + metrics.rigidityScore + '/100</text>';
    }
    return '';
  }

  function renderXRayView(project, metrics, x, y, pw, ph, r, vbW, vbH, effect) {
    var hw = PW.Physics.normalizeHardware(project.hardware);
    var cooling = PW.Components.getCooling(hw.coolingId);
    var soc = PW.Components.getSoC(hw.socId);
    var chem = PW.Components.getBatteryChem(hw.batteryChemId);

    var borderCol = metrics.isOvercrowded ? '#ef4444' : '#38bdf8';
    var innerX = x + 6;
    var innerY = y + 6;
    var innerW = pw - 12;
    var innerH = ph - 12;

    // 1. وحدة الكاميرا الداخلية بالأعلى
    var camH = Math.round(innerH * 0.22);
    var camBox = '<rect x="' + (innerX + 4) + '" y="' + (innerY + 4) + '" width="' + Math.round(innerW * 0.44) + '" height="' + camH + '" rx="6" fill="rgba(129,140,248,0.22)" stroke="#818cf8" stroke-width="1.2"/>' +
      '<circle cx="' + (innerX + 4 + Math.round(innerW * 0.22)) + '" cy="' + (innerY + 4 + Math.round(camH * 0.5)) + '" r="8" fill="none" stroke="#c7d2fe" stroke-width="1.3"/>';

    // 2. اللوحة الأم + المعالج (SoC) + التبريد
    var socBoxX = innerX + Math.round(innerW * 0.52);
    var socBoxW = Math.round(innerW * 0.44);
    var heatCol = metrics.stabilityPct < 72 ? '#ef4444' : (metrics.stabilityPct < 88 ? '#fbbf24' : '#34d399');
    var socBox = '<rect x="' + socBoxX + '" y="' + (innerY + 4) + '" width="' + socBoxW + '" height="' + Math.round(innerH * 0.34) + '" rx="6" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="1"/>' +
      '<rect x="' + (socBoxX + 7) + '" y="' + (innerY + 14) + '" width="' + (socBoxW - 14) + '" height="' + (socBoxW - 14) + '" rx="4" fill="' + heatCol + '" fill-opacity="0.28" stroke="' + heatCol + '" stroke-width="1.5"/>' +
      '<text x="' + (socBoxX + socBoxW / 2) + '" y="' + (innerY + 14 + (socBoxW - 14) / 2 + 3) + '" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800">SoC</text>';

    // غرفة التبريد أو المروحة
    var coolEl = '';
    var coolY = innerY + Math.round(innerH * 0.29);
    if (cooling.id === 'active_fan') {
      var fx = innerX + Math.round(innerW * 0.26);
      var fy = coolY + 10;
      coolEl = '<circle cx="' + fx + '" cy="' + fy + '" r="14" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.5"/>' +
        '<path d="M' + (fx - 8) + ' ' + fy + ' L' + (fx + 8) + ' ' + fy + ' M' + fx + ' ' + (fy - 8) + ' L' + fx + ' ' + (fy + 8) + '" stroke="#e0f2fe" stroke-width="2"/>';
    } else if (cooling.id === 'vapor_xl' || cooling.id === 'vapor_std') {
      var vcH = cooling.id === 'vapor_xl' ? Math.round(innerH * 0.26) : Math.round(innerH * 0.16);
      coolEl = '<rect x="' + (innerX + 8) + '" y="' + coolY + '" width="' + (innerW - 16) + '" height="' + vcH + '" rx="5" fill="rgba(251,146,60,0.22)" stroke="#fb923c" stroke-width="1.2" stroke-dasharray="3 2"/>';
    } else if (cooling.id === 'copper_pipe') {
      coolEl = '<line x1="' + (socBoxX + 10) + '" y1="' + (innerY + 38) + '" x2="' + (innerX + 18) + '" y2="' + (coolY + 26) + '" stroke="#fb923c" stroke-width="4" stroke-linecap="round"/>';
    }

    // 3. كتلة البطارية بحجم يتناسب مع السعة المختارة
    var batFrac = Math.min(1.06, hw.batteryMah / Math.max(3200, metrics.maxBatteryEstMah));
    var batH = Math.round(innerH * (0.34 + 0.16 * batFrac));
    var batY = innerY + innerH - batH - 16;
    var batStroke = metrics.isOvercrowded ? '#ef4444' : (chem.id === 'sic_voltex' ? '#34d399' : '#38bdf8');
    var batFill = metrics.isOvercrowded ? 'rgba(239,68,68,0.24)' : 'rgba(52,211,153,0.18)';
    var batBox = '<rect x="' + (innerX + 6) + '" y="' + batY + '" width="' + (innerW - 12) + '" height="' + batH + '" rx="7" fill="' + batFill + '" stroke="' + batStroke + '" stroke-width="1.4"/>' +
      '<text x="' + (vbW / 2) + '" y="' + (batY + batH / 2 - 2) + '" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="800" font-family="monospace">' + hw.batteryMah + ' mAh</text>' +
      '<text x="' + (vbW / 2) + '" y="' + (batY + batH / 2 + 10) + '" text-anchor="middle" fill="#94a3b8" font-size="7.5">' + (chem.id === 'sic_voltex' ? 'Si/C High-Density' : 'Li-Po') + ' • ' + metrics.spaceUsagePct + '%</text>';

    // ملف الشحن اللاسلكي إن كان مفعلاً
    var coilEl = '';
    if (hw.wirelessCharging) {
      var coilCol = metrics.wirelessSupported ? '#fbbf24' : '#ef4444';
      coilEl = '<circle cx="' + (vbW / 2) + '" cy="' + (batY + batH / 2) + '" r="22" fill="none" stroke="' + coilCol + '" stroke-width="2" stroke-dasharray="4 2" opacity="0.85"/>' +
        '<circle cx="' + (vbW / 2) + '" cy="' + (batY + batH / 2) + '" r="15" fill="none" stroke="' + coilCol + '" stroke-width="1.2" opacity="0.65"/>';
    }

    // منفذ الشحن والسماعة السفلية
    var bottomPort = '<rect x="' + (vbW / 2 - 12) + '" y="' + (innerY + innerH - 11) + '" width="24" height="8" rx="2" fill="#334155" stroke="#64748b" stroke-width="1"/>';

    var overlay = renderLabOverlay(effect || 'thermal', metrics, x, y, pw, ph, vbW);

    return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (pw + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="#020617" stroke="' + borderCol + '" stroke-width="2"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="#091326"/>' +
      camBox + socBox + coolEl + batBox + coilEl + bottomPort +
      overlay +
      '<text x="' + (vbW / 2) + '" y="' + (y - 7) + '" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="monospace">X-RAY • ' + soc.nodeNm + 'nm • ' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + 'cm³</text>' +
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

    var scale = 1.48;
    var pw = Math.round(d.widthMm * scale);
    var ph = Math.round(d.lengthMm * scale);
    var r = edge.cornerRadius;

    var vbW = 240;
    var vbH = 276;
    var x = Math.round((vbW - pw) / 2);
    var y = Math.round((vbH - ph) / 2);

    if (angle === 'xray') {
      return renderXRayView(project, metrics, x, y, pw, ph, r, vbW, vbH, labEffect);
    }

    if (angle === 'side') {
      var sideScale = 2.6;
      var bodyThickPx = Math.max(12, Math.round(d.thicknessMm * sideScale));
      var bumpPx = Math.round(metrics.bumpMm * sideScale);
      var sx = Math.round((vbW - bodyThickPx) / 2);
      var sy = y;

      var bumpRect = '';
      if (bumpPx > 0) {
        bumpRect = '<rect x="' + (sx - bumpPx) + '" y="' + (sy + 18) + '" width="' + (bumpPx + 3) + '" height="48" rx="4" fill="#0f172a" stroke="' + frameCol.hex + '" stroke-width="1.4"/>';
      }

      var sideBendOverlay = labEffect === 'bend' ? renderLabOverlay('bend', metrics, sx, sy, bodyThickPx, ph, vbW) : '';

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

    if (angle === 'front') {
      var bzPx = Math.max(3, Math.round(bezel.bezelMm * 2.1));
      var scX = x + bzPx;
      var scY = y + bzPx;
      var scW = pw - bzPx * 2;
      var scH = ph - bzPx * 2;
      var scR = Math.max(8, r - bzPx + 2);

      var cutoutEl = '';
      if (d.frontCutout === 'punch_center') {
        cutoutEl = '<circle cx="' + (vbW / 2) + '" cy="' + (scY + 9) + '" r="3.4" fill="#020617"/>';
      } else if (d.frontCutout === 'dynamic_pill') {
        cutoutEl = '<rect x="' + (vbW / 2 - 15) + '" y="' + (scY + 6) + '" width="30" height="8" rx="4" fill="#020617"/>';
      } else {
        cutoutEl = '<path d="M' + (vbW / 2 - 16) + ' ' + scY + ' Q' + (vbW / 2) + ' ' + (scY + 14) + ' ' + (vbW / 2 + 16) + ' ' + scY + ' Z" fill="#020617"/>';
      }

      return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="wpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + backCol.hex + '"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="' + company.accentColor + '"/></linearGradient></defs>' +
        '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (pw + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="' + frameCol.hex + '"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="#020617"/>' +
        '<rect x="' + scX + '" y="' + scY + '" width="' + scW + '" height="' + scH + '" rx="' + scR + '" fill="url(#wpGrad)"/>' +
        cutoutEl +
        '<text x="' + (vbW / 2) + '" y="' + (scY + scH * 0.42) + '" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800" font-family="system-ui">12:00</text>' +
        '<text x="' + (vbW / 2) + '" y="' + (scY + scH * 0.51) + '" text-anchor="middle" fill="rgba(255,255,255,0.78)" font-size="10">' + metrics.screenInches + '" • ' + metrics.screenRatio + '%</text>' +
        '<rect x="' + (vbW / 2 - 20) + '" y="' + (scY + scH - 8) + '" width="40" height="3" rx="1.5" fill="rgba(255,255,255,0.65)"/>' +
        renderLabOverlay(labEffect, metrics, x, y, pw, ph, vbW) +
        '</svg>';
    }

    var sheen = '';
    if (backMat.finish === 'gloss') {
      sheen = '<path d="M' + x + ' ' + (y + 30) + ' L' + (x + pw) + ' ' + (y + ph * 0.45) + ' L' + (x + pw) + ' ' + (y + ph * 0.65) + ' L' + x + ' ' + (y + ph * 0.2) + ' Z" fill="#ffffff" opacity="0.14"/>';
    } else if (backMat.finish === 'leather') {
      sheen = '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (pw - 12) + '" height="' + (ph - 12) + '" rx="' + Math.max(8, r - 4) + '" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1" stroke-dasharray="3 3"/>';
    } else if (backMat.finish === 'metal') {
      sheen = '<line x1="' + x + '" y1="' + (y + 18) + '" x2="' + (x + pw) + '" y2="' + (y + 18) + '" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>' +
              '<line x1="' + x + '" y1="' + (y + ph - 18) + '" x2="' + (x + pw) + '" y2="' + (y + ph - 18) + '" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>';
    }

    var camSvg = renderCameraModule(d.cameraIsland, x, y, pw, ph, frameCol.hex);

    return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="backGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + backCol.hex + '"/><stop offset="100%" stop-color="' + backCol.hex2 + '"/></linearGradient></defs>' +
      '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (pw + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="' + frameCol.hex + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="url(#backGrad)"/>' +
      sheen +
      camSvg +
      '<text x="' + (vbW / 2) + '" y="' + (y + ph - 26) + '" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-size="10" font-weight="700" letter-spacing="1.5">' + String(company.name || 'PHONE').slice(0, 12).toUpperCase() + '</text>' +
      renderLabOverlay(labEffect, metrics, x, y, pw, ph, vbW) +
      '</svg>';
  }

  PW.PhonePreview = {
    renderSVG: renderSVG
  };
})(window.PW = window.PW || {});
