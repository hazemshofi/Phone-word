/* =========================================================
   منطق مهندس العتاد (Batch 3)
   قوالب جاهزة + تعبئة البطارية تلقائياً حسب الفراغ المتبقي داخل الهيكل
   ========================================================= */
(function (PW) {
  'use strict';

  function autoFitBattery(projectId) {
    var project = PW.State.findProject(projectId);
    if (!project) return null;
    var metrics = PW.DesignStudio.getLiveMetrics(project);
    var bestMah = Math.max(2800, Math.min(8000, metrics.maxFitBatteryMah));
    if (metrics.maxFitBatteryMah < 2800) {
      return { ok: false, reason: 'المساحة المتبقية لا تكفي حتى لأصغر بطارية (2800mAh)! خفّض التبريد/الكاميرا أو زد سمك الهيكل.' };
    }
    PW.State.dispatch('HARDWARE_UPDATE', { projectId: project.id, patch: { batteryMah: bestMah } });
    return { ok: true, batteryMah: bestMah };
  }

  function applyHardwarePreset(projectId, presetType) {
    var project = PW.State.findProject(projectId);
    if (!project) return;
    var backMat = PW.DesignParts.getBackMat(project.design.backMaterial);

    var presets = {
      budget: {
        socId: 'unicore_t820', memoryId: '6_128_ufs2', displayId: 'crystal_lcd_90',
        mainCamId: 'vision_48_eco', secCamId: 'sec_basic', coolingId: 'graphite_sheet',
        batteryChemId: 'lipo_std', batteryMah: 5000, chargingId: '33w', wirelessId: 'none', ipRatingId: 'ip54'
      },
      midrange_killer: {
        socId: 'dimensa_v8300', memoryId: '12_256_ufs4', displayId: 'orient_oled_120',
        mainCamId: 'sensora_108_std', secCamId: 'sec_uw12', coolingId: 'vc_medium',
        batteryChemId: 'lipo_hd', batteryMah: 5500, chargingId: '67w', wirelessId: 'none', ipRatingId: 'ip54'
      },
      gaming_beast: {
        socId: 'qualtron_d8e', memoryId: '16_512_ufs4', displayId: 'orient_oled_144',
        mainCamId: 'sensora_108_std', secCamId: 'sec_uw12', coolingId: 'vc_ultra_xl',
        batteryChemId: 'si_carbon', batteryMah: 6500, chargingId: '100w', wirelessId: 'none', ipRatingId: 'ip54'
      },
      camera_flagship: {
        socId: 'qualtron_d8e', memoryId: '16_512_ufs4', displayId: 'luminex_ltpo_120',
        mainCamId: 'solaris_luna_1inch', secCamId: 'sec_periscope_5x', coolingId: 'vc_medium',
        batteryChemId: 'si_carbon', batteryMah: 5400, chargingId: '67w',
        wirelessId: backMat.wirelessOk ? '50w' : 'none', ipRatingId: 'ip68'
      }
    };

    var patch = presets[presetType];
    if (!patch) return;
    PW.State.dispatch('HARDWARE_UPDATE', { projectId: project.id, patch: patch });
  }

  PW.HardwareBuilder = {
    autoFitBattery: autoFitBattery,
    applyHardwarePreset: applyHardwarePreset
  };
})(window.PW = window.PW || {});
