/* =========================================================
   محرك الفيزياء الهندسية V2 (Batch 3B)
   يحسب الترابط الكامل بين الهيكل والقطع الداخلية:
   الحجم الصافي، امتلاء الغرفة المغلقة، البطارية وSoT،
   التشتيت والاختناق الحراري، البصريات وبروز الكاميرا، والمتانة.
   ========================================================= */
(function (PW) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function normalizeHardware(hw) {
    hw = hw || {};
    return {
      socId: hw.socId || 'dimensa_v7100',
      displayId: hw.displayId || 'orient_oled_120',
      mainCamId: hw.mainCamId || 'solaris_mid50',
      auxCamId: hw.auxCamId || 'aux_uw12',
      coolingId: hw.coolingId || 'vapor_std',
      batteryChemId: hw.batteryChemId || 'lipo_std',
      batteryMah: clamp(Number(hw.batteryMah) || 5000, 3000, 7500),
      chargingId: hw.chargingId || 'chg_67',
      wirelessCharging: Boolean(hw.wirelessCharging),
      memoryId: hw.memoryId || 'ram8_256',
      ipRatingId: hw.ipRatingId || 'ip54'
    };
  }

  // دالة الدفعة 2 تبقى متوافقة 100% مع واجهة 3A وتستفيد من القطع إذا كانت مركّبة
  function evaluateChassis(design, specialtyId, hardwareOpt) {
    var projectStub = {
      design: design || {},
      hardware: hardwareOpt || {}
    };
    return evaluateFullPhone(projectStub, specialtyId, 1.0);
  }

  function evaluateFullPhone(project, specialtyId, eraLevel) {
    var design = (project && project.design) || {};
    var hw = normalizeHardware(project && project.hardware);
    var era = Number(eraLevel) || 1.0;

    var L = clamp(Number(design.lengthMm) || 161, 135, 175);
    var W = clamp(Number(design.widthMm) || 75.2, 64, 82);
    var T = clamp(Number(design.thicknessMm) || 8.2, 5.8, 11.5);

    var edge = PW.DesignParts.getEdge(design.edgeProfile);
    var frame = PW.DesignParts.getFrameMat(design.frameMaterial);
    var back = PW.DesignParts.getBackMat(design.backMaterial);
    var island = PW.DesignParts.getCameraIsland(design.cameraIsland);
    var bezel = PW.DesignParts.getBezel(design.bezelProfile);
    var cutout = PW.DesignParts.getFrontCutout(design.frontCutout);

    // جلب القطع الداخلية من كتالوج 3B
    var soc = PW.Components.getSoC(hw.socId);
    var display = PW.Components.getDisplay(hw.displayId);
    var mainCam = PW.Components.getMainCamera(hw.mainCamId);
    var auxCam = PW.Components.getAuxCamera(hw.auxCamId);
    var cooling = PW.Components.getCooling(hw.coolingId);
    var batChem = PW.Components.getBatteryChem(hw.batteryChemId);
    var charging = PW.Components.getCharging(hw.chargingId);
    var memory = PW.Components.getMemory(hw.memoryId);
    var ipRating = PW.Components.getIpRating(hw.ipRatingId);

    // 1. الحجم الخارجي والداخلي الصافي (مع سمك الشاشة الفعلي LCD مقابل OLED)
    var extVolCm3 = (L * W * T * edge.kShape) / 1000;
    var wirelessThicknessLossMm = (hw.wirelessCharging && back.wirelessOk) ? 0.45 : 0;
    var innerL = Math.max(80, L - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerW = Math.max(40, W - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerT = Math.max(2.0, T - display.thicknessMm - back.thicknessMm - wirelessThicknessLossMm);
    var usableVolCm3 = Math.max(12, ((innerL * innerW * innerT * edge.kShape) / 1000) * 0.85);

    // 2. قانون الغرفة المغلقة: حساب الحجم المستهلك لكل مكوّن بالـ cm^3
    var volBoard = 8.8; // اللوحة الأم + المودم + منفذ USB + موصلات
    var volSoCMem = soc.volumeCm3 + memory.volumeCm3;
    var volCameras = mainCam.volumeCm3 + auxCam.volumeCm3 + (island.volumeCm3 * 0.25);
    var volCooling = cooling.volumeCm3;
    var volAudioMotor = 2.6; // سماعات افتراضية + محرك اهتزاز (تُوسع بالدفعة 7)
    var volBattery = (hw.batteryMah / batChem.densityMahPerCm3) + charging.extraVolCm3;
    var volMisc = ipRating.extraVolCm3 + (hw.wirelessCharging ? 1.1 : 0);

    var usedVolCm3 = volBoard + volSoCMem + volCameras + volCooling + volAudioMotor + volBattery + volMisc;
    var freeVolCm3 = usableVolCm3 - usedVolCm3;
    var spaceUsagePct = Math.round((usedVolCm3 / usableVolCm3) * 100);
    var isOvercrowded = spaceUsagePct > 100;

    // أقصى بطارية ممكنة فعلياً في الفراغ المتبقي للبطارية
    var volOtherThanBat = usedVolCm3 - volBattery;
    var maxBatVolCm3 = Math.max(4, usableVolCm3 - volOtherThanBat - charging.extraVolCm3);
    var maxBatteryEstMah = Math.round((maxBatVolCm3 * batChem.densityMahPerCm3) / 50) * 50;
    maxBatteryEstMah = clamp(maxBatteryEstMah, 2000, 8500);

    // 3. الوزن الكلي الحقيقي (الإطار + الظهر + كل القطع الداخلية)
    var perimeterMm = 2 * (L + W);
    var frameWeightG = ((perimeterMm * frame.wallMm * T * 0.62) / 1000) * frame.density;
    var backWeightG = ((L * W * back.thicknessMm * 0.92) / 1000) * back.density;
    var chassisWeightG = frameWeightG + backWeightG + 14; // زجاج الحماية والإطار الداخلي
    var batteryWeightG = (hw.batteryMah / 1000) * batChem.weightPer1000MahG;
    var internalPartsWeightG = 28 + display.weightG + soc.weightG + mainCam.weightG + auxCam.weightG + cooling.weightG + batteryWeightG + (hw.wirelessCharging ? 5 : 0);
    var estTotalWeightG = Math.round(chassisWeightG + internalPartsWeightG);

    // 4. بروز جزيرة الكاميرا الحقيقي من عمق البصريات (optDepthMm)
    var bumpMm = Math.max(0, Number((mainCam.optDepthMm - (T - display.thicknessMm)).toFixed(1)));

    // 5. معادلة الحرارة والتشتيت والاختناق الحراري (Thermals)
    var qGen = soc.peakPowerW * (1.28 - soc.efficiency * 0.35);
    var surfaceAreaFactor = clamp((L * W) / 12000, 0.85, 1.24);
    var matThermalK = frame.thermalK * 0.45 + back.thermalK * 0.55;
    var passiveSurfaceW = 3.2 * surfaceAreaFactor * matThermalK;
    var qDiss = cooling.dissipationW + passiveSurfaceW;
    if (specialtyId === 'hardware') qDiss *= 1.07;

    var thermalRatio = Number((qDiss / Math.max(1.5, qGen)).toFixed(2));
    var stabilityPct = Math.round(clamp(thermalRatio >= 1.0 ? 94 + (thermalRatio - 1.0) * 14 : thermalRatio * 92, 42, 100));

    // الفرق الفيزيائي الواقعي بين حرارة الشريحة وحرارة الظهر بيد المستخدم
    var socPeakTempC = Number(clamp(46 + (qGen / Math.max(2.2, qDiss)) * 34, 48, 98).toFixed(1));
    var skinTransfer = 0.42 + matThermalK * 0.42;
    var skinTempC = Number(clamp(32 + (qGen * skinTransfer * 1.45) - (cooling.id === 'active_fan' ? 3.5 : 0), 33, 52).toFixed(1));

    var thermalConductScore = Math.round(clamp(matThermalK * 100 * surfaceAreaFactor, 18, 100));
    if (specialtyId === 'hardware') thermalConductScore = Math.min(100, thermalConductScore + 4);

    // 6. معادلة البطارية وساعات تشغيل الشاشة (SoT) وسرعة الشحن
    var avgSystemPowerW = display.powerW + soc.idlePowerW + (soc.peakPowerW * 0.19) + 0.42;
    var wattHours = (hw.batteryMah * 3.85) / 1000;
    var sotDailyHours = Number((wattHours / avgSystemPowerW).toFixed(1));
    var sotGamingHours = Number((wattHours / (display.powerW * 1.25 + soc.peakPowerW * 0.72 + 0.6)).toFixed(1));
    var chargeFullMinutes = Math.round(clamp((wattHours / (charging.watts * 0.62)) * 60 + 12, 19, 155));
    var enduranceScore = Math.round(clamp((sotDailyHours / 11.5) * 75 + clamp(100 - chargeFullMinutes, 0, 80) * 0.32, 20, 100));

    // 7. معادلة التصوير الحقيقية (دخول الضوء + OIS + ISP + العدسات المساعدة)
    var lightIntake = mainCam.sensorAreaMm2 / (mainCam.apertureF * mainCam.apertureF);
    var opticsRaw = clamp((Math.log(1 + lightIntake) / Math.log(1 + 46)) * 88, 18, 96);
    if (mainCam.ois) opticsRaw = Math.min(100, opticsRaw + 8);
    var cameraScore = Math.round(clamp(opticsRaw * 0.62 + soc.ispScore * 0.23 + auxCam.bonusScore * 0.65, 18, 100));

    // 8. معادلة الأداء الخام والمستمر
    var peakPerfScore = Math.round(clamp((soc.perfScore + memory.speedBonus * 0.5) / (0.85 + era * 0.15), 20, 100));
    var sustainedPerfScore = Math.round(clamp(peakPerfScore * (stabilityPct / 100), 18, 100));

    // 9. معادلة مقاومة الانحناء (Rigidity ~ E_frame * T^2)
    var rawRigidity = frame.rigidity * (T * T) * 1.32;
    if (back.id === 'aluminum_back' || back.id === 'ceramic') rawRigidity += 6;
    if (L > 166) rawRigidity -= (L - 166) * 1.2;
    var rigidityScore = Math.round(clamp(rawRigidity, 15, 100));

    // 10. راحة المسكة (Ergonomics) والشاشة
    var ergo = 86 + edge.ergoBonus;
    if (W > 75) ergo -= (W - 75) * 2.8;
    if (W < 70) ergo += 4;
    if (estTotalWeightG > 205) ergo -= (estTotalWeightG - 205) * 0.42;
    if (T > 9.2) ergo -= (T - 9.2) * 3.5;
    if (bumpMm > 3.2 && island.id !== 'visor_bar') ergo -= (bumpMm - 3.2) * 4.0;
    if (edge.id === 'flat' && estTotalWeightG > 220) ergo -= 5;
    if (specialtyId === 'design') ergo += 4;
    var ergonomicsScore = Math.round(clamp(ergo, 20, 100));

    var screenW = W - 2 * (frame.wallMm + bezel.bezelMm);
    var screenL = L - 2 * (frame.wallMm + bezel.bezelMm);
    var screenInches = Number((Math.sqrt(screenW * screenW + screenL * screenL) / 25.4).toFixed(2));
    var screenRatio = Number(clamp(((screenW * screenL) / (L * W)) * 100 + cutout.screenRatioBonus, 78, 95.5).toFixed(1));

    var designAppeal = Math.round(clamp(
      frame.prestige * 0.35 + back.prestige * 0.35 + bezel.prestige * 0.22 + (edge.id === 'curved' ? 8 : 5),
      25, 100
    ));
    if (specialtyId === 'design') designAppeal = Math.min(100, designAppeal + 5);

    // 11. التكلفة الكلية للقطعة الواحدة (BOM Cost)
    var chassisCost = Math.round(frame.cost + back.cost + island.cost + bezel.cost + cutout.cost + (L * W > 12500 ? 4 : 0));
    var batteryCost = Math.round((hw.batteryMah / 1000) * batChem.costPer1000Mah);
    var hardwareCost = Math.round(
      soc.cost + display.cost + mainCam.cost + auxCam.cost + cooling.cost +
      batteryCost + charging.cost + memory.cost + ipRating.cost + (hw.wirelessCharging ? 9 : 0) + 12
    );
    var totalBomCost = chassisCost + hardwareCost;

    // 12. التحذيرات والتعارضات الفيزيائية الحية (Flags & Conflicts)
    var flags = [];
    var conflicts = [];

    if (isOvercrowded) {
      var ovMsg = 'تعارض حجم داخلي (' + spaceUsagePct + '%): القطع أكبر من هيكل الهاتف بـ ' + Math.abs(freeVolCm3).toFixed(1) + ' سم³! زد السمك أو قلّص البطارية/التبريد.';
      flags.push({ level: 'danger', text: ovMsg });
      conflicts.push({ code: 'SPACE_OVERFLOW', text: ovMsg });
    }
    if (hw.wirelessCharging && !back.wirelessOk) {
      var wlMsg = 'تعارض فيزيائي: لا يمكن تفعيل الشحن اللاسلكي مع ظهر معدني (ألمنيوم كامل)!';
      flags.push({ level: 'danger', text: wlMsg });
      conflicts.push({ code: 'WIRELESS_METAL_BLOCK', text: wlMsg });
    }
    if (ipRating.id === 'ip68' && cooling.blocksIP68) {
      var ipMsg = 'تعارض هندسي: فتحات المروحة التوربينية تمنع الحصول على معيار مقاومة الماء IP68!';
      flags.push({ level: 'danger', text: ipMsg });
      conflicts.push({ code: 'FAN_IP68_BLOCK', text: ipMsg });
    }
    if (rigidityScore < 52) {
      flags.push({ level: 'danger', text: 'خطر انكسار (BEND_SNAP): الهيكل نحيف جداً على هذه الخامة! زد السمك أو قوِّ الإطار.' });
    }
    if (stabilityPct < 72) {
      flags.push({ level: 'danger', text: 'اختناق حراري حاد (THROTTLE_OVEN): استقرار المعالج يهبط إلى ' + stabilityPct + '%! رقّ نظام التبريد أو خامة الظهر.' });
    }
    if (soc.tier === 'flagship' && display.type === 'LCD') {
      flags.push({ level: 'warn', text: 'عدم توازن (SPEC_MISMATCH): معالج رائد مع شاشة LCD رخيصة سيثير انتقاد المراجعين.' });
    }
    if (bumpMm >= 3.5 && island.id !== 'visor_bar') {
      flags.push({ level: 'warn', text: 'بروز كاميرا واضح (+' + bumpMm + ' مم): قد يهتز الهاتف على الطاولة ويثقل الأعلى.' });
    }
    if (estTotalWeightG >= 232) {
      flags.push({ level: 'warn', text: 'وزن ثقيل (' + estTotalWeightG + ' غرام): سينخفض تقييم راحة اليد في الاستخدام الطويل.' });
    }
    if (flags.length === 0) {
      flags.push({ level: 'good', text: 'توازن هندسي ممتاز! المساحة الداخلية (' + spaceUsagePct + '%) والتبريد والمتانة ضمن النطاق المثالي.' });
    }

    return {
      // أبعاد ومساحة
      extVolCm3: Number(extVolCm3.toFixed(1)),
      usableVolCm3: Number(usableVolCm3.toFixed(1)),
      usedVolCm3: Number(usedVolCm3.toFixed(1)),
      freeVolCm3: Number(freeVolCm3.toFixed(1)),
      spaceUsagePct: spaceUsagePct,
      isOvercrowded: isOvercrowded,
      volumeBreakdown: {
        board: Number(volBoard.toFixed(1)),
        socMem: Number(volSoCMem.toFixed(1)),
        cameras: Number(volCameras.toFixed(1)),
        cooling: Number(volCooling.toFixed(1)),
        battery: Number(volBattery.toFixed(1)),
        other: Number((volAudioMotor + volMisc).toFixed(1))
      },
      // بطارية وطاقة
      batteryMah: hw.batteryMah,
      maxBatteryEstMah: maxBatteryEstMah,
      sotDailyHours: sotDailyHours,
      sotGamingHours: sotGamingHours,
      chargeFullMinutes: chargeFullMinutes,
      enduranceScore: enduranceScore,
      wirelessSupported: back.wirelessOk,
      // حرارة وأداء
      qGenW: Number(qGen.toFixed(1)),
      qDissW: Number(qDiss.toFixed(1)),
      thermalRatio: thermalRatio,
      stabilityPct: stabilityPct,
      socPeakTempC: socPeakTempC,
      skinTempC: skinTempC,
      thermalConductScore: thermalConductScore,
      peakPerfScore: peakPerfScore,
      sustainedPerfScore: sustainedPerfScore,
      // كاميرا وشاشة
      bumpMm: bumpMm,
      cameraScore: cameraScore,
      displayScore: display.displayScore,
      screenInches: screenInches,
      screenRatio: screenRatio,
      // وزن ومتانة وتصميم
      chassisWeightG: Math.round(chassisWeightG),
      estTotalWeightG: estTotalWeightG,
      rigidityScore: rigidityScore,
      ergonomicsScore: ergonomicsScore,
      designAppeal: designAppeal,
      // تكلفة BOM
      chassisCost: chassisCost,
      hardwareCost: hardwareCost,
      totalBomCost: totalBomCost,
      // تحذيرات وتعارضات
      flags: flags,
      conflicts: conflicts,
      hasBlockingConflict: conflicts.length > 0
    };
  }

  PW.Physics = {
    normalizeHardware: normalizeHardware,
    evaluateChassis: evaluateChassis,
    evaluateFullPhone: evaluateFullPhone
  };
})(window.PW = window.PW || {});
