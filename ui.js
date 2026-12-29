/* =========================================================
   واجهة المستخدم (Safe DOM Renderer + Founding Wizard + Save UI)
   ========================================================= */
(function (PW) {
  'use strict';

  var wizardDraft = {
    name: '',
    founderName: '',
    logoId: 'chip',
    accentColor: '#38bdf8',
    originId: 'garage',
    specialtyId: 'hardware'
  };

  function escapeHTML(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(num) {
    var n = Math.round(Number(num) || 0);
    var sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toLocaleString('en-US');
  }

  function formatTimestamp(iso) {
    if (!iso) return '—';
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return iso.slice(0, 16);
    }
  }

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3000);
  }

  function applyTheme(theme) {
    var t = ['dark', 'oled', 'light'].indexOf(theme) !== -1 ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', t === 'oled' ? '#000000' : (t === 'light' ? '#f1f5f9' : '#0b1120'));
    }
    var pills = document.querySelectorAll('.theme-pill');
    for (var i = 0; i < pills.length; i++) {
      pills[i].classList.toggle('active', pills[i].getAttribute('data-theme-choice') === t);
    }
  }

  function showScreen(screenName) {
    var wizardEl = document.getElementById('wizard-screen');
    var appEl = document.getElementById('app-shell');
    if (screenName === 'wizard') {
      wizardEl.classList.remove('hidden');
      appEl.classList.add('hidden');
      renderWizard();
    } else {
      wizardEl.classList.add('hidden');
      appEl.classList.remove('hidden');
      renderAllGameViews();
    }
  }

  /* ---------- Founding Wizard ---------- */
  function renderWizard() {
    // زر استكمال آخر شركة إذا كان هناك حفظ موجود
    var resumeCard = document.getElementById('wizard-resume-card');
    var recentId = PW.SaveManager.getMostRecentSlotId();
    if (recentId) {
      var slots = PW.SaveManager.listSlots();
      var info = null;
      for (var s = 0; s < slots.length; s++) {
        if (slots[s].id === recentId) { info = slots[s]; break; }
      }
      if (info && !info.empty) {
        resumeCard.classList.remove('hidden');
        document.getElementById('wizard-resume-meta').textContent =
          info.companyName + ' • سنة ' + info.year + ' (ربع ' + info.quarter + ') • ' + formatMoney(info.cash);
        document.getElementById('btn-wizard-resume').setAttribute('data-slot-id', recentId);
      } else {
        resumeCard.classList.add('hidden');
      }
    } else {
      resumeCard.classList.add('hidden');
    }

    // الشعارات
    var logoGrid = document.getElementById('wizard-logo-grid');
    var logoHtml = '';
    for (var i = 0; i < PW.Presets.LOGOS.length; i++) {
      var lg = PW.Presets.LOGOS[i];
      var sel = lg.id === wizardDraft.logoId ? ' selected' : '';
      logoHtml += '<button type="button" class="logo-choice' + sel + '" data-action="pick-logo" data-value="' + lg.id + '" title="' + escapeHTML(lg.label) + '" style="color:' + wizardDraft.accentColor + '">' + lg.svg + '</button>';
    }
    logoGrid.innerHTML = logoHtml;

    // الألوان
    var colorGrid = document.getElementById('wizard-color-grid');
    var colHtml = '';
    for (var c = 0; c < PW.Presets.COLORS.length; c++) {
      var col = PW.Presets.COLORS[c];
      var cSel = col.hex === wizardDraft.accentColor ? ' selected' : '';
      colHtml += '<button type="button" class="color-choice' + cSel + '" data-action="pick-color" data-value="' + col.hex + '" title="' + escapeHTML(col.label) + '" style="background:' + col.hex + '"></button>';
    }
    colorGrid.innerHTML = colHtml;

    // نقاط البداية
    var originGrid = document.getElementById('wizard-origin-grid');
    var origHtml = '';
    for (var o = 0; o < PW.Presets.ORIGINS.length; o++) {
      var orig = PW.Presets.ORIGINS[o];
      var oSel = orig.id === wizardDraft.originId ? ' selected' : '';
      origHtml += '<button type="button" class="option-card' + oSel + '" data-action="pick-origin" data-value="' + orig.id + '">' +
        '<div class="option-card-title">' + escapeHTML(orig.name) + '</div>' +
        '<div class="badge badge-success" style="align-self:flex-start;direction:ltr;">' + formatMoney(orig.cash) + '</div>' +
        '<div class="option-card-meta">' + escapeHTML(orig.desc) + '</div>' +
        '</button>';
    }
    originGrid.innerHTML = origHtml;

    // التخصص
    var specGrid = document.getElementById('wizard-specialty-grid');
    var specHtml = '';
    for (var p = 0; p < PW.Presets.SPECIALTIES.length; p++) {
      var sp = PW.Presets.SPECIALTIES[p];
      var pSel = sp.id === wizardDraft.specialtyId ? ' selected' : '';
      specHtml += '<button type="button" class="option-card' + pSel + '" data-action="pick-specialty" data-value="' + sp.id + '">' +
        '<div class="option-card-title">' + escapeHTML(sp.name) + '</div>' +
        '<div class="option-card-meta">' + escapeHTML(sp.bonus) + '</div>' +
        '</button>';
    }
    specGrid.innerHTML = specHtml;

    updateWizardPreview();
  }

  function updateWizardPreview() {
    var previewLogo = document.getElementById('wizard-preview-logo');
    var previewName = document.getElementById('wizard-preview-name');
    var previewMeta = document.getElementById('wizard-preview-meta');
    var origin = PW.Presets.getOrigin(wizardDraft.originId);

    previewLogo.innerHTML = PW.Presets.getLogoSvg(wizardDraft.logoId);
    previewLogo.style.color = wizardDraft.accentColor;
    previewLogo.style.background = wizardDraft.accentColor + '22';
    previewLogo.style.border = '1px solid ' + wizardDraft.accentColor + '66';

    previewName.textContent = wizardDraft.name.trim() || 'اسم شركتك الجديدة';
    previewMeta.textContent = (wizardDraft.founderName.trim() || 'المؤسس') + ' • ' + origin.name + ' • ' + formatMoney(origin.cash);
  }

  /* ---------- HUD & Game Views ---------- */
  function renderHUD() {
    var st = PW.State.getState();
    var logoBox = document.getElementById('hud-logo');
    logoBox.innerHTML = PW.Presets.getLogoSvg(st.company.logoId);
    logoBox.style.color = st.company.accentColor;
    logoBox.style.borderColor = st.company.accentColor + '66';

    document.getElementById('hud-company-name').textContent = st.company.name;
    document.getElementById('hud-company-sub').textContent = 'المقر: مستوى ' + st.company.officeTier + ' • الثقة ' + st.company.brandTrust + '%';

    var cashEl = document.getElementById('hud-cash');
    cashEl.textContent = formatMoney(st.finance.cash);
    cashEl.classList.toggle('low', st.finance.cash < 25000);

    renderClockOnly();
  }

  function renderClockOnly() {
    var c = PW.State.getState().clock;
    document.getElementById('hud-date-text').textContent = 'السنة ' + c.year + ' • الأسبوع ' + c.week + ' • اليوم ' + c.day;
    document.getElementById('hud-quarter-tag').textContent = 'Q' + c.quarter;

    var btns = document.querySelectorAll('.speed-btn');
    for (var i = 0; i < btns.length; i++) {
      var val = Number(btns[i].getAttribute('data-speed'));
      btns[i].classList.remove('active', 'paused-active');
      if (val === c.speed) {
        btns[i].classList.add(val === 0 ? 'paused-active' : 'active');
      }
    }
  }

  function renderDashboard() {
    var st = PW.State.getState();
    document.getElementById('stat-cash').textContent = formatMoney(st.finance.cash);
    document.getElementById('stat-overhead').textContent = '-' + formatMoney(st.finance.weeklyOverhead) + ' / أسبوع';
    document.getElementById('stat-trust').textContent = st.company.brandTrust + '%';
    document.getElementById('stat-era').textContent = 'جيل ' + st.clock.eraLevel.toFixed(2);
    document.getElementById('stat-days').textContent = st.clock.totalDays + ' يوم تشغيلي';

    // سجل الأحداث
    var feedEl = document.getElementById('dashboard-feed');
    if (!st.logs.length) {
      feedEl.innerHTML = '<div class="stat-hint">لا توجد أحداث مسجلة بعد.</div>';
    } else {
      var html = '';
      for (var i = 0; i < st.logs.length; i++) {
        var lg = st.logs[i];
        html += '<div class="feed-item ' + escapeHTML(lg.type) + '">' +
          '<div class="feed-top"><span>' + escapeHTML(lg.dateText) + '</span></div>' +
          '<div class="feed-msg">' + escapeHTML(lg.message) + '</div>' +
          '</div>';
      }
      feedEl.innerHTML = html;
    }

    // خارطة الدفعات (المرحلة الأولى)
    var rmEl = document.getElementById('dashboard-roadmap');
    var rmHtml = '';
    for (var r = 0; r < PW.Presets.ROADMAP_SUMMARY.length; r++) {
      var item = PW.Presets.ROADMAP_SUMMARY[r];
      var badgeClass = item.status === 'active' ? 'badge-success' : (item.status === 'next' ? 'badge-accent' : 'badge-info');
      var badgeText = item.status === 'active' ? 'مفعّلة الآن' : (item.status === 'next' ? 'القادمة' : 'مخطط لها');
      rmHtml += '<div class="roadmap-item">' +
        '<div><div style="font-weight:700;font-size:0.86rem;">' + escapeHTML(item.batch) + '</div>' +
        '<div style="font-size:0.78rem;color:var(--text-secondary);">' + escapeHTML(item.title) + '</div></div>' +
        '<span class="badge ' + badgeClass + '">' + badgeText + '</span>' +
        '</div>';
    }
    rmEl.innerHTML = rmHtml;
  }

  function renderFinance() {
    var fin = PW.State.getState().finance;
    document.getElementById('fin-cash-total').textContent = formatMoney(fin.cash);
    document.getElementById('fin-q-income').textContent = formatMoney(fin.quarterIncome);
    document.getElementById('fin-q-expense').textContent = formatMoney(fin.quarterExpense);
    document.getElementById('fin-weekly-burn').textContent = formatMoney(fin.weeklyOverhead);

    var ledgerEl = document.getElementById('finance-ledger');
    if (!fin.recentLedger.length) {
      ledgerEl.innerHTML = '<div class="stat-hint">لا توجد حركات مالية بعد.</div>';
    } else {
      var html = '';
      var limit = Math.min(fin.recentLedger.length, 25);
      for (var i = 0; i < limit; i++) {
        var tx = fin.recentLedger[i];
        var cls = tx.amount >= 0 ? 'amount-pos' : 'amount-neg';
        var prefix = tx.amount >= 0 ? '+' : '';
        html += '<div class="ledger-row">' +
          '<div><div style="font-weight:600;">' + escapeHTML(tx.label) + '</div>' +
          '<div style="font-size:0.74rem;color:var(--text-muted);">' + escapeHTML(tx.dateText) + '</div></div>' +
          '<div class="' + cls + '">' + prefix + formatMoney(tx.amount) + '</div>' +
          '</div>';
      }
      ledgerEl.innerHTML = html;
    }

    var repEl = document.getElementById('finance-reports');
    if (!fin.quarterlyReports.length) {
      repEl.innerHTML = '<div class="stat-hint">يصدر أول تقرير مالي تلقائياً مع نهاية الربع الأول (12 أسبوعاً).</div>';
    } else {
      var rHtml = '';
      for (var j = 0; j < fin.quarterlyReports.length; j++) {
        var rep = fin.quarterlyReports[j];
        var nCls = rep.net >= 0 ? 'amount-pos' : 'amount-neg';
        rHtml += '<div class="ledger-row">' +
          '<div><div style="font-weight:700;">' + escapeHTML(rep.period) + '</div>' +
          '<div style="font-size:0.74rem;color:var(--text-muted);">رصيد الإغلاق: ' + formatMoney(rep.endingCash) + '</div></div>' +
          '<div class="' + nCls + '">' + (rep.net >= 0 ? '+' : '') + formatMoney(rep.net) + '</div>' +
          '</div>';
      }
      repEl.innerHTML = rHtml;
    }
  }

  function renderSaveSlots() {
    var slots = PW.SaveManager.listSlots();
    var container = document.getElementById('save-slots-grid');
    var html = '';

    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      if (s.empty) {
        html += '<div class="slot-card">' +
          '<div class="slot-head"><span class="slot-title">' + escapeHTML(s.label) + '</span><span class="badge badge-info">فارغة</span></div>' +
          '<div class="slot-meta">لا توجد بيانات محفوظة في هذه الخانة.</div>' +
          '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="slot-save" data-slot="' + s.id + '">حفظ هنا</button>' +
          '</div></div>';
      } else {
        html += '<div class="slot-card">' +
          '<div class="slot-head"><span class="slot-title">' + escapeHTML(s.label) + '</span><span class="badge badge-success">v' + s.schemaVersion + ' • ' + s.sizeKB + ' KB</span></div>' +
          '<div style="font-weight:700;font-size:0.9rem;">' + escapeHTML(s.companyName) + '</div>' +
          '<div class="slot-meta">السنة ' + s.year + ' (Q' + s.quarter + ' / أسبوع ' + s.week + ') • ' + formatMoney(s.cash) + '</div>' +
          '<div class="slot-meta">آخر تحديث: ' + escapeHTML(formatTimestamp(s.updatedAt)) + '</div>' +
          '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="slot-save" data-slot="' + s.id + '">تحديث الحفظ</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="slot-load" data-slot="' + s.id + '">تحميل</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-action="slot-delete" data-slot="' + s.id + '">حذف</button>' +
          '</div></div>';
      }
    }
    container.innerHTML = html;

    // شريط استهلاك الذاكرة
    var usedKB = Number(PW.SaveManager.getStorageUsageKB());
    document.getElementById('storage-usage-text').textContent = usedKB.toFixed(1) + ' KB من أصل ~5000 KB';
    var pct = Math.min(100, Math.max(2, (usedKB / 5000) * 100));
    document.getElementById('storage-usage-bar').style.width = pct + '%';

    // حالة الحفظ التلقائي
    var autoBtn = document.getElementById('btn-toggle-autosave');
    var enabled = PW.State.getSettings().autosaveQuarterly;
    autoBtn.textContent = enabled ? 'مفعّل (كل ربع سنة)' : 'معطّل';
    autoBtn.className = 'btn btn-sm ' + (enabled ? 'btn-primary' : 'btn-secondary');
  }

  function renderAllGameViews() {
    renderHUD();
    renderDashboard();
    renderFinance();
    renderSaveSlots();
  }

  /* ---------- Import / Export Modal ---------- */
  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('hidden');
    PW.State.getRuntime().activeModal = id;
  }

  function closeModal() {
    var active = PW.State.getRuntime().activeModal;
    if (active) {
      var el = document.getElementById(active);
      if (el) el.classList.add('hidden');
      PW.State.getRuntime().activeModal = null;
    }
  }

  PW.UI = {
    wizardDraft: wizardDraft,
    showToast: showToast,
    applyTheme: applyTheme,
    showScreen: showScreen,
    renderWizard: renderWizard,
    updateWizardPreview: updateWizardPreview,
    renderHUD: renderHUD,
    renderClockOnly: renderClockOnly,
    renderDashboard: renderDashboard,
    renderFinance: renderFinance,
    renderSaveSlots: renderSaveSlots,
    renderAllGameViews: renderAllGameViews,
    openModal: openModal,
    closeModal: closeModal
  };
})(window.PW = window.PW || {});
