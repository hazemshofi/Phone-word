/* =========================================================
   نقطة تشغيل اللعبة (App Controller)
   يربط كل الطبقات بـ Event Delegation بدون أي onclick داخل HTML
   ========================================================= */
(function (PW) {
  'use strict';

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        PW.UI.showToast('تم نسخ كود الحفظ JSON إلى الحافظة.', 'success');
      }).catch(function () {
        fallbackCopy(text);
      });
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

  function bindGlobalEvents() {
    // 1. مدخلات نموذج تأسيس الشركة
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

    // 2. استيراد ملف JSON من الجهاز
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
          PW.UI.showToast('تم استيراد ملف الحفظ وترقيته بنجاح!', 'success');
        } else {
          PW.UI.showToast(res.reason, 'danger');
        }
        fileInput.value = '';
      };
      reader.readAsText(file);
    });

    // 3. مستمع النقرات الموحد (Event Delegation)
    document.addEventListener('click', function (e) {
      var target = e.target.closest('button, [data-action], [data-route], [data-speed], [data-theme-choice]');
      if (!target) return;

      // التنقل السفلي
      if (target.hasAttribute('data-route')) {
        PW.Router.navigate(target.getAttribute('data-route'));
        return;
      }

      // أزرار سرعة الزمن
      if (target.hasAttribute('data-speed')) {
        var spd = Number(target.getAttribute('data-speed'));
        PW.TimeEngine.setSpeed(spd);
        return;
      }

      // تبديل الثيم
      if (target.hasAttribute('data-theme-choice')) {
        var theme = target.getAttribute('data-theme-choice');
        PW.State.dispatch('SETTINGS_UPDATE', { theme: theme });
        PW.SaveManager.saveSettings();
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
          var recentSlot = target.getAttribute('data-slot-id');
          var loadRes = PW.SaveManager.loadFromSlot(recentSlot);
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
        case 'slot-save': {
          var sId = target.getAttribute('data-slot');
          var res = PW.SaveManager.saveToSlot(sId);
          if (res.ok) {
            PW.UI.renderSaveSlots();
            PW.UI.showToast('تم حفظ التقدم بنجاح.', 'success');
          } else {
            PW.UI.showToast(res.reason, 'danger');
          }
          break;
        }
        case 'slot-load': {
          var lId = target.getAttribute('data-slot');
          var lr = PW.SaveManager.loadFromSlot(lId);
          if (lr.ok) {
            PW.UI.renderAllGameViews();
            PW.Router.navigate('dashboard');
            PW.UI.showToast('تم تحميل الشركة بنجاح.', 'success');
          } else {
            PW.UI.showToast(lr.reason, 'danger');
          }
          break;
        }
        case 'slot-delete': {
          var dId = target.getAttribute('data-slot');
          PW.SaveManager.deleteSlot(dId);
          PW.UI.renderSaveSlots();
          PW.UI.showToast('تم حذف خانة الحفظ.', 'warning');
          break;
        }
        case 'toggle-autosave': {
          var cur = PW.State.getSettings().autosaveQuarterly;
          PW.State.dispatch('SETTINGS_UPDATE', { autosaveQuarterly: !cur });
          PW.SaveManager.saveSettings();
          PW.UI.renderSaveSlots();
          break;
        }
        case 'open-export-modal': {
          var jsonStr = PW.SaveManager.exportCurrentJSON();
          document.getElementById('textarea-export-json').value = jsonStr;
          PW.UI.openModal('modal-backup');
          break;
        }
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
          var txt = document.getElementById('textarea-import-json').value;
          var imp = PW.SaveManager.importFromJSONString(txt);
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

    PW.EventBus.on('time:speed', function () {
      PW.UI.renderClockOnly();
    });

    PW.EventBus.on('time:day', function (evt) {
      PW.UI.renderClockOnly();
      document.getElementById('stat-days').textContent = evt.clock.totalDays + ' يوم تشغيلي';
      if (evt.newWeek || evt.newQuarter || evt.newYear) {
        PW.UI.renderAllGameViews();
      }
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

    // إظهار شاشة التأسيس مع زر استكمال آخر شركة تلقائياً
    PW.UI.showScreen('wizard');
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window.PW = window.PW || {});
