import assert from "node:assert/strict";
import { test } from "node:test";
import { BatcavernAudio } from "../src/lib/audioManager";

test("stopping Joker laughs cancels both active and pending audio", async () => {
  let resolveDecode: ((buffer: AudioBuffer) => void) | undefined;
  let starts = 0;
  let stops = 0;
  const parameter = () => ({ value: 0 });
  const node = () => ({ connect() {}, disconnect() {} });

  class FakeAudioContext {
    state = "running";
    currentTime = 0;
    destination = {};
    createGain() {
      return { ...node(), gain: parameter() };
    }
    createBiquadFilter() {
      return { ...node(), type: "", frequency: parameter(), Q: parameter() };
    }
    createStereoPanner() {
      return { ...node(), pan: parameter() };
    }
    createDelay() {
      return { ...node(), delayTime: parameter() };
    }
    createBufferSource() {
      return {
        ...node(),
        buffer: null,
        playbackRate: parameter(),
        onended: null,
        start() { starts++; },
        stop() { stops++; },
      };
    }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
    decodeAudioData() {
      return new Promise<AudioBuffer>((resolve) => { resolveDecode = resolve; });
    }
  }

  const originalAudioContext = globalThis.AudioContext;
  const originalFetch = globalThis.fetch;
  Object.assign(globalThis, {
    AudioContext: FakeAudioContext,
    fetch: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) }),
  });
  try {
    BatcavernAudio.spatialLaugh();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.ok(resolveDecode);
    BatcavernAudio.stopLaughs();
    resolveDecode({} as AudioBuffer);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(starts, 0);

    BatcavernAudio.spatialLaugh();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(starts, 1);
    BatcavernAudio.stopLaughs();
    assert.equal(stops, 1);
  } finally {
    BatcavernAudio.stop();
    Object.assign(globalThis, {
      AudioContext: originalAudioContext,
      fetch: originalFetch,
    });
  }
});
