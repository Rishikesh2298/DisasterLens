import React from "react";
import { Check, Navigation, ShieldAlert, Sparkles } from "lucide-react";
import { RouteAlternative, RouteRecommendation } from "./types";

interface RouteComparisonProps {
  recommendation: RouteRecommendation | null;
  activeRouteKey: string;
  onSelectRoute: (routeKey: string, route: RouteAlternative | null) => void;
}

export const RouteComparison: React.FC<RouteComparisonProps> = ({
  recommendation,
  activeRouteKey,
  onSelectRoute,
}) => {
  if (!recommendation) return null;

  const routes: Array<{
    key: string;
    title: string;
    route: RouteAlternative | null;
  }> = [
    {
      key: "recommended",
      title: "Recommended route",
      route: recommendation.recommended_route,
    },
    {
      key: "baseline",
      title: "Shortest baseline",
      route: recommendation.baseline_route,
    },
    ...(recommendation.alternatives ?? []).map((route, index) => ({
      key: `alt-${route.rank || index + 2}`,
      title: `Alternative ${route.rank || index + 2}`,
      route,
    })),
  ];

  return (
    <section className="route-options panel" aria-label="Route options">
      <div className="panel-head route-options-head">
        <div>
          <h2>
            <Sparkles size={16} aria-hidden="true" /> Route options
          </h2>
          <p>Select a route to preview it on the map.</p>
        </div>
      </div>
      <div className="route-options-grid">
        {routes.map(({ key, title, route }) => {
          const selected = activeRouteKey === key;
          const blocked = Boolean(route?.has_fresh_blocked);
          const valid = Boolean(route?.is_valid && !blocked);
          return (
            <button
              key={key}
              type="button"
              className={`route-option${selected ? " is-active" : ""}`}
              onClick={() => onSelectRoute(key, route)}
              aria-pressed={selected}
              disabled={!route}
            >
              <span className="route-option-top">
                <strong>{title}</strong>
                {selected ? (
                  <span className="route-option-selected">
                    <Check size={13} /> Previewing
                  </span>
                ) : (
                  <Navigation size={14} aria-hidden="true" />
                )}
              </span>
              {route ? (
                <>
                  <span className="route-option-distance">
                    {route.total_length_m} <small>m</small>
                  </span>
                  <span className="route-option-meta">
                    <span>{route.segment_path.length} segments</span>
                    <span
                      className={
                        route.unverified_segments_count
                          ? "is-caution"
                          : "is-valid"
                      }
                    >
                      {route.unverified_segments_count} unverified
                    </span>
                  </span>
                  <span
                    className={`route-option-status ${blocked ? "is-blocked" : valid ? "is-valid" : "is-caution"}`}
                  >
                    {blocked ? (
                      <>
                        <ShieldAlert size={13} /> Crosses a confirmed blockage
                      </>
                    ) : valid ? (
                      "Connected route"
                    ) : (
                      "Review route conditions"
                    )}
                  </span>
                </>
              ) : (
                <span className="route-option-empty">No route available.</span>
              )}
            </button>
          );
        })}
      </div>
      {recommendation.explanation && (
        <details className="route-explanation">
          <summary>Why this route</summary>
          <p>{recommendation.explanation}</p>
        </details>
      )}
    </section>
  );
};

export default RouteComparison;
