/* PLAIR SDK — рекорды и вызовы «побей мой рекорд» для игр в ленте plair.pro.
 *
 *   <script src="https://plair.pro/sdk.js"></script>
 *   ...
 *   PLAIR.score(87);                         // партия закончилась: счёт игрока
 *   PLAIR.score(42.5, { lowerIsBetter: true }); // для игр на время: меньше — лучше
 *
 * Необязательно:
 *   PLAIR.onChallenge(function (c) { ... }); // игрока позвал друг: c.score, c.name
 *
 * При уходе с вкладки SDK автоматически выключает звук, при возвращении
 * восстанавливает его с учётом настроек игры. Вне ленты очки не отправляются.
 * Счёт уходит только в окно ленты; никаких данных игрока SDK не собирает.
 */
/* Shared audio policy: mute hidden pages without restarting the game or
   changing its volume, playback position, pause state or audio settings. */
(function () {
  'use strict';
  if (window.PLAIR_AUDIO_VISIBILITY) return;
  var away = false, hostHidden = false;
  var media = new Set(), mediaState = new WeakMap();
  var contexts = new Set(), contextState = new WeakMap();
  var NativeAudioContext = window.AudioContext;
  var NativeWebkitAudioContext = window.webkitAudioContext;
  var mediaProto = window.HTMLMediaElement && window.HTMLMediaElement.prototype;
  var muted = mediaProto && Object.getOwnPropertyDescriptor(mediaProto, 'muted');
  var nodeProto = window.AudioNode && window.AudioNode.prototype;
  var connect = nodeProto && nodeProto.connect;
  var disconnect = nodeProto && nodeProto.disconnect;

  function hidden() { return away || hostHidden || document.hidden || document.visibilityState === 'hidden'; }
  function applyMedia(el, state) {
    if (!muted || !muted.set) return;
    var target = hidden() || state.muted;
    if (muted.get.call(el) !== target) muted.set.call(el, target);
  }
  function trackMedia(el) {
    if (!muted || !muted.get || !el) return;
    var state = mediaState.get(el);
    if (!state) {
      state = { muted: muted.get.call(el) };
      mediaState.set(el, state);
      el.addEventListener('volumechange', function () {
        if (!hidden()) state.muted = muted.get.call(el);
        applyMedia(el, state);
      });
      el.addEventListener('ended', function () { if (!el.isConnected) media.delete(el); });
    }
    media.add(el);
    applyMedia(el, state);
  }
  // Includes detached new Audio() objects and sounds started in a hidden tab.
  if (mediaProto && muted && muted.configurable && muted.get && muted.set) {
    Object.defineProperty(mediaProto, 'muted', {
      configurable: true, enumerable: muted.enumerable,
      get: muted.get,
      set: function (value) {
        var state = mediaState.get(this);
        if (!state) { trackMedia(this); state = mediaState.get(this); }
        state.muted = !!value;
        muted.set.call(this, hidden() || state.muted);
      }
    });
    var play = mediaProto.play;
    mediaProto.play = function () { trackMedia(this); return play.apply(this, arguments); };
  }
  function wrapConstructor(name, register) {
    var Native = window[name];
    if (!Native || typeof Proxy === 'undefined' || typeof Reflect === 'undefined') return;
    window[name] = new Proxy(Native, {
      construct: function (target, args, NewTarget) {
        var instance = Reflect.construct(target, args, NewTarget);
        register(instance);
        return instance;
      },
      apply: function (target, receiver, args) {
        var instance = Reflect.apply(target, receiver, args);
        register(instance);
        return instance;
      }
    });
  }
  wrapConstructor('Audio', trackMedia);

  function trackContext(ctx) {
    var state = contextState.get(ctx);
    if (state) return state;
    // Offline rendering is an export/computation, not audible tab playback.
    if ((!NativeAudioContext || !(ctx instanceof NativeAudioContext)) &&
        (!NativeWebkitAudioContext || !(ctx instanceof NativeWebkitAudioContext))) return null;
    if (!connect || ctx.state === 'closed') return null;
    try {
      var gain = ctx.createGain();
      gain.channelCount = ctx.destination.channelCount;
      gain.channelCountMode = 'explicit';
      gain.gain.value = hidden() ? 0 : 1;
      connect.call(gain, ctx.destination);
      state = { gain: gain };
      contextState.set(ctx, state);
      contexts.add(ctx);
      ctx.addEventListener('statechange', function () { if (ctx.state === 'closed') contexts.delete(ctx); });
      return state;
    } catch (e) { return null; }
  }
  // Route the final output through a private gain. Game gains, scheduling,
  // suspended contexts and engine-specific mute switches are left intact.
  if (connect && disconnect) {
    nodeProto.connect = function (destination) {
      var args = Array.prototype.slice.call(arguments), state;
      if (this.context && destination === this.context.destination && (state = trackContext(this.context))) {
        args[0] = state.gain;
        connect.apply(this, args);
        return destination;
      }
      return connect.apply(this, args);
    };
    nodeProto.disconnect = function (destination) {
      var args = Array.prototype.slice.call(arguments), state;
      if (this.context && destination === this.context.destination && (state = contextState.get(this.context))) args[0] = state.gain;
      return disconnect.apply(this, args);
    };
  }
  wrapConstructor('AudioContext', trackContext);
  wrapConstructor('webkitAudioContext', trackContext);

  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.matches && root.matches('audio,video')) trackMedia(root);
    root.querySelectorAll('audio,video').forEach(trackMedia);
  }
  function sync() {
    scan(document);
    media.forEach(function (el) { applyMedia(el, mediaState.get(el)); });
    contexts.forEach(function (ctx) {
      var state = contextState.get(ctx);
      if (ctx.state === 'closed') { contexts.delete(ctx); return; }
      state.gain.gain.value = hidden() ? 0 : 1;
    });
  }
  window.PLAIR_AUDIO_VISIBILITY = {
    version: 1,
    setHostVisible: function (visible) { hostHidden = !visible; sync(); }
  };
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('play', function (e) { trackMedia(e.target); }, true);
  window.addEventListener('pagehide', function () { away = true; sync(); });
  window.addEventListener('pageshow', function () { away = false; sync(); });
  if (window.MutationObserver && document.documentElement) {
    new MutationObserver(function (records) {
      records.forEach(function (record) { record.addedNodes.forEach(scan); });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  scan(document);
})();

(function () {
  'use strict';
  if (window.PLAIR && window.PLAIR.version) return;

  var inFeed = false;
  try { inFeed = window.parent && window.parent !== window; } catch (e) { inFeed = false; }

  var challenge = null, waiting = [];

  function send(type, data) {
    if (!inFeed) return;
    var msg = { plair: 1, type: type };
    for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) msg[k] = data[k];
    try { window.parent.postMessage(msg, '*'); } catch (e) { /* лента закрыта — не страшно */ }
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.plair !== 1 || e.source !== window.parent) return;
    if (d.type === 'visibility' && typeof d.visible === 'boolean' &&
        /^https:\/\/(?:www\.)?plair\.pro$/.test(e.origin)) {
      window.PLAIR_AUDIO_VISIBILITY.setHostVisible(d.visible);
      return;
    }
    if (d.type === 'challenge' && d.challenge) {
      challenge = { score: Number(d.challenge.score), name: d.challenge.name || null,
                    lowerIsBetter: !!d.challenge.lowerIsBetter };
      PLAIR.challenge = challenge;
      waiting.splice(0).forEach(function (fn) { try { fn(challenge); } catch (err) {} });
    }
  });

  var PLAIR = window.PLAIR = {
    version: 1,
    inFeed: inFeed,
    challenge: null,
    /* Счёт законченной партии. Лента сама хранит лучший результат игрока. */
    score: function (value, opts) {
      var n = Number(value);
      if (!isFinite(n)) return;
      send('score', { value: n, lower: !!(opts && opts.lowerIsBetter) });
    },
    /* Если игрока позвал друг — вызов придёт сюда (и сразу, если уже пришёл). */
    onChallenge: function (fn) {
      if (typeof fn !== 'function') return;
      if (challenge) { try { fn(challenge); } catch (e) {} } else waiting.push(fn);
    }
  };

  send('hello', { version: 1, audioVisibility: 1 });
})();

