import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  buildEqualPowerCurve,
  CHAPTER_SOUNDTRACK_MAP,
  computeCrossfadeDurationSec,
  computeEqualPowerCrossfade,
  computeResumeTime,
  getNeighborTrackIds,
  getTrackForContext,
  MUSIC_ENVIRONMENTS,
} from './musicConfig';
import {
  clampVolume,
  computeEffectiveAudioGain,
  resolveSessionAudioChoice,
  resolveStoredSoundPreference,
  resolveStoredVolume,
} from './soundEngine';

test('all 8 emotional environments map to real authorized C418 MP3 files present on disk', () => {
  assert.equal(MUSIC_ENVIRONMENTS.length, 8);
  for (const env of MUSIC_ENVIRONMENTS) {
    assert.equal(env.composer, 'C418');
    assert.ok(env.filePath.startsWith('/audio/music/') && env.filePath.endsWith('.mp3'));
    const diskPath = path.join(process.cwd(), 'public', env.filePath.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing real MP3 file on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 1_000_000, `Unexpectedly tiny MP3: ${diskPath}`);
    assert.ok(env.durationSec >= 85, `Expected full-length track for ${env.title}`);
    assert.ok(env.crossfadeSec >= 5 && env.crossfadeSec <= 8);
  }
});

test('HOME and all 13 chapters map to the exact 8 specified emotional environments', () => {
  const expected: Record<string, { title: string; env: string }> = {
    HOME: { title: 'Aria Math', env: 'DESCOBERTA' },
    '01': { title: 'Aria Math', env: 'DESCOBERTA' },
    '02': { title: 'Wet Hands', env: 'MEMÓRIA' },
    '03': { title: 'Haggstrom', env: 'APRENDIZAGEM' },
    '04': { title: 'Haggstrom', env: 'APRENDIZAGEM' },
    '05': { title: 'Biome Fest', env: 'CRIATIVIDADE' },
    '06': { title: 'Biome Fest', env: 'CRIATIVIDADE' },
    '07': { title: 'Living Mice', env: 'CONVÍVIO' },
    '08': { title: 'Taswell', env: 'EXPLORAÇÃO' },
    '09': { title: 'Taswell', env: 'EXPLORAÇÃO' },
    '10': { title: 'Subwoofer Lullaby', env: 'ADAPTAÇÃO' },
    '11': { title: 'Subwoofer Lullaby', env: 'ADAPTAÇÃO' },
    '12': { title: 'Sweden', env: 'REFLEXÃO' },
    '13': { title: 'Sweden', env: 'REFLEXÃO' },
  };

  for (const [ctx, spec] of Object.entries(expected)) {
    assert.ok(CHAPTER_SOUNDTRACK_MAP[ctx], `Missing mapping for ${ctx}`);
    const track = getTrackForContext(ctx);
    assert.equal(track.title, spec.title);
    assert.equal(track.environmentName, spec.env);
  }
});

test('loudness normalization balances Volume Beta (-15..-16 dB) and Volume Alpha (-25..-29 dB) tracks', () => {
  const aria = getTrackForContext('HOME');
  const wetHands = getTrackForContext('02');
  const taswell = getTrackForContext('08');
  const livingMice = getTrackForContext('07');

  assert.ok(aria.gainAdjust < 0.55 && taswell.gainAdjust < 0.55);
  assert.ok(wetHands.gainAdjust > 1.5 && livingMice.gainAdjust > 1.8);
});

test('equal-power curves and crossfade durations preserve constant energy across 5–8s transitions', () => {
  const from = getTrackForContext('HOME');
  const to = getTrackForContext('02');
  const dur = computeCrossfadeDurationSec(from, to);
  assert.ok(dur >= 5.0 && dur <= 8.0);

  const outCurve = buildEqualPowerCurve('out', 1, 64);
  const inCurve = buildEqualPowerCurve('in', 1, 64);
  assert.equal(outCurve.length, 64);
  assert.equal(inCurve.length, 64);
  assert.ok(Math.abs(outCurve[0] - 1) < 1e-5);
  assert.ok(Math.abs(inCurve[0] - 0) < 1e-5);
  assert.ok(Math.abs(outCurve[63]) < 1e-5);
  assert.ok(Math.abs(inCurve[63] - 1) < 1e-5);

  for (let i = 0; i < 64; i++) {
    const energy = outCurve[i] ** 2 + inCurve[i] ** 2;
    assert.ok(Math.abs(energy - 1) < 1e-4, `Non-equal-power energy at sample ${i}: ${energy}`);
  }

  const mid = computeEqualPowerCrossfade(0.5);
  assert.ok(Math.abs(mid.outgoing ** 2 + mid.incoming ** 2 - 1) < 1e-4);
});

test('session resume memory continues smoothly mid-track and resets cleanly near track end', () => {
  assert.equal(computeResumeTime(0, 310), 0);
  assert.equal(computeResumeTime(1.2, 310), 0);
  const mid = computeResumeTime(84.5, 310);
  assert.ok(mid > 83.5 && mid < 84.5);
  assert.equal(computeResumeTime(302, 310), 0);
  assert.equal(getNeighborTrackIds('HOME').length, 2);
});

test('volume, mute/pause preferences, session sound entry choice, and video ducking work deterministically', () => {
  assert.equal(resolveSessionAudioChoice(null), null);
  assert.equal(resolveSessionAudioChoice(undefined), null);
  assert.equal(resolveSessionAudioChoice('sound'), 'sound');
  assert.equal(resolveSessionAudioChoice('muted'), 'muted');
  assert.equal(resolveSessionAudioChoice('unknown'), null);

  assert.equal(resolveStoredSoundPreference('off'), false);
  assert.equal(resolveStoredSoundPreference('on'), true);
  assert.equal(resolveStoredSoundPreference(null), true);

  assert.equal(clampVolume(-0.2), 0);
  assert.equal(clampVolume(1.8), 1);
  assert.equal(resolveStoredVolume('0.55'), 0.55);
  assert.equal(resolveStoredVolume(undefined), 0.72);

  assert.equal(computeEffectiveAudioGain(false, 0.8, false), 0);
  assert.equal(computeEffectiveAudioGain(true, 0.8, false, true), 0);
  const normal = computeEffectiveAudioGain(true, 0.8, false);
  const ducked = computeEffectiveAudioGain(true, 0.8, true);
  assert.equal(normal, 0.8);
  assert.ok(ducked > 0 && ducked < normal * 0.2);
});
