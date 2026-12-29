/* =========================================================
   محرك الفيزياء الهندسية V7 (Batch 12A: دمج تقنيات البحث والتطوير R&D)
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

  function normalizeSoftware(sw) {
    sw = sw || {};
    return {
      osProfileId: sw.osProfileId || 'balanced_ui',
      cameraAlgoId: sw.cameraAlgoId || 'cam_hdr',
      qaLevelId: sw.qaLevelId || 'qa_std',
      updatePolicyId: sw.updatePolicyId || 'upd_3y',
      osCustomName: String(sw.osCustomName || '').trim()
    };
  }

  function normalizeAudio(au) {
    au = au || {};
    return {
      speakerId: au.speakerId || 'stereo_hybrid',
      chamberId: au.chamberId || 'chamber_std',
      micId: au.micId || 'mic_enc',
      hapticId: au.hapticId || 'z_linear',
      tuningId: au.tuningId || 'tune_inhouse',
      headphoneJack: Boolean(au.headphoneJack)
    };
  }

  function evaluateChassis(design, specialtyId, hardwareOpt) {
    return evaluateFullPhone({ design: design || {}, hardware: hardwareOpt || {}, software: {}, audio: {} }, specialtyId, 1.0);
  }

  function evaluateFullPhone(project, specialtyId, eraLevel) {
    var design = (project && project.design) || {};
    var hw = normalizeHardware(project && project.hardware);
    var sw = normalizeSoftware(project && project.software);
    var au = normalizeAudio(project && project.audio);
    var era = Number(eraLevel) || 1.0;

    // جلب مضاعفات البحث والتطوير R&D (Batch 12A)
    var rdMods = (PW.RD && PW.State) ? PW.RD.getTechModifiers(PW.State.getState()) : {
      unlockedCount: 0, batteryDensityMult: 1, chargeSpeedMult: 1, chargeHeatDelta: 0,
      sotBonusMult: 1, extraDissW: 0, thermalScoreBonus: 0, rigidityBonus: 0, weightDeltaG: 0,
      skinTempDelta: 0, cameraBonus: 0, nightBonus: 0, bumpReductionMm: 0, uxBonus: 0,
      bugRiskMult: 1, perfBonus: 0, boardVolDelta: 0, audioBonus: 0, bassBonus: 0,
      audioVolDelta: 0, bomDiscountMult: 1
    };

    var L = clamp(Number(design.lengthMm) || 161, 135, 175);
    var W = clamp(Number(design.widthMm) || 75.2, 64, 82);
    var T = clamp(Number(design.thicknessMm) || 8.2, 5.8, 11.5);

    var edge = PW.DesignParts.getEdge(design.edgeProfile);
    var frame = PW.DesignParts.getFrameMat(design.frameMaterial);
    var back = PW.DesignParts.getBackMat(design.backMaterial);
    var island = PW.DesignParts.getCameraIsland(design.cameraIsland);
    var bezel = PW.DesignParts.getBezel(design.bezelProfile);
    var cutout = PW.DesignParts.getFrontCutout(design.frontCutout);

    var pattern = PW.DesignV2 ? PW.DesignV2.getPattern(design.backPatternId || 'none') : { cost: 0, prestigeBonus: 0 };
    var hasSecondaryColor = design.secondaryColorId && design.secondaryColorId !== 'match';
    var gradCost = hasSecondaryColor ? 3 : 0;

    var soc = PW.Components.getSoC(hw.socId);
    var display = PW.Components.getDisplay(hw.displayId);
    var mainCam = PW.Components.getMainCamera(hw.mainCamId);
    var auxCam = PW.Components.getAuxCamera(hw.auxCamId);
    var cooling = PW.Components.getCooling(hw.coolingId);
    var batChem = PW.Components.getBatteryChem(hw.batteryChemId);
    var charging = PW.Components.getCharging(hw.chargingId);
    var memory = PW.Components.getMemory(hw.memoryId);
    var ipRating = PW.Components.getIpRating(hw.ipRatingId);

    var osProf = PW.Software ? PW.Software.getOsProfile(sw.osProfileId) : {
      id: 'balanced_ui', name: 'واجهة متوازنة', ramFootprintGb: 3.1, batteryFactor: 1.04,
      thermalFactor: 0.99, fluidityScore: 85, featureScore: 84, baseBugRisk: 16,
      devCostPerUnit: 9, adSubsidyPerUnit: 0, perfBonus: 0
    };
    var camAlgo = PW.Software ? PW.Software.getCameraAlgo(sw.cameraAlgoId) : {
      id: 'cam_hdr', name: 'HDR', photoBonus: 7, nightBonus: 6, devCostPerUnit: 5, bugRiskAdd: 3
    };
    var qaLevel = PW.Software ? PW.Software.getQaLevel(sw.qaLevelId) : {
      id: 'qa_std', name: 'قياسي', bugMultiplier: 0.72, costPerUnit: 5
    };
    var updPolicy = PW.Software ? PW.Software.getUpdatePolicy(sw.updatePolicyId) : {
      id: 'upd_3y', name: '3 سنوات', years: 3, trustBonus: 2, luxuryBonus: 4, costPerUnit: 4
    };

    var speaker = PW.AudioParts ? PW.AudioParts.getSpeaker(au.speakerId) : {
      id: 'stereo_hybrid', name: 'ستيريو هجين', driverQuality: 68, symmetryFactor: 0.88, maxDb: 84, baseVolCm3: 1.45, weightG: 5, cost: 6, isStereo: true
    };
    var chamber = PW.AudioParts ? PW.AudioParts.getChamber(au.chamberId) : { id: 'chamber_std', name: 'حجرة قياسية', volumeCm3: 1.1, cost: 2 };
    var mic = PW.AudioParts ? PW.AudioParts.getMic(au.micId) : { id: 'mic_enc', name: 'ثلاثي ENC', micScore: 76, windCancel: true, volumeCm3: 0.45, cost: 7 };
    var haptic = PW.AudioParts ? PW.AudioParts.getHaptic(au.hapticId) : { id: 'z_linear', name: 'خطي Z-Axis', hapticsScore: 66, responseMs: 16, volumeCm3: 0.90, weightG: 4, cost: 6, isCheapBuzzer: false };
    var tuning = PW.AudioParts ? PW.AudioParts.getTuning(au.tuningId) : { id: 'tune_inhouse', name: 'ضبط داخلي', tuningFactor: 1.03, cost: 4, prestigeBonus: 3 };
    var jackSpec = PW.AudioParts ? PW.AudioParts.HEADPHONE_JACK : { volumeCm3: 1.15, weightG: 3, cost: 3, ip68ExtraCost: 5 };

    // 1. الحجم والغرفة المغلقة (تستفيد من Dual-PCB وStacked Cells وMetamaterial Audio!)
    var extVolCm3 = (L * W * T * edge.kShape) / 1000;
    var wirelessThicknessLossMm = (hw.wirelessCharging && back.wirelessOk) ? 0.45 : 0;
    var innerL = Math.max(80, L - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerW = Math.max(40, W - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerT = Math.max(2.0, T - display.thicknessMm - back.thicknessMm - wirelessThicknessLossMm);
    var usableVolCm3 = Math.max(12, ((innerL * innerW * innerT * edge.kShape) / 1000) * 0.85);

    var volBoard = Math.max(5.2, 8.4 + rdMods.boardVolDelta);
    var volSoCMem = soc.volumeCm3 + memory.volumeCm3;
    var volCameras = mainCam.volumeCm3 + auxCam.volumeCm3 + (island.volumeCm3 * 0.25);
    var volCooling = cooling.volumeCm3;
    var volAudioHaptics = Math.max(1.2, speaker.baseVolCm3 + chamber.volumeCm3 + mic.volumeCm3 + haptic.volumeCm3 + (au.headphoneJack ? jackSpec.volumeCm3 : 0) + rdMods.audioVolDelta);
    var effBatDensity = batChem.densityMahPerCm3 * rdMods.batteryDensityMult;
    var volBattery = (hw.batteryMah / effBatDensity) + charging.extraVolCm3;
    var volMisc = ipRating.extraVolCm3 + (hw.wirelessCharging ? 1.1 : 0);

    var usedVolCm3 = volBoard + volSoCMem + volCameras + volCooling + volAudioHaptics + volBattery + volMisc;
    var freeVolCm3 = usableVolCm3 - usedVolCm3;
    var spaceUsagePct = Math.round((usedVolCm3 / usableVolCm3) * 100);
    var isOvercrowded = spaceUsagePct > 100;

    var volOtherThanBat = usedVolCm3 - volBattery;
    var maxBatVolCm3 = Math.max(4, usableVolCm3 - volOtherThanBat - charging.extraVolCm3);
    var maxBatteryEstMah = clamp(Math.round((maxBatVolCm3 * effBatDensity) / 50) * 50, 2000, 9000);

    // 2. الصوتيات (تستفيد من Acoustic Metamaterial)
    var chamberAcousticGain = Math.log(1 + chamber.volumeCm3 * 2.5) / Math.log(1 + 2.0 * 2.5);
    var rawAudioDepth = speaker.driverQuality * (0.45 + 0.55 * chamberAcousticGain) * speaker.symmetryFactor * tuning.tuningFactor + rdMods.audioBonus;
    if (specialtyId === 'software') rawAudioDepth += 3;
    var audioScore = Math.round(clamp(rawAudioDepth, 18, 100));
    var bassDepthScore = Math.round(clamp((chamber.volumeCm3 / 3.1) * 62 + speaker.driverQuality * 0.38 * tuning.tuningFactor + rdMods.bassBonus, 15, 100));
    var loudnessDb = Number(clamp(speaker.maxDb + (chamber.volumeCm3 - 1.0) * 1.4 + (tuning.tuningFactor - 1) * 6 + (rdMods.audioBonus > 0 ? 1.5 : 0), 74, 96).toFixed(1));
    var micScore = mic.micScore;
    var hapticsScore = haptic.hapticsScore;
    var audioHapticsScore = Math.round(clamp(audioScore * 0.50 + hapticsScore * 0.30 + micScore * 0.20, 18, 100));
    var bezelAudioTight = (bezel.id === 'ultra_slim' && (speaker.id === 'stereo_sym' || speaker.id === 'quad_cinema'));

    // 3. الوزن والبروز (تستفيد من Aero-Bond وNano-AR)
    var perimeterMm = 2 * (L + W);
    var frameWeightG = ((perimeterMm * frame.wallMm * T * 0.62) / 1000) * frame.density;
    var backWeightG = ((L * W * back.thicknessMm * 0.92) / 1000) * back.density;
    var chassisWeightG = frameWeightG + backWeightG + 14;
    var batteryWeightG = (hw.batteryMah / 1000) * batChem.weightPer1000MahG;
    var audioWeightG = speaker.weightG + haptic.weightG + (au.headphoneJack ? jackSpec.weightG : 0);
    var internalPartsWeightG = 24 + display.weightG + soc.weightG + mainCam.weightG + auxCam.weightG + cooling.weightG + batteryWeightG + audioWeightG + (hw.wirelessCharging ? 5 : 0);
    var estTotalWeightG = Math.max(115, Math.round(chassisWeightG + internalPartsWeightG + rdMods.weightDeltaG));
    var bumpMm = Math.max(0, Number((mainCam.optDepthMm - (T - display.thicknessMm) - rdMods.bumpReductionMm).toFixed(1)));

    // 4. الحرارة (تستفيد من 3D Graphene وMicro-Cryo Loop)
    var qGen = soc.peakPowerW * (1.28 - soc.efficiency * 0.35) * osProf.thermalFactor;
    var surfaceAreaFactor = clamp((L * W) / 12000, 0.85, 1.24);
    var matThermalK = frame.thermalK * 0.45 + back.thermalK * 0.55;
    var qDiss = cooling.dissipationW + 3.2 * surfaceAreaFactor * matThermalK + rdMods.extraDissW;
    if (specialtyId === 'hardware') qDiss *= 1.07;

    var thermalRatio = Number((qDiss / Math.max(1.5, qGen)).toFixed(2));
    var stabilityPct = Math.round(clamp(thermalRatio >= 1.0 ? 94 + (thermalRatio - 1.0) * 14 : thermalRatio * 92, 42, 100));
    var socPeakTempC = Number(clamp(46 + (qGen / Math.max(2.2, qDiss)) * 34, 46, 98).toFixed(1));
    var skinTransfer = 0.42 + matThermalK * 0.42;
    var skinTempC = Number(clamp(32 + (qGen * skinTransfer * 1.45) - (cooling.id === 'active_fan' ? 3.5 : 0) + rdMods.skinTempDelta, 31, 52).toFixed(1));
    var thermalConductScore = Math.round(clamp(matThermalK * 100 * surfaceAreaFactor + rdMods.thermalScoreBonus, 18, 100));
    if (specialtyId === 'hardware') thermalConductScore = Math.min(100, thermalConductScore + 4);

    // 5. البطارية والتصوير والسوفتوير
    var avgSystemPowerW = display.powerW + soc.idlePowerW + (soc.peakPowerW * 0.19) + 0.42;
    var wattHours = (hw.batteryMah * 3.85) / 1000;
    var sotDailyHours = Number(((wattHours / avgSystemPowerW) * osProf.batteryFactor * rdMods.sotBonusMult).toFixed(1));
    var sotGamingHours = Number(((wattHours / (display.powerW * 1.25 + soc.peakPowerW * 0.72 + 0.6)) * (0.5 + osProf.batteryFactor * 0.5) * rdMods.sotBonusMult).toFixed(1));
    var chargeFullMinutes = Math.round(clamp(((wattHours / (charging.watts * 0.62)) * 60 + 12) * rdMods.chargeSpeedMult, 15, 155));
    var enduranceScore = Math.round(clamp((sotDailyHours / 11.5) * 75 + clamp(100 - chargeFullMinutes, 0, 80) * 0.32, 20, 100));

    var lightIntake = mainCam.sensorAreaMm2 / (mainCam.apertureF * mainCam.apertureF);
    var opticsRaw = clamp((Math.log(1 + lightIntake) / Math.log(1 + 46)) * 88, 18, 96);
    if (mainCam.ois) opticsRaw = Math.min(100, opticsRaw + 8);
    var rawHardwareCam = opticsRaw * 0.62 + soc.ispScore * 0.21 + auxCam.bonusScore * 0.55;
    var camSoftwareBoost = camAlgo.photoBonus + rdMods.cameraBonus;
    var cameraScore = Math.round(clamp(rawHardwareCam + camSoftwareBoost, 18, 100));
    var softwareCameraRescue = (mainCam.sensorAreaMm2 <= 50 && (camAlgo.nightBonus + rdMods.nightBonus) >= 16);

    var freeRamGb = Number((memory.ramGb - osProf.ramFootprintGb).toFixed(1));
    var ramPenalty = freeRamGb < 2.2 ? Math.round((2.2 - freeRamGb) * 14) : 0;
    var rawBugRisk = (osProf.baseBugRisk + camAlgo.bugRiskAdd) * qaLevel.bugMultiplier * rdMods.bugRiskMult;
    if (specialtyId === 'software') rawBugRisk *= 0.72;
    var bugRiskPct = Math.round(clamp(rawBugRisk, 2, 55));
    var hapticsUxBonus = (hapticsScore - 60) * 0.08;
    var uxScore = Math.round(clamp(
      osProf.fluidityScore * 0.44 + osProf.featureScore * 0.24 + (100 - bugRiskPct * 1.45) * 0.22 +
      (50 + updPolicy.years * 7) * 0.10 + hapticsUxBonus + rdMods.uxBonus - ramPenalty, 18, 100
    ));
    if (specialtyId === 'software') uxScore = Math.min(100, uxScore + 4);

    // 6. الأداء والمتانة والتصميم
    var perfOsBonus = (osProf.perfBonus || 0) + rdMods.perfBonus;
    var peakPerfScore = Math.round(clamp((soc.perfScore + memory.speedBonus * 0.5 + perfOsBonus) / (0.85 + era * 0.15), 20, 100));
    var sustainedPerfScore = Math.round(clamp(peakPerfScore * (stabilityPct / 100) - ramPenalty * 0.35, 18, 100));

    var rawRigidity = frame.rigidity * (T * T) * 1.32 + rdMods.rigidityBonus;
    if (back.id === 'aluminum_back' || back.id === 'ceramic') rawRigidity += 6;
    if (L > 166) rawRigidity -= (L - 166) * 1.2;
    if (au.headphoneJack && T < 7.2) rawRigidity -= 5;
    var rigidityScore = Math.round(clamp(rawRigidity, 15, 100));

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
      frame.prestige * 0.34 + back.prestige * 0.33 + bezel.prestige * 0.21 +
      (edge.id === 'curved' ? 8 : 5) + tuning.prestigeBonus * 0.30 + (pattern.prestigeBonus || 0) * 0.8 + (hasSecondaryColor ? 2 : 0),
      25, 100
    ));
    if (specialtyId === 'design') designAppeal = Math.min(100, designAppeal + 5);

    // 7. التكلفة الكلية للوحدة (BOM = عقود المورّدين + تخفيض خطوط التجميع الآلية Auto-Line)
    var chassisCost = Math.round(frame.cost + back.cost + island.cost + bezel.cost + cutout.cost + (pattern.cost || 0) + gradCost + (L * W > 12500 ? 4 : 0));
    var batteryCost = Math.round((hw.batteryMah / 1000) * batChem.costPer1000Mah);
    var hardwareCost = Math.round(
      soc.cost + display.cost + mainCam.cost + auxCam.cost + cooling.cost +
      batteryCost + charging.cost + memory.cost + ipRating.cost + (hw.wirelessCharging ? 9 : 0) + 10
    );
    var softwareCost = Math.round(osProf.devCostPerUnit + camAlgo.devCostPerUnit + qaLevel.costPerUnit + updPolicy.costPerUnit - osProf.adSubsidyPerUnit);
    var jackCost = au.headphoneJack ? (jackSpec.cost + (ipRating.id === 'ip68' ? jackSpec.ip68ExtraCost : 0)) : 0;
    var audioCost = Math.round(speaker.cost + chamber.cost + mic.cost + haptic.cost + tuning.cost + jackCost + (bezelAudioTight ? 4 : 0));

    var supplyEval = { supplyCostDelta: 0, exclusiveHypeBonus: 0, usedSupplierIds: [], hasPriceLockProtection: false };
    if (PW.SupplyChain && PW.State) {
      supplyEval = PW.SupplyChain.evaluateProjectSupply(PW.State.getState(), project);
    }
    var baseBomCost = Math.max(45, chassisCost + hardwareCost + softwareCost + audioCost);
    var preRdBom = Math.max(40, baseBomCost + supplyEval.supplyCostDelta);
    var totalBomCost = Math.max(38, Math.round(preRdBom * rdMods.bomDiscountMult));
    var rdCostSavings = preRdBom - totalBomCost;

    // 8. التحذيرات والتعارضات
    var flags = [];
    var conflicts = [];

    if (isOvercrowded) {
      var ovMsg = 'تعارض حجم داخلي (' + spaceUsagePct + '%): القطع أكبر من هيكل الهاتف بـ ' + Math.abs(freeVolCm3).toFixed(1) + ' سم³!';
      flags.push({ level: 'danger', text: ovMsg });
      conflicts.push({ code: 'SPACE_OVERFLOW', text: ovMsg });
    }
    if (hw.wirelessCharging && !back.wirelessOk) {
      var wlMsg = 'تعارض فيزيائي: لا يمكن تفعيل الشحن اللاسلكي مع ظهر معدني!';
      flags.push({ level: 'danger', text: wlMsg });
      conflicts.push({ code: 'WIRELESS_METAL_BLOCK', text: wlMsg });
    }
    if (ipRating.id === 'ip68' && cooling.blocksIP68) {
      var ipMsg = 'تعارض هندسي: فتحات المروحة التوربينية تمنع معيار IP68!';
      flags.push({ level: 'danger', text: ipMsg });
      conflicts.push({ code: 'FAN_IP68_BLOCK', text: ipMsg });
    }
    if (au.headphoneJack && T < 6.5) {
      var jkMsg = 'تعارض فيزيائي: منفذ 3.5mm يحتاج سمكاً لا يقل عن 6.5 مم!';
      flags.push({ level: 'danger', text: jkMsg });
      conflicts.push({ code: 'JACK_TOO_THIN', text: jkMsg });
    }
    if (rigidityScore < 52) flags.push({ level: 'danger', text: 'خطر انكسار (BEND_SNAP): الهيكل نحيف جداً على هذه الخامة!' });
    if (stabilityPct < 72) flags.push({ level: 'danger', text: 'اختناق حراري حاد (THROTTLE_OVEN): الاستقرار ' + stabilityPct + '%!' });
    if (bugRiskPct >= 28) flags.push({ level: 'danger', text: 'خطر أخطاء برمجية (BUGGY_LAUNCH): نسبة الأعطال ' + bugRiskPct + '%!' });
    if (supplyEval.supplyCostDelta >= 14) flags.push({ level: 'warn', text: 'ضغط توريد: ارتفاع أسعار المورّدين زاد التكلفة بـ +$' + supplyEval.supplyCostDelta + '/وحدة!' });
    if (audioScore < 45) flags.push({ level: 'warn', text: 'صوت ضعيف وحاد (TINNY_AUDIO): ' + audioScore + '/100.' });
    if (haptic.isCheapBuzzer && totalBomCost >= 220) flags.push({ level: 'warn', text: 'محرك اهتزاز رخيص (CHEAP_BUZZER).' });
    if (freeRamGb < 2.2) flags.push({ level: 'warn', text: 'اختناق رام (RAM_CHOKE): ' + freeRamGb + 'GB متبقية.' });
    if (osProf.id === 'ad_heavy_ui') flags.push({ level: 'warn', text: 'واجهة إعلانات (BLOATWARE_DRAG): تخفض السلاسة والفخامة.' });
    if (soc.tier === 'flagship' && display.type === 'LCD') flags.push({ level: 'warn', text: 'عدم توازن (SPEC_MISMATCH): معالج رائد مع شاشة LCD.' });
    if (flags.length === 0) {
      var rdHint = rdMods.unlockedCount > 0 ? (' • ' + rdMods.unlockedCount + ' تقنية R&D نشطة') : '';
      flags.push({ level: 'good', text: 'توازن شامل ممتاز! الامتلاء ' + spaceUsagePct + '% • جاذبية ' + designAppeal + '/100' + rdHint + '.' });
    }

    return {
      extVolCm3: Number(extVolCm3.toFixed(1)), usableVolCm3: Number(usableVolCm3.toFixed(1)),
      usedVolCm3: Number(usedVolCm3.toFixed(1)), freeVolCm3: Number(freeVolCm3.toFixed(1)),
      spaceUsagePct: spaceUsagePct, isOvercrowded: isOvercrowded,
      volumeBreakdown: {
        board: Number(volBoard.toFixed(1)), socMem: Number(volSoCMem.toFixed(1)),
        cameras: Number(volCameras.toFixed(1)), cooling: Number(volCooling.toFixed(1)),
        audioHaptics: Number(volAudioHaptics.toFixed(1)), battery: Number(volBattery.toFixed(1)),
        other: Number(volMisc.toFixed(1))
      },
      batteryMah: hw.batteryMah, maxBatteryEstMah: maxBatteryEstMah,
      sotDailyHours: sotDailyHours, sotGamingHours: sotGamingHours,
      chargeFullMinutes: chargeFullMinutes, enduranceScore: enduranceScore,
      wirelessSupported: back.wirelessOk, qGenW: Number(qGen.toFixed(1)), qDissW: Number(qDiss.toFixed(1)),
      thermalRatio: thermalRatio, stabilityPct: stabilityPct, socPeakTempC: socPeakTempC,
      skinTempC: skinTempC, thermalConductScore: thermalConductScore,
      peakPerfScore: peakPerfScore, sustainedPerfScore: sustainedPerfScore,
      bumpMm: bumpMm, cameraScore: cameraScore, camSoftwareBoost: camSoftwareBoost,
      camNightSoftwareBoost: camAlgo.nightBonus + rdMods.nightBonus, softwareCameraRescue: softwareCameraRescue,
      displayScore: display.displayScore, screenInches: screenInches, screenRatio: screenRatio,
      chassisWeightG: Math.round(chassisWeightG), estTotalWeightG: estTotalWeightG,
      rigidityScore: rigidityScore, ergonomicsScore: ergonomicsScore, designAppeal: designAppeal,
      osName: sw.osCustomName || osProf.name, osProfileId: osProf.id,
      ramFootprintGb: osProf.ramFootprintGb, freeRamGb: freeRamGb, bugRiskPct: bugRiskPct,
      uxScore: uxScore, updateYears: updPolicy.years, batteryOsFactor: osProf.batteryFactor,
      audioScore: audioScore, bassDepthScore: bassDepthScore, loudnessDb: loudnessDb,
      micScore: micScore, hapticsScore: hapticsScore, hapticResponseMs: haptic.responseMs,
      audioHapticsScore: audioHapticsScore, isStereo: speaker.isStereo,
      isCheapBuzzer: haptic.isCheapBuzzer, hasHeadphoneJack: au.headphoneJack,
      hasAcousticaSeal: tuning.id === 'tune_acoustica', audioVolCm3: Number(volAudioHaptics.toFixed(1)),
      chassisCost: chassisCost, hardwareCost: hardwareCost, softwareCost: softwareCost,
      audioCost: audioCost, baseBomCost: baseBomCost,
      supplyCostDelta: supplyEval.supplyCostDelta,
      exclusiveHypeBonus: supplyEval.exclusiveHypeBonus,
      usedSupplierIds: supplyEval.usedSupplierIds,
      rdUnlockedCount: rdMods.unlockedCount,
      rdCostSavings: rdCostSavings,
      totalBomCost: totalBomCost,
      flags: flags, conflicts: conflicts, hasBlockingConflict: conflicts.length > 0
    };
  }

  PW.Physics = {
    normalizeHardware: normalizeHardware,
    normalizeSoftware: normalizeSoftware,
    normalizeAudio: normalizeAudio,
    evaluateChassis: evaluateChassis,
    evaluateFullPhone: evaluateFullPhone
  };
})(window.PW = window.PW || {});
