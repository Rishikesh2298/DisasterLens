import type { CSSProperties } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Run } from "../../types";
import { ConfusionMatrix } from "../../ui/components/ConfusionMatrix";
import { MetricCard } from "../../ui/components/MetricCard";

const taskLabels: Record<string, string> = {
  detection: "Hazard detection",
  segments: "Road status",
  counts: "Building count",
  water: "Standing water",
  routes: "Route obstruction",
  zones: "Zone comparison",
  calibration: "Confidence calibration",
  reliability: "Output reliability",
};
const percent = (value: number | null | undefined) =>
  value == null ? "—" : `${(value * 100).toFixed(1)}%`;

function primaryScore(run: Run, task: string) {
  const metrics = run.metrics[task]?.metrics;
  if (!metrics) return 0;
  return (
    metrics.f1 ??
    metrics.macro_f1 ??
    metrics.accuracy ??
    metrics.exact_match ??
    0
  );
}

export function BenchmarkOverview({ run, runs }: { run: Run; runs: Run[] }) {
  const taskData = [
    "detection",
    "segments",
    "counts",
    "water",
    "routes",
    "zones",
  ]
    .filter((key) => run.metrics[key])
    .map((key) => ({ task: taskLabels[key], score: primaryScore(run, key) }));
  const difficultyData = Object.entries(
    run.route_impact.by_difficulty ?? {},
  ).map(([difficulty, data]) => ({
    difficulty,
    unsafe: data.unsafe_rate ?? 0,
  }));
  const matrix = (run.metrics.segments?.details.confusion_matrix ??
    {}) as Record<string, Record<string, number>>;

  return (
    <div className="benchmark-bento">
      <section className="metrics-grid">
        <MetricCard
          title="Road-status macro F1"
          value={percent(run.metrics.segments?.metrics.macro_f1)}
          note="Across represented road classes"
          icon="◈"
        />
        <MetricCard
          title="False-clear share"
          value={percent(run.metrics.segments?.metrics.false_clear_rate)}
          note="Blocked roads predicted clear / all roads"
          icon="⊘"
          tone="amber"
        />
        <MetricCard
          title="Unsafe route rate"
          value={percent(run.route_impact.unsafe_route_rate)}
          note="Predicted paths crossing true blockages"
          icon="⌖"
          tone="red"
        />
        <MetricCard
          title="Valid JSON rate"
          value={percent(run.metrics.reliability?.metrics.valid_json_rate)}
          note="Structured responses parsed"
          icon="◎"
        />
      </section>
      <section className="panel chart-panel bento-task-performance">
        <div className="panel-head">
          <div>
            <h2>Task performance</h2>
            <p>Primary F1 or accuracy by task.</p>
          </div>
          <span className="legend">
            <i />
            {run.model_id}
          </span>
        </div>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={taskData}
              margin={{ top: 10, right: 12, left: -15, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 5"
                vertical={false}
                stroke="var(--chart-grid)"
              />
              <XAxis
                dataKey="task"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--chart-label)", fontSize: 12 }}
              />
              <YAxis
                domain={[0, 1]}
                tickFormatter={(v) => `${Math.round(v * 100)}%`}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--chart-label)", fontSize: 12 }}
              />
              <Tooltip formatter={(v: number) => percent(v)} />
              <Bar
                dataKey="score"
                fill="var(--success)"
                radius={[6, 6, 0, 0]}
                maxBarSize={46}
              >
                <LabelList
                  dataKey="score"
                  position="top"
                  formatter={(value: number) => percent(value)}
                  className="chart-value-label"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <div className="lower-grid difficulty-grid bento-difficulty-row">
        <section className="panel difficulty-panel">
          <div className="panel-head">
            <div>
              <h2>Route impact by difficulty</h2>
              <p>Unsafe-route rate for each scene level.</p>
            </div>
            <span className="latency-note">
              {run.metrics.reliability?.metrics.mean_latency_ms == null
                ? "Latency unavailable"
                : `${run.metrics.reliability.metrics.mean_latency_ms.toFixed(0)} ms avg response`}
            </span>
          </div>
          {difficultyData.length ? (
            <div className="chart compact">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={difficultyData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="var(--chart-grid)"
                  />
                  <XAxis
                    dataKey="difficulty"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--chart-label)", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 1]}
                    tickFormatter={(v) => `${Math.round(v * 100)}%`}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--chart-label)", fontSize: 12 }}
                  />
                  <Tooltip formatter={(v: number) => percent(v)} />
                  <Bar
                    dataKey="unsafe"
                    name="Unsafe route rate"
                    fill="var(--brand)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={48}
                  >
                    <LabelList
                      dataKey="unsafe"
                      position="top"
                      formatter={(value: number) => percent(value)}
                      className="chart-value-label"
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="empty-state">
              No route-by-difficulty measurements are available.
            </p>
          )}
          <div
            className="route-impact-summary"
            aria-label="Additional route impact metrics"
          >
            <span>
              Unnecessary detours{" "}
              <strong>
                {percent(run.route_impact.unnecessary_detour_rate)}
              </strong>
            </span>
            <span>
              Extra distance{" "}
              <strong>
                {(run.route_impact.mean_extra_distance_percent ?? 0).toFixed(1)}
                %
              </strong>
            </span>
          </div>
        </section>
        <section className="panel baseline-preview bento-baseline">
          <div className="panel-head">
            <div>
              <h2>Model vs baselines</h2>
              <p>Runs in the {run.split} split.</p>
            </div>
          </div>
          {runs.length > 1 ? (
            <div className="metric-table">
              <div className="table-row baseline-row table-header">
                <span>Run</span>
                <span>Road macro F1</span>
                <span>Route impact</span>
              </div>
              {runs.map((item) => (
                <div
                  className="table-row baseline-row"
                  key={item.id ?? item.run_name}
                >
                  <span>
                    {item.model_id}
                    {item.is_mock && <small>MOCK</small>}
                  </span>
                  <span className="baseline-progress-cell">
                    <strong>
                      {percent(item.metrics.segments?.metrics.macro_f1)}
                    </strong>
                    <i
                      style={
                        {
                          "--progress": `${Math.max(0, Math.min(100, (item.metrics.segments?.metrics.macro_f1 ?? 0) * 100))}%`,
                        } as CSSProperties
                      }
                    />
                  </span>
                  <span className="baseline-progress-cell">
                    <strong>
                      {percent(item.route_impact.unsafe_route_rate)}
                    </strong>
                    <i
                      style={
                        {
                          "--progress": `${Math.max(0, Math.min(100, (item.route_impact.unsafe_route_rate ?? 0) * 100))}%`,
                        } as CSSProperties
                      }
                    />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">
              Only one run is available in this split. Add model and baseline
              run folders to compare results.
            </p>
          )}
        </section>
      </div>
      <ConfusionMatrix matrix={matrix} />
    </div>
  );
}

export function ModelComparison({ runs }: { runs: Run[] }) {
  const tasks = ["detection", "segments", "counts", "water", "routes", "zones"];
  return (
    <section className="panel compare-page">
      <div className="panel-head">
        <div>
          <h2>Model and baseline comparison</h2>
          <p>Side-by-side scores for runs available in the selected split.</p>
        </div>
        <span className="split-badge">{runs[0]?.split ?? "no"} SET</span>
      </div>
      {runs.length > 1 ? (
        <div className="compare-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Task / metric</th>
                {runs.map((run) => (
                  <th key={run.id ?? run.run_name}>
                    {run.model_id}
                    {run.is_mock && <small> MOCK</small>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task}>
                  <th>{taskLabels[task]}</th>
                  {runs.map((run) => (
                    <td key={run.id ?? run.run_name}>
                      {percent(primaryScore(run, task))}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>False-clear share</th>
                {runs.map((run) => (
                  <td key={run.id ?? run.run_name}>
                    {percent(run.metrics.segments?.metrics.false_clear_rate)}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Unsafe route rate</th>
                {runs.map((run) => (
                  <td key={run.id ?? run.run_name}>
                    {percent(run.route_impact.unsafe_route_rate)}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Unnecessary detour</th>
                {runs.map((run) => (
                  <td key={run.id ?? run.run_name}>
                    {percent(run.route_impact.unnecessary_detour_rate)}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Valid JSON rate</th>
                {runs.map((run) => (
                  <td key={run.id ?? run.run_name}>
                    {percent(run.metrics.reliability?.metrics.valid_json_rate)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-state">
          A comparison needs at least two runs in the same split. Mock mode
          includes illustrative model and baseline runs.
        </p>
      )}
    </section>
  );
}
