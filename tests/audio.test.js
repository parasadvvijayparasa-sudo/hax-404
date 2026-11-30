import test from "node:test";
import assert from "node:assert/strict";
import { playTone } from "../lib/audio.js";

function restoreGlobal(name, descriptor) {
  if (descriptor) Object.defineProperty(globalThis, name, descriptor);
  else Reflect.deleteProperty(globalThis, name);
}

function withBrowser(browser, online, callback) {
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "window", { configurable: true, value: browser });
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { onLine: online },
  });
  try {
    return callback();
  } finally {
    restoreGlobal("window", oldWindow);
    restoreGlobal("navigator", oldNavigator);
  }
}

test("audio is muted by default and safely unavailable during SSR", () => {
  let constructed = false;
  withBrowser({ AudioContext: class { constructor() { constructed = true; } } }, true, () => {
    assert.equal(playTone("success"), false);
  });
  assert.equal(constructed, false);
  assert.equal(playTone("success", false), false);
});

test("audio safely no-ops when offline, unsupported, or given an unknown tone", () => {
  let constructed = false;
  const supported = { AudioContext: class { constructor() { constructed = true; } } };
  assert.equal(withBrowser(supported, false, () => playTone("success", false)), false);
  assert.equal(withBrowser({}, true, () => playTone("success", false)), false);
  assert.equal(withBrowser(supported, true, () => playTone("unknown", false)), false);
  assert.equal(withBrowser(supported, true, () => playTone("constructor", false)), false);
  assert.equal(constructed, false);
});

test("unmuted browser audio schedules a short synthesized chime and closes", () => {
  const calls = [];
  let ended;
  class FakeAudioContext {
    state = "running";
    currentTime = 2;
    destination = {};
    createOscillator() {
      return {
        frequency: { setValueAtTime: (value) => calls.push(["frequency", value]) },
        connect: (node) => calls.push(["oscillator-connect", node]),
        addEventListener: (event, callback) => {
          assert.equal(event, "ended");
          ended = callback;
        },
        start: (time) => calls.push(["start", time]),
        stop: (time) => calls.push(["stop", time]),
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: (value) => calls.push(["gain", value]),
          exponentialRampToValueAtTime: (value, time) => calls.push(["ramp", value, time]),
        },
        connect: (node) => calls.push(["gain-connect", node]),
      };
    }
    close() {
      calls.push(["close"]);
    }
  }

  const played = withBrowser(
    { AudioContext: FakeAudioContext },
    true,
    () => playTone("success", false),
  );
  assert.equal(played, true);
  assert.deepEqual(calls[0], ["frequency", 880]);
  assert.deepEqual(calls.find(([name]) => name === "start"), ["start", 2]);
  assert.deepEqual(calls.find(([name]) => name === "stop"), ["stop", 2.16]);
  ended();
  assert.deepEqual(calls.at(-1), ["close"]);
});

test("audio no-ops when a context is suspended or lacks required Web Audio methods", () => {
  class SuspendedContext {
    state = "suspended";
  }
  class IncompleteContext {
    state = "running";
  }
  assert.equal(withBrowser({ AudioContext: SuspendedContext }, true, () => playTone("hint", false)), false);
  assert.equal(withBrowser({ AudioContext: IncompleteContext }, true, () => playTone("hint", false)), false);

  let partialContext;
  class PartialContext {
    constructor() {
      partialContext = this;
      this.state = "running";
      this.currentTime = 0;
      this.destination = {};
    }
    createOscillator() {
      return { connect() {}, addEventListener() {}, start() {}, stop() {}, frequency: {} };
    }
    createGain() {
      return { connect() {}, gain: {} };
    }
    close() {
      this.closed = true;
    }
  }
  assert.equal(withBrowser({ AudioContext: PartialContext }, true, () => playTone("hint", false)), false);
  assert.equal(partialContext.closed, true);
});
