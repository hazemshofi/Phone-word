/* =========================================================
   راسم معاينة الهاتف الحية بـ SVG (ظهر / واجهة / جانب / الداخل X-Ray)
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

  function renderInternalXRay(project, metrics, x, y, pw, ph, r, vbW, vbH) {
    var hw = project.hardware || {};
    var cooling = PW.Components.getCooling(hw.coolingId);
    var wireless = PW.Components.getWireless(hw.wirelessId);
    var secCam = PW.Components.getSecCam(hw.secCamId);
    var soc = PW.Components.getSoC(hw.socId);
    var batMah = Number(hw.batteryMah) || 5000;

    var innerX = x + 6;
    var innerY = y + 6;
    var innerW = pw - 12;
    var innerH = ph - 12;

    var borderCol = metrics.isOvercrowded ? '#ef4444' : '#38bdf8';

    // الكاميرا العلوية
    var camH = Math.round(Math.min(innerH * 0.28, 22 + metrics.volBreakdown.cam * 4.2));
    var camW = secCam.id === 'sec_periscope_5x' ? Math.round(innerW * 0.62) : Math.round(innerW * 0.44);

    // اللوحة الأم + المعالج بجانب الكاميرا
    var socX = innerX + camW + 4;
    var socW = Math.max(24, innerW - camW - 6);
    var socH = Math.max(46, camH + 10);

    // البطارية بحجم يتناسب مع استهلاكها الفعلي من المساحة
    var batTop = innerY + Math.max(camH, socH) + 6;
    var maxBatBoxH = Math.max(36, innerH - (batTop - innerY) - 22);
    var fillRatio = Math.min(1.22, metrics.volBreakdown.bat / Math.max(8, metrics.usableVolCm3 * 0.52));
    var batH = Math.round(Math.min(maxBatBoxH + (metrics.isOvercrowded ? 18 : 0), Math.max(34, maxBatBoxH * fillRatio)));
    var batColor = metrics.isOvercrowded ? 'rgba(239,68,68,0.34)' : 'rgba(52,211,153,0.24)';
    var batStroke = metrics.isOvercrowded ? '#ef4444' : '#34d399';

    // غرفة التبريد / المروحة
    var coolEl = '';
    if (cooling.id === 'active_fan') {
      coolEl = '<circle cx="' + (socX + socW / 2) + '" cy="' + (innerY + socH - 12) + '" r="13" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.4"/>' +
        '<path d="M' + (socX + socW / 2 - 7) + ' ' + (innerY + socH - 12) + ' L' + (socX + socW / 2 + 7) + ' ' + (innerY + socH - 12) + ' M' + (socX + socW / 2) + ' ' + (innerY + socH - 19) + ' L' + (socX + socW / 2) + ' ' + (innerY + socH - 5) + '" stroke="#38bdf8" stroke-width="1.5"/>';
    } else if (cooling.id === 'vc_ultra_xl' || cooling.id === 'vc_medium') {
      var vcH = cooling.id === 'vc_ultra_xl' ? Math.round(innerH * 0.55) : Math.round(innerH * 0.34);
      coolEl = '<rect x="' + (innerX + innerW * 0.24) + '" y="' + (innerY + 26) + '" width="' + Math.round(innerW * 0.52) + '" height="' + vcH + '" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4 2"/>';
    } else if (cooling.id === 'copper_pipe') {
      coolEl = '<path d="M' + (socX + 10) + ' ' + (innerY + 22) + ' L' + (socX + 10) + ' ' + (batTop + 26) + '" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" opacity="0.7"/>';
    }

    // ملف الشحن اللاسلكي فوق البطارية
    var coilEl = '';
    if (wireless.watts > 0) {
      var cCx = innerX + innerW / 2;
      var cCy = batTop + Math.min(batH, maxBatBoxH) / 2;
      coilEl = '<circle cx="' + cCx + '" cy="' + cCy + '" r="22" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="5 2" opacity="0.85"/>' +
        '<circle cx="' + cCx + '" cy="' + cCy + '" r="15" fill="none" stroke="#fbbf24" stroke-width="1.3" opacity="0.7"/>';
    }

    return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="' + (x - 2) + '" y="' + (y - 2) + '" width="' + (pw + 4) + '" height="' + (ph + 4) + '" rx="' + (r + 2) + '" fill="#090f1d" stroke="' + borderCol + '" stroke-width="2"/>' +
      // كتل الكاميرا
      '<rect x="' + innerX + '" y="' + innerY + '" width="' + camW + '" height="' + camH + '" rx="6" fill="rgba(244,114,182,0.22)" stroke="#f472b6" stroke-width="1.2"/>' +
      '<text x="' + (innerX + camW / 2) + '" y="' + (innerY + camH / 2 + 3) + '" text-anchor="middle" fill="#f9a8d4" font-size="8.5" font-weight="700">CAM</text>' +
      // اللوحة والمعالج
      '<rect x="' + socX + '" y="' + innerY + '" width="' + socW + '" height="' + socH + '" rx="5" fill="rgba(129,140,248,0.22)" stroke="#818cf8" stroke-width="1.2"/>' +
      '<rect x="' + (socX + 6) + '" y="' + (innerY + 8) + '" width="' + Math.max(12, socW - 12) + '" height="18" rx="3" fill="#312e81" stroke="#a5b4fc" stroke-width="1"/>' +
      '<text x="' + (socX + socW / 2) + '" y="' + (innerY + 20) + '" text-anchor="middle" fill="#e0e7ff" font-size="7.2" font-weight="700">' + soc.nodeNm + 'nm</text>' +
      // البطارية
      '<rect x="' + (innerX + 2) + '" y="' + batTop + '" width="' + (innerW - 4) + '" height="' + batH + '" rx="7" fill="' + batColor + '" stroke="' + batStroke + '" stroke-width="1.5"/>' +
      '<text x="' + (vbW / 2) + '" y="' + (batTop + Math.min(batH, maxBatBoxH) / 2 + 4) + '" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="800" font-family="monospace">' + batMah + ' mAh</text>' +
      coolEl +
      coilEl +
      // اللوحة السفلية USB-C والسماعة
      '<rect x="' + (innerX + 2) + '" y="' + (innerY + innerH - 15) + '" width="' + (innerW - 4) + '" height="13" rx="3" fill="rgba(100,116,139,0.3)" stroke="#64748b" stroke-width="1"/>' +
      '<text x="' + (vbW / 2) + '" y="' + (y + ph + 15) + '" text-anchor="middle" fill="' + (metrics.isOvercrowded ? '#f87171' : '#94a3b8') + '" font-size="10.5" font-family="monospace">' +
      'امتلاء ' + metrics.volumeFillPct + '% (' + metrics.usedVolCm3 + '/' + metrics.usableVolCm3 + ' cm3)</text>' +
      '</svg>';
  }

  function renderSVG(project, metrics, angle) {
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

    if (angle === 'internal') {
      return renderInternalXRay(project, metrics, x, y, pw, ph, r, vbW, vbH);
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

      return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="sideGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="' + frameCol.hex + '"/><stop offset="50%" stop-color="#f8fafc" stop-opacity="0.45"/><stop offset="100%" stop-color="' + frameCol.hex + '"/></linearGradient></defs>' +
        bumpRect +
        '<rect x="' + sx + '" y="' + sy + '" width="' + bodyThickPx + '" height="' + ph + '" rx="' + Math.round(bodyThickPx / 2.6) + '" fill="' + frameCol.hex + '" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>' +
        '<rect x="' + (sx + 2) + '" y="' + (sy + 6) + '" width="' + Math.max(4, bodyThickPx - 4) + '" height="' + (ph - 12) + '" rx="4" fill="url(#sideGrad)" opacity="0.35"/>' +
        '<rect x="' + (sx + bodyThickPx - 1) + '" y="' + (sy + 52) + '" width="3.5" height="32" rx="1.5" fill="' + frameCol.hex + '"/>' +
        '<rect x="' + (sx + bodyThickPx - 1) + '" y="' + (sy + 94) + '" width="3.5" height="18" rx="1.5" fill="' + company.accentColor + '"/>' +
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

      var display = PW.Components.getDisplay(project.hardware && project.hardware.displayId);

      return '<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" width="220" height="252" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="wpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + backCol.hex + '"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="' + company.accentColor + '"/></linearGradient></defs>' +
        '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (pw + 6) + '" height="' + (ph + 6) + '" rx="' + (r + 3) + '" fill="' + frameCol.hex + '"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="' + r + '" fill="#020617"/>' +
        '<rect x="' + scX + '" y="' + scY + '" width="' + scW + '" height="' + scH + '" rx="' + scR + '" fill="url(#wpGrad)"/>' +
        cutoutEl +
        '<text x="' + (vbW / 2) + '" y="' + (scY + scH * 0.42) + '" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800" font-family="system-ui">12:00</text>' +
        '<text x="' + (vbW / 2) + '" y="' + (scY + scH * 0.52) + '" text-anchor="middle" fill="rgba(255,255,255,0.82)" font-size="9.5">' + metrics.screenInches + '" • ' + display.type + ' ' + display.refreshHz + 'Hz</text>' +
        '<rect x="' + (vbW / 2 - 20) + '" y="' + (scY + scH - 8) + '" width="40" height="3" rx="1.5" fill="rgba(255,255,255,0.65)"/>' +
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
      '</svg>';
  }

  PW.PhonePreview = { renderSVG: renderSVG };
})(window.PW = window.PW || {});
