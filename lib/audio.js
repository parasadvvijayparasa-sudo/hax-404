const TONES = Object.freeze({ success: 880, error: 220, hint: 440 });

function isBrowserOnline() {
  return typeof globalThis.navigator === "undefined" || globalThis.navigator.onLine !== false;
}

function getAudioContextClass(browser) {
  const AudioContextClass = browser.AudioContext || browser.webkitAudioContext;
  return typeof AudioContextClass === "function" ? AudioContextClass : null;
}

function canPlay(context) {
  return (
    context.state === "running" &&
    hasMethods(context, ["createOscillator", "createGain"]) &&
    Number.isFinite(context.currentTime) &&
    Boolean(context.destination)
  );
}

function hasMethods(target, names) {
  return Boolean(target) && names.every((name) => typeof target[name] === "function");
}

function canSchedule(oscillator, gain) {
  return Boolean(
    hasMethods(oscillator, ["connect", "addEventListener", "start", "stop"]) &&
      hasMethods(oscillator.frequency, ["setValueAtTime"]) &&
      hasMethods(gain, ["connect"]) &&
      hasMethods(gain.gain, ["setValueAtTime", "exponentialRampToValueAtTime"]),
  );
}

function closeContext(context) {
  if (typeof context.close === "function") context.close();
}

/**
 * Plays a short synthesized chime when browser audio is available and unmuted.
 * @param {"success" | "error" | "hint"} type Chime style.
 * @param {boolean} [muted=true] Whether audio is muted.
 * @returns {boolean} True if playback was scheduled; otherwise false.
 */
export function playTone(type, muted = true) {
  if (muted || typeof globalThis.window === "undefined" || !isBrowserOnline()) return false;
  const frequency = Object.hasOwn(TONES, type) ? TONES[type] : null;
  if (frequency === null) return false;
  const browser = globalThis.window;
  const AudioContextClass = getAudioContextClass(browser);
  if (!AudioContextClass) return false;

  const context = new AudioContextClass();
  if (!canPlay(context)) {
    closeContext(context);
    return false;
  }
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  if (!canSchedule(oscillator, gain)) {
    closeContext(context);
    return false;
  }
  const startTime = context.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.addEventListener("ended", () => {
    closeContext(context);
  }, { once: true });
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.16);
  return true;
}
