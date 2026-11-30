import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  AlertTriangle,
  BarChart3,
  Layers,
  Moon,
  Navigation,
  PlaySquare,
  Sun,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import type { RunIndex } from "../types";

type MainTab = "routing" | "demo" | "benchmark";
type Theme = "dark" | "light";

type SiteHeaderProps = {
  variant: "main" | "analytics";
  activeTab?: MainTab;
  activePage?: string;
  onTabChange?: (tab: MainTab) => void;
  breadcrumb?: string;
  runOptions?: RunIndex[];
  activeRunId?: string;
  onRunChange?: (runId: string) => void;
  mockData?: boolean;
  onMockDataChange?: (enabled: boolean) => void;
  utilityAction?: ReactNode;
};

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem("disasterlens-theme") === "light"
        ? "light"
        : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0D0A0B" : "#FBF5F5");
    try {
      localStorage.setItem("disasterlens-theme", theme);
    } catch {
      // The selected theme still applies for this session when storage is blocked.
    }
  }, [theme]);

  const nextTheme = theme === "dark" ? "light" : "dark";
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === "dark"}
      onClick={() => setTheme(nextTheme)}
    >
      <ThemeIcon size={16} aria-hidden="true" />
      <span>{theme === "dark" ? "Light" : "Dark"}</span>
    </button>
  );
}

function Brand() {
  return (
    <Link to="/" className="site-brand" aria-label="DisasterLens home">
      <span className="site-brand-mark">
        <img src="/disasterlens-emblem.webp" alt="" />
      </span>
      <span className="site-brand-copy">
        <strong>DisasterLens</strong>
        <small>GLOBAL RESPONSE</small>
      </span>
    </Link>
  );
}

export function SiteHeader({
  variant,
  activeTab = "routing",
  activePage = "overview",
  onTabChange,
  breadcrumb,
  runOptions,
  activeRunId,
  onRunChange,
  mockData,
  onMockDataChange,
  utilityAction,
}: SiteHeaderProps) {
  const isAnalytics = variant === "analytics";
  const activeNavIndex = isAnalytics
    ? activePage === "compare"
      ? 1
      : activePage === "scene"
        ? 2
        : activePage === "scenario"
          ? 3
          : activePage === "overview"
            ? 0
            : 4
    : activeTab === "demo"
      ? 1
      : activeTab === "benchmark"
        ? 2
        : 0;

  return (
    <header
      className={`site-header ${isAnalytics ? "site-header-analytics" : ""}`}
    >
      <div className="site-header-inner">
        <div className="site-brand-cluster">
          <Brand />
          {isAnalytics && breadcrumb && (
            <div className="site-breadcrumb" aria-label="Current location">
              <span>Benchmark</span>
              <i>/</i>
              {breadcrumb}
            </div>
          )}
        </div>

        {isAnalytics ? (
          <nav
            className="site-nav site-nav-analytics"
            aria-label="Main navigation"
            style={{ "--active-index": activeNavIndex } as CSSProperties}
          >
            <NavLink
              to="/benchmark"
              className={`site-nav-link ${activePage === "overview" ? "active" : ""}`}
              aria-current={activePage === "overview" ? "page" : undefined}
            >
              <BarChart3 size={15} aria-hidden="true" /> Overview
            </NavLink>
            <NavLink
              to="/compare"
              className={`site-nav-link ${activePage === "compare" ? "active" : ""}`}
              aria-current={activePage === "compare" ? "page" : undefined}
            >
              Compare
            </NavLink>
            <NavLink
              to="/scene"
              className={`site-nav-link ${activePage === "scene" ? "active" : ""}`}
              aria-current={activePage === "scene" ? "page" : undefined}
            >
              <Layers size={15} aria-hidden="true" /> Scenes
            </NavLink>
            <NavLink
              to="/scenario"
              className={`site-nav-link ${activePage === "scenario" ? "active" : ""}`}
              aria-current={activePage === "scenario" ? "page" : undefined}
            >
              <PlaySquare size={15} aria-hidden="true" /> Scenario
            </NavLink>
            <NavLink to="/" className="site-nav-link">
              <Navigation size={15} aria-hidden="true" /> Route
            </NavLink>
          </nav>
        ) : (
          <nav
            className="site-nav site-nav-main"
            aria-label="Main navigation"
            style={{ "--active-index": activeNavIndex } as CSSProperties}
          >
            <button
              type="button"
              className={`site-nav-link ${activeTab === "routing" ? "active" : ""}`}
              aria-current={activeTab === "routing" ? "page" : undefined}
              onClick={() => onTabChange?.("routing")}
            >
              <Navigation size={15} aria-hidden="true" /> Route
            </button>
            <button
              type="button"
              className={`site-nav-link ${activeTab === "demo" ? "active" : ""}`}
              aria-current={activeTab === "demo" ? "page" : undefined}
              onClick={() => onTabChange?.("demo")}
            >
              <PlaySquare size={15} aria-hidden="true" /> Demo city
            </button>
            <button
              type="button"
              className={`site-nav-link ${activeTab === "benchmark" ? "active" : ""}`}
              aria-current={activeTab === "benchmark" ? "page" : undefined}
              onClick={() => onTabChange?.("benchmark")}
            >
              <Layers size={15} aria-hidden="true" /> Scene viewer
            </button>
            <NavLink to="/benchmark" className="site-nav-link">
              <BarChart3 size={15} aria-hidden="true" /> Dashboard
            </NavLink>
          </nav>
        )}

        <div className="site-header-actions">
          {isAnalytics && runOptions && runOptions.length > 0 && (
            <label className="header-run-picker">
              <span>Run</span>
              <select
                value={activeRunId}
                onChange={(event) => onRunChange?.(event.target.value)}
                aria-label="Select benchmark run"
              >
                {runOptions.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.model_id} · {item.split}
                  </option>
                ))}
              </select>
            </label>
          )}
          {isAnalytics && onMockDataChange && (
            <label className="header-mock-switch">
              <span>Mock data</span>
              <input
                type="checkbox"
                checked={Boolean(mockData)}
                onChange={(event) => onMockDataChange(event.target.checked)}
                aria-label="Toggle mock data"
              />
              <i aria-hidden="true" />
            </label>
          )}
          <NavLink
            to="/failures"
            className={({ isActive }) =>
              `live-alert-link ${isActive ? "active" : ""}`
            }
            aria-current={activePage === "failures" ? "page" : undefined}
          >
            <span className="live-alert-label">Failures</span>
            <span className="live-alert-dot" aria-hidden="true" />
            <AlertTriangle size={14} aria-hidden="true" />
          </NavLink>
          <ThemeToggle />
          {utilityAction}
        </div>
      </div>
    </header>
  );
}
