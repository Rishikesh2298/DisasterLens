import React from "react";
import { RoadStatus } from "../../types/scene";

export const RouteLegend: React.FC = () => {
  const statuses: Array<{ status: RoadStatus; label: string; color: string }> =
    [
      { status: "CLEAR", label: "Clear", color: "#22c55e" },
      { status: "BLOCKED", label: "Blocked", color: "#ef4444" },
      { status: "PARTIAL", label: "Partial", color: "#f97316" },
      { status: "UNCERTAIN", label: "Uncertain", color: "#a855f7" },
      { status: "STALE", label: "Stale", color: "#eab308" },
      { status: "UNKNOWN", label: "Unknown", color: "#64748b" },
    ];

  return (
    <section className="route-legend panel" aria-label="Map legend">
      <div className="route-legend-group">
        <strong>Road status</strong>
        {statuses.map(({ status, label, color }) => (
          <span className="route-legend-item" key={status}>
            <i style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </div>
      <div className="route-legend-group route-line-legend">
        <strong>Routes</strong>
        <span className="route-legend-item">
          <i className="route-line recommended" />
          Recommended
        </span>
        <span className="route-legend-item">
          <i className="route-line baseline" />
          Shortest
        </span>
        <span className="route-legend-item">
          <i className="route-line active" />
          Preview
        </span>
      </div>
    </section>
  );
};
