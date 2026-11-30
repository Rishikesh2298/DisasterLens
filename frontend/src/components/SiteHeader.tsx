import { useEffect, useState } from "react";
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

type MainTab = "routing" | "demo" | "benchmark";
type Theme = "dark" | "light";

type SiteHeaderProps = {
  variant: "main" | "analytics";
  activeTab?: MainTab;
  activePage?: string;
  onTabChange?: (tab: MainTab) => void;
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
      ?.setAttribute("content", theme === "dark" ? "#262a28" : "#FAF2F2");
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
}: SiteHeaderProps) {
  const isAnalytics = variant === "analytics";

  return (
    <header className={`site-header ${isAnalytics ? "site-header-analytics" : ""}`}>
      <div className="site-header-inner">
        <Brand />

        {isAnalytics ? (
          <nav className="site-nav site-nav-analytics" aria-label="Main navigation">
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
          <nav className="site-nav site-nav-main" aria-label="Main navigation">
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
          <NavLink
            to="/failures"
            className={({ isActive }) =>
              `live-alert-link ${isActive ? "active" : ""}`
            }
            aria-current={activePage === "failures" ? "page" : undefined}
          >
            <span className="live-alert-dot" aria-hidden="true" />
            <AlertTriangle size={14} aria-hidden="true" />
            <span>Live alerts</span>
          </NavLink>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
