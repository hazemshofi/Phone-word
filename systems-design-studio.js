/* =========================================================
   منطق استوديو التصميم والعتاد (Batch 3C)
   يربط قرارات التصميم والعتاد بمحرك الفيزياء V2 (evaluateFullPhone)
   ========================================================= */
(function (PW) {
  'use strict';

  function getActiveProject() {
    var st = PW.State.getState();
    var id = st.projects.selectedProjectId;
    if (id) {
      var found = PW.State.findProject(id);
      if (found) return found;
    }
    return st.projects.activeProjects.length ? st.projects.activeProjects[0] : null;
  }

  function getLiveMetrics(project) {
    if (!project) return null;
    var st = PW.State.getState();
    var metrics = PW.Physics.evaluateFullPhone(project, st.company.specialtyId, st.clock.eraLevel);
    PW.State.getRuntime().livePhysicsCache[project.id] = metrics;
    return metrics;
  }

  function applyPresetTemplate(projectId, presetType) {
    var presets = {
      compact: {
        design: {
          lengthMm: 147.0, widthMm: 70.5, thicknessMm: 8.1,
          edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'glass_matte',
          cameraIsland: 'vertical_pill', bezelProfile: 'ultra_slim'
        },
        hardware: {
          socId: 'qualtron_d7s', displayId: 'luminex_amoled_120',
          mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12',
          coolingId: 'vapor_std', batteryChemId: 'sic_voltex',
          batteryMah: 4500, chargingId: 'chg_67',
          wirelessCharging: true, memoryId: 'ram12_256', ipRatingId: 'ip68'
        }
      },
      flagship: {
        design: {
          lengthMm: 163.0, widthMm: 76.5, thicknessMm: 8.6,
          edgeProfile: 'flat', frameMaterial: 'titanium', backMaterial: 'glass_matte',
          cameraIsland: 'center_circle', bezelProfile: 'ultra_slim'
        },
        hardware: {
          socId: 'qualtron_d8g1', displayId: 'luminex_ltpo_pro',
          mainCamId: 'solaris_1inch', auxCamId: 'aux_periscope_5x',
          coolingId: 'vapor_xl', batteryChemId: 'sic_voltex',
          batteryMah: 5400, chargingId: 'chg_100',
          wirelessCharging: true, memoryId: 'ram16_512', ipRatingId: 'ip68'
        }
      },
      gaming: {
        design: {
          lengthMm: 169.0, widthMm: 78.0, thicknessMm: 9.8,
          edgeProfile: 'flat', frameMaterial: 'aluminum', backMaterial: 'aluminum_back',
          cameraIsland: 'visor_bar', bezelProfile: 'slim'
        },
        hardware: {
          socId: 'dimensa_v9200', displayId: 'orient_oled_120',
          mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12',
          coolingId: 'active_fan', batteryChemId: 'sic_voltex',
          batteryMah: 6800, chargingId: 'chg_120',
          wirelessCharging: false, memoryId: 'ram16_512', ipRatingId: 'ip_none'
        }
      },
      budget: {
        design: {
          lengthMm: 164.0, widthMm: 76.0, thicknessMm: 8.5,
          edgeProfile: 'micro_curve', frameMaterial: 'plastic', backMaterial: 'plastic',
          cameraIsland: 'vertical_pill', bezelProfile: 'standard'
        },
        hardware: {
          socId: 'unicore_g40', displayId: 'crystal_lcd_120',
          mainCamId: 'visionpro_50', auxCamId: 'aux_none',
          coolingId: 'graphite_sheet', batteryChemId: 'lipo_std',
          batteryMah: 5000, chargingId: 'chg_33',
          wirelessCharging: false, memoryId: 'ram6_128', ipRatingId: 'ip54'
        }
      }
    };
    var cfg = presets[presetType];
    if (!cfg) return;
    PW.State.dispatch('DESIGN_UPDATE', { projectId: projectId, patch: cfg.design });
    PW.State.dispatch('HARDWARE_UPDATE', { projectId: projectId, patch: cfg.hardware });
  }

  function fitMaxBattery(projectId) {
    var project = PW.State.findProject(projectId);
    if (!project) return null;
    var metrics = getLiveMetrics(project);
    // تقريب للأسفل لأقرب 100mAh لضمان عدم تجاوز 100%
    var safeMah = Math.floor(metrics.maxBatteryEstMah / 100) * 100;
    safeMah = Math.max(3000, Math.min(7500, safeMah));
    PW.State.dispatch('HARDWARE_UPDATE', { projectId: projectId, patch: { batteryMah: safeMah } });
    return safeMah;
  }

  PW.DesignStudio = {
    getActiveProject: getActiveProject,
    getLiveMetrics: getLiveMetrics,
    applyPresetTemplate: applyPresetTemplate,
    fitMaxBattery: fitMaxBattery
  };
})(window.PW = window.PW || {});
