import { useEffect, useMemo, useRef, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import {
  getFailures,
  getRun,
  getScene,
  listRuns,
  mocksEnabled,
} from "../api/client";
import {
  BenchmarkOverview,
  ModelComparison,
} from "../features/benchmark/BenchmarkOverview";
import { FailureBrowser } from "../features/failures/FailureBrowser";
import { ScenarioPlayerPage } from "../features/scenarios/ScenarioPlayerPage";
import { SceneViewerPage } from "../features/scene/SceneViewerPage";
import type { Failure } from "../types";
import { useScrollReveal } from "../useScrollReveal";
import { SiteHeader } from "../components/SiteHeader";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export default function App() {
  const location = useLocation();
  const page =
    location.pathname === "/failures"
      ? "failures"
      : location.pathname === "/compare"
        ? "compare"
        : location.pathname === "/scene"
          ? "scene"
          : location.pathname === "/scenario"
            ? "scenario"
            : "overview";
  const [selectedRunId, setSelectedRunId] = useState("");
  const [selectedFailure, setSelectedFailure] = useState<Failure | null>(null);
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [mock, setMock] = useState(mocksEnabled);
  const contentRef = useRef<HTMLElement | null>(null);
  useScrollReveal(contentRef);

  const runIndex = useQuery({
    queryKey: ["runs", mocksEnabled],
    queryFn: listRuns,
  });
  const runOptions = runIndex.data?.runs ?? [];
  useEffect(() => {
    if (
      runOptions.length &&
      !runOptions.some((item) => item.id === selectedRunId)
    ) {
      setSelectedRunId(runOptions[0].id);
    }
  }, [runOptions, selectedRunId]);

  const activeRunId = selectedRunId || runOptions[0]?.id || "";
  const runQuery = useQuery({
    queryKey: ["run", mocksEnabled, activeRunId],
    queryFn: () => getRun(activeRunId),
    enabled: Boolean(activeRunId),
  });
  const failureQuery = useQuery({
    queryKey: ["failures", mocksEnabled, activeRunId],
    queryFn: () => getFailures(activeRunId),
    enabled: Boolean(activeRunId),
  });
  const comparisonQueries = useQueries({
    queries: runOptions.map((item) => ({
      queryKey: ["run", mocksEnabled, item.id],
      queryFn: () => getRun(item.id),
    })),
  });
  const comparisonRuns = comparisonQueries.flatMap((query) =>
    query.data ? [query.data] : [],
  );

  const failures = failureQuery.data ?? [];
  const categories = useMemo(
    () => [...new Set(failures.map((item) => item.category))].sort(),
    [failures],
  );
  const difficulties = useMemo(
    () =>
      [
        ...new Set(
          failures
            .map((item) => item.difficulty)
            .filter((x): x is string => Boolean(x)),
        ),
      ].sort(),
    [failures],
  );
  const filteredFailures = failures.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      (difficulty === "all" || item.difficulty === difficulty),
  );
  const sceneQuery = useQuery({
    queryKey: ["scene", mocksEnabled, activeRunId, selectedFailure?.scene_id],
    queryFn: () => getScene(activeRunId, selectedFailure!.scene_id),
    enabled: page === "failures" && Boolean(activeRunId && selectedFailure),
  });
  const run = runQuery.data;
  const currentSection =
    page === "overview"
      ? "Overview"
      : page === "compare"
        ? "Compare"
        : page === "scene"
          ? "Scenes"
          : page === "scenario"
            ? "Scenario"
            : "Failure browser";
  const setMockMode = (enabled: boolean) => {
    setMock(enabled);
    window.location.search = enabled ? "?mock=true" : "?mock=false";
  };

  const exportCsv = () => {
    if (!run) return;
    const lines = [
      "task,metric,value",
      ...Object.entries(run.metrics).flatMap(([task, item]) =>
        Object.entries(item.metrics).map(
          ([key, value]) => `${task},${key},${value ?? ""}`,
        ),
      ),
    ];
    lines.push(
      `route_impact,unsafe_route_rate,${run.route_impact.unsafe_route_rate ?? ""}`,
    );
    lines.push(
      `route_impact,unnecessary_detour_rate,${run.route_impact.unnecessary_detour_rate ?? ""}`,
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([lines.join("\n")], { type: "text/csv" }),
    );
    link.download = `${run.run_name}-metrics.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const setFilters = (kind: "category" | "difficulty", value: string) => {
    if (kind === "category") setCategory(value);
    else setDifficulty(value);
    setSelectedFailure(null);
  };

  return (
    <div className="app-shell">
      <SiteHeader
        variant="analytics"
        activePage={page}
        breadcrumb={currentSection}
        runOptions={runOptions}
        activeRunId={activeRunId}
        onRunChange={(runId) => {
          setSelectedRunId(runId);
          setSelectedFailure(null);
        }}
        mockData={mock}
        onMockDataChange={setMockMode}
      />

      <main className="main" ref={contentRef}>
        <div className="content">
          {page === "scene" ? (
            <>
              <div className="safety">
                <span>ⓘ</span>
                <div>
                  <strong>Synthetic scenes only</strong>
                  <span>
                    Research prototype. Results do not describe real disaster
                    performance and are not emergency guidance.
                  </span>
                </div>
                <span className="safety-lock">RESEARCH USE</span>
              </div>
              <SceneViewerPage />
            </>
          ) : page === "scenario" ? (
            <>
              <div className="safety">
                <span>ⓘ</span>
                <div>
                  <strong>Synthetic scenes only</strong>
                  <span>
                    Research prototype. Results do not describe real disaster
                    performance and are not emergency guidance.
                  </span>
                </div>
                <span className="safety-lock">RESEARCH USE</span>
              </div>
              <ScenarioPlayerPage />
            </>
          ) : (
            <>
              {runIndex.isError && (
                <div className="error">
                  Could not load runs: {errorMessage(runIndex.error)}
                </div>
              )}
              {runQuery.isError && (
                <div className="error">
                  Could not load results: {errorMessage(runQuery.error)}
                </div>
              )}
              {runIndex.isLoading || runQuery.isLoading ? (
                <div className="loading">Loading benchmark results…</div>
              ) : (
                run && (
                  <>
                    <div className="page-heading">
                      <div>
                        <div className="eyebrow">
                          EVALUATION / {run.split.toUpperCase()}
                        </div>
                        <h1>
                          {page === "overview"
                            ? "Benchmark overview"
                            : page === "compare"
                              ? "Model comparison"
                              : "Failure browser"}
                        </h1>
                        <p>
                          {page === "failures"
                            ? "Review model errors against ground truth."
                            : page === "compare"
                              ? "Compare model and baseline results."
                              : "Key model quality and route-impact results."}
                        </p>
                        <div className="safety safety-inline">
                          <span>ⓘ</span>
                          <div>
                            <strong>Synthetic scenes only</strong>
                            <span>
                              Research results only · not emergency guidance.
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="heading-actions">
                        {run.is_mock && (
                          <span className="badge mock">MOCK RUN</span>
                        )}
                        {!mock && (
                          <span className="badge api-badge">API DATA</span>
                        )}
                        <button
                          className="secondary-button"
                          onClick={exportCsv}
                        >
                          ↓ &nbsp; Export CSV
                        </button>
                      </div>
                    </div>
                    <div className="run-strip">
                      <span className="run-dot" />
                      <span>{run.scene_count} scenes evaluated</span>
                      <span>
                        Updated {new Date(run.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {page === "overview" && (
                      <BenchmarkOverview
                        run={run}
                        runs={comparisonRuns.filter(
                          (item) => item.split === run.split,
                        )}
                      />
                    )}
                    {page === "compare" && (
                      <ModelComparison
                        runs={comparisonRuns.filter(
                          (item) => item.split === run.split,
                        )}
                      />
                    )}
                    {page === "failures" && (
                      <FailureBrowser
                        failures={filteredFailures}
                        categories={categories}
                        difficulties={difficulties}
                        category={category}
                        difficulty={difficulty}
                        selected={selectedFailure}
                        scene={sceneQuery.data}
                        sceneLoading={sceneQuery.isLoading}
                        sceneError={
                          sceneQuery.isError
                            ? errorMessage(sceneQuery.error)
                            : undefined
                        }
                        onCategory={(value) => setFilters("category", value)}
                        onDifficulty={(value) =>
                          setFilters("difficulty", value)
                        }
                        onSelect={setSelectedFailure}
                      />
                    )}
                  </>
                )
              )}
              {!runIndex.isLoading &&
                !runIndex.isError &&
                !runOptions.length && (
                  <div className="empty-state">
                    No evaluated runs yet. Run the sample benchmark or add run
                    folders under `results/`.
                  </div>
                )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
