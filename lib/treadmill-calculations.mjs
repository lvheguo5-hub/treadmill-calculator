const KILOMETERS_PER_MILE = 1.609344;
const KILOGRAMS_PER_POUND = 0.45359237;
const MAX_SPEED_KMH = 40;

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

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatPace(minutes) {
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

  const kilometersPerHour = unit === "mph" ? speed * KILOMETERS_PER_MILE : speed;
  if (kilometersPerHour > MAX_SPEED_KMH) {
    throw new RangeError("Speed must not exceed 40 km/h (24.85 mph).");
  }

  return {
    kilometersPerHour,
    milesPerHour: kilometersPerHour / KILOMETERS_PER_MILE,
  };
}

export function paceFromSpeed(speed, unit = "kmh") {
  const normalized = normalizeSpeed(speed, unit);
  const minutesPerKilometer = 60 / normalized.kilometersPerHour;
  const minutesPerMile = 60 / normalized.milesPerHour;

  return {
    minutesPerKilometer: round(minutesPerKilometer, 6),
    minutesPerMile: round(minutesPerMile, 6),
    perKilometer: formatPace(minutesPerKilometer),
    perMile: formatPace(minutesPerMile),
    raw: { minutesPerKilometer, minutesPerMile },
  };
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

  const kilometersPerHour =
    unit === "min-mile"
      ? (60 / paceMinutes) * KILOMETERS_PER_MILE
      : 60 / paceMinutes;
  const normalized = normalizeSpeed(kilometersPerHour, "kmh");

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

  if (inclinePercent < 0 || inclinePercent > 30) {
    throw new RangeError("Incline must be between 0% and 30%.");
  }
  if (weightUnit !== "kg" && weightUnit !== "lb") {
    throw new RangeError("Weight unit must be kg or lb.");
  }
  if (activityType !== "walking" && activityType !== "running") {
    throw new RangeError("Activity type must be walking or running.");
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
  const pace = paceFromSpeed(normalizedSpeed.kilometersPerHour, "kmh");
  const warnings = [];

  if (activityType === "walking" && normalizedSpeed.kilometersPerHour > 6) {
    warnings.push(
      "The ACSM walking equation is intended for speeds up to 6 km/h (3.73 mph).",
    );
  }
  if (activityType === "running" && normalizedSpeed.kilometersPerHour < 8) {
    warnings.push(
      "The ACSM running equation is intended for speeds at or above 8 km/h (4.97 mph).",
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
