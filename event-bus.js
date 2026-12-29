/* =========================================================
   نظام الأحداث المركزي (EventBus)
   يمنع تشابك الملفات ويضمن قابلية التوسع حتى الدفعة 30
   ========================================================= */
(function (PW) {
  'use strict';

  var listeners = Object.create(null);

  function on(eventName, handler) {
    if (!eventName || typeof handler !== 'function') return function () {};
    if (!listeners[eventName]) {
      listeners[eventName] = [];
    }
    listeners[eventName].push(handler);
    return function unsubscribe() {
      off(eventName, handler);
    };
  }

  function once(eventName, handler) {
    var unsub = on(eventName, function wrapper(payload) {
      unsub();
      handler(payload);
    });
    return unsub;
  }

  function off(eventName, handler) {
    var list = listeners[eventName];
    if (!list) return;
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i] === handler) {
        list.splice(i, 1);
      }
    }
  }

  function emit(eventName, payload) {
    var list = listeners[eventName];
    if (!list || list.length === 0) return;
    var snapshot = list.slice();
    for (var i = 0; i < snapshot.length; i++) {
      try {
        snapshot[i](payload);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('[PW.EventBus] Error in listener for ' + eventName + ':', err);
        }
      }
    }
  }

  PW.EventBus = {
    on: on,
    once: once,
    off: off,
    emit: emit
  };
})(window.PW = window.PW || {});
