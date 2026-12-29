/* =========================================================
   نقطة تشغيل اللعبة (App Controller - Batch 2)
   ========================================================= */
(function (PW) {
  'use strict';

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
          PW.UI.showToast('تم استيراد ملف الحفظ وترقيته إلى Schema v2 بنجاح!', 'success');
        } else {
          PW.UI.showToast(res.reason, 'danger');
        }
        fileInput.value = '';
      };
      reader.readAsText(file);
    });

    bindStudioInputs();

    document.addEventListener('click', function (e) {
      var target = e.target.closest('button, [data-action], [data-route], [data-speed], [data-theme-choice], [data-angle], [data-studio-tab]');
      if (!target) return;

      if (target.hasAttribute('data-route')) {
        PW.Router.navigate(target.getAttribute('data-route'));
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
        PW.State.getRuntime().studioAngle = target.getAttribute('data-angle');
        PW.UIStudio.renderLiveOnly();
        return;
      }

      if (target.hasAttribute('data-studio-tab')) {
        PW.State.getRuntime().studioSubTab = target.getAttribute('data-studio-tab');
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

        /* ---------- أفعال استوديو التصميم (الدفعة 2) ---------- */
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
          PW.UI.showToast('تم فتح مشروع تصميم جديد!', 'success');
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
        case 'design-preset': {
          var prjP = PW.DesignStudio.getActiveProject();
          if (!prjP) return;
          PW.DesignStudio.applyPresetTemplate(prjP.id, target.getAttribute('data-preset'));
          PW.UIStudio.renderStudio();
          PW.UI.showToast('تم تطبيق القالب الهندسي السريع.', 'info');
          break;
        }
        case 'design-lock-stage': {
          var lPrj = PW.DesignStudio.getActiveProject();
          if (!lPrj) return;
          var metrics = PW.DesignStudio.getLiveMetrics(lPrj);
          if (metrics.rigidityScore < 42) {
            PW.UI.showToast('تحذير: صلابة الهيكل خطيرة جداً! قوِّ الإطار أو زد السمك قبل الاعتماد.', 'danger');
            return;
          }
          PW.State.dispatch('DESIGN_LOCK_STAGE', { projectId: lPrj.id });
          PW.SaveManager.saveToSlot('autosave');
          PW.UI.showToast('تم اعتماد الهيكل الهندسي! جاهز لتركيب العتاد في الدفعة 3.', 'success');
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
          if (lr.ok) { PW.UI.renderAllGameViews(); PW.Router.navigate('dashboard'); PW.UI.showToast('تم تحميل الشركة بنجاح.', 'success'); }
          else { PW.UI.showToast(lr.reason, 'danger'); }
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
