// src/utils/sounds.js
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Web Audio API - Sound effects generator without external files.

let audioCtx = null;
let muted = localStorage.getItem('ml-learn-muted') === 'true';

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function setMuted(val) { muted = val; localStorage.setItem('ml-learn-muted', String(val)); }
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'sine', gain = 0.15) {
  if (muted) return;
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

export function playCorrect() {
  tone(659.25, 0, 0.15); tone(783.99, 0.08, 0.15); tone(1046.5, 0.16, 0.25);
}
export function playIncorrect() {
  tone(220, 0, 0.3, 'sawtooth', 0.08); tone(196, 0.15, 0.35, 'sawtooth', 0.08);
}
export function playStreak() {
  tone(523.25, 0, 0.1); tone(659.25, 0.08, 0.1); tone(783.99, 0.16, 0.1); tone(1046.5, 0.24, 0.2);
}
export function playComplete() {
  tone(523.25, 0, 0.15); tone(659.25, 0.12, 0.15); tone(783.99, 0.24, 0.15); tone(1046.5, 0.36, 0.4);
}