import { calculateTreadmillMetrics, paceFromSpeed } from "@/lib/treadmill-calculations.mjs";

const MPH_ROWS = Array.from({ length: 15 }, (_, index) => 3 + index * 0.5);
const KM_PER_MILE = 1.609344;

function formatClock(totalMinutes: number) {
  const totalSeconds = Math.round(totalMinutes * 60);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mmss = `${String(minutes).padStart(hours ? 2 : 1, "0")}:${String(seconds).padStart(2, "0")}`;
  return hours ? `${hours}:${mmss}` : mmss;
}

export function PaceConversionTable() {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <caption>Treadmill speed to pace conversion (flat belt)</caption>
        <thead>
          <tr>
            <th scope="col">mph</th>
            <th scope="col">km/h</th>
            <th scope="col">min/mile</th>
            <th scope="col">min/km</th>
            <th scope="col">5K time</th>
          </tr>
        </thead>
        <tbody>
          {MPH_ROWS.map((mph) => {
            const pace = paceFromSpeed(mph, "mph");
            const fiveK = (5 / (mph * KM_PER_MILE)) * 60;
            return (
              <tr key={mph}>
                <th scope="row">{mph.toFixed(1)}</th>
                <td>{(mph * KM_PER_MILE).toFixed(1)}</td>
                <td>{pace.perMile}</td>
                <td>{pace.perKilometer}</td>
                <td>{formatClock(fiveK)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const CALORIE_ROWS = [
  { label: "Walk 4 km/h (2.5 mph)", speed: 4, activityType: "walking" },
  { label: "Walk 5 km/h (3.1 mph)", speed: 5, activityType: "walking" },
  { label: "Walk 6 km/h (3.7 mph)", speed: 6, activityType: "walking" },
  { label: "Run 8 km/h (5.0 mph)", speed: 8, activityType: "running" },
  { label: "Run 10 km/h (6.2 mph)", speed: 10, activityType: "running" },
  { label: "Run 12 km/h (7.5 mph)", speed: 12, activityType: "running" },
] as const;
const GRADES = [0, 5, 10] as const;

export function CalorieEstimateTable() {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <caption>Estimated calories for 30 minutes at 70 kg (154 lb), ACSM equations</caption>
        <thead>
          <tr>
            <th scope="col">Session</th>
            {GRADES.map((grade) => (
              <th key={grade} scope="col">{grade}% incline</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CALORIE_ROWS.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {GRADES.map((grade) => {
                const result = calculateTreadmillMetrics({
                  speed: row.speed,
                  speedUnit: "kmh",
                  inclinePercent: grade,
                  weight: 70,
                  weightUnit: "kg",
                  durationMinutes: 30,
                  activityType: row.activityType,
                });
                return <td key={grade}>{result.calories.estimate} kcal</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
