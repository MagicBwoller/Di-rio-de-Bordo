import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/projectData';
import {
  APERTURE_U_MAX,
  APERTURE_U_MIN,
  APERTURE_V_MAX,
  APERTURE_V_MIN,
  FILM_HEIGHT,
  FRAME_HEIGHT,
  FRAME_PITCH,
  FRAME_WIDTH,
  PROJECT_COUNT,
  cosineSimilarity,
  createInitialMachineState,
  evaluateApertureVertex,
  evaluateFilmSurfacePoint,
  evaluateRibbonCrossSection,
  isInsideAperture,
  stepFrameColorMixes,
  stepScrollPhysics,
  transitionStateReducer,
  wrapProjectIndex,
} from './filmMath';

test('wrapProjectIndex loops seamlessly in both positive and negative directions', () => {
  assert.equal(wrapProjectIndex(0), 0);
  assert.equal(wrapProjectIndex(12), 12);
  assert.equal(wrapProjectIndex(13), 0);
  assert.equal(wrapProjectIndex(27), 1);
  assert.equal(wrapProjectIndex(-1), 12);
  assert.equal(wrapProjectIndex(-13), 0);
  assert.equal(wrapProjectIndex(-14), 12);
  assert.equal(PROJECT_COUNT, 13);
});

test('35mm photographic aperture preserves 3:2 landscape aspect ratio', () => {
  const ratio = FRAME_WIDTH / FRAME_HEIGHT;
  assert.ok(Math.abs(ratio - 1.5) < 0.001, `expected 3:2 ratio, got ${ratio}`);
  const aperWidth = (APERTURE_U_MAX - APERTURE_U_MIN) * FRAME_PITCH;
  const aperHeight = (APERTURE_V_MAX - APERTURE_V_MIN) * FILM_HEIGHT;
  assert.ok(Math.abs(aperWidth / aperHeight - 1.5) < 0.001);
});

test('film ribbon remains gently curved at rest and bends more strongly with scroll velocity', () => {
  const restSamples: number[] = [];
  const fastSamples: number[] = [];

  for (let s = -4; s <= 4; s += 0.5) {
    const rest = evaluateRibbonCrossSection(s, 0, 0, 0);
    const fast = evaluateRibbonCrossSection(s, 0, 2.5, 0);
    restSamples.push(Math.abs(rest.center.z));
    fastSamples.push(Math.abs(fast.center.z));

    // Verify orthonormal basis: tangent · up ≈ 0, up · normal ≈ 0, |normal| ≈ 1
    const normLen = Math.hypot(rest.normal.x, rest.normal.y, rest.normal.z);
    assert.ok(Math.abs(normLen - 1) < 1e-4);
    const dotTN =
      rest.tangent.x * rest.normal.x +
      rest.tangent.y * rest.normal.y +
      rest.tangent.z * rest.normal.z;
    assert.ok(Math.abs(dotTN) < 1e-4);
  }

  const maxRestZ = Math.max(...restSamples);
  const maxFastZ = Math.max(...fastSamples);
  assert.ok(maxRestZ > 0.5, 'film should maintain gentle curve at rest');
  assert.ok(maxFastZ > maxRestZ * 1.25, 'fast scroll velocity must amplify wave depth');
});

test('aperture vertex matches continuous film surface point exactly (zero seam for shared transition)', () => {
  const slot = 3;
  const scrollPos = 2.4;
  const velocity = 0.8;
  const time = 1.25;

  const uAper = 0.25;
  const vAper = 0.75;
  const vAperResult = evaluateApertureVertex(slot, uAper, vAper, scrollPos, velocity, time);

  const uSlot = APERTURE_U_MIN + (APERTURE_U_MAX - APERTURE_U_MIN) * uAper;
  const vSlot = APERTURE_V_MIN + (APERTURE_V_MAX - APERTURE_V_MIN) * vAper;
  const s = (slot - scrollPos) * FRAME_PITCH + (uSlot - 0.5) * FRAME_PITCH;
  const surfaceResult = evaluateFilmSurfacePoint(s, vSlot, scrollPos, velocity, time);

  assert.ok(Math.abs(vAperResult.position.x - surfaceResult.position.x) < 1e-6);
  assert.ok(Math.abs(vAperResult.position.y - surfaceResult.position.y) < 1e-6);
  assert.ok(Math.abs(vAperResult.position.z - surfaceResult.position.z) < 1e-6);
});

test('isInsideAperture distinguishes photographic window from sprocket border margins', () => {
  assert.equal(isInsideAperture(0.5, 0.5), true);
  assert.equal(isInsideAperture(0.5, 0.05), false); // bottom sprocket strip
  assert.equal(isInsideAperture(0.5, 0.95), false); // top sprocket strip
  assert.equal(isInsideAperture(0.01, 0.5), false); // black frame divider
});

test('stepScrollPhysics smoothly converges toward target with non-zero inertia', () => {
  let state = { target: 2.0, current: 0, velocity: 0 };
  state = stepScrollPhysics(state, 0.016);
  assert.ok(state.current > 0 && state.current < 2.0);
  assert.ok(state.velocity > 0);

  for (let i = 0; i < 180; i++) {
    state = stepScrollPhysics(state, 0.016);
  }
  assert.ok(Math.abs(state.current - 2.0) < 0.01);
  assert.ok(Math.abs(state.velocity) < 0.02);
});

test('interaction state machine guards against double clicks and preserves project continuity', () => {
  let s = createInitialMachineState();
  assert.equal(s.phase, 'HOME');

  s = transitionStateReducer(s, { type: 'START_OPEN', slot: 2, projectIndex: 2 });
  assert.equal(s.phase, 'OPENING');
  assert.equal(s.selectedSlot, 2);

  // Conflicting START_OPEN while OPENING is ignored
  const blocked = transitionStateReducer(s, { type: 'START_OPEN', slot: 5, projectIndex: 5 });
  assert.equal(blocked.selectedSlot, 2);

  s = transitionStateReducer(s, { type: 'FINISH_OPEN' });
  assert.equal(s.phase, 'PROJECT');

  // Switching to NEXT project advances slot so closing returns to the new frame slot
  s = transitionStateReducer(s, { type: 'SWITCH_PROJECT', projectIndex: 3, slotDelta: 1 });
  assert.equal(s.selectedProjectIndex, 3);
  assert.equal(s.selectedSlot, 3);

  s = transitionStateReducer(s, { type: 'START_CLOSE' });
  assert.equal(s.phase, 'CLOSING');

  s = transitionStateReducer(s, { type: 'FINISH_CLOSE' });
  assert.equal(s.phase, 'HOME');
  assert.equal(s.selectedSlot, null);
});

test('cosineSimilarity computes normalized similarity accurately', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 0, 0], [1, 0, 0]) - 1) < 1e-6);
  assert.ok(Math.abs(cosineSimilarity([1, 0], [0, 1]) - 0) < 1e-6);
  assert.ok(Math.abs(cosineSimilarity([1, 1], [-1, -1]) - -1) < 1e-6);
  assert.equal(cosineSimilarity([], []), 0);
});

test('all 13 numbered frames define exact calibrated matte default and interactive color pairs', () => {
  const expectedPairs: [string, string][] = [
    ['#BC8275', '#D1AD86'],
    ['#8D9F83', '#B3A0B7'],
    ['#8099B2', '#C59480'],
    ['#C7B177', '#8A9F9B'],
    ['#A48CB2', '#CDA6A1'],
    ['#B78A73', '#A1AD84'],
    ['#789E98', '#BD9DAF'],
    ['#C39CA7', '#929FBA'],
    ['#9DA782', '#CBA180'],
    ['#8B94B3', '#C6B38C'],
    ['#BE8D7D', '#9FAABD'],
    ['#AD9F8B', '#B498AA'],
    ['#B5A5C2', '#8DAA9F'],
  ];

  assert.equal(PROJECTS.length, 13);
  PROJECTS.forEach((p, idx) => {
    assert.equal(p.code, String(idx + 1).padStart(2, '0'));
    assert.equal(p.colors.default, expectedPairs[idx][0]);
    assert.equal(p.colors.interactive, expectedPairs[idx][1]);
    assert.notEqual(p.colors.default, p.colors.interactive);
    assert.match(p.colors.default, /^#[0-9A-F]{6}$/i);
    assert.match(p.colors.interactive, /^#[0-9A-F]{6}$/i);
  });
});

test('stepFrameColorMixes smoothly blends hover and scroll-active frames over 350-500ms', () => {
  const mixes = new Float32Array(13);
  // Frame 03 (index 2) is scroll-active; pointer hovers Frame 04 (index 3)
  for (let i = 0; i < 25; i++) {
    stepFrameColorMixes(mixes, 2, 3, null, 0.016); // ~400ms total
  }
  assert.ok(mixes[2] > 0.92, `active frame should reach >92% by 400ms, got ${mixes[2]}`);
  assert.ok(mixes[3] > 0.92, `hovered frame should reach >92% by 400ms, got ${mixes[3]}`);
  assert.equal(mixes[0], 0);

  // Mouse leaves Frame 04 while Frame 03 remains active
  for (let i = 0; i < 30; i++) {
    stepFrameColorMixes(mixes, 2, null, null, 0.016);
  }
  assert.ok(mixes[2] > 0.98, 'active frame stays in interactive color when mouse leaves');
  assert.ok(mixes[3] < 0.05, 'unhovered inactive frame returns smoothly to default color');

  // Scroll advances active frame from Frame 03 (index 2) to Frame 04 (index 3)
  for (let i = 0; i < 30; i++) {
    stepFrameColorMixes(mixes, 3, null, null, 0.016);
  }
  assert.ok(mixes[2] < 0.05, 'previous active frame restores default color on scroll');
  assert.ok(mixes[3] > 0.95, 'new active frame transitions to interactive color on scroll');
});

