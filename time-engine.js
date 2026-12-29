/* =========================================================
   المحرك الزمني (Time Engine)
   أيام -> أسابيع -> أرباع سنوية -> سنوات + إيقاف تلقائي بالخلفية
   ========================================================= */
(function (PW) {
  'use strict';

  var timerId = null;
  var SPEED_MS = {
    1: 1200,
    2: 550,
    4: 240
  };

  function stopLoop() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function applySpeed(speed) {
    stopLoop();
    var ms = SPEED_MS[speed];
    if (!ms) return;
    timerId = window.setInterval(function () {
      var st = PW.State.getState();
      if (!st.company.founded || st.clock.speed === 0) {
        stopLoop();
        return;
      }
      PW.State.dispatch('TIME_TICK_DAY');
    }, ms);
  }

  function setSpeed(speed) {
    PW.State.dispatch('TIME_SET_SPEED', { speed: speed });
  }

  function init() {
    PW.EventBus.on('time:speed', function (evt) {
      applySpeed(evt.speed);
    });

    PW.EventBus.on('state:loaded', function () {
      stopLoop();
    });

    // حفظ تلقائي نهاية كل ربع سنة إذا كان مفعلاً
    PW.EventBus.on('time:quarter', function () {
      var settings = PW.State.getSettings();
      if (settings.autosaveQuarterly) {
        PW.SaveManager.saveToSlot('autosave');
      }
    });

    // حماية اللاعب: إيقاف الزمن تلقائياً عند مغادرة التبويب
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        var st = PW.State.getState();
        if (st.clock.speed > 0) {
          setSpeed(0);
        }
      }
    });
  }

  PW.TimeEngine = {
    init: init,
    setSpeed: setSpeed,
    stop: function () { setSpeed(0); }
  };
})(window.PW = window.PW || {});
