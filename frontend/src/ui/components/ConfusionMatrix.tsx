import { useState, type CSSProperties } from "react";

type Matrix = Record<string, Record<string, number>>;

export function ConfusionMatrix({ matrix }: { matrix: Matrix }) {
  const classes = Object.keys(matrix);
  const maxCount = Math.max(
    1,
    ...Object.values(matrix).flatMap((row) => Object.values(row)),
  );
  const [focus, setFocus] = useState<{ row: string; column: string } | null>(
    null,
  );
  return (
    <section className="panel bento-confusion-matrix">
      <div className="panel-head">
        <div>
          <h2>Road-status confusion matrix</h2>
          <p>Rows are ground truth; columns are model answers.</p>
        </div>
      </div>
      {classes.length ? (
        <div className="matrix-scroll">
          <table className="matrix-table">
            <thead>
              <tr onMouseLeave={() => setFocus(null)}>
                <th>Truth ↓ / Pred. →</th>
                {classes.map((label) => (
                  <th
                    className={
                      focus?.column === label ? "matrix-column-active" : ""
                    }
                    key={label}
                  >
                    {label.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.map((actual) => (
                <tr
                  key={actual}
                  className={focus?.row === actual ? "matrix-row-active" : ""}
                >
                  <th>{actual.toUpperCase()}</th>
                  {classes.map((predicted) => {
                    const count = matrix[actual]?.[predicted] ?? 0;
                    return (
                      <td
                        onMouseEnter={() =>
                          setFocus({ row: actual, column: predicted })
                        }
                        onFocus={() =>
                          setFocus({ row: actual, column: predicted })
                        }
                        onBlur={() => setFocus(null)}
                        tabIndex={0}
                        aria-label={`${actual} classified as ${predicted}: ${count}`}
                        style={
                          actual !== predicted && count
                            ? ({
                                "--error-alpha": `${0.1 + 0.32 * (count / maxCount)}`,
                              } as CSSProperties)
                            : undefined
                        }
                        className={`${focus?.column === predicted ? "matrix-column-active" : ""} ${
                          actual === predicted && count
                            ? "matrix-hit"
                            : count
                              ? "matrix-error"
                              : ""
                        }`}
                        key={predicted}
                      >
                        {count}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-state">
          No road-status examples were included in this run.
        </p>
      )}
    </section>
  );
}
