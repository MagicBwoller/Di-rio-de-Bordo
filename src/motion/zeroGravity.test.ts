import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ZERO_GRAVITY_BOUNDS,
  createZeroGravityTrajectory,
  formatZeroGravityTransform,
  sampleZeroGravityPose,
  stepPointerInertia,
} from './zeroGravity';

test('zero-gravity trajectories stay strictly inside defined desktop bounds (±18px Y, ±8px X, ±20px Z, ±3° X/Y, ±1.5° Z) across 120 seconds', () => {
  assert.equal(ZERO_GRAVITY_BOUNDS.maxY, 18);
  assert.equal(ZERO_GRAVITY_BOUNDS.maxX, 8);
  assert.equal(ZERO_GRAVITY_BOUNDS.maxZ, 20);
  assert.equal(ZERO_GRAVITY_BOUNDS.maxRotateX, 3.0);
  assert.equal(ZERO_GRAVITY_BOUNDS.maxRotateY, 3.0);
  assert.equal(ZERO_GRAVITY_BOUNDS.maxRotateZ, 1.5);

  const traj = createZeroGravityTrajectory('ch02-daily-colleagues');
  let sawNonZeroZ = false;

  for (let t = 0; t <= 120; t += 0.25) {
    const pose = sampleZeroGravityPose(traj, t, {
      amplitudeScale: 1,
      pointer: { x: 1, y: -1, presence: 1 },
    });

    if (Math.abs(pose.z) > 1.5) sawNonZeroZ = true;

    assert.ok(
      pose.y >= -ZERO_GRAVITY_BOUNDS.maxY && pose.y <= ZERO_GRAVITY_BOUNDS.maxY,
      `Y out of bounds: ${pose.y}`,
    );
    assert.ok(
      pose.x >= -ZERO_GRAVITY_BOUNDS.maxX && pose.x <= ZERO_GRAVITY_BOUNDS.maxX,
      `X out of bounds: ${pose.x}`,
    );
    assert.ok(
      pose.z >= -ZERO_GRAVITY_BOUNDS.maxZ && pose.z <= ZERO_GRAVITY_BOUNDS.maxZ,
      `Z out of bounds: ${pose.z}`,
    );
    assert.ok(
      pose.rotateZ >= -ZERO_GRAVITY_BOUNDS.maxRotateZ &&
        pose.rotateZ <= ZERO_GRAVITY_BOUNDS.maxRotateZ,
      `rotateZ out of bounds: ${pose.rotateZ}`,
    );
    assert.ok(
      pose.rotateX >= -ZERO_GRAVITY_BOUNDS.maxRotateX &&
        pose.rotateX <= ZERO_GRAVITY_BOUNDS.maxRotateX,
      `rotateX out of bounds: ${pose.rotateX}`,
    );
    assert.ok(
      pose.rotateY >= -ZERO_GRAVITY_BOUNDS.maxRotateY &&
        pose.rotateY <= ZERO_GRAVITY_BOUNDS.maxRotateY,
      `rotateY out of bounds: ${pose.rotateY}`,
    );
    assert.ok(
      pose.scale >= ZERO_GRAVITY_BOUNDS.minScale && pose.scale <= ZERO_GRAVITY_BOUNDS.maxScale,
      `scale out of bounds: ${pose.scale}`,
    );
  }

  assert.ok(sawNonZeroZ, 'Z depth must actively oscillate for true 3D suspension');
});

test('distinct seeds produce non-synchronized independent trajectories with cycle periods in 14–28s', () => {
  const tA = createZeroGravityTrajectory('photo-left');
  const tB = createZeroGravityTrajectory('video-right');

  for (const axis of [tA.y, tA.x, tA.rotZ, tA.rotX, tA.rotY, tA.depth]) {
    assert.ok(axis.p1 >= 14 && axis.p1 <= 28);
    assert.ok(axis.p2 >= 14 && axis.p2 <= 28);
    assert.ok(axis.p3 >= 14 && axis.p3 <= 28);
  }

  const pA = sampleZeroGravityPose(tA, 7.5);
  const pB = sampleZeroGravityPose(tB, 7.5);
  assert.notEqual(pA.y.toFixed(3), pB.y.toFixed(3));
  assert.notEqual(pA.z.toFixed(3), pB.z.toFixed(3));
  assert.notEqual(pA.rotateZ.toFixed(3), pB.rotateZ.toFixed(3));
});

test('mobile amplitudeScale reduces displacement proportionally while preserving smoothness', () => {
  const traj = createZeroGravityTrajectory('ch07-group-wide');
  const desktop = sampleZeroGravityPose(traj, 5.2, { amplitudeScale: 1 });
  const mobile = sampleZeroGravityPose(traj, 5.2, { amplitudeScale: 0.5 });

  assert.ok(Math.abs(mobile.y) <= ZERO_GRAVITY_BOUNDS.maxY * 0.5 + 0.001);
  assert.ok(Math.abs(mobile.x) <= ZERO_GRAVITY_BOUNDS.maxX * 0.5 + 0.001);
  assert.ok(Math.abs(mobile.z) <= ZERO_GRAVITY_BOUNDS.maxZ * 0.5 + 0.001);
  assert.ok(Math.abs(mobile.y) <= Math.abs(desktop.y) + 0.001);
});

test('pointer inertia approaches target smoothly and releases gently back to zero', () => {
  let state = { x: 0, y: 0, presence: 0 };
  for (let i = 0; i < 30; i++) {
    state = stepPointerInertia(state, { x: 0.8, y: -0.6, presence: 1 }, 0.016);
  }
  assert.ok(state.presence > 0.55 && state.presence < 0.95);
  assert.ok(state.x > 0.4 && state.y < -0.3);

  const afterEnter = state.presence;
  for (let i = 0; i < 40; i++) {
    state = stepPointerInertia(state, { x: 0, y: 0, presence: 0 }, 0.016);
  }
  assert.ok(state.presence < afterEnter && state.presence > 0.15);

  const tf = formatZeroGravityTransform(sampleZeroGravityPose(createZeroGravityTrajectory('x'), 3));
  assert.ok(tf.includes('translate3d(') && tf.includes('rotateX(') && tf.includes('scale3d('));
  assert.ok(!tf.includes(', 0px)'), 'translate3d must emit live non-zero Z depth');
});
