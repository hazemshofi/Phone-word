/* =========================================================
   منطق استوديو التصميم الصناعي (Batch 2)
   يربط قرارات التصميم بحسابات الفيزياء الحية في runtime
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
    var specialtyId = PW.State.getState().company.specialtyId;
    var metrics = PW.Physics.evaluateChassis(project.design, specialtyId);
    PW.State.getRuntime().livePhysicsCache[project.id] = metrics;
    return metrics;
  }

  function applyPresetTemplate(projectId, presetType) {
    var presets = {
      compact: {
        lengthMm: 147.0, widthMm: 70.5, thicknessMm: 8.1,
        edgeProfile: 'micro_curve', frameMaterial: 'aluminum', backMaterial: 'glass_matte',
        cameraIsland: 'vertical_pill', bezelProfile: 'ultra_slim'
      },
      flagship: {
        lengthMm: 163.0, widthMm: 76.5, thicknessMm: 8.5,
        edgeProfile: 'flat', frameMaterial: 'titanium', backMaterial: 'glass_matte',
        cameraIsland: 'center_circle', bezelProfile: 'ultra_slim'
      },
      gaming: {
        lengthMm: 169.0, widthMm: 78.0, thicknessMm: 9.6,
        edgeProfile: 'flat', frameMaterial: 'aluminum', backMaterial: 'aluminum_back',
        cameraIsland: 'visor_bar', bezelProfile: 'slim'
      },
      budget: {
        lengthMm: 164.0, widthMm: 76.0, thicknessMm: 8.4,
        edgeProfile: 'micro_curve', frameMaterial: 'plastic', backMaterial: 'plastic',
        cameraIsland: 'vertical_pill', bezelProfile: 'standard'
      }
    };
    var patch = presets[presetType];
    if (!patch) return;
    PW.State.dispatch('DESIGN_UPDATE', { projectId: projectId, patch: patch });
  }

  PW.DesignStudio = {
    getActiveProject: getActiveProject,
    getLiveMetrics: getLiveMetrics,
    applyPresetTemplate: applyPresetTemplate
  };
})(window.PW = window.PW || {});
