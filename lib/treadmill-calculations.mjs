const KILOMETERS_PER_MILE = 1.609344;
const KILOGRAMS_PER_POUND = 0.45359237;

export const TREADMILL_LIMITS = Object.freeze({
  speed: Object.freeze({
    kmh: Object.freeze({ min: 0.1, max: 40 }),
    mph: Object.freeze({ min: 0.06, max: 24.85 }),
  }),
  weight: Object.freeze({
    kg: Object.freeze({ min: 20, max: 500 }),
    lb: Object.freeze({ min: 44, max: 1102 }),
  }),
  inclinePercent: Object.freeze({ min: 0, max: 30 }),
  durationMinutes: Object.freeze({ min: 0.1, max: 1440 }),
});

function assertFiniteNumber(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a number.`);
  }
}

function assertPositive(value, name, suffix = "") {
  assertFiniteNumber(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be greater than 0${suffix}.`);
  }
}

function assertFiniteResult(value, name) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} could not be calculated from these inputs.`);
  }
}

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatPace(minutes) {
  assertFiniteResult(minutes, "Pace");
  const totalSeconds = Math.round(minutes * 60);
  const wholeMinutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${wholeMinutes}:${String(seconds).padStart(2, "0")}`;
}

function normalizeSpeed(speed, unit) {
  assertPositive(speed, "Speed");
  if (unit !== "kmh" && unit !== "mph") {
    throw new RangeError("Speed unit must be kmh or mph.");
  }

  const limits = TREADMILL_LIMITS.speed[unit];
  if (speed < limits.min) {
    throw new RangeError(
      unit === "kmh"
        ? "Speed must be between 0.1 and 40 km/h."
        : "Speed must be between 0.06 and 24.85 mph.",
    );
  }
  if (speed > limits.max) {
    throw new RangeError(
      unit === "kmh"
        ? "Speed must not exceed 40 km/h (24.85 mph)."
        : "Speed must not exceed 24.85 mph (40 km/h).",
    );
  }

  const kilometersPerHour = unit === "mph" ? speed * KILOMETERS_PER_MILE : speed;
  const milesPerHour = kilometersPerHour / KILOMETERS_PER_MILE;
  assertFiniteResult(kilometersPerHour, "Metric speed");
  assertFiniteResult(milesPerHour, "Imperial speed");

  return {
    kilometersPerHour,
    milesPerHour,
  };
}

function paceFromNormalizedSpeed(normalized) {
  const minutesPerKilometer = 60 / normalized.kilometersPerHour;
  const minutesPerMile = 60 / normalized.milesPerHour;
  assertFiniteResult(minutesPerKilometer, "Pace per kilometer");
  assertFiniteResult(minutesPerMile, "Pace per mile");

  return {
    minutesPerKilometer: round(minutesPerKilometer, 6),
    minutesPerMile: round(minutesPerMile, 6),
    perKilometer: formatPace(minutesPerKilometer),
    perMile: formatPace(minutesPerMile),
    raw: { minutesPerKilometer, minutesPerMile },
  };
}

export function paceFromSpeed(speed, unit = "kmh") {
  return paceFromNormalizedSpeed(normalizeSpeed(speed, unit));
}

export function parsePaceMinutes(pace) {
  if (typeof pace === "number") {
    assertPositive(pace, "Pace");
    return pace;
  }

  if (typeof pace !== "string") {
    throw new RangeError(
      "Pace must use M:SS (for example 6:30) or decimal minutes (for example 6.5).",
    );
  }

  const trimmed = pace.trim();
  const clockMatch = /^(\d+):(\d{2})$/.exec(trimmed);
  if (clockMatch) {
    const minutes = Number(clockMatch[1]);
    const seconds = Number(clockMatch[2]);
    if (seconds >= 60) {
      throw new RangeError("Pace seconds must be between 00 and 59.");
    }

    const parsed = minutes + seconds / 60;
    assertPositive(parsed, "Pace");
    return parsed;
  }

  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const parsed = Number(trimmed);
    assertPositive(parsed, "Pace");
    return parsed;
  }

  throw new RangeError(
    "Pace must use M:SS (for example 6:30) or decimal minutes (for example 6.5).",
  );
}

export function speedFromPace(pace, unit = "min-km") {
  const paceMinutes = parsePaceMinutes(pace);
  assertPositive(paceMinutes, "Pace");
  if (unit !== "min-km" && unit !== "min-mile") {
    throw new RangeError("Pace unit must be min-km or min-mile.");
  }

  const speedUnit = unit === "min-mile" ? "mph" : "kmh";
  const normalized = normalizeSpeed(60 / paceMinutes, speedUnit);

  return {
    kilometersPerHour: round(normalized.kilometersPerHour, 6),
    milesPerHour: round(normalized.milesPerHour, 6),
    raw: normalized,
  };
}

export function calculateTreadmillMetrics({
  speed,
  speedUnit = "kmh",
  inclinePercent,
  weight,
  weightUnit = "kg",
  durationMinutes,
  activityType,
}) {
  const normalizedSpeed = normalizeSpeed(speed, speedUnit);
  assertPositive(weight, "Weight");
  assertPositive(durationMinutes, "Duration", " minutes");
  assertFiniteNumber(inclinePercent, "Incline");

  const inclineLimits = TREADMILL_LIMITS.inclinePercent;
  if (inclinePercent < inclineLimits.min || inclinePercent > inclineLimits.max) {
    throw new RangeError(
      `Incline must be between ${inclineLimits.min}% and ${inclineLimits.max}%.`,
    );
  }
  if (weightUnit !== "kg" && weightUnit !== "lb") {
    throw new RangeError("Weight unit must be kg or lb.");
  }
  if (activityType !== "walking" && activityType !== "running") {
    throw new RangeError("Activity type must be walking or running.");
  }

  const weightLimits = TREADMILL_LIMITS.weight[weightUnit];
  if (weight < weightLimits.min || weight > weightLimits.max) {
    throw new RangeError(
      weightUnit === "kg"
        ? "Weight must be between 20 and 500 kg."
        : "Weight must be between 44 and 1102 lb.",
    );
  }
  const durationLimits = TREADMILL_LIMITS.durationMinutes;
  if (durationMinutes < durationLimits.min || durationMinutes > durationLimits.max) {
    throw new RangeError("Duration must be between 0.1 and 1440 minutes.");
  }

  const weightKg = weightUnit === "lb" ? weight * KILOGRAMS_PER_POUND : weight;
  const speedMetersPerMinute = (normalizedSpeed.kilometersPerHour * 1000) / 60;
  const grade = inclinePercent / 100;
  const equation = activityType;
  const vo2MlKgMinute =
    equation === "walking"
      ? 0.1 * speedMetersPerMinute + 1.8 * speedMetersPerMinute * grade + 3.5
      : 0.2 * speedMetersPerMinute + 0.9 * speedMetersPerMinute * grade + 3.5;
  const calories = (vo2MlKgMinute * weightKg * 5 * durationMinutes) / 1000;
  const distanceKilometers = normalizedSpeed.kilometersPerHour * (durationMinutes / 60);
  const distanceMiles = distanceKilometers / KILOMETERS_PER_MILE;

  for (const [name, value] of [
    ["Weight", weightKg],
    ["Speed", speedMetersPerMinute],
    ["Oxygen estimate", vo2MlKgMinute],
    ["Calorie estimate", calories],
    ["Distance in kilometers", distanceKilometers],
    ["Distance in miles", distanceMiles],
  ]) {
    assertFiniteResult(value, name);
  }

  const pace = paceFromNormalizedSpeed(normalizedSpeed);
  const warnings = [];

  if (activityType === "walking" && normalizedSpeed.kilometersPerHour > 6) {
    warnings.push(
      "The ACSM walking equation is intended for speeds up to 6 km/h (approximately 3.73 mph).",
    );
  }
  if (activityType === "running" && normalizedSpeed.kilometersPerHour < 8) {
    warnings.push(
      "The ACSM running equation is intended for speeds at or above 8 km/h (approximately 4.97 mph).",
    );
  }

  return {
    speed: {
      kilometersPerHour: round(normalizedSpeed.kilometersPerHour, 2),
      milesPerHour: round(normalizedSpeed.milesPerHour, 2),
    },
    pace: {
      perKilometer: pace.perKilometer,
      perMile: pace.perMile,
    },
    distance: {
      kilometers: round(distanceKilometers, 2),
      miles: round(distanceMiles, 2),
    },
    oxygen: {
      vo2MlKgMinute: round(vo2MlKgMinute, 1),
    },
    calories: {
      estimate: Math.round(calories),
      low: Math.round(calories * 0.9),
      high: Math.round(calories * 1.1),
    },
    equation,
    warnings,
    raw: {
      speedKilometersPerHour: normalizedSpeed.kilometersPerHour,
      speedMilesPerHour: normalizedSpeed.milesPerHour,
      weightKilograms: weightKg,
      distanceKilometers,
      distanceMiles,
      vo2MlKgMinute,
      calories,
    },
  };
}

// ---------------------------------------------------------------------------
// Step estimates
//
// These are rule-of-thumb estimates, not measurements:
//   distance    = belt speed x time
//   step length = height x factor (unless the user supplies their own)
//   steps       = distance / step length
//
// Walking factor 0.413 is the commonly quoted "height x 0.413" pedometer rule
// of thumb. The running factor is a simple planning approximation chosen for
// this site (it is NOT a published constant): it yields roughly 140-175 steps
// per minute for a 170 cm person at 5-6 mph. Real step length grows with speed
// and varies by person, so measured step length is always more accurate.
// ---------------------------------------------------------------------------
const CENTIMETERS_PER_INCH = 2.54;

export const STEP_LENGTH_FACTORS = Object.freeze({
  walking: 0.413,
  running: 0.55,
});

export const STEP_LIMITS = Object.freeze({
  height: Object.freeze({
    cm: Object.freeze({ min: 100, max: 250 }),
    in: Object.freeze({ min: 39, max: 98 }),
  }),
  stepLength: Object.freeze({
    cm: Object.freeze({ min: 20, max: 250 }),
    in: Object.freeze({ min: 8, max: 98 }),
  }),
});

function lengthToCentimeters(value, unit) {
  return unit === "in" ? value * CENTIMETERS_PER_INCH : value;
}

function assertWithinLimits(value, limits, unit, name) {
  if (value < limits[unit].min || value > limits[unit].max) {
    throw new RangeError(
      `${name} must be between ${limits[unit].min} and ${limits[unit].max} ${unit}.`,
    );
  }
}

export function estimateTreadmillSteps({
  speed,
  speedUnit = "mph",
  durationMinutes,
  activityType,
  height,
  stepLength,
  lengthUnit = "cm",
}) {
  const normalizedSpeed = normalizeSpeed(speed, speedUnit);
  assertPositive(durationMinutes, "Duration", " minutes");
  const durationLimits = TREADMILL_LIMITS.durationMinutes;
  if (durationMinutes < durationLimits.min || durationMinutes > durationLimits.max) {
    throw new RangeError("Duration must be between 0.1 and 1440 minutes.");
  }
  if (activityType !== "walking" && activityType !== "running") {
    throw new RangeError("Activity type must be walking or running.");
  }

  if (lengthUnit !== "cm" && lengthUnit !== "in") {
    throw new RangeError("Length unit must be cm or in.");
  }
  const hasOverride = stepLength !== undefined && stepLength !== null;
  let stepLengthCentimeters;
  let source;
  if (hasOverride) {
    assertPositive(stepLength, "Step length");
    assertWithinLimits(stepLength, STEP_LIMITS.stepLength, lengthUnit, "Step length");
    stepLengthCentimeters = lengthToCentimeters(stepLength, lengthUnit);
    source = "override";
  } else {
    assertPositive(height, "Height");
    assertWithinLimits(height, STEP_LIMITS.height, lengthUnit, "Height");
    stepLengthCentimeters =
      lengthToCentimeters(height, lengthUnit) * STEP_LENGTH_FACTORS[activityType];
    source = "height";
  }

  const metersPerMinute = (normalizedSpeed.kilometersPerHour * 1000) / 60;
  const distanceKilometers = normalizedSpeed.kilometersPerHour * (durationMinutes / 60);
  const distanceMiles = distanceKilometers / KILOMETERS_PER_MILE;
  const stepLengthMeters = stepLengthCentimeters / 100;
  const stepsPerMinute = metersPerMinute / stepLengthMeters;
  const steps = stepsPerMinute * durationMinutes;

  for (const [name, value] of [
    ["Step length", stepLengthMeters],
    ["Steps per minute", stepsPerMinute],
    ["Steps", steps],
    ["Distance", distanceKilometers],
  ]) {
    assertFiniteResult(value, name);
  }

  return {
    steps: Math.round(steps),
    stepsPerMinute: Math.round(stepsPerMinute),
    distance: {
      kilometers: round(distanceKilometers, 2),
      miles: round(distanceMiles, 2),
    },
    stepLength: {
      centimeters: round(stepLengthCentimeters, 1),
      inches: round(stepLengthCentimeters / CENTIMETERS_PER_INCH, 1),
      source,
      factor: source === "height" ? STEP_LENGTH_FACTORS[activityType] : null,
    },
    speed: {
      kilometersPerHour: round(normalizedSpeed.kilometersPerHour, 2),
      milesPerHour: round(normalizedSpeed.milesPerHour, 2),
    },
    raw: {
      steps,
      stepsPerMinute,
      stepLengthMeters,
      distanceKilometers,
      distanceMiles,
    },
  };
}
