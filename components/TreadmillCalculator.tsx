"use client";

import { useState, type FormEvent } from "react";
import {
  calculateTreadmillMetrics,
  paceFromSpeed,
  speedFromPace,
  TREADMILL_LIMITS,
  type ActivityType,
  type TreadmillMetrics,
} from "@/lib/treadmill-calculations.mjs";

type CalculatorMode = "all" | "calories" | "pace" | "incline";
type InputKind = "speed" | "pace";
type UnitSystem = "metric" | "imperial";

const KILOMETERS_PER_MILE = 1.609344;
const KILOGRAMS_PER_POUND = 0.45359237;

const modeCopy: Record<CalculatorMode, { eyebrow: string; result: string }> = {
  all: {
    eyebrow: "One run, every useful number",
    result: "Your treadmill estimate",
  },
  calories: {
    eyebrow: "Calorie estimate",
    result: "Estimated energy use",
  },
  pace: {
    eyebrow: "Pace and distance",
    result: "Converted pace and distance",
  },
  incline: {
    eyebrow: "Incline intensity",
    result: "Estimated incline demand",
  },
};

function compactNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

export function TreadmillCalculator({ mode = "all" }: { mode?: CalculatorMode }) {
  const [inputKind, setInputKind] = useState<InputKind>("speed");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [activityType, setActivityType] = useState<ActivityType>("running");
  const [movement, setMovement] = useState("8");
  const [incline, setIncline] = useState(mode === "incline" ? "5" : "1");
  const [weight, setWeight] = useState("70");
  const [duration, setDuration] = useState("30");
  const [result, setResult] = useState<TreadmillMetrics | null>(null);
  const [error, setError] = useState("");

  const movementLabel = inputKind === "speed" ? "Speed" : "Pace";
  const movementUnit =
    inputKind === "speed"
      ? unitSystem === "metric"
        ? "km/h"
        : "mph"
      : unitSystem === "metric"
        ? "min/km"
        : "min/mile";
  const weightUnit = unitSystem === "metric" ? "kg" : "lb";
  const speedLimits =
    unitSystem === "metric" ? TREADMILL_LIMITS.speed.kmh : TREADMILL_LIMITS.speed.mph;
  const weightLimits =
    unitSystem === "metric" ? TREADMILL_LIMITS.weight.kg : TREADMILL_LIMITS.weight.lb;

  function clearOutput() {
    setError("");
    setResult(null);
  }

  function switchInputKind(nextKind: InputKind) {
    if (nextKind === inputKind) return;

    if (movement.trim() !== "") {
      try {
        if (nextKind === "pace") {
          const converted = paceFromSpeed(
            Number(movement),
            unitSystem === "metric" ? "kmh" : "mph",
          );
          setMovement(
            unitSystem === "metric" ? converted.perKilometer : converted.perMile,
          );
        } else {
          const converted = speedFromPace(
            movement,
            unitSystem === "metric" ? "min-km" : "min-mile",
          );
          setMovement(
            compactNumber(
              unitSystem === "metric"
                ? converted.raw.kilometersPerHour
                : converted.raw.milesPerHour,
            ),
          );
        }
      } catch {
        // Keep the user's current value so they can correct it after switching.
      }
    }

    setInputKind(nextKind);
    clearOutput();
  }

  function switchUnitSystem(nextSystem: UnitSystem) {
    if (nextSystem === unitSystem) return;

    if (movement.trim() !== "") {
      try {
        if (inputKind === "speed") {
          const movementValue = Number(movement);
          const convertedMovement =
            nextSystem === "imperial"
              ? movementValue / KILOMETERS_PER_MILE
              : movementValue * KILOMETERS_PER_MILE;
          setMovement(compactNumber(convertedMovement));
        } else {
          const speed = speedFromPace(
            movement,
            unitSystem === "metric" ? "min-km" : "min-mile",
          );
          const pace = paceFromSpeed(speed.raw.kilometersPerHour, "kmh");
          setMovement(nextSystem === "imperial" ? pace.perMile : pace.perKilometer);
        }
      } catch {
        // Keep the user's current value so they can correct it after switching.
      }
    }

    const weightValue = Number(weight);
    if (Number.isFinite(weightValue) && weightValue > 0) {
      setWeight(
        compactNumber(
          nextSystem === "imperial"
            ? weightValue / KILOGRAMS_PER_POUND
            : weightValue * KILOGRAMS_PER_POUND,
        ),
      );
    }

    setUnitSystem(nextSystem);
    clearOutput();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if ([movement, incline, weight, duration].some((value) => value.trim() === "")) {
      setResult(null);
      setError("Enter a value for speed or pace, incline, weight, and duration.");
      return;
    }

    try {
      let normalizedSpeed = Number(movement);
      let speedUnit: "kmh" | "mph" = unitSystem === "metric" ? "kmh" : "mph";

      if (inputKind === "pace") {
        const converted = speedFromPace(
          movement,
          unitSystem === "metric" ? "min-km" : "min-mile",
        );
        normalizedSpeed = converted.raw.kilometersPerHour;
        speedUnit = "kmh";
      }

      setResult(
        calculateTreadmillMetrics({
          speed: normalizedSpeed,
          speedUnit,
          inclinePercent: Number(incline),
          weight: Number(weight),
          weightUnit: unitSystem === "metric" ? "kg" : "lb",
          durationMinutes: Number(duration),
          activityType,
        }),
      );
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Check your entries and try again.");
    }
  }

  function handleReset() {
    setInputKind("speed");
    setUnitSystem("metric");
    setActivityType("running");
    setMovement("8");
    setIncline(mode === "incline" ? "5" : "1");
    setWeight("70");
    setDuration("30");
    clearOutput();
  }

  return (
    <section className={`calculator calculator--${mode}`} aria-labelledby={`calculator-${mode}`}>
      <div className="calculator__heading">
        <p className="eyebrow">{modeCopy[mode].eyebrow}</p>
        <h2 id={`calculator-${mode}`}>Calculate your treadmill session</h2>
        <p>Values stay in your browser and are never sent to us.</p>
      </div>

      <form className="calculator__form" onSubmit={handleSubmit} noValidate>
        <div className="field field--wide">
          <label htmlFor={`input-kind-${mode}`}>Speed or pace</label>
          <select
            id={`input-kind-${mode}`}
            value={inputKind}
            onChange={(event) => switchInputKind(event.target.value as InputKind)}
          >
            <option value="speed">Speed</option>
            <option value="pace">Pace</option>
          </select>
        </div>

        <div className="field field--wide">
          <label htmlFor={`unit-system-${mode}`}>Unit system</label>
          <select
            id={`unit-system-${mode}`}
            value={unitSystem}
            onChange={(event) => switchUnitSystem(event.target.value as UnitSystem)}
          >
            <option value="metric">Metric (km, kg)</option>
            <option value="imperial">Imperial (miles, lb)</option>
          </select>
        </div>

        <div className="field field--wide">
          <label htmlFor={`activity-type-${mode}`}>Activity type</label>
          <select
            id={`activity-type-${mode}`}
            value={activityType}
            aria-describedby={`activity-type-help-${mode}`}
            onChange={(event) => {
              setActivityType(event.target.value as ActivityType);
              clearOutput();
            }}
          >
            <option value="walking">Walking</option>
            <option value="running">Running</option>
          </select>
          <small className="field__hint" id={`activity-type-help-${mode}`}>
            This selection controls which ACSM equation is used.
          </small>
        </div>

        <div className="field">
          <label htmlFor={`movement-${mode}`}>
            {movementLabel} <span>({movementUnit})</span>
          </label>
          <input
            id={`movement-${mode}`}
            type={inputKind === "pace" ? "text" : "number"}
            inputMode={inputKind === "pace" ? "text" : "decimal"}
            min={inputKind === "speed" ? speedLimits.min : undefined}
            max={inputKind === "speed" ? speedLimits.max : undefined}
            step={inputKind === "speed" ? "0.01" : undefined}
            aria-describedby={inputKind === "pace" ? `pace-help-${mode}` : undefined}
            value={movement}
            onChange={(event) => {
              setMovement(event.target.value);
              clearOutput();
            }}
          />
          {inputKind === "pace" ? (
            <small className="field__hint" id={`pace-help-${mode}`}>
              Use M:SS (for example 6:30) or decimal minutes (for example 6.5).
            </small>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={`incline-${mode}`}>
            Incline <span>(%)</span>
          </label>
          <input
            id={`incline-${mode}`}
            type="number"
            inputMode="decimal"
            min="0"
            max="30"
            step="0.1"
            value={incline}
            onChange={(event) => {
              setIncline(event.target.value);
              clearOutput();
            }}
          />
        </div>

        <div className="field">
          <label htmlFor={`weight-${mode}`}>
            Weight <span>({weightUnit})</span>
          </label>
          <input
            id={`weight-${mode}`}
            type="number"
            inputMode="decimal"
            min={weightLimits.min}
            max={weightLimits.max}
            step="0.1"
            value={weight}
            onChange={(event) => {
              setWeight(event.target.value);
              clearOutput();
            }}
          />
        </div>

        <div className="field">
          <label htmlFor={`duration-${mode}`}>
            Duration <span>(minutes)</span>
          </label>
          <input
            id={`duration-${mode}`}
            type="number"
            inputMode="decimal"
            min={TREADMILL_LIMITS.durationMinutes.min}
            max={TREADMILL_LIMITS.durationMinutes.max}
            step="1"
            value={duration}
            onChange={(event) => {
              setDuration(event.target.value);
              clearOutput();
            }}
          />
        </div>

        <div className="calculator__actions field--wide">
          <button className="button button--primary" type="submit">
            Calculate
          </button>
          <button className="button button--quiet" type="button" onClick={handleReset}>
            Reset
          </button>
        </div>

        {error ? (
          <p className="calculator__error field--wide" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      <div className="calculator__results" aria-live="polite">
        {result ? (
          <>
            <div className="result-heading">
              <p className="eyebrow">{modeCopy[mode].result}</p>
              <p className="result-heading__value">
                {mode === "calories"
                  ? `${result.calories.low}–${result.calories.high} kcal`
                  : mode === "pace"
                    ? unitSystem === "metric"
                      ? `${result.pace.perKilometer} min/km`
                      : `${result.pace.perMile} min/mile`
                    : mode === "incline"
                      ? `${result.oxygen.vo2MlKgMinute} ml/kg/min`
                      : unitSystem === "metric"
                        ? `${result.distance.kilometers} km`
                        : `${result.distance.miles} miles`}
              </p>
            </div>
            {result.warnings.length ? (
              <div className="calculator__warning" role="status">
                {result.warnings.map((warning) => (
                  <p key={warning}>{warning}</p>
                ))}
              </div>
            ) : null}
            <dl className="result-grid">
              <div>
                <dt>Belt speed</dt>
                <dd>{result.speed.kilometersPerHour} km/h</dd>
                <dd>{result.speed.milesPerHour} mph</dd>
              </div>
              <div>
                <dt>Pace</dt>
                <dd>{result.pace.perKilometer} min/km</dd>
                <dd>{result.pace.perMile} min/mile</dd>
              </div>
              <div>
                <dt>Distance</dt>
                <dd>{result.distance.kilometers} km</dd>
                <dd>{result.distance.miles} miles</dd>
              </div>
              <div>
                <dt>Calories</dt>
                <dd>{result.calories.low}–{result.calories.high} kcal</dd>
                <dd>{result.calories.estimate} kcal midpoint</dd>
              </div>
              <div>
                <dt>ACSM oxygen estimate</dt>
                <dd>{result.oxygen.vo2MlKgMinute} ml/kg/min</dd>
                <dd>{result.equation === "walking" ? "Walking" : "Running"} equation</dd>
              </div>
            </dl>
            <p className="calculator__note">
              The calorie range is a ±10% display band around the equation result, not a
              measured confidence interval or medical assessment.
            </p>
          </>
        ) : (
          <p className="calculator__empty">Enter your session and choose Calculate to see results.</p>
        )}
      </div>
    </section>
  );
}
