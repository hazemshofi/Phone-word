/* =========================================================
   نقطة تشغيل اللعبة (App Controller - Batch 4)
   ========================================================= */
(function (PW) {
  'use strict';

  function syncHudHeight() {
    var hud = document.querySelector('.top-hud');
    if (hud && hud.offsetHeight > 0) {
      document.documentElement.style.setProperty('--hud-h', hud.offsetHeight + 'px');
    }
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        PW.UI.showToast('تم نسخ كود الحفظ JSON إلى الحافظة.', 'success');
      }).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      PW.UI.showToast('تم نسخ كود الحفظ JSON بنجاح.', 'success');
    } catch (e) {
      PW.UI.showToast('تعذّر النسخ التلقائي؛ انسخ النص يدوياً من المربع.', 'warning');
    }
    document.body.removeChild(ta);
  }

  function downloadJSONFile(jsonText, filename) {
    var blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindStudioInputs() {
    var projectNameInp = document.getElementById('input-project-name');
    projectNameInp.addEventListener('input', function () {
      var prj = PW.DesignStudio.getActiveProject();
      if (!prj) return;
      PW.State.dispatch('PROJECT_RENAME', { projectId: prj.id, name: projectNameInp.value });
    });

    var sliders = [
      { id: 'range-length', field: 'lengthMm', out: 'val-length' },
      { id: 'range-width', field: 'widthMm', out: 'val-width' },
      { id: 'range-thickness', field: 'thicknessMm', out: 'val-thickness' }
    ];

    for (var i = 0; i < sliders.length; i++) {
      (function (cfg) {
        var el = document.getElementById(cfg.id);
        el.addEventListener('input', function () {
          var prj = PW.DesignStudio.getActiveProject();
          if (!prj) return;
          var val = Number(el.value);
          document.getElementById(cfg.out).textContent = val.toFixed(1) + ' mm';
          var patch = {};
          patch[cfg.field] = val;
          PW.State.dispatch('DESIGN_UPDATE', { projectId: prj.id, patch: patch });
        });
      })(sliders[i]);
    }

    var batSlider = document.getElementById('range-battery');
    if (batSlider) {
      batSlider.addEventListener('input', function () {
        var prj = PW.DesignStudio.getActiveProject();
        if (!prj) return;
        var val = Number(batSlider.value);
        document.getElementById('val-battery-mah').textContent = val + ' mAh';
        PW.State.dispatch('HARDWARE_UPDATE', { projectId: prj.id, patch: { batteryMah: val } });
      });
    }
  }

  function bindGlobalEvents() {
    var nameInput = document.getElementById('input-company-name');
    var founderInput = document.getElementById('input-founder-name');

    nameInput.addEventListener('input', function () {
      PW.UI.wizardDraft.name = nameInput.value;
      PW.UI.updateWizardPreview();
    });

    founderInput.addEventListener('input', function () {
      PW.UI.wizardDraft.founderName = founderInput.value;
      PW.UI.updateWizardPreview();
    });

    document.getElementById('form-found-company').addEventListener('submit', function (e) {
      e.preventDefault();
      var companyName = nameInput.value.trim();
      if (companyName.length < 2) {
        PW.UI.showToast('أدخل اسماً للشركة من حرفين على الأقل.', 'warning');
        nameInput.focus();
        return;
      }
      PW.State.dispatch('COMPANY_FOUND', {
        name: companyName,
        founderName: founderInput.value.trim() || 'المؤسس',
        logoId: PW.UI.wizardDraft.logoId,
        accentColor: PW.UI.wizardDraft.accentColor,
        originId: PW.UI.wizardDraft.originId,
        specialtyId: PW.UI.wizardDraft.specialtyId
      });
      PW.SaveManager.saveToSlot('autosave');
      PW.UI.showScreen('game');
      PW.Router.navigate('dashboard');
      window.setTimeout(syncHudHeight, 30);
      PW.UI.showToast('مبروك! تأسست شركة «' + companyName + '» بنجاح.', 'success');
    });

    var fileInput = document.getElementById('input-import-file');
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = PW.SaveManager.importFromJSONString(reader.result);
        if (res.ok) {
          PW.UI.closeModal();
          PW.UI.showScreen('game');
          PW.Router.navigate('dashboard');
          window.setTimeout(syncHudHeight, 30);
          PW.UI.showToast('تم استيراد ملف الحفظ بنجاح!', 'success');
        } else {
          PW.UI.showToast(res.reason, 'danger');
        }
        fileInput.value = '';
      };
      reader.readAsText(file);
    });

    window.addEventListener('resize', syncHudHeight);
    bindStudioInputs();

    document.addEventListener('click', function (e) {
      var target = e.target.closest('button, [data-action], [data-route], [data-speed], [data-theme-choice], [data-angle], [data-studio-tab]');
      if (!target) return;

      if (target.hasAttribute('data-route')) {
        PW.Router.navigate(target.getAttribute('data-route'));
        window.setTimeout(syncHudHeight, 20);
        return;
      }

      if (target.hasAttribute('data-speed')) {
        PW.TimeEngine.setSpeed(Number(target.getAttribute('data-speed')));
        return;
      }

      if (target.hasAttribute('data-theme-choice')) {
        PW.State.dispatch('SETTINGS_UPDATE', { theme: target.getAttribute('data-theme-choice') });
        PW.SaveManager.saveSettings();
        return;
      }

      if (target.hasAttribute('data-angle')) {
        var rtA = PW.State.getRuntime();
        rtA.studioAngle = target.getAttribute('data-angle');
        if (rtA.studioAngle !== 'xray') rtA.labVisualEffect = null;
        PW.UIStudio.renderLiveOnly();
        return;
      }

      if (target.hasAttribute('data-studio-tab')) {
        var rtT = PW.State.getRuntime();
        rtT.studioSubTab = target.getAttribute('data-studio-tab');
        if (rtT.studioSubTab !== 'lab') rtT.labVisualEffect = null;
        PW.UIStudio.renderStudio();
        return;
      }

      var action = target.getAttribute('data-action');
      if (!action) return;

      switch (action) {
        case 'pick-logo':
          PW.UI.wizardDraft.logoId = target.getAttribute('data-value');
          PW.UI.renderWizard();
          break;
        case 'pick-color':
          PW.UI.wizardDraft.accentColor = target.getAttribute('data-value');
          PW.UI.renderWizard();
          break;
        case 'pick-origin':
          PW.UI.wizardDraft.originId = target.getAttribute('data-value');
          PW.UI.renderWizard();
          break;
        case 'pick-specialty':
          PW.UI.wizardDraft.specialtyId = target.getAttribute('data-value');
          PW.UI.renderWizard();
          break;
        case 'resume-recent': {
          var loadRes = PW.SaveManager.loadFromSlot(target.getAttribute('data-slot-id'));
          if (loadRes.ok) {
            PW.UI.showScreen('game');
            PW.Router.navigate('dashboard');
            window.setTimeout(syncHudHeight, 30);
            PW.UI.showToast('أهلاً بعودتك إلى ' + PW.State.getState().company.name, 'success');
          } else {
            PW.UI.showToast(loadRes.reason, 'danger');
          }
          break;
        }
        case 'new-company':
          PW.TimeEngine.stop();
          PW.UI.showScreen('wizard');
          break;

        /* ---------- أفعال الاستوديو والعتاد ---------- */
        case 'toggle-stage-size': {
          var rt = PW.State.getRuntime();
          rt.stageExpanded = !rt.stageExpanded;
          PW.UIStudio.applyStageCompactState();
          syncHudHeight();
          break;
        }
        case 'project-create': {
          var st = PW.State.getState();
          if (st.projects.activeProjects.length >= st.projects.maxConcurrent) {
            PW.UI.showToast('وصلت للحد الأقصى للمشاريع المتزامنة (' + st.projects.maxConcurrent + ').', 'warning');
            return;
          }
          var num = st.projects.activeProjects.length + 1;
          PW.State.dispatch('PROJECT_CREATE', { name: st.company.name + ' X' + num });
          PW.SaveManager.saveToSlot('autosave');
          PW.Router.navigate('projects');
          window.setTimeout(syncHudHeight, 30);
          PW.UI.showToast('تم فتح مشروع هاتف جديد!', 'success');
          break;
        }
        case 'project-select':
          PW.State.dispatch('PROJECT_SELECT', { projectId: target.getAttribute('data-id') });
          PW.UIStudio.renderStudio();
          break;
        case 'project-delete':
          PW.State.dispatch('PROJECT_DELETE', { projectId: target.getAttribute('data-id') });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('تم حذف المشروع.', 'warning');
          break;
        case 'design-set': {
          var actP = PW.DesignStudio.getActiveProject();
          if (!actP) return;
          var field = target.getAttribute('data-field');
          var val = target.getAttribute('data-value');
          var patch = {};
          patch[field] = val;
          PW.State.dispatch('DESIGN_UPDATE', { projectId: actP.id, patch: patch });
          PW.UIStudio.renderStudio();
          break;
        }
        case 'hw-set': {
          var hP = PW.DesignStudio.getActiveProject();
          if (!hP) return;
          var hField = target.getAttribute('data-field');
          var hVal = target.getAttribute('data-value');
          var hPatch = {};
          hPatch[hField] = hVal;
          PW.State.dispatch('HARDWARE_UPDATE', { projectId: hP.id, patch: hPatch });
          PW.UIStudio.renderStudio();
          break;
        }
        case 'hw-toggle-wireless': {
          var wP = PW.DesignStudio.getActiveProject();
          if (!wP) return;
          var curWl = Boolean(wP.hardware && wP.hardware.wirelessCharging);
          PW.State.dispatch('HARDWARE_UPDATE', { projectId: wP.id, patch: { wirelessCharging: !curWl } });
          PW.UIStudio.renderStudio();
          break;
        }
        case 'hw-fit-battery': {
          var fP = PW.DesignStudio.getActiveProject();
          if (!fP) return;
          var newMah = PW.DesignStudio.fitMaxBattery(fP.id);
          PW.UIStudio.renderStudio();
          if (newMah) {
            PW.UI.showToast('تم ضبط سعة البطارية تلقائياً إلى ' + newMah + ' mAh لتناسب الهيكل.', 'info');
          }
          break;
        }
        case 'design-preset': {
          var prjP = PW.DesignStudio.getActiveProject();
          if (!prjP) return;
          PW.DesignStudio.applyPresetTemplate(prjP.id, target.getAttribute('data-preset'));
          PW.UIStudio.renderStudio();
          PW.UI.showToast('تم تطبيق قالب التصميم والعتاد بنجاح.', 'info');
          break;
        }
        case 'design-lock-stage': {
          var lPrj = PW.DesignStudio.getActiveProject();
          if (!lPrj) return;
          var rtLock = PW.State.getRuntime();
          rtLock.studioSubTab = 'lab';
          PW.UIStudio.renderStudio();
          PW.UI.showToast('انتقلنا إلى مختبر الفيزياء؛ شغّل الفحص الشامل لاعتماد الهاتف!', 'info');
          break;
        }

        /* ---------- أفعال مختبر الاختبارات الفيزيائية (Batch 4) ---------- */
        case 'lab-run-all': {
          var labPrj = PW.DesignStudio.getActiveProject();
          if (!labPrj) return;
          var rtLab = PW.State.getRuntime();
          if (rtLab.labRunning) return;
          rtLab.labRunning = true;
          rtLab.studioAngle = 'xray';
          rtLab.labVisualEffect = 'thermal';
          PW.UIStudio.renderStudio();

          window.setTimeout(function () {
            var curState = PW.State.getState();
            var freshPrj = PW.State.findProject(labPrj.id);
            rtLab.labRunning = false;
            if (!freshPrj) return;
            var report = PW.LabTests.runAllTests(freshPrj, curState.company.specialtyId, curState.clock.eraLevel);
            PW.State.dispatch('LAB_SAVE_REPORT', { projectId: freshPrj.id, report: report, certify: false });
            PW.SaveManager.saveToSlot('autosave');
            PW.UIStudio.renderStudio();
            PW.UI.showToast('اكتمل الفحص المخبري! الدرجة الهندسية: ' + report.overallScore + '/100', report.canCertify ? 'success' : 'danger');
          }, 620);
          break;
        }
        case 'lab-preview-effect': {
          var eff = target.getAttribute('data-effect');
          var rtEff = PW.State.getRuntime();
          rtEff.labVisualEffect = eff;
          rtEff.studioAngle = eff === 'thermal' ? 'xray' : 'back';
          PW.UIStudio.renderLiveOnly();
          PW.UI.showToast(eff === 'thermal' ? 'تظهر الآن خريطة الحرارة بالأشعة السينية على الهاتف المثبّت.' : 'يظهر الآن محاكاة إجهاد الانحناء على الهاتف المثبّت.', 'info');
          break;
        }
        case 'lab-certify': {
          var cPrj = PW.DesignStudio.getActiveProject();
          if (!cPrj || !cPrj.labReport) return;
          if (!cPrj.labReport.canCertify) {
            PW.UI.showToast('لا يمكن اعتماد الهاتف مع وجود عوائق قاتلة في التقرير!', 'danger');
            return;
          }
          PW.State.dispatch('LAB_SAVE_REPORT', { projectId: cPrj.id, report: cPrj.labReport, certify: true });
          PW.SaveManager.saveToSlot('autosave');
          PW.UIStudio.renderStudio();
          PW.UI.showToast('مبروك! حصل «' + cPrj.name + '» على شهادة المختبر وهو جاهز للإطلاق في الدفعة 5!', 'success');
          break;
        }

        /* ---------- الحفظ والاستعادة ---------- */
        case 'slot-save': {
          var res = PW.SaveManager.saveToSlot(target.getAttribute('data-slot'));
          if (res.ok) { PW.UI.renderSaveSlots(); PW.UI.showToast('تم حفظ التقدم بنجاح.', 'success'); }
          else { PW.UI.showToast(res.reason, 'danger'); }
          break;
        }
        case 'slot-load': {
          var lr = PW.SaveManager.loadFromSlot(target.getAttribute('data-slot'));
          if (lr.ok) {
            PW.UI.renderAllGameViews();
            PW.Router.navigate('dashboard');
            window.setTimeout(syncHudHeight, 30);
            PW.UI.showToast('تم تحميل الشركة بنجاح.', 'success');
          } else {
            PW.UI.showToast(lr.reason, 'danger');
          }
          break;
        }
        case 'slot-delete':
          PW.SaveManager.deleteSlot(target.getAttribute('data-slot'));
          PW.UI.renderSaveSlots();
          PW.UI.showToast('تم حذف خانة الحفظ.', 'warning');
          break;
        case 'toggle-autosave': {
          var cur = PW.State.getSettings().autosaveQuarterly;
          PW.State.dispatch('SETTINGS_UPDATE', { autosaveQuarterly: !cur });
          PW.SaveManager.saveSettings();
          PW.UI.renderSaveSlots();
          break;
        }
        case 'open-export-modal':
          document.getElementById('textarea-export-json').value = PW.SaveManager.exportCurrentJSON();
          PW.UI.openModal('modal-backup');
          break;
        case 'close-modal':
          PW.UI.closeModal();
          break;
        case 'copy-export-json':
          copyTextSafe(document.getElementById('textarea-export-json').value);
          break;
        case 'download-export-json': {
          var comp = PW.State.getState().company.name || 'company';
          var cleanName = comp.replace(/[^\w\u0600-\u06FF-]+/g, '_');
          downloadJSONFile(PW.SaveManager.exportCurrentJSON(), 'phone-world-' + cleanName + '.json');
          PW.UI.showToast('بدأ تنزيل ملف الحفظ (.json).', 'success');
          break;
        }
        case 'import-paste-json': {
          var imp = PW.SaveManager.importFromJSONString(document.getElementById('textarea-import-json').value);
          if (imp.ok) {
            document.getElementById('textarea-import-json').value = '';
            PW.UI.closeModal();
            PW.UI.showScreen('game');
            PW.Router.navigate('dashboard');
            window.setTimeout(syncHudHeight, 30);
            PW.UI.showToast('تم استعادة الحفظ بنجاح!', 'success');
          } else {
            PW.UI.showToast(imp.reason, 'danger');
          }
          break;
        }
        default:
          break;
      }
    });
  }

  function bindBusListeners() {
    PW.EventBus.on('settings:changed', function (settings) {
      PW.UI.applyTheme(settings.theme);
    });

    PW.EventBus.on('time:speed', function () { PW.UI.renderClockOnly(); });

    PW.EventBus.on('time:day', function (evt) {
      PW.UI.renderClockOnly();
      document.getElementById('stat-days').textContent = evt.clock.totalDays + ' يوم تشغيلي';
      if (evt.newWeek || evt.newQuarter || evt.newYear) {
        PW.UI.renderAllGameViews();
      }
    });

    PW.EventBus.on('design:updated', function () {
      PW.UIStudio.renderLiveOnly();
    });

    PW.EventBus.on('save:written', function (evt) {
      if (evt.slotId === 'autosave' && PW.State.getRuntime().activeRoute === 'settings') {
        PW.UI.renderSaveSlots();
      }
    });

    PW.EventBus.on('state:changed', function () {
      if (PW.State.getState().company.founded) {
        PW.UI.renderAllGameViews();
        window.setTimeout(syncHudHeight, 20);
      }
    });
  }

  function boot() {
    PW.SaveManager.loadSettings();
    PW.UI.applyTheme(PW.State.getSettings().theme);
    PW.TimeEngine.init();
    bindBusListeners();
    bindGlobalEvents();
    PW.UI.showScreen('wizard');
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window.PW = window.PW || {});
