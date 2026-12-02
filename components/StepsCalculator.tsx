"use client";

import { useState, type FormEvent } from "react";
import {
  estimateTreadmillSteps,
  STEP_LENGTH_FACTORS,
  STEP_LIMITS,
  TREADMILL_LIMITS,
  type ActivityType,
  type StepEstimate,
} from "@/lib/treadmill-calculations.mjs";

type UnitSystem = "metric" | "imperial";

const KILOMETERS_PER_MILE = 1.609344;
const CENTIMETERS_PER_INCH = 2.54;

function compactNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

function clampToLimits(value: number, limits: Readonly<{ min: number; max: number }>) {
  return Math.min(limits.max, Math.max(limits.min, value));
}

export function StepsCalculator() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [activityType, setActivityType] = useState<ActivityType>("walking");
  const [speed, setSpeed] = useState("3");
  const [duration, setDuration] = useState("30");
  const [height, setHeight] = useState("67");
  const [knowStepLength, setKnowStepLength] = useState(false);
  const [stepLength, setStepLength] = useState("");
  const [result, setResult] = useState<StepEstimate | null>(null);
  const [error, setError] = useState("");

  const metric = unitSystem === "metric";
  const speedUnit = metric ? "km/h" : "mph";
  const lengthUnit = metric ? "cm" : "in";
  const speedLimits = metric ? TREADMILL_LIMITS.speed.kmh : TREADMILL_LIMITS.speed.mph;
  const heightLimits = STEP_LIMITS.height[lengthUnit];
  const stepLimits = STEP_LIMITS.stepLength[lengthUnit];

  function clearOutput() {
    setError("");
    setResult(null);
  }

  function convertLength(value: string, next: UnitSystem, limits: Readonly<{ min: number; max: number }>) {
    if (value.trim() === "") return value;
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return value;
    const converted = next === "imperial" ? numeric / CENTIMETERS_PER_INCH : numeric * CENTIMETERS_PER_INCH;
    return compactNumber(clampToLimits(converted, limits));
  }

  function switchUnitSystem(next: UnitSystem) {
    if (next === unitSystem) return;
    const nextSpeedLimits = next === "metric" ? TREADMILL_LIMITS.speed.kmh : TREADMILL_LIMITS.speed.mph;
    const nextLengthUnit = next === "metric" ? "cm" : "in";

    if (speed.trim() !== "") {
      const numeric = Number(speed);
      if (Number.isFinite(numeric)) {
        const converted = next === "imperial" ? numeric / KILOMETERS_PER_MILE : numeric * KILOMETERS_PER_MILE;
        setSpeed(compactNumber(clampToLimits(converted, nextSpeedLimits)));
      }
    }
    setHeight(convertLength(height, next, STEP_LIMITS.height[nextLengthUnit]));
    setStepLength(convertLength(stepLength, next, STEP_LIMITS.stepLength[nextLengthUnit]));
    setUnitSystem(next);
    clearOutput();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const needed = knowStepLength ? [speed, duration, stepLength] : [speed, duration, height];
    if (needed.some((value) => value.trim() === "")) {
      setResult(null);
      setError(
        knowStepLength
          ? "Enter a value for speed, time, and step length."
          : "Enter a value for speed, time, and height.",
      );
      return;
    }

    try {
      setResult(
        estimateTreadmillSteps({
          speed: Number(speed),
          speedUnit: metric ? "kmh" : "mph",
          durationMinutes: Number(duration),
          activityType,
          height: knowStepLength ? undefined : Number(height),
          stepLength: knowStepLength ? Number(stepLength) : undefined,
          lengthUnit,
        }),
      );
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Check your entries and try again.");
    }
  }

  function handleReset() {
    setUnitSystem("imperial");
    setActivityType("walking");
    setSpeed("3");
    setDuration("30");
    setHeight("67");
    setKnowStepLength(false);
    setStepLength("");
    clearOutput();
  }

  const lengthDisplay = (value: { centimeters: number; inches: number }) =>
    metric ? `${value.centimeters} cm` : `${value.inches} in`;

  return (
    <section className="calculator calculator--steps" aria-labelledby="calculator-steps">
      <div className="calculator__heading">
        <p className="eyebrow">Steps estimate</p>
        <h2 id="calculator-steps">Estimate your treadmill steps</h2>
        <p>Values stay in your browser and are never sent to us.</p>
      </div>

      <form className="calculator__form" onSubmit={handleSubmit} noValidate>
        <div className="field field--wide">
          <label htmlFor="steps-unit-system">Unit system</label>
          <select
            id="steps-unit-system"
            value={unitSystem}
            onChange={(event) => switchUnitSystem(event.target.value as UnitSystem)}
          >
            <option value="imperial">Imperial (mph, in)</option>
            <option value="metric">Metric (km/h, cm)</option>
          </select>
        </div>

        <div className="field field--wide">
          <label htmlFor="steps-activity-type">Activity type</label>
          <select
            id="steps-activity-type"
            value={activityType}
            aria-describedby="steps-activity-type-help"
            onChange={(event) => {
              setActivityType(event.target.value as ActivityType);
              clearOutput();
            }}
          >
            <option value="walking">Walking</option>
            <option value="running">Running</option>
          </select>
          <small className="field__hint" id="steps-activity-type-help">
            Walking uses a step length of {STEP_LENGTH_FACTORS.walking} × height; running uses{" "}
            {STEP_LENGTH_FACTORS.running} × height.
          </small>
        </div>

        <div className="field">
          <label htmlFor="steps-speed">
            Speed <span>({speedUnit})</span>
          </label>
          <input
            id="steps-speed"
            type="number"
            inputMode="decimal"
            min={speedLimits.min}
            max={speedLimits.max}
            step="0.1"
            value={speed}
            onChange={(event) => {
              setSpeed(event.target.value);
              clearOutput();
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="steps-duration">
            Time <span>(minutes)</span>
          </label>
          <input
            id="steps-duration"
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

        <div className="field">
          <label htmlFor="steps-height">
            Height <span>({lengthUnit})</span>
          </label>
          <input
            id="steps-height"
            type="number"
            inputMode="decimal"
            min={heightLimits.min}
            max={heightLimits.max}
            step="1"
            disabled={knowStepLength}
            value={height}
            onChange={(event) => {
              setHeight(event.target.value);
              clearOutput();
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="steps-know-length">I know my step length</label>
          <select
            id="steps-know-length"
            value={knowStepLength ? "yes" : "no"}
            onChange={(event) => {
              setKnowStepLength(event.target.value === "yes");
              clearOutput();
            }}
          >
            <option value="no">No, estimate it from my height</option>
            <option value="yes">Yes, I will enter it</option>
          </select>
        </div>

        {knowStepLength ? (
          <div className="field">
            <label htmlFor="steps-step-length">
              Step length <span>({lengthUnit})</span>
            </label>
            <input
              id="steps-step-length"
              type="number"
              inputMode="decimal"
              min={stepLimits.min}
              max={stepLimits.max}
              step="0.1"
              value={stepLength}
              onChange={(event) => {
                setStepLength(event.target.value);
                clearOutput();
              }}
            />
          </div>
        ) : null}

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
              <p className="eyebrow">Estimated steps</p>
              <p className="result-heading__value">
                {result.steps.toLocaleString("en-US")} steps
              </p>
            </div>
            <dl className="result-grid">
              <div>
                <dt>Steps per minute</dt>
                <dd>{result.stepsPerMinute} steps/min</dd>
              </div>
              <div>
                <dt>Distance</dt>
                <dd>{metric ? `${result.distance.kilometers} km` : `${result.distance.miles} miles`}</dd>
                <dd>{metric ? `${result.distance.miles} miles` : `${result.distance.kilometers} km`}</dd>
              </div>
              <div>
                <dt>Step length used</dt>
                <dd>{lengthDisplay(result.stepLength)}</dd>
                <dd>
                  {result.stepLength.source === "override"
                    ? "Your own step length"
                    : `${result.stepLength.factor} × height (${activityType})`}
                </dd>
              </div>
            </dl>
            <p className="calculator__note">
              This is an estimate. Real step counts vary with stride, speed, and how you move on
              the belt. Entering your own step length is more accurate than estimating it from
              height.
            </p>
          </>
        ) : (
          <p className="calculator__empty">Enter your speed and time, then choose Calculate to see results.</p>
        )}
      </div>
    </section>
  );
}
