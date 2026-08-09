import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateTreadmillMetrics,
  paceFromSpeed,
  speedFromPace,
} from "../lib/treadmill-calculations.mjs";

test("10 km/h converts to a 6:00 min/km pace", () => {
  const pace = paceFromSpeed(10, "kmh");

  assert.equal(pace.minutesPerKilometer, 6);
  assert.equal(pace.perKilometer, "6:00");
});

test("6 mph converts to about a 10:00 min/mile pace", () => {
  const pace = paceFromSpeed(6, "mph");

  assert.equal(pace.minutesPerMile, 10);
  assert.equal(pace.perMile, "10:00");
});

test("pace inputs convert back to speed in both unit systems", () => {
  assert.equal(speedFromPace(6, "min-km").kilometersPerHour, 10);
  assert.equal(speedFromPace(10, "min-mile").milesPerHour, 6);
});

test("30 minutes at 10 km/h covers 5 kilometers", () => {
  const result = calculateTreadmillMetrics({
    speed: 10,
    speedUnit: "kmh",
    inclinePercent: 0,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
  });

  assert.equal(result.distance.kilometers, 5);
  assert.equal(result.equation, "running");
});

test("equivalent metric and imperial weights produce equivalent calories", () => {
  const metric = calculateTreadmillMetrics({
    speed: 6,
    speedUnit: "mph",
    inclinePercent: 2,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
  });
  const imperial = calculateTreadmillMetrics({
    speed: 6,
    speedUnit: "mph",
    inclinePercent: 2,
    weight: 154.3235835,
    weightUnit: "lb",
    durationMinutes: 30,
  });

  assert.ok(Math.abs(metric.raw.calories - imperial.raw.calories) < 0.000001);
  assert.equal(metric.calories.estimate, imperial.calories.estimate);
});

for (const [label, overrides, message] of [
  ["zero duration", { durationMinutes: 0 }, /Duration must be greater than 0 minutes/],
  ["negative duration", { durationMinutes: -1 }, /Duration must be greater than 0 minutes/],
  ["zero speed", { speed: 0 }, /Speed must be greater than 0/],
  ["negative speed", { speed: -1 }, /Speed must be greater than 0/],
  ["unsupported speed", { speed: 41 }, /Speed must not exceed 40 km\/h/],
  ["zero weight", { weight: 0 }, /Weight must be greater than 0/],
  ["negative weight", { weight: -1 }, /Weight must be greater than 0/],
  ["negative incline", { inclinePercent: -1 }, /Incline must be between 0% and 30%/],
  ["incline above 30", { inclinePercent: 31 }, /Incline must be between 0% and 30%/],
]) {
  test(`${label} is rejected with a readable error`, () => {
    assert.throws(
      () =>
        calculateTreadmillMetrics({
          speed: 10,
          speedUnit: "kmh",
          inclinePercent: 1,
          weight: 70,
          weightUnit: "kg",
          durationMinutes: 30,
          ...overrides,
        }),
      message,
    );
  });
}

