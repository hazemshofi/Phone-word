/* =========================================================
   محرك الفيزياء الهندسية V8.2 (Batch 19A: دمج مكافآت مدراء الأقسام والفرق للاعب فقط)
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

  function normalizeFoldable(fl) {
    fl = fl || {};
    return {
      hingeId: fl.hingeId || 'hinge_waterdrop',
      utgId: fl.utgId || 'utg_std',
      coverDisplayId: fl.coverDisplayId || 'cover_full'
    };
  }

  function evaluateChassis(design, specialtyId, hardwareOpt) {
    return evaluateFullPhone({ design: design || {}, hardware: hardwareOpt || {}, software: {}, audio: {}, formFactor: 'slab' }, specialtyId, 1.0);
  }

  function evaluateFullPhone(project, specialtyId, eraLevel) {
    var design = (project && project.design) || {};
    var hw = normalizeHardware(project && project.hardware);
    var sw = normalizeSoftware(project && project.software);
    var au = normalizeAudio(project && project.audio);
    var fl = normalizeFoldable(project && project.foldable);
    var era = Number(eraLevel) || 1.0;
    var isRival = Boolean(project && project._isRival);

    var ffId = (project && project.formFactor) || 'slab';
    var ff = PW.FoldablesData ? PW.FoldablesData.getFormFactor(ffId) : {
      id: 'slab', name: 'هاتف تقليدي', isFoldable: false, extraCost: 0, extraWeightG: 0,
      usableVolMult: 1.0, flexDisplayPowerMult: 1.0, prestigeBonus: 0, minThicknessMm: 5.8
    };
    var isFoldable = Boolean(ff.isFoldable);
    var hinge = (isFoldable && PW.FoldablesData) ? PW.FoldablesData.getHinge(fl.hingeId) : null;
    var utg = (isFoldable && PW.FoldablesData) ? PW.FoldablesData.getUtg(fl.utgId) : null;
    var coverDisp = (isFoldable && PW.FoldablesData) ? PW.FoldablesData.getCoverDisplay(fl.coverDisplayId) : null;

    var rdMods = (!isRival && PW.RD && PW.State) ? PW.RD.getTechModifiers(PW.State.getState()) : {
      unlockedCount: 0, batteryDensityMult: 1, chargeSpeedMult: 1, chargeHeatDelta: 0,
      sotBonusMult: 1, extraDissW: 0, thermalScoreBonus: 0, rigidityBonus: 0, weightDeltaG: 0,
      skinTempDelta: 0, cameraBonus: 0, nightBonus: 0, bumpReductionMm: 0, uxBonus: 0,
      bugRiskMult: 1, perfBonus: 0, boardVolDelta: 0, audioBonus: 0, bassBonus: 0,
      audioVolDelta: 0, bomDiscountMult: 1
    };

    var offMods = (!isRival && PW.Office && PW.State) ? PW.Office.getOfficeModifiers(PW.State.getState()) : {
      designAppealBonus: 0, ergoBonus: 0, creaseBonus: 0,
      extraDissW: 0, rigidityBonus: 0, bomDiscountMult: 1.0,
      uxBonus: 0, audioBonus: 0, bugRiskMult: 1.0, launchHypeBonus: 0
    };

    // مكافآت مدراء الأقسام والفرق للاعب فقط (Batch 19A)
    var stfMods = (!isRival && PW.Staff && PW.State) ? PW.Staff.getStaffModifiers(PW.State.getState()) : {
      hiredCount: 0, designAppealBonus: 0, ergoBonus: 0, creaseBonus: 0,
      extraDissW: 0, rigidityBonus: 0, bomDiscountMult: 1.0,
      uxBonus: 0, audioBonus: 0, cameraNightBonus: 0, bugRiskMult: 1.0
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
    var isCustomSoC = Boolean(soc && soc.isCustom);
    var customSoCHypeBonus = isCustomSoC ? (soc.hypeBonus || 6) : 0;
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

    // 1. الحجم والغرفة المغلقة
    var unfoldedThicknessMm = isFoldable ? Number((T * 0.50).toFixed(1)) : T;
    var foldedThicknessMm = isFoldable ? Number((T + (hinge ? hinge.gapMm : 0)).toFixed(1)) : T;

    var extVolCm3 = (L * W * T * edge.kShape) / 1000;
    var wirelessThicknessLossMm = (hw.wirelessCharging && back.wirelessOk) ? 0.45 : 0;
    var innerL = Math.max(80, L - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerW = Math.max(40, W - 2 * frame.wallMm - 2 * bezel.bezelMm * 0.45);
    var innerT = Math.max(2.0, T - display.thicknessMm - back.thicknessMm - wirelessThicknessLossMm - (isFoldable ? 0.75 : 0));
    var usableVolCm3 = Math.max(12, ((innerL * innerW * innerT * edge.kShape) / 1000) * 0.85 * ff.usableVolMult);

    var volBoard = Math.max(5.2, 8.4 + rdMods.boardVolDelta);
    var volSoCMem = soc.volumeCm3 + memory.volumeCm3;
    var volCameras = mainCam.volumeCm3 + auxCam.volumeCm3 + (island.volumeCm3 * 0.25);
    var volCooling = cooling.volumeCm3;
    var volAudioHaptics = Math.max(1.2, speaker.baseVolCm3 + chamber.volumeCm3 + mic.volumeCm3 + haptic.volumeCm3 + (au.headphoneJack ? jackSpec.volumeCm3 : 0) + rdMods.audioVolDelta);
    var volFoldMechanism = isFoldable ? ((hinge ? hinge.volumeCm3 : 3.5) + (coverDisp ? coverDisp.volumeCm3 : 1.0) + 0.9) : 0;
    var effBatDensity = batChem.densityMahPerCm3 * rdMods.batteryDensityMult * (isFoldable ? 0.94 : 1.0);
    var volBattery = (hw.batteryMah / effBatDensity) + charging.extraVolCm3;
    var volMisc = ipRating.extraVolCm3 + (hw.wirelessCharging ? 1.1 : 0) + volFoldMechanism;

    var usedVolCm3 = volBoard + volSoCMem + volCameras + volCooling + volAudioHaptics + volBattery + volMisc;
    var freeVolCm3 = usableVolCm3 - usedVolCm3;
    var spaceUsagePct = Math.round((usedVolCm3 / usableVolCm3) * 100);
    var isOvercrowded = spaceUsagePct > 100;

    var volOtherThanBat = usedVolCm3 - volBattery;
    var maxBatVolCm3 = Math.max(4, usableVolCm3 - volOtherThanBat - charging.extraVolCm3);
    var maxBatteryEstMah = clamp(Math.round((maxBatVolCm3 * effBatDensity) / 50) * 50, 2000, 9000);

    // 2. الصوتيات (+ غرفة ومدير السوفتوير والصوتيات)
    var chamberAcousticGain = Math.log(1 + chamber.volumeCm3 * 2.5) / Math.log(1 + 2.0 * 2.5);
    var rawAudioDepth = speaker.driverQuality * (0.45 + 0.55 * chamberAcousticGain) * speaker.symmetryFactor * tuning.tuningFactor + rdMods.audioBonus + offMods.audioBonus + stfMods.audioBonus;
    if (specialtyId === 'software') rawAudioDepth += 3;
    var audioScore = Math.round(clamp(rawAudioDepth, 18, 100));
    var bassDepthScore = Math.round(clamp((chamber.volumeCm3 / 3.1) * 62 + speaker.driverQuality * 0.38 * tuning.tuningFactor + rdMods.bassBonus, 15, 100));
    var loudnessDb = Number(clamp(speaker.maxDb + (chamber.volumeCm3 - 1.0) * 1.4 + (tuning.tuningFactor - 1) * 6 + (rdMods.audioBonus > 0 ? 1.5 : 0), 74, 96).toFixed(1));
    var micScore = mic.micScore;
    var hapticsScore = haptic.hapticsScore;
    var audioHapticsScore = Math.round(clamp(audioScore * 0.50 + hapticsScore * 0.30 + micScore * 0.20, 18, 100));
    var bezelAudioTight = (bezel.id === 'ultra_slim' && (speaker.id === 'stereo_sym' || speaker.id === 'quad_cinema'));

    // 3. الوزن والبروز
    var perimeterMm = 2 * (L + W);
    var frameWeightG = ((perimeterMm * frame.wallMm * T * 0.62) / 1000) * frame.density;
    var backWeightG = ((L * W * back.thicknessMm * 0.92) / 1000) * back.density;
    var chassisWeightG = frameWeightG + backWeightG + 14 + ff.extraWeightG;
    var foldHardwareWeightG = isFoldable ? ((hinge ? hinge.weightG : 20) + (coverDisp ? coverDisp.weightG : 10)) : 0;
    var batteryWeightG = (hw.batteryMah / 1000) * batChem.weightPer1000MahG;
    var audioWeightG = speaker.weightG + haptic.weightG + (au.headphoneJack ? jackSpec.weightG : 0);
    var internalPartsWeightG = 24 + display.weightG + soc.weightG + mainCam.weightG + auxCam.weightG + cooling.weightG + batteryWeightG + audioWeightG + foldHardwareWeightG + (hw.wirelessCharging ? 5 : 0);
    var estTotalWeightG = Math.max(115, Math.round(chassisWeightG + internalPartsWeightG + rdMods.weightDeltaG));
    var camHostDepthMm = isFoldable ? Math.max(4.4, unfoldedThicknessMm + 1.4) : (T - display.thicknessMm);
    var bumpMm = Math.max(0, Number((mainCam.optDepthMm - camHostDepthMm - rdMods.bumpReductionMm).toFixed(1)));

    // 4. الحرارة (+ مختبر ومدير العتاد والتبريد)
    var qGen = soc.peakPowerW * (1.28 - soc.efficiency * 0.35) * osProf.thermalFactor;
    var surfaceAreaFactor = clamp((L * W) / 12000, 0.85, 1.24) * (ff.id === 'flip' ? 0.91 : (ff.id === 'fold' ? 1.06 : 1.0));
    var matThermalK = frame.thermalK * 0.45 + back.thermalK * 0.55;
    var qDiss = cooling.dissipationW + 3.2 * surfaceAreaFactor * matThermalK + rdMods.extraDissW + offMods.extraDissW + stfMods.extraDissW;
    if (specialtyId === 'hardware') qDiss *= 1.07;

    var thermalRatio = Number((qDiss / Math.max(1.5, qGen)).toFixed(2));
    var stabilityPct = Math.round(clamp(thermalRatio >= 1.0 ? 94 + (thermalRatio - 1.0) * 14 : thermalRatio * 92, 42, 100));
    var socPeakTempC = Number(clamp(46 + (qGen / Math.max(2.2, qDiss)) * 34, 46, 98).toFixed(1));
    var skinTransfer = 0.42 + matThermalK * 0.42;
    var skinTempC = Number(clamp(32 + (qGen * skinTransfer * 1.45) - (cooling.id === 'active_fan' ? 3.5 : 0) + rdMods.skinTempDelta, 31, 52).toFixed(1));
    var thermalConductScore = Math.round(clamp(matThermalK * 100 * surfaceAreaFactor + rdMods.thermalScoreBonus, 18, 100));
    if (specialtyId === 'hardware') thermalConductScore = Math.min(100, thermalConductScore + 4);

    // 5. البطارية والتصوير والسوفتوير (+ مدير السوفتوير)
    var customBatIntegration = isCustomSoC ? 1.04 : 1.0;
    var coverPowerAdd = isFoldable && coverDisp ? coverDisp.powerW : 0;
    var avgSystemPowerW = (display.powerW * ff.flexDisplayPowerMult) + coverPowerAdd + soc.idlePowerW + (soc.peakPowerW * 0.19) + 0.42;
    var wattHours = (hw.batteryMah * 3.85) / 1000;
    var sotDailyHours = Number(((wattHours / avgSystemPowerW) * osProf.batteryFactor * rdMods.sotBonusMult * customBatIntegration).toFixed(1));
    var sotGamingHours = Number(((wattHours / (display.powerW * ff.flexDisplayPowerMult * 1.2 + soc.peakPowerW * 0.72 + 0.6)) * (0.5 + osProf.batteryFactor * 0.5) * rdMods.sotBonusMult * customBatIntegration).toFixed(1));
    var chargeFullMinutes = Math.round(clamp(((wattHours / (charging.watts * 0.62)) * 60 + 12) * rdMods.chargeSpeedMult, 15, 155));
    var enduranceScore = Math.round(clamp((sotDailyHours / 11.5) * 75 + clamp(100 - chargeFullMinutes, 0, 80) * 0.32, 20, 100));

    var lightIntake = mainCam.sensorAreaMm2 / (mainCam.apertureF * mainCam.apertureF);
    var opticsRaw = clamp((Math.log(1 + lightIntake) / Math.log(1 + 46)) * 88, 18, 96);
    if (mainCam.ois) opticsRaw = Math.min(100, opticsRaw + 8);
    var rawHardwareCam = opticsRaw * 0.62 + soc.ispScore * 0.21 + auxCam.bonusScore * 0.55;
    var camSoftwareBoost = camAlgo.photoBonus + rdMods.cameraBonus + Math.round(stfMods.cameraNightBonus * 0.5);
    var cameraScore = Math.round(clamp(rawHardwareCam + camSoftwareBoost, 18, 100));
    var totalNightSoftwareBoost = camAlgo.nightBonus + rdMods.nightBonus + stfMods.cameraNightBonus;
    var softwareCameraRescue = (mainCam.sensorAreaMm2 <= 50 && totalNightSoftwareBoost >= 16);

    var freeRamGb = Number((memory.ramGb - osProf.ramFootprintGb).toFixed(1));
    var ramPenalty = freeRamGb < 2.2 ? Math.round((2.2 - freeRamGb) * 14) : 0;
    var rawBugRisk = (osProf.baseBugRisk + camAlgo.bugRiskAdd + (isFoldable ? 4 : 0)) * qaLevel.bugMultiplier * rdMods.bugRiskMult * offMods.bugRiskMult * stfMods.bugRiskMult;
    if (specialtyId === 'software') rawBugRisk *= 0.72;
    var bugRiskPct = Math.round(clamp(rawBugRisk, 2, 55));
    var hapticsUxBonus = (hapticsScore - 60) * 0.08 + (isCustomSoC ? 3 : 0) + (isFoldable && coverDisp ? coverDisp.usabilityBonus * 0.25 : 0);
    var uxScore = Math.round(clamp(
      osProf.fluidityScore * 0.44 + osProf.featureScore * 0.24 + (100 - bugRiskPct * 1.45) * 0.22 +
      (50 + updPolicy.years * 7) * 0.10 + hapticsUxBonus + rdMods.uxBonus + offMods.uxBonus + stfMods.uxBonus - ramPenalty, 18, 100
    ));
    if (specialtyId === 'software') uxScore = Math.min(100, uxScore + 4);

    // 6. الأداء والمتانة والتجعد والشاشات (+ مديرا التصميم والعتاد)
    var perfOsBonus = (osProf.perfBonus || 0) + rdMods.perfBonus;
    var peakPerfScore = Math.round(clamp((soc.perfScore + memory.speedBonus * 0.5 + perfOsBonus) / (0.85 + era * 0.15), 20, 100));
    var sustainedPerfScore = Math.round(clamp(peakPerfScore * (stabilityPct / 100) - ramPenalty * 0.35, 18, 100));

    var rawRigidity = frame.rigidity * (T * T) * (isFoldable ? 0.88 : 1.32) + rdMods.rigidityBonus + offMods.rigidityBonus + stfMods.rigidityBonus;
    if (isFoldable && hinge) rawRigidity += hinge.rigidityMod;
    if (back.id === 'aluminum_back' || back.id === 'ceramic') rawRigidity += 6;
    if (L > 166) rawRigidity -= (L - 166) * 1.2;
    if (au.headphoneJack && T < 7.2) rawRigidity -= 5;
    if (isFoldable && T < ff.minThicknessMm) rawRigidity -= (ff.minThicknessMm - T) * 14;
    var rigidityScore = Math.round(clamp(rawRigidity, 15, 100));

    var creaseScore = 100, foldCyclesK = 0, hingeDurabilityScore = 100, hingeGapMm = 0;
    if (isFoldable && hinge && utg) {
      creaseScore = Math.round(clamp(hinge.creaseBase + utg.creaseBonus + offMods.creaseBonus + stfMods.creaseBonus + (specialtyId === 'design' ? 3 : 0), 22, 100));
      foldCyclesK = Math.round(hinge.foldCyclesK * (1 + utg.durabilityBonus * 0.008));
      hingeDurabilityScore = Math.round(clamp((foldCyclesK / 520) * 62 + rigidityScore * 0.28 + (utg.durabilityBonus + 14) * 0.65, 24, 100));
      hingeGapMm = hinge.gapMm;
    }

    var ergo = 86 + edge.ergoBonus + offMods.ergoBonus + stfMods.ergoBonus;
    if (ff.id === 'flip') ergo += 11;
    if (ff.id === 'fold') ergo -= 6;
    if (W > 75) ergo -= (W - 75) * 2.8;
    if (W < 70) ergo += 4;
    if (estTotalWeightG > (ff.id === 'fold' ? 245 : 205)) ergo -= (estTotalWeightG - (ff.id === 'fold' ? 245 : 205)) * 0.42;
    if (T > (isFoldable ? 10.6 : 9.2)) ergo -= (T - (isFoldable ? 10.6 : 9.2)) * 3.5;
    if (bumpMm > 3.2 && island.id !== 'visor_bar') ergo -= (bumpMm - 3.2) * 3.6;
    if (edge.id === 'flat' && estTotalWeightG > 220 && !isFoldable) ergo -= 5;
    if (specialtyId === 'design') ergo += 4;
    var ergonomicsScore = Math.round(clamp(ergo, 20, 100));

    var screenW = W - 2 * (frame.wallMm + bezel.bezelMm);
    var screenL = L - 2 * (frame.wallMm + bezel.bezelMm);
    var baseInches = Math.sqrt(screenW * screenW + screenL * screenL) / 25.4;
    var screenInches = Number((ff.id === 'fold' ? (Math.sqrt((screenW * 1.92) * (screenW * 1.92) + screenL * screenL) / 25.4) : baseInches).toFixed(2));
    var coverScreenInches = !isFoldable ? 0 : (ff.id === 'fold' ? Number((baseInches * 0.94).toFixed(2)) : (coverDisp.id === 'cover_mini' ? 1.9 : 3.6));
    var screenRatio = Number(clamp(((screenW * screenL) / (L * W)) * 100 + cutout.screenRatioBonus, 78, 95.5).toFixed(1));

    var foldPrestige = isFoldable ? (ff.prestigeBonus + (utg ? utg.prestigeBonus : 0) + (coverDisp ? coverDisp.prestigeBonus : 0)) : 0;
    var designAppeal = Math.round(clamp(
      frame.prestige * 0.34 + back.prestige * 0.33 + bezel.prestige * 0.21 +
      (edge.id === 'curved' ? 8 : 5) + tuning.prestigeBonus * 0.30 + (pattern.prestigeBonus || 0) * 0.8 +
      (hasSecondaryColor ? 2 : 0) + (isCustomSoC ? 3 : 0) + foldPrestige * 0.45 + offMods.designAppealBonus + stfMods.designAppealBonus,
      25, 100
    ));
    if (specialtyId === 'design') designAppeal = Math.min(100, designAppeal + 5);

    // 7. التكلفة الكلية للوحدة (BOM) (+ خصم مختبر ومدير العتاد)
    var foldableCost = isFoldable ? Math.round(ff.extraCost + (hinge ? hinge.cost : 0) + (utg ? utg.cost : 0) + (coverDisp ? coverDisp.cost : 0)) : 0;
    var chassisCost = Math.round(frame.cost + back.cost + island.cost + bezel.cost + cutout.cost + (pattern.cost || 0) + gradCost + (L * W > 12500 ? 4 : 0));
    var batteryCost = Math.round((hw.batteryMah / 1000) * batChem.costPer1000Mah * (isFoldable ? 1.15 : 1.0));
    var hardwareCost = Math.round(
      soc.cost + display.cost + mainCam.cost + auxCam.cost + cooling.cost +
      batteryCost + charging.cost + memory.cost + ipRating.cost + (hw.wirelessCharging ? 9 : 0) + 10
    );
    var softwareCost = Math.round(osProf.devCostPerUnit + camAlgo.devCostPerUnit + qaLevel.costPerUnit + updPolicy.costPerUnit - osProf.adSubsidyPerUnit);
    var jackCost = au.headphoneJack ? (jackSpec.cost + (ipRating.id === 'ip68' ? jackSpec.ip68ExtraCost : 0)) : 0;
    var audioCost = Math.round(speaker.cost + chamber.cost + mic.cost + haptic.cost + tuning.cost + jackCost + (bezelAudioTight ? 4 : 0));

    var supplyEval = { supplyCostDelta: 0, exclusiveHypeBonus: 0, usedSupplierIds: [], hasPriceLockProtection: false };
    if (!isRival && PW.SupplyChain && PW.State) {
      supplyEval = PW.SupplyChain.evaluateProjectSupply(PW.State.getState(), project);
    }
    var baseBomCost = Math.max(45, chassisCost + hardwareCost + softwareCost + audioCost + foldableCost);
    var preRdBom = Math.max(40, baseBomCost + supplyEval.supplyCostDelta);
    var combinedDiscountMult = rdMods.bomDiscountMult * offMods.bomDiscountMult * stfMods.bomDiscountMult;
    var totalBomCost = Math.max(38, Math.round(preRdBom * combinedDiscountMult));
    var rdCostSavings = preRdBom - totalBomCost;

    // 8. التحذيرات والتعارضات الفيزيائية
    var flags = [];
    var conflicts = [];

    if (isOvercrowded) {
      var ovMsg = 'تعارض حجم داخلي (' + spaceUsagePct + '%): القطع أكبر من هيكل الهاتف بـ ' + Math.abs(freeVolCm3).toFixed(1) + ' سم³!';
      flags.push({ level: 'danger', text: ovMsg });
      conflicts.push({ code: 'SPACE_OVERFLOW', text: ovMsg });
    }
    if (isFoldable && display.type === 'LCD') {
      var lcdFoldMsg = 'تعارض فيزيائي: لا يمكن طي شاشات IPS LCD الصلبة! اختر شاشة OLED أو AMOLED مرنة.';
      flags.push({ level: 'danger', text: lcdFoldMsg });
      conflicts.push({ code: 'FOLD_LCD_BLOCK', text: lcdFoldMsg });
    }
    if (isFoldable && ipRating.id === 'ip68') {
      var ipFoldMsg = 'تعارض هندسي: آلية المفصلة تمنع معيار الغمر IP68! خفّض المعيار إلى IP54 أو بدون مقاومة.';
      flags.push({ level: 'danger', text: ipFoldMsg });
      conflicts.push({ code: 'FOLD_IP68_BLOCK', text: ipFoldMsg });
    }
    if (isFoldable && ipRating.id === 'ip54' && hinge && !hinge.allowsIP54) {
      var ipGearMsg = 'تعارض مفصلة: مفصلة التروس القياسية لا تدعم عزل IP54! رقّها إلى قطرة الماء أو التيتانيوم.';
      flags.push({ level: 'danger', text: ipGearMsg });
      conflicts.push({ code: 'FOLD_HINGE_IP54_BLOCK', text: ipGearMsg });
    }
    if (isFoldable && cooling.id === 'active_fan') {
      var fanFoldMsg = 'تعارض حجم: المروحة التوربينية سميكة جداً على نصفي الهاتف القابل للطي! اختر غرفة بخارية.';
      flags.push({ level: 'danger', text: fanFoldMsg });
      conflicts.push({ code: 'FOLD_FAN_BLOCK', text: fanFoldMsg });
    }
    if (isFoldable && T < 7.6) {
      var thinFoldMsg = 'تعارض ميكانيكي: سمك ' + T.toFixed(1) + ' مم عند الطي مستحيل للمفصلة! ارفع السمك إلى 8.6 مم+.';
      flags.push({ level: 'danger', text: thinFoldMsg });
      conflicts.push({ code: 'FOLD_TOO_THIN', text: thinFoldMsg });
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
    if (au.headphoneJack && (isFoldable ? unfoldedThicknessMm < 4.5 : T < 6.5)) {
      var jkMsg = isFoldable ? 'تعارض فيزيائي: نصف الهيكل القابل للطي أنحف من منفذ 3.5mm (يتطلب سمك طي 9.0 مم+).' : 'تعارض فيزيائي: منفذ 3.5mm يحتاج سمكاً لا يقل عن 6.5 مم!';
      flags.push({ level: 'danger', text: jkMsg });
      conflicts.push({ code: 'JACK_TOO_THIN', text: jkMsg });
    }
    if (rigidityScore < 52) flags.push({ level: 'danger', text: 'خطر انكسار (BEND_SNAP): الهيكل نحيف جداً على هذه الخامة!' });
    if (isFoldable && creaseScore < 55) flags.push({ level: 'warn', text: 'تجعد واضح بالشاشة (CREASE_GATE): حسّن المفصلة أو زجاج UTG!' });
    if (isFoldable && hingeDurabilityScore < 58) flags.push({ level: 'warn', text: 'مفصلة هشة (HINGE_FRAGILE): عمر الطي ' + foldCyclesK + 'K قد يثير قلق المراجعين.' });
    if (stabilityPct < 72) flags.push({ level: 'danger', text: 'اختناق حراري حاد (THROTTLE_OVEN): الاستقرار ' + stabilityPct + '%!' });
    if (bugRiskPct >= 28) flags.push({ level: 'danger', text: 'خطر أخطاء برمجية (BUGGY_LAUNCH): نسبة الأعطال ' + bugRiskPct + '%!' });
    if (supplyEval.supplyCostDelta >= 14) flags.push({ level: 'warn', text: 'ضغط توريد: ارتفاع أسعار المورّدين زاد التكلفة بـ +$' + supplyEval.supplyCostDelta + '/وحدة!' });
    if (audioScore < 45) flags.push({ level: 'warn', text: 'صوت ضعيف وحاد (TINNY_AUDIO): ' + audioScore + '/100.' });
    if (haptic.isCheapBuzzer && totalBomCost >= 220) flags.push({ level: 'warn', text: 'محرك اهتزاز رخيص (CHEAP_BUZZER).' });
    if (freeRamGb < 2.2) flags.push({ level: 'warn', text: 'اختناق رام (RAM_CHOKE): ' + freeRamGb + 'GB متبقية.' });
    if (osProf.id === 'ad_heavy_ui') flags.push({ level: 'warn', text: 'واجهة إعلانات (BLOATWARE_DRAG): تخفض السلاسة والفخامة.' });
    if (soc.tier === 'flagship' && display.type === 'LCD') flags.push({ level: 'warn', text: 'عدم توازن (SPEC_MISMATCH): معالج رائد مع شاشة LCD.' });
    if (flags.length === 0) {
      var foldNote = isFoldable ? (' • ' + ff.shortName + ' (' + foldCyclesK + 'K طية)') : '';
      var siliconHint = isCustomSoC ? (' • سيليكون خاص «' + soc.name + '»') : '';
      flags.push({ level: 'good', text: 'توازن شامل ممتاز! الامتلاء ' + spaceUsagePct + '% • جاذبية ' + designAppeal + '/100' + foldNote + siliconHint + '.' });
    }

    return {
      formFactor: ff.id, formFactorName: ff.name, isFoldable: isFoldable,
      foldedThicknessMm: foldedThicknessMm, unfoldedThicknessMm: unfoldedThicknessMm,
      coverScreenInches: coverScreenInches, creaseScore: creaseScore,
      foldCyclesK: foldCyclesK, hingeDurabilityScore: hingeDurabilityScore,
      hingeGapMm: hingeGapMm, foldableCost: foldableCost,
      extVolCm3: Number(extVolCm3.toFixed(1)), usableVolCm3: Number(usableVolCm3.toFixed(1)),
      usedVolCm3: Number(usedVolCm3.toFixed(1)), freeVolCm3: Number(freeVolCm3.toFixed(1)),
      spaceUsagePct: spaceUsagePct, isOvercrowded: isOvercrowded,
      volumeBreakdown: {
        board: Number(volBoard.toFixed(1)), socMem: Number(volSoCMem.toFixed(1)),
        cameras: Number(volCameras.toFixed(1)), cooling: Number(volCooling.toFixed(1)),
        audioHaptics: Number(volAudioHaptics.toFixed(1)), battery: Number(volBattery.toFixed(1)),
        foldMechanism: Number(volFoldMechanism.toFixed(1)), other: Number(volMisc.toFixed(1))
      },
      batteryMah: hw.batteryMah, maxBatteryEstMah: maxBatteryEstMah,
      sotDailyHours: sotDailyHours, sotGamingHours: sotGamingHours,
      chargeFullMinutes: chargeFullMinutes, enduranceScore: enduranceScore,
      wirelessSupported: back.wirelessOk, qGenW: Number(qGen.toFixed(1)), qDissW: Number(qDiss.toFixed(1)),
      thermalRatio: thermalRatio, stabilityPct: stabilityPct, socPeakTempC: socPeakTempC,
      skinTempC: skinTempC, thermalConductScore: thermalConductScore,
      peakPerfScore: peakPerfScore, sustainedPerfScore: sustainedPerfScore,
      bumpMm: bumpMm, cameraScore: cameraScore, camSoftwareBoost: camSoftwareBoost,
      camNightSoftwareBoost: totalNightSoftwareBoost, softwareCameraRescue: softwareCameraRescue,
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
      isCustomSoC: isCustomSoC, customSoCName: isCustomSoC ? soc.name : '',
      customSoCHypeBonus: customSoCHypeBonus,
      officeHypeBonus: offMods.launchHypeBonus || 0,
      staffHiredCount: stfMods.hiredCount || 0,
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
    normalizeFoldable: normalizeFoldable,
    evaluateChassis: evaluateChassis,
    evaluateFullPhone: evaluateFullPhone
  };
})(window.PW = window.PW || {});
