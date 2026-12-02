import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateTreadmillMetrics,
  estimateTreadmillSteps,
  paceFromSpeed,
  parsePaceMinutes,
  speedFromPace,
  STEP_LENGTH_FACTORS,
  STEP_LIMITS,
  TREADMILL_LIMITS,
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

test("the advertised 0.06 mph pace boundary converts back to speed", () => {
  const speed = speedFromPace("1000:00", "min-mile");

  assert.equal(speed.milesPerHour, 0.06);
  assert.ok(Number.isFinite(speed.kilometersPerHour));
});

test("M:SS pace inputs convert to speed in either unit system", () => {
  assert.equal(parsePaceMinutes("6:30"), 6.5);
  assert.equal(speedFromPace("6:30", "min-km").kilometersPerHour, 9.230769);
  assert.equal(speedFromPace("10:00", "min-mile").milesPerHour, 6);
});

test("decimal pace remains supported as a clearly separate format", () => {
  assert.equal(parsePaceMinutes("6.5"), 6.5);
  assert.equal(
    speedFromPace("6.5", "min-km").kilometersPerHour,
    speedFromPace("6:30", "min-km").kilometersPerHour,
  );
});

for (const [pace, message] of [
  ["6:60", /seconds must be between 00 and 59/i],
  ["6:5", /M:SS/],
  ["six thirty", /M:SS/],
  ["", /M:SS/],
]) {
  test(`invalid pace ${JSON.stringify(pace)} is rejected`, () => {
    assert.throws(() => speedFromPace(pace, "min-km"), message);
  });
}

test("unsupported pace units are rejected after parsing", () => {
  assert.throws(() => speedFromPace("6:30", "minutes"), /min-km or min-mile/);
});

test("30 minutes at 10 km/h covers 5 kilometers", () => {
  const result = calculateTreadmillMetrics({
    speed: 10,
    speedUnit: "kmh",
    inclinePercent: 0,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "running",
  });

  assert.equal(result.distance.kilometers, 5);
  assert.equal(result.equation, "running");
});

test("walking incline uses the published equation coefficients", () => {
  const result = calculateTreadmillMetrics({
    speed: 6,
    speedUnit: "kmh",
    inclinePercent: 5,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "walking",
  });

  assert.equal(result.raw.vo2MlKgMinute, 22.5);
  assert.equal(result.raw.calories, 236.25);
  assert.equal(result.calories.estimate, 236);
});

test("running incline uses the published equation coefficients", () => {
  const result = calculateTreadmillMetrics({
    speed: 12,
    speedUnit: "kmh",
    inclinePercent: 3,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "running",
  });

  assert.equal(result.raw.vo2MlKgMinute, 48.9);
  assert.equal(result.raw.calories, 513.45);
  assert.equal(result.calories.estimate, 513);
});

test("equivalent metric and imperial weights produce equivalent calories", () => {
  const metric = calculateTreadmillMetrics({
    speed: 6,
    speedUnit: "mph",
    inclinePercent: 2,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "running",
  });
  const imperial = calculateTreadmillMetrics({
    speed: 6,
    speedUnit: "mph",
    inclinePercent: 2,
    weight: 154.3235835,
    weightUnit: "lb",
    durationMinutes: 30,
    activityType: "running",
  });

  assert.ok(Math.abs(metric.raw.calories - imperial.raw.calories) < 0.000001);
  assert.equal(metric.calories.estimate, imperial.calories.estimate);
});

for (const activityType of ["walking", "running"]) {
  test(`${activityType} calculation stays on its selected equation across boundary speeds`, () => {
    const results = [5.9, 6, 7.99, 8, 8.01].map((speed) =>
      calculateTreadmillMetrics({
        speed,
        speedUnit: "kmh",
        inclinePercent: 0,
        weight: 70,
        weightUnit: "kg",
        durationMinutes: 30,
        activityType,
      }),
    );

    for (const result of results) {
      assert.equal(result.equation, activityType);
    }

    for (let index = 1; index < results.length; index += 1) {
      assert.ok(results[index].raw.vo2MlKgMinute > results[index - 1].raw.vo2MlKgMinute);
    }

    assert.ok(
      Math.abs(results[3].raw.vo2MlKgMinute - results[2].raw.vo2MlKgMinute) < 0.1,
      "the selected formula must not jump at 8 km/h",
    );
  });
}

test("activity equation range guidance is a warning, not an error", () => {
  const walkingWithinRange = calculateTreadmillMetrics({
    speed: 6,
    speedUnit: "kmh",
    inclinePercent: 0,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "walking",
  });
  const walkingOutsideRange = calculateTreadmillMetrics({
    speed: 6.01,
    speedUnit: "kmh",
    inclinePercent: 0,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "walking",
  });
  const runningOutsideRange = calculateTreadmillMetrics({
    speed: 7.99,
    speedUnit: "kmh",
    inclinePercent: 0,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "running",
  });
  const runningWithinRange = calculateTreadmillMetrics({
    speed: 8,
    speedUnit: "kmh",
    inclinePercent: 0,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
    activityType: "running",
  });

  assert.deepEqual(walkingWithinRange.warnings, []);
  assert.match(walkingOutsideRange.warnings[0], /walking equation.*up to 6 km\/h/i);
  assert.match(runningOutsideRange.warnings[0], /running equation.*at or above 8 km\/h/i);
  assert.deepEqual(runningWithinRange.warnings, []);
});

test("rounded imperial labels remain approximate to exact metric thresholds", () => {
  const calculateAt = (speed, activityType) =>
    calculateTreadmillMetrics({
      speed,
      speedUnit: "mph",
      inclinePercent: 0,
      weight: 154,
      weightUnit: "lb",
      durationMinutes: 30,
      activityType,
    });

  const walkingExactThreshold = calculateAt(6 / 1.609344, "walking");
  const walkingRoundedLabel = calculateAt(3.73, "walking");
  const runningExactThreshold = calculateAt(8 / 1.609344, "running");
  const runningRoundedLabel = calculateAt(4.97, "running");

  assert.deepEqual(walkingExactThreshold.warnings, []);
  assert.match(walkingRoundedLabel.warnings[0], /approximately 3\.73 mph/i);
  assert.deepEqual(runningExactThreshold.warnings, []);
  assert.match(runningRoundedLabel.warnings[0], /approximately 4\.97 mph/i);
});

test("activity type is required and validated", () => {
  const baseInput = {
    speed: 8,
    speedUnit: "kmh",
    inclinePercent: 1,
    weight: 70,
    weightUnit: "kg",
    durationMinutes: 30,
  };

  assert.throws(() => calculateTreadmillMetrics(baseInput), /Activity type must be walking or running/);
  assert.throws(
    () => calculateTreadmillMetrics({ ...baseInput, activityType: "jogging" }),
    /Activity type must be walking or running/,
  );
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
  ["speed below supported range", { speed: Number.MIN_VALUE }, /Speed must be between 0\.1 and 40 km\/h/],
  ["weight above supported range", { weight: 1e308 }, /Weight must be between 20 and 500 kg/],
  ["duration above supported range", { durationMinutes: 1e308 }, /Duration must be between 0\.1 and 1440 minutes/],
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
          activityType: "running",
          ...overrides,
        }),
      message,
    );
  });
}

test("supported boundary values in both unit systems always return finite results", () => {
  const scenarios = [
    {
      speed: 0.1,
      speedUnit: "kmh",
      inclinePercent: 0,
      weight: 20,
      weightUnit: "kg",
      durationMinutes: 0.1,
    },
    {
      speed: 40,
      speedUnit: "kmh",
      inclinePercent: 30,
      weight: 500,
      weightUnit: "kg",
      durationMinutes: 1440,
    },
    {
      speed: 0.06,
      speedUnit: "mph",
      inclinePercent: 0,
      weight: 44,
      weightUnit: "lb",
      durationMinutes: 0.1,
    },
    {
      speed: 24.85,
      speedUnit: "mph",
      inclinePercent: 30,
      weight: 1102,
      weightUnit: "lb",
      durationMinutes: 1440,
    },
  ];

  for (const input of scenarios) {
    const result = calculateTreadmillMetrics({
      ...input,
      activityType: "walking",
    });

    for (const value of [
      ...Object.values(result.speed),
      ...Object.values(result.distance),
      ...Object.values(result.oxygen),
      ...Object.values(result.calories),
      ...Object.values(result.raw),
    ]) {
      assert.ok(Number.isFinite(value), `expected a finite result, received ${value}`);
    }
    assert.doesNotMatch(result.pace.perKilometer, /Infinity|NaN/);
    assert.doesNotMatch(result.pace.perMile, /Infinity|NaN/);
  }
});

test("operational limits publish the incline range", () => {
  assert.deepEqual(TREADMILL_LIMITS.inclinePercent, { min: 0, max: 30 });
});

test("documents the step-length factors used for the estimate", () => {
  assert.equal(STEP_LENGTH_FACTORS.walking, 0.413);
  assert.ok(STEP_LENGTH_FACTORS.running > STEP_LENGTH_FACTORS.walking);
});

test("walking steps use height x 0.413 for step length (3 mph, 16 min, 170 cm)", () => {
  const result = estimateTreadmillSteps({
    speed: 3,
    speedUnit: "mph",
    durationMinutes: 16,
    activityType: "walking",
    height: 170,
    lengthUnit: "cm",
  });

  assert.equal(result.stepLength.centimeters, 70.2);
  assert.equal(result.stepLength.source, "height");
  assert.equal(result.stepLength.factor, 0.413);
  assert.equal(result.distance.miles, 0.8);
  assert.equal(result.distance.kilometers, 1.29);
  // 0.8 mi = 1287.475 m; 1287.475 / 0.7021 m = 1833.8 steps
  assert.equal(result.steps, 1834);
  assert.equal(result.stepsPerMinute, 115);
});

test("running uses the larger step-length factor, so fewer steps at the same belt speed", () => {
  const walk = estimateTreadmillSteps({ speed: 5, speedUnit: "mph", durationMinutes: 10, activityType: "walking", height: 170 });
  const run = estimateTreadmillSteps({ speed: 5, speedUnit: "mph", durationMinutes: 10, activityType: "running", height: 170 });

  assert.ok(run.stepLength.centimeters > walk.stepLength.centimeters);
  assert.ok(run.steps < walk.steps);
  assert.equal(run.stepLength.factor, STEP_LENGTH_FACTORS.running);
});

test("mph and km/h inputs agree, and inches and centimeters agree", () => {
  const mph = estimateTreadmillSteps({ speed: 3, speedUnit: "mph", durationMinutes: 20, activityType: "walking", height: 170, lengthUnit: "cm" });
  const kmh = estimateTreadmillSteps({ speed: 3 * 1.609344, speedUnit: "kmh", durationMinutes: 20, activityType: "walking", height: 170, lengthUnit: "cm" });
  const inches = estimateTreadmillSteps({ speed: 3, speedUnit: "mph", durationMinutes: 20, activityType: "walking", height: 170 / 2.54, lengthUnit: "in" });

  assert.equal(kmh.steps, mph.steps);
  assert.equal(inches.steps, mph.steps);
});

test("a known step length overrides height", () => {
  const result = estimateTreadmillSteps({
    speed: 6,
    speedUnit: "kmh",
    durationMinutes: 30,
    activityType: "walking",
    height: 150,
    stepLength: 75,
    lengthUnit: "cm",
  });

  assert.equal(result.stepLength.source, "override");
  assert.equal(result.stepLength.factor, null);
  assert.equal(result.stepLength.centimeters, 75);
  assert.equal(result.steps, 4000); // 3000 m / 0.75 m
  assert.equal(result.stepsPerMinute, 133);
});

test("steps scale linearly with time", () => {
  const base = { speed: 2, speedUnit: "mph", activityType: "walking", height: 170 };
  const ten = estimateTreadmillSteps({ ...base, durationMinutes: 10 }).raw.steps;
  const sixty = estimateTreadmillSteps({ ...base, durationMinutes: 60 }).raw.steps;

  assert.ok(Math.abs(sixty - ten * 6) < 1e-9);
});

test("step estimates reject invalid inputs with readable errors", () => {
  const valid = { speed: 3, speedUnit: "mph", durationMinutes: 10, activityType: "walking", height: 170 };

  assert.throws(() => estimateTreadmillSteps({ ...valid, speed: 0 }), /Speed/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, durationMinutes: 0 }), /Duration/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, durationMinutes: 2000 }), /between 0.1 and 1440/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, activityType: "cycling" }), /walking or running/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, height: undefined }), /Height/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, height: NaN }), /Height/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, height: STEP_LIMITS.height.cm.max + 1 }), /Height must be between/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, stepLength: 5 }), /Step length must be between/);
  assert.throws(() => estimateTreadmillSteps({ ...valid, lengthUnit: "ft" }), /cm or in/);
});
