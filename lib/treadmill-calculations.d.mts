export type SpeedUnit = "kmh" | "mph";
export type PaceUnit = "min-km" | "min-mile";
export type WeightUnit = "kg" | "lb";

export interface TreadmillInput {
  speed: number;
  speedUnit?: SpeedUnit;
  inclinePercent: number;
  weight: number;
  weightUnit?: WeightUnit;
  durationMinutes: number;
}

export interface PaceResult {
  minutesPerKilometer: number;
  minutesPerMile: number;
  perKilometer: string;
  perMile: string;
  raw: {
    minutesPerKilometer: number;
    minutesPerMile: number;
  };
}

export interface SpeedResult {
  kilometersPerHour: number;
  milesPerHour: number;
  raw: {
    kilometersPerHour: number;
    milesPerHour: number;
  };
}

export interface TreadmillMetrics {
  speed: { kilometersPerHour: number; milesPerHour: number };
  pace: { perKilometer: string; perMile: string };
  distance: { kilometers: number; miles: number };
  oxygen: { vo2MlKgMinute: number };
  calories: { estimate: number; low: number; high: number };
  equation: "walking" | "running";
  raw: {
    speedKilometersPerHour: number;
    speedMilesPerHour: number;
    weightKilograms: number;
    distanceKilometers: number;
    distanceMiles: number;
    vo2MlKgMinute: number;
    calories: number;
  };
}

export function paceFromSpeed(speed: number, unit?: SpeedUnit): PaceResult;
export function speedFromPace(paceMinutes: number, unit?: PaceUnit): SpeedResult;
export function calculateTreadmillMetrics(input: TreadmillInput): TreadmillMetrics;
