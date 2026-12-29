/* =========================================================
   منطق استوديو التصميم والعتاد والنظام والصوتيات (Batch 7B)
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
          batteryMah: 4400, chargingId: 'chg_67',
          wirelessCharging: true, memoryId: 'ram12_256', ipRatingId: 'ip68'
        },
        software: {
          osProfileId: 'stock_clean', cameraAlgoId: 'cam_night_ai',
          qaLevelId: 'qa_deep', updatePolicyId: 'upd_5y'
        },
        audio: {
          speakerId: 'stereo_hybrid', chamberId: 'chamber_std',
          micId: 'mic_enc', hapticId: 'x_linear_pro',
          tuningId: 'tune_inhouse', headphoneJack: false
        }
      },
      flagship: {
        design: {
          lengthMm: 163.0, widthMm: 76.5, thicknessMm: 8.7,
          edgeProfile: 'flat', frameMaterial: 'titanium', backMaterial: 'glass_matte',
          cameraIsland: 'center_circle', bezelProfile: 'ultra_slim'
        },
        hardware: {
          socId: 'qualtron_d8g1', displayId: 'luminex_ltpo_pro',
          mainCamId: 'solaris_1inch', auxCamId: 'aux_periscope_5x',
          coolingId: 'vapor_xl', batteryChemId: 'sic_voltex',
          batteryMah: 5200, chargingId: 'chg_100',
          wirelessCharging: true, memoryId: 'ram16_512', ipRatingId: 'ip68'
        },
        software: {
          osProfileId: 'luxury_suite', cameraAlgoId: 'cam_cinema_pro',
          qaLevelId: 'qa_deep', updatePolicyId: 'upd_7y'
        },
        audio: {
          speakerId: 'stereo_sym', chamberId: 'chamber_deep',
          micId: 'mic_studio', hapticId: 'x_linear_pro',
          tuningId: 'tune_acoustica', headphoneJack: false
        }
      },
      gaming: {
        design: {
          lengthMm: 169.0, widthMm: 78.0, thicknessMm: 9.9,
          edgeProfile: 'flat', frameMaterial: 'aluminum', backMaterial: 'aluminum_back',
          cameraIsland: 'visor_bar', bezelProfile: 'slim'
        },
        hardware: {
          socId: 'dimensa_v9200', displayId: 'orient_oled_120',
          mainCamId: 'solaris_mid50', auxCamId: 'aux_uw12',
          coolingId: 'active_fan', batteryChemId: 'sic_voltex',
          batteryMah: 6500, chargingId: 'chg_120',
          wirelessCharging: false, memoryId: 'ram16_512', ipRatingId: 'ip_none'
        },
        software: {
          osProfileId: 'gaming_os', cameraAlgoId: 'cam_hdr',
          qaLevelId: 'qa_std', updatePolicyId: 'upd_3y'
        },
        audio: {
          speakerId: 'quad_cinema', chamberId: 'chamber_sub',
          micId: 'mic_enc', hapticId: 'dual_x_acoustica',
          tuningId: 'tune_acoustica', headphoneJack: true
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
        },
        software: {
          osProfileId: 'stock_clean', cameraAlgoId: 'cam_basic',
          qaLevelId: 'qa_std', updatePolicyId: 'upd_1y'
        },
        audio: {
          speakerId: 'mono_basic', chamberId: 'chamber_micro',
          micId: 'mic_basic', hapticId: 'erm_rotor',
          tuningId: 'tune_none', headphoneJack: true
        }
      }
    };
    var cfg = presets[presetType];
    if (!cfg) return;
    PW.State.dispatch('DESIGN_UPDATE', { projectId: projectId, patch: cfg.design });
    PW.State.dispatch('HARDWARE_UPDATE', { projectId: projectId, patch: cfg.hardware });
    PW.State.dispatch('SOFTWARE_UPDATE', { projectId: projectId, patch: cfg.software });
    PW.State.dispatch('AUDIO_UPDATE', { projectId: projectId, patch: cfg.audio });
  }

  function fitMaxBattery(projectId) {
    var project = PW.State.findProject(projectId);
    if (!project) return null;
    var metrics = getLiveMetrics(project);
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
