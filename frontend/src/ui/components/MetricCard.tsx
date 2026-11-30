export function MetricCard({
  title,
  value,
  note,
  icon,
  tone = "green",
}: {
  title: string;
  value: string;
  note: string;
  icon: string;
  tone?: string;
}) {
  const progress = Number.parseFloat(value);
  return (
    <article className={`metric-card metric-card-${tone}`}>
      <div className="metric-top">
        <span>{title}</span>
        <i className={`metric-icon ${tone}`} aria-hidden="true">
          {icon}
        </i>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
      <span className="metric-progress" aria-hidden="true">
        <i
          style={{
            width: `${Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0}%`,
          }}
        />
      </span>
    </article>
  );
}
